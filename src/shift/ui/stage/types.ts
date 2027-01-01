/**
 * S5, M1 (docs/99): the battle stage's input contract. H1's adapter over production `simulateBattle` produces this; it is
 * production's BattleResult shape plus optional per-event fields the stage needs and production events lack (energy, and
 * the rule behind an event: a Defense mutation, an Expedition gift, the resurrection or a job ultimate).
 */
import type { BattleEvent, BattleResult } from '../../../v04/engine/battle';
import type { MutationId } from '../../engine/types';

export interface StageEvent extends BattleEvent {
  /** Energy 0–100 of every unit (order of `units`) after this event. Absent: the bars hold their last value. */
  energy?: number[];
  /** Set on the event a shift mutation caused, e.g. { id: 'retaliate', text: 'Retaliate −12' }: the stage flashes it. */
  mutation?: { id: MutationId; text: string };
  /** Expedition (M2): the run gift behind an event, e.g. { id: 'arc_jump', text: 'Arc Jump −12' }; id 'rescue' is the
   *  free resurrection (the stage plays "Back on your feet!"). */
  gift?: { id: string; text: string };
  /** Expedition (M2): the job ultimate firing at 100 energy, e.g. { job: 'stormcaller', name: 'Thunderhead', text: 'Thunderhead −64' }. */
  ultimate?: { job: string; name: string; text: string };
  /** Guild (M4): on an action, the tactics rule that chose it (DA-045), e.g. { index: 2, text: 'Rule 2: Greater Heal → Lowest ally' };
   *  index 0 when no rule applied (the basic attack). The stage shows it beside the actor while it acts. */
  rule?: { index: number; text: string };
}
export interface StageBattle {
  units: BattleResult['units'];
  events: StageEvent[];
  winner: 'crew' | 'enemy';
}
export type StageUnit = StageBattle['units'][number];
