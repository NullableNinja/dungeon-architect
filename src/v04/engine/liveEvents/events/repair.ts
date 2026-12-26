/**
 * Live events, stream E3b: the shape and repair of `liveEvents.games` (the rotation games' own state). Kept apart from
 * `play.ts` so the core's `repairLiveEvents` can call it without importing the play glue.
 */
import { isObj } from './contract';
import { repairCasualFriday, type CasualFridayState } from './casualFriday';
import { repairGames as repairGameStates, type GamesState } from './index';

export interface RotationState extends GamesState { casual_friday?: CasualFridayState }
declare module '../state' {
  interface LiveEventsState {
    /** Stream E3b: the rotation games' own state (optional; absent = never played). */
    games?: RotationState;
  }
}
/** Repair of `liveEvents.games`: good game state and Casual Friday kept, junk dropped; absent stays absent. */
export function repairGames(raw: unknown): RotationState | undefined {
  const base: RotationState = repairGameStates(raw) ?? {};
  const cf = isObj(raw) ? repairCasualFriday(raw.casual_friday) : undefined;
  if (cf) base.casual_friday = cf;
  return Object.keys(base).length ? base : undefined;
}
