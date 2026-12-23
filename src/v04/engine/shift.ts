import { MONSTERS } from './data';
import { TEMPS, raidIncomePerHour } from './data05';
import { monsterText } from './content';
import { monsterStats } from './stats';
import type { CompanyState } from './company';
import type { CareerBattle, Combatant } from './battle';
import { careerEffects, effectSum, type CareerEffect } from './careers';
import type { CardEffect, Stats } from './types';
import { STAT_KEYS } from './types';
import { activeDivision, difficultyOf } from './divisions'; // v0.9.2 R-086
import { bestCleared } from './milestones'; // v0.9.2 R-086

const SCALING = new Set(['hp', 'atk', 'def', 'mag', 'res']);

/**
 * Combatants for the given monsters in order, with run-card stat bonuses, a post multiplier (room level, boss
 * fortification) on scaling stats, and HP carried over within a raid (0 = knocked out, skipped).
 */
export function buildCrew(company: CompanyState, uids: string[], cards: CardEffect[], carriedHp: Record<string, number>, postMult = 1): Combatant[] {
  const pct = Object.fromEntries(STAT_KEYS.map(k => [k, 0])) as Stats;
  for (const card of cards) if (card.type === 'stat_pct' && card.stat) pct[card.stat] += card.value;
  // v0.7 careers: post-wide stat bonuses from everyone at this post (on top of the run cards).
  for (const uid of uids) {
    const m = company.monsters.find(x => x.uid === uid);
    if (m && (carriedHp[uid] === undefined || carriedHp[uid]! > 0)) for (const e of careerEffects(m)) {
      if (e.kind !== 'post_stat_pct') continue;
      for (const key of e.stat === 'all' ? [...SCALING] : [e.stat]) pct[key as keyof Stats] += e.value;
    }
  }
  return uids.flatMap((uid, slot) => {
    const monster = company.monsters.find(m => m.uid === uid);
    if (!monster) return [];
    const base = monsterStats(company, monster);
    const stats = { ...base } as Stats;
    for (const key of STAT_KEYS) {
      stats[key] = key === 'crit' || key === 'dodge' || key === 'critdmg' ? base[key] + pct[key] : base[key] * (1 + pct[key] / 100);
      if (SCALING.has(key)) stats[key] *= postMult;
    }
    stats.crit = Math.min(100, stats.crit); stats.dodge = Math.min(60, stats.dodge);
    const spec = MONSTERS[monster.type];
    const maxHp = Math.round(stats.hp);
    const hp = carriedHp[uid] === undefined ? maxHp : Math.min(maxHp, carriedHp[uid]!);
    if (hp <= 0) return [];
    // v0.7 roster and careers: back-row targeting, career taunt, Hoard's banked-gold bonus and in-battle career effects.
    const effects = careerEffects(monster);
    const career = careerBattle(effects);
    const v07: Partial<Combatant> = {
      ...(spec.targetsBack ? { targetsBack: true } : {}),
      ...(spec.special === 'hoard' ? { hoardPct: hoardPct(company.gold, hoardCapGold(company)) } : {}),
      ...(career ? { career } : {}),
    };
    return [{ id: uid, side: 'crew' as const, name: monster.name ?? monsterText(monster.type).name, kind: monster.type, slot, role: spec.role, attack: spec.attack, special: spec.special, taunt: spec.taunt || effects.some(e => e.kind === 'taunt') || undefined, stats, hp, ...(monster.look ? { look: monster.look } : {}), ...v07 }];
  }).map((u, slot) => ({ ...u, slot }));
}

// ---------- v0.7 roster & careers ----------
/**
 * Hoard: up to +50% damage from banked gold. v0.9 (docs/38, doc 34): full strength at 2 hours of the frontier dungeon's
 * raid income instead of a fixed 50,000 gold, so it scales with progress. Linear below that; whole percents.
 */
