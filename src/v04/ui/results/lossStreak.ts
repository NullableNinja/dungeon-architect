// The statement's loss counter and the Auto-continue limits, in a module of their own so the Quarterly Statement
// (results/Statement.tsx) can load as a lazy chunk (bundle budget, lead 2026-12-26) while DungeonsScreen and the tests
// keep importing these at once. Statement.tsx re-exports them unchanged.

/** Losses in a row after which Auto-continue stops and invites hand play (v1.0 UX pass 2: 2, with the hand-play invite). */
export const AUTO_LOSS_LIMIT = 2;
/** Seconds the Next raid bar takes to fill under Auto-continue (the countdown it replaces). */
export const AUTO_NEXT_SECONDS = 4;
let lossStreak = 0;
const noted = new Set<string>();
/** Count consecutive losses as outcomes are shown (exported for tests). */
export function noteOutcome(won: boolean, key: string, seen: Set<string> = noted): number {
  if (seen.has(key)) return lossStreak;
  seen.add(key);
  lossStreak = won ? 0 : lossStreak + 1;
  return lossStreak;
}
