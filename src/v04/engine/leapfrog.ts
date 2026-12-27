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

export const LEAPFROG = { slack: 1, levelsPerStep: 10 } as const;
export type LeapfrogShape = Partial<Pick<CompanyState, 'rivalLadder'>>;
export const leapfrogOn = () => featureOn('leapfrog') && featureOn('rivalLadder');
/** The heroes' step, or null before the first ladder trip (no cap yet). */
export const heroStep = (c: LeapfrogShape): number | null =>
  c.rivalLadder?.lfBase === undefined ? null : c.rivalLadder.lfBase + Math.floor((c.rivalLadder.best ?? 0) / LEAPFROG.levelsPerStep);
/** The dungeon whose E8 cap row the villains' monster level and crew grade follow; null while off or before the first trip. */
export function leapfrogDungeon(c: LeapfrogShape): number | null {
  const h = leapfrogOn() ? heroStep(c) : null;
  return h === null ? null : h + 1 + LEAPFROG.slack;
}
/** The rival ladder level that lifts the villains' caps to dungeon `n`'s row (the inverse of leapfrogDungeon). */
export const ladderLevelFor = (c: LeapfrogShape, n: number) => Math.max(0, n - 1 - LEAPFROG.slack - (c.rivalLadder?.lfBase ?? 0)) * LEAPFROG.levelsPerStep;
