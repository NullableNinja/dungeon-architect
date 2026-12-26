/**
 * Live events, stream E3b: the rotation's screens. The events hub (E3) opens `GAME_SCREENS[gameId]` (lazy, one chunk
 * per game) and passes `GameScreenProps`: tickets, R, and `onPlay`, which spends the ticket, applies the grants and
 * returns the engine's outcome.
 */
import { lazy } from 'react';
import type { GameId } from '../../../engine/liveEvents/events/contract';

export const GAME_SCREENS = {
  party_floor: lazy(() => import('./PartyFloorGame')),
  expense_reports: lazy(() => import('./ExpenseReportsGame')),
  budget_wheel: lazy(() => import('./BudgetWheelGame')),
  vending: lazy(() => import('./VendingGame')),
} satisfies Record<GameId, unknown>;
export const GAME_TITLE: Readonly<Record<GameId, string>> = { party_floor: 'The Party Floor', expense_reports: 'Expense Reports', budget_wheel: 'The Budget Wheel', vending: 'The Vending Machine' };
export type { GameScreenProps, PlayOutcome } from './shared';
export { CasualFridayBanner } from './CasualFridayBanner';
export { EnvelopeReveal } from './EnvelopeReveal';
export { AuditorPawn, WriteUp } from './AuditorPawn';
export { GameRoom } from './GameRoom';
