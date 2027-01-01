/**
 * S5, M4 (DA-045, DESIGN §7.5): which tactics rule chose an action, in the words of S2's vocabulary (../stub.ts CONDITIONS /
 * TARGETS / ACTIONS). The Guild engine tags each action with `tactic: { index, action, target }` (index is the 1-based
 * rule that fired; 0 when none applied and the adventurer fell back to a basic attack); `withRuleTags` turns that into the
 * stage's `rule` tag, so the battle stage stays mode-agnostic.
 */
import { ACTIONS, TARGETS } from '../stub';
import type { StageBattle, StageEvent } from '../../../shift/ui/stage/types';
import type { Party } from '../types';

/** The engine's tag on an action (the Guild adapter's contract with the stage). */
export interface TacticTag { index: number; action: string; target: string }
export interface GuildStageEvent extends StageEvent { tactic?: TacticTag }
export interface GuildStageBattle extends Omit<StageBattle, 'events'> { events: GuildStageEvent[] }

/** "Rule 2: Greater Heal → Lowest ally"; "No rule applied: Basic attack → Nearest foe". */
export function ruleText(t: TacticTag): string {
  const act = ACTIONS[t.action] ?? t.action.replace(/_/g, ' '), tgt = TARGETS[t.target] ?? t.target.replace(/_/g, ' ');
  return t.index > 0 ? `Rule ${t.index}: ${act} → ${tgt}` : `No rule applied: ${act} → ${tgt}`;
}
/** The stage battle with each tagged action's rule in words (events without a tag pass through unchanged). */
export function withRuleTags(b: GuildStageBattle): StageBattle {
  return { ...b, events: b.events.map(e => (e.tactic ? { ...e, rule: { index: e.tactic.index, text: ruleText(e.tactic) } } : e)) };
}
/**
 * The order a party stands on the stage: the stage puts even places in front and odd ones behind, so a party's front row
 * goes to places 0 and 2 and its back row to 1 and 3 (empty places are skipped, the rest keep their rows).
 */
export function stageOrder(p: Party): string[] {
  const out: string[] = [];
  for (const i of [0, 1] as const) { if (p.front[i]) out.push(p.front[i]!); if (p.back[i]) out.push(p.back[i]!); }
  return out;
}
