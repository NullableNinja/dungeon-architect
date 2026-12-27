/**
 * Live events, stream E3b: the rotation's screens. The events hub (E3) opens `GAME_SCREENS[gameId]` (in the
 * hub's chunk) and passes `GameScreenProps`: tickets, R, and `onPlay`, which spends the ticket, applies the grants and
 * returns the engine's outcome.
 */
import type { GameId } from '../../../engine/liveEvents/events/contract';
// K1 bundle pass (2026-12-27): the four screens ride in the hub's own chunk (about 5 KB gzip together); four chunks of
// 1.3 KB each gzipped worse than one, and the hub is already lazy. GameRoom's Suspense stays harmless.
import PartyFloorGame from './PartyFloorGame';
import ExpenseReportsGame from './ExpenseReportsGame';
import BudgetWheelGame from './BudgetWheelGame';
import VendingGame from './VendingGame';

export const GAME_SCREENS = {
  party_floor: PartyFloorGame,
  expense_reports: ExpenseReportsGame,
  budget_wheel: BudgetWheelGame,
  vending: VendingGame,
} satisfies Record<GameId, unknown>;
export const GAME_TITLE: Readonly<Record<GameId, string>> = { party_floor: 'The Party Floor', expense_reports: 'Expense Reports', budget_wheel: 'The Budget Wheel', vending: 'The Vending Machine' };
export type { GameScreenProps, PlayOutcome } from './shared';
export { CasualFridayBanner } from './CasualFridayBanner';
export { EnvelopeReveal } from './EnvelopeReveal';
export { AuditorPawn, WriteUp } from './AuditorPawn';
export { GameRoom } from './GameRoom';
