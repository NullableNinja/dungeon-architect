/**
 * S5, M1 (docs/99): the battle stage's input contract. H1's adapter over production `simulateBattle` produces this; it is
 * production's BattleResult shape plus two optional per-event fields the stage needs and production events lack.
 */
import type { BattleEvent, BattleResult } from '../../../v04/engine/battle';
import type { MutationId } from '../../engine/types';

export interface StageEvent extends BattleEvent {
  /** Energy 0–100 of every unit (order of `units`) after this event. Absent: the bars hold their last value. */
  energy?: number[];
  /** Set on the event a shift mutation caused, e.g. { id: 'retaliate', text: 'Retaliate −12' }: the stage flashes it. */
  mutation?: { id: MutationId; text: string };
}
export interface StageBattle {
  units: BattleResult['units'];
  events: StageEvent[];
  winner: 'crew' | 'enemy';
}
export type StageUnit = StageBattle['units'][number];
