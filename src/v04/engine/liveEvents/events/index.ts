/**
 * Live events, stream E3b: the rotation's mini-games, registered for the events core (doc 72 §4–§5.4).
 * `GAMES[id]` is the module; `gameFor(headline)` picks the week's game (the Vending Machine is the fallback for a
 * leftover ticket between events). Saved per-game state lives under the events slice as `games`.
 */
import { GAME_IDS, isObj, type GameId, type MiniGame } from './contract';
import { partyFloor, type PartyFloorState } from './partyFloor';
import { expenseReports, type ExpenseState } from './expenseReports';
import { budgetWheel, type WheelState } from './budgetWheel';
import { vending, type VendingState } from './vending';

export * from './contract';
export { partyFloor, PARTY_LOOP, PARTY_SPACE, PARTY_LAPS, lapPrizeFor } from './partyFloor';
export { expenseReports, RECEIPT, dealCard } from './expenseReports';
export { budgetWheel, WHEEL, SURPLUS_WHEEL, SURPLUS_TABLE } from './budgetWheel';
export { vending, freePullReady, dealReels, REELS, VENDING_INSTANCE } from './vending';
export * from './auditor';
export * from './casualFriday';
export * from './pettyCash';

export interface GamesState { party_floor?: PartyFloorState; expense_reports?: ExpenseState; budget_wheel?: WheelState; vending?: VendingState }

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const GAMES: Readonly<Record<GameId, MiniGame<any, any>>> = { party_floor: partyFloor, expense_reports: expenseReports, budget_wheel: budgetWheel, vending };

/** The mini-game a headline features; anything else (Shred Week is the core's Shredder, or no event) falls back to the Vending Machine. */
export function gameFor(headline: string | null | undefined): GameId {
  return (GAME_IDS.find((id) => id !== 'vending' && GAMES[id].headlines.includes(headline ?? '')) ?? 'vending');
}

export function repairGames(raw: unknown): GamesState | undefined {
  if (!isObj(raw)) return undefined;
  const out: GamesState = {};
  for (const id of GAME_IDS) { const s = GAMES[id].repair(raw[id]); if (s) (out as Record<string, unknown>)[id] = s; }
  return Object.keys(out).length ? out : undefined;
}