export const HOARD = { maxPct: 50, capHours: 2 } as const;
type HoardShape = Pick<CompanyState, 'dungeons'> & Partial<Pick<CompanyState, 'directors' | 'division' | 'divisions' | 'milestones'>>;
/**
 * v0.9.2 R-086 (VERA-08, Decision 1): the frontier Hoard measures against is the deepest the company has reached, not
 * only the active board: the active track at its division's difficulty, the parked Headquarters track, and the deepest
 * dungeon ever cleared (`bestCleared`, kept across buyouts) plus the one it opened. Before this it read 6,000 gold right
 * after a buyout and in every division (docs/38's intent was "the frontier").
 */
const frontierOf = (c: HoardShape) => {
  const active = c.dungeons.reduce((n, d) => Math.max(n, d.n), 1);
  const hq = (c.division && c.division !== 'hq' ? c.divisions?.hq ?? [] : []).reduce((n, d) => Math.max(n, d.n), 1);
  const best = bestCleared({ directors: [], ...c });
  return Math.max(difficultyOf(activeDivision(c), active), hq, best > 0 ? best + 1 : 1);
};
/** Gold banked at which Hoard reaches +50%. */
export const hoardCapGold = (c: HoardShape) => Math.max(1, Math.round(HOARD.capHours * raidIncomePerHour(frontierOf(c))));
export const hoardPct = (gold: number, cap: number) => Math.min(HOARD.maxPct, Math.max(0, Math.floor(HOARD.maxPct * gold / Math.max(1, cap))));
/** The in-battle part of a career path, or undefined when it has none. */
export function careerBattle(effects: CareerEffect[]): CareerBattle | undefined {
  if (!effects.length) return undefined;
  const out: CareerBattle = {};
  const num = (kind: CareerEffect['kind']) => effectSum(effects, kind);
  if (num('shield_start')) out.shieldStartPct = num('shield_start');
  if (num('ignore_def')) out.ignoreDefPct = num('ignore_def');
  if (num('skill_level')) out.skillLevel = num('skill_level');
  if (num('heal_pct')) out.healPct = num('heal_pct');
  if (num('lifesteal')) out.lifesteal = num('lifesteal');
  if (num('weaken_on_hit')) out.weakenOnHit = num('weaken_on_hit');
  if (num('splash')) out.splashPct = num('splash');
  if (effects.some(e => e.kind === 'poison_stack')) out.poisonStack = true;
  if (effects.some(e => e.kind === 'cleanse_once')) out.cleanseOnce = true;
  for (const e of effects) if (e.kind === 'enemy_stat_pct') for (const key of e.stats) out.enemyPct = { ...out.enemyPct, [key]: (out.enemyPct?.[key] ?? 0) + e.value };
  return Object.keys(out).length ? out : undefined;
}

/** Temp Agency: a temp fights at the crew's median level, with no gear and `TEMPS.strength` of a hire's scaling stats. */
export function tempLevel(company: CompanyState): number {
  const levels = company.monsters.map(m => m.level).sort((a, b) => a - b);
  return levels.length ? Math.max(1, levels[Math.floor((levels.length - 1) / 2)]!) : 1;
}
export const tempId = (n: number, key: string, i: number) => `temp:${n}:${key}:${i}`;
export const isTempId = (id: string) => id.startsWith('temp:');
/** Combatants for `count` temps at one post (`key`, post index `at` picks their types), after the post's monsters. */
export function buildTemps(company: CompanyState, n: number, key: string, at: number, count: number, cards: CardEffect[], carriedHp: Record<string, number>, postMult = 1): Combatant[] {
  const level = tempLevel(company);
  const out: Combatant[] = [];
  for (let i = 0; i < count; i++) {
    const type = TEMPS.types[(at + i) % TEMPS.types.length]!;
    const id = tempId(n, key, i);
    const [unit] = buildCrew({ ...company, monsters: [{ uid: id, type, level, xp: 0, gear: {} }] }, [id], cards, {}, postMult * TEMPS.strength);
    if (!unit) continue;
    // Strength scales attack and toughness, not speed or crit: temps act as often, they just hit softer.
    const maxHp = Math.round(unit.stats.hp);
    const hp = carriedHp[id] === undefined ? maxHp : Math.min(maxHp, carriedHp[id]!);
    if (hp <= 0) continue;
    out.push({ ...unit, name: `Temp ${monsterText(type).name}`, hp });
  }
  return out;
}
