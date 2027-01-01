/**
 * The Guild's tactics evaluator (DA register §7.5; GAMEPLAY "Resolve"): one pure function for the preview, live combat
 * and offline. Scan from the top; take the first enabled rule whose condition holds, whose target is valid and whose
 * action is available (off cooldown, energy enough). Otherwise a legal basic attack, or pass when there is nothing to hit.
 */
import { ABILITIES } from './content';
import type { ActionId, Condition, Rule, TargetRule } from './types';

export interface Unit { id: string; hpPct: number; down?: boolean; statuses: string[]; boss?: boolean; role?: 'healer' | 'caster' }
export interface TacticsContext {
  self: string; energy: number;
  /** Turns left before an action is ready again (absent or 0 = ready). */
  cooldowns: Partial<Record<ActionId, number>>;
  allies: Unit[]; enemies: Unit[];
  /** Party-wide buffs (e.g. 'blessed'). */
  partyStatuses: string[];
}
export interface Decision { rule: number; action: ActionId; target: string | null }

const living = (us: Unit[]) => us.filter(u => !u.down && u.hpPct > 0);
function holds(c: Condition, x: TacticsContext): boolean {
  const al = living(x.allies), en = living(x.enemies);
  switch (c.t) {
    case 'always': return true;
    case 'allyDown': return x.allies.some(a => a.down || a.hpPct <= 0);
    case 'allyHpBelow': return al.some(a => a.hpPct < c.pct);
    case 'alliesBelow': return al.filter(a => a.hpPct < c.pct).length >= c.count;
    case 'allyHasStatus': return al.some(a => a.statuses.includes(c.status));
    case 'selfHpBelow': return al.some(a => a.id === x.self && a.hpPct < c.pct);
    case 'bossPresent': return en.some(e => e.boss) && (!c.lacking || !x.partyStatuses.includes(c.lacking));
    case 'enemyHpBelow': return en.some(e => e.hpPct < c.pct);
    case 'enemyRole': return en.some(e => e.role === c.role);
  }
}
function targetOf(t: TargetRule, c: Condition, x: TacticsContext): string | null {
  const al = living(x.allies), en = living(x.enemies);
  const low = (us: Unit[]) => (us.length ? us.reduce((a, b) => (b.hpPct < a.hpPct ? b : a)).id : null);
  switch (t) {
    case 'self': return al.some(a => a.id === x.self) ? x.self : null;
    case 'party': return al.length ? 'party' : null;
    case 'downAlly': return x.allies.find(a => a.down || a.hpPct <= 0)?.id ?? null;
    case 'lowestAlly': return low(c.t === 'allyHpBelow' ? al.filter(a => a.hpPct < c.pct) : al);
    case 'statusAlly': return al.find(a => c.t === 'allyHasStatus' ? a.statuses.includes(c.status) : a.statuses.length > 0)?.id ?? null;
    case 'frontEnemy': return en[0]?.id ?? null;
    case 'weakestEnemy': return low(c.t === 'enemyHpBelow' ? en.filter(e => e.hpPct < c.pct) : en);
    case 'boss': return en.find(e => e.boss)?.id ?? null;
    case 'healerEnemy': return en.find(e => e.role === 'healer')?.id ?? null;
  }
}
const ready = (a: ActionId, x: TacticsContext) => !(x.cooldowns[a] ?? 0) && x.energy >= ABILITIES[a].cost;

/** The decision for one turn. */
export function evaluate(rules: readonly Rule[], x: TacticsContext): Decision {
  for (let i = 0; i < rules.length; i++) {
    const r = rules[i]!;
    if (r.off || !holds(r.when, x) || !ready(r.action, x)) continue;
    const target = targetOf(r.target, r.when, x);
    if (target !== null) return { rule: i, action: r.action, target };
  }
  const front = living(x.enemies)[0]?.id ?? null;
  return front ? { rule: -1, action: 'attack', target: front } : { rule: -1, action: 'pass', target: null };
}

/** The report line for a decision: rules skipped for a reason worth telling (cooldowns, energy), then what happened. */
export function explain(rules: readonly Rule[], x: TacticsContext, d: Decision): string {
  const skipped: string[] = [];
  const upto = d.rule < 0 ? rules.length : d.rule;
  for (let i = 0; i < upto; i++) {
    const r = rules[i]!;
    if (r.off || !holds(r.when, x)) continue;
    const cd = x.cooldowns[r.action] ?? 0, name = ABILITIES[r.action].name;
    if (cd) skipped.push(`${name} unavailable for ${cd === 1 ? 'one more turn' : `${cd} more turns`}.`);
    else if (x.energy < ABILITIES[r.action].cost) skipped.push(`Not enough energy for ${name}.`);
  }
  const unit = [...x.allies, ...x.enemies].find(u => u.id === d.target);
  const did = ABILITIES[d.action].done.replace('{hp}', unit ? `${Math.round(unit.hpPct)}` : '');
  return [...skipped, did].join(' ');
}
