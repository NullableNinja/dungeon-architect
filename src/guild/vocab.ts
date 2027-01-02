/**
 * H1 fh-h1-022: the Guild's tactics vocabulary in S2's ids (src/guild/ui/stub.ts CONDITIONS / TARGETS / ACTIONS, plus
 * `execute`), shared by the views bridge and the combat adapter's stage tags. The thresholds are fixed: an ally below
 * 30%, two allies below 60%, a foe below 25%, my HP below 30%.
 */
import type { ActionId, Condition, Rule, TargetRule } from './engine/types';
import type { TacticRule } from './ui/types';

export const CONDITIONS: Record<string, Condition> = {
  always: { t: 'always' }, ally_down: { t: 'allyDown' }, ally_low: { t: 'allyHpBelow', pct: 30 }, allies_hurt: { t: 'alliesBelow', count: 2, pct: 60 },
  // The lead's ruling (S2 b035a6d62): any harmful status, then each one (production's five, and Ink Blot).
  ally_status: { t: 'allyHasStatus', status: 'any' }, ally_poison: { t: 'allyHasStatus', status: 'poison' }, ally_burn: { t: 'allyHasStatus', status: 'burn' },
  ally_bleed: { t: 'allyHasStatus', status: 'bleed' }, ally_shock: { t: 'allyHasStatus', status: 'shock' }, ally_freeze: { t: 'allyHasStatus', status: 'freeze' },
  ally_ink: { t: 'allyHasStatus', status: 'ink_blot' }, boss: { t: 'bossPresent' }, foe_healer: { t: 'enemyRole', role: 'healer' },
  foe_weak: { t: 'enemyHpBelow', pct: 25 }, self_low: { t: 'selfHpBelow', pct: 30 },
};
export const TARGETS: Record<string, TargetRule> = {
  self: 'self', ally_low: 'lowestAlly', ally_down: 'downAlly', ally_ink: 'statusAlly', ally_status: 'statusAlly', party: 'party', foe_weak: 'weakestEnemy',
  foe_healer: 'healerEnemy', foe_boss: 'boss', foe_any: 'frontEnemy', foes: 'allEnemies',
};
export const ACTIONS: Record<string, ActionId> = {
  attack: 'attack', heal: 'greater_heal', group_heal: 'group_heal', revive: 'revive', cleanse: 'cleanse', bless: 'blessing',
  strike: 'strike', guard: 'guard', ultimate: 'ultimate', execute: 'execute',
};
const invert = <T extends string>(m: Record<string, T>) => Object.fromEntries(Object.entries(m).map(([k, v]) => [v, k])) as Record<T, string>;
export const ACTION_ID = invert(ACTIONS) as Record<ActionId, string>;
/** Two ids map to statusAlly (ally_ink kept for old rules); it reads back as ally_status, listed last so the inversion picks it. */
export const TARGET_ID = invert(TARGETS) as Record<TargetRule, string>;
const conditionId = (c: Condition): string | undefined => {
  if (c.t === 'bossPresent') return 'boss'; // "and the party isn't blessed" reads as the boss chip
  return Object.entries(CONDITIONS).find(([, v]) => JSON.stringify(v) === JSON.stringify(c))?.[0];
};

/** A view rule as an engine rule, or null when any id is unknown (it is skipped). */
export function toRule(v: TacticRule): Rule | null {
  const when = CONDITIONS[v.condition], target = TARGETS[v.target], action = ACTIONS[v.action];
  if (!when || !target || !action) return null;
  return { when, target, action, ...(v.enabled ? {} : { off: true }) };
}
/** An engine rule as a view rule. */
export function fromRule(r: Rule, id: string): TacticRule {
  return { id, condition: conditionId(r.when) ?? 'always', target: TARGET_ID[r.target] ?? 'foe_any', action: ACTION_ID[r.action] ?? 'attack', enabled: !r.off };
}
