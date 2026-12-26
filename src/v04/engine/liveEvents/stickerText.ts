/** Live events · sticker and Jackpot names for the eager board decor (screen readers). names.ts holds the full copy. */
import type { HeadlineId } from './calendar';
export const STICKER_TEXT: Record<HeadlineId, { sticker: string; jackpot: string }> = {
  shred_week: { sticker: 'Confidential bin', jackpot: 'The Big Bin' },
  office_party: { sticker: 'Party invite', jackpot: 'The Punch Bowl' },
  performance_review: { sticker: 'Receipt', jackpot: 'The Filing Cabinet' },
  budget_season: { sticker: 'Budget line', jackpot: 'The Discretionary Fund' },
  all_hands: { sticker: 'Agenda item', jackpot: 'The Podium' },
};
