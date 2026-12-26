/**
 * Live events · player-facing names (doc 72 §4, draft copy for the narrative owner, D8). LANGUAGE §2: the Multiplier,
 * Red Tape, Brownie Points, Raffle Tickets, Swag Bags; "page", never "set" or "collection".
 */
import type { FlashId, HeadlineId } from './calendar';

export interface EventText { name: string; tagline: string; sticker: string; stickers: string; jackpot: string; game: string; finale: string }
export const EVENT_TEXT: Record<HeadlineId, EventText> = {
  shred_week: { name: 'Shred Week', tagline: 'Feed the Shredder. The auditors are coming Monday.', sticker: 'Confidential bin', stickers: 'Confidential bins', jackpot: 'The Big Bin', game: 'The Shredder', finale: 'The Big Shred' },
  office_party: { name: 'The Office Party', tagline: 'Attendance is mandatory. Fun is also mandatory.', sticker: 'Party invite', stickers: 'Party invites', jackpot: 'The Punch Bowl', game: 'The Party Floor', finale: 'The Raffle Draw' },
  performance_review: { name: 'Performance Review Season', tagline: 'The Auditor is walking your board. Catch him first.', sticker: 'Receipt', stickers: 'Receipts', jackpot: 'The Filing Cabinet', game: 'Expense Reports', finale: 'The Review Meeting' },
  budget_season: { name: 'Budget Season', tagline: 'Use it or lose it. (You never lose it.)', sticker: 'Budget line', stickers: 'Budget lines', jackpot: 'The Discretionary Fund', game: 'The Budget Wheel', finale: 'Budget Approved' },
  all_hands: { name: 'The All-Hands', tagline: 'Mandatory. Snacks will not be provided.', sticker: 'Agenda item', stickers: 'Agenda items', jackpot: 'The Podium', game: 'The Town Hall', finale: 'The Year in Review' },
};
export const FLASH_TEXT: Record<FlashId, { name: string; tagline: string }> = {
  fire_drill: { name: 'Fire Drill', tagline: 'Everyone to the corners.' },
  casual_friday: { name: 'Casual Friday', tagline: 'Dress code suspended. So is the Red Tape.' },
};
export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
export const hourText = (h: number) => `${String(h).padStart(2, '0')}:00`;
