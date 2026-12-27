/**
 * Leapfrog caps (Tommy's "two sides", the lead's item 3, 2026-12-27): each side's progress lifts the other side's cap,
 * so neither can run far ahead. Behind `featureOn('leapfrog')` (off; Q2's sim sets it) and the rival ladder. A leaf:
 * caps.ts (in the entry bundle) reads the numbers here; the villains' step and the hero cap are in leapfrogHeroes.ts,
 * the text and the gauge in leapfrogView.ts (both lazy).
 *
 * - **Steps:** the villains' step is the deepest HQ dungeon ever cleared; the heroes' is the step the ladder started at
 *   (`rivalLadder.lfBase`, the villains' step when the first ladder trip was filed) + one per 10th ladder level cleared.
 *   Before the first trip nothing is capped, so a save deep in the dungeons is never trapped.
 * - **Villains:** monster levels and the crew / Tavern grade follow E8's cap row of dungeon (heroes' step + 1 + slack),
 *   so the villains may run one step ahead of the heroes and no further (Q2's guard: |villain − hero| ≤ 1).
 * - **Heroes:** a hero's level stops at 10 + 5 a dungeon cleared (leapfrogHeroes.ts, read by heroRoster.ts).
 */
import type { CompanyState } from './company';
import { featureOn } from './features';

/**
 * `monsterBase` + `monsterPerDungeon` × n: the villains' monster level cap at leapfrog dungeon n, fitted to real play
 * (Q2's 8 × 40 h study: the top monster runs at about 16 + 1.45 × the frontier, so the base carries a margin of 2; E8's
 * rows run 3–4× ahead and never bind). The hero step sizes (`stepsAt`) and `heroSlack` (how far the heroes may lead;
 * the villains' gate keeps `slack`) are tuned on Q2's leapfrog study (8 × 40 h; worklog 20261227-claude-v1-e9-046).
 */
export const LEAPFROG = { slack: 1, heroSlack: 2, levelsPerStep: 18, tenthSteps: 1, endFrom: 100, endEvery: 10, levelsPerStepLate: 1, classSteps: 3, monsterBase: 18, monsterPerDungeon: 1.45 };
export type LeapfrogShape = Partial<Pick<CompanyState, 'rivalLadder'>>;
export const leapfrogOn = () => featureOn('leapfrog') && featureOn('rivalLadder');
/**
 * Hero steps a best ladder level gives. Class 1: one every `levelsPerStep` levels, `tenthSteps` at every 10th (the CEO
 * trip), and one at every `endEvery` levels from `endFrom` (85 and 95: with the 10th levels, a step every 5th level from
 * level 80, the lead's margin for the hard end of the class). Then `classSteps` for clearing it (level 100), and one
 * every `levelsPerStepLate` after.
 */
export const stepsAt = (best: number) => {
  const L = LEAPFROG, end = best >= L.endFrom ? Math.floor((Math.min(best, 99) - L.endFrom) / L.endEvery) + 1 : 0;
  return best < 100 ? Math.floor(best / L.levelsPerStep) + L.tenthSteps * Math.floor(best / 10) + end
    : Math.floor(99 / L.levelsPerStep) + 9 * L.tenthSteps + end + L.classSteps + Math.floor((best - 100) / L.levelsPerStepLate);
};
/** The dungeon whose cap the villains' monster level and crew grade follow (heroes' step + 1 + slack); null while off or before the first trip. */
export function leapfrogDungeon(c: LeapfrogShape): number | null {
  const l = c.rivalLadder;
  return leapfrogOn() && l?.lfBase !== undefined ? l.lfBase + stepsAt(l.best) + 1 + LEAPFROG.slack : null;
}
/**
 * The lead's frontier gate (2026-12-27, "Market Research clearance"): clearing HQ dungeon `n` opens dungeon n + 1 only
 * while the heroes' step ≥ n − slack, so the villains never run more than slack + 1 steps ahead. Open dungeons stay
 * playable; leapfrogHeroes.ts `releaseExpansion` opens a held one once the heroes step (or the switch is off).
 */
export const expansionHeld = (c: LeapfrogShape, n: number) => { const d = leapfrogDungeon(c); return d !== null && d <= n; }; // heroes' step < n − slack
/** The villains' monster level cap at leapfrog dungeon `n` (before renewal stars). */
export const leapfrogMonsterLevel = (n: number) => Math.round(LEAPFROG.monsterBase + LEAPFROG.monsterPerDungeon * n);
