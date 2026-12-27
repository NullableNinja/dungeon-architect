/**
 * Leapfrog's step rules (leapfrog.ts has the overview), lazy: the rival ladder, the hero roster and the gauge read them.
 * The heroes' step is stored on the save as the dungeon it opens (`rivalLadder.lfAt`), so the entry bundle reads one
 * number. The knobs are tuned on Q2's leapfrog study (8 × 40 h, 36/36 green; worklog 20261227-claude-v1-e9-046).
 */
import type { CompanyState } from './company';

/**
 * `slack`: how far the villains may lead (the gate). `heroSlack`: how far the heroes may lead. Class 1: a hero step
 * every `levelsPerStep` levels, `tenthSteps` at every 10th, and one every `endEvery` from `endFrom` (100: none). Then
 * `classSteps` for clearing it (level 100), and one every `levelsPerStepLate` after.
 */
export const LEAPFROG = { slack: 1, heroSlack: 2, levelsPerStep: 18, tenthSteps: 1, endFrom: 100, endEvery: 10, levelsPerStepLate: 1, classSteps: 3 };
/** Hero steps a best ladder level gives. */
export const stepsAt = (best: number) => {
  const L = LEAPFROG, end = best >= L.endFrom ? Math.floor((Math.min(best, 99) - L.endFrom) / L.endEvery) + 1 : 0;
  return best < 100 ? Math.floor(best / L.levelsPerStep) + L.tenthSteps * Math.floor(best / 10) + end
    : Math.floor(99 / L.levelsPerStep) + 9 * L.tenthSteps + end + L.classSteps + Math.floor((best - 100) / L.levelsPerStepLate);
};
/** The dungeon the heroes' step opens for the villains: start step + steps + 1 + slack. */
export const leapfrogAt = (lfBase: number, best: number) => lfBase + stepsAt(best) + 1 + LEAPFROG.slack;
/** Store `lfAt` from the ladder's start step and best (a no-op before the first trip). */
export function stampLeapfrog<C extends Pick<CompanyState, 'rivalLadder'>>(c: C): C {
  const l = c.rivalLadder;
  if (!l || l.lfBase === undefined) return c;
  const lfAt = leapfrogAt(l.lfBase, l.best);
  return l.lfAt === lfAt ? c : { ...c, rivalLadder: { ...l, lfAt } };
}
