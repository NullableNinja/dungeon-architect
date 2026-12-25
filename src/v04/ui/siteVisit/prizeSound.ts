// Competitor Analysis v2, P6 (Tommy's Petty Cash prize games): the sound hooks the games call. Each is a no-op stub until
// ChatGPT's sound pack 2 lands; then point each id at its cue in src/v04/ui/sound.ts. Ids are stable.
export const PRIZE_SFX_IDS = ['envelope_flip', 'reel_spin', 'reel_stop', 'jackpot', 'jam'] as const;
export type PrizeSfx = typeof PRIZE_SFX_IDS[number];
/** The hook table: a no-op per id for now. */
export const PRIZE_SFX: Record<PrizeSfx, () => void> = { envelope_flip: () => {}, reel_spin: () => {}, reel_stop: () => {}, jackpot: () => {}, jam: () => {} };
export const playPrize = (id: PrizeSfx) => { PRIZE_SFX[id](); };
