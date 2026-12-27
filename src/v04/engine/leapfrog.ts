/**
 * Leapfrog caps (Tommy's "two sides", the lead's item 3, 2026-12-27): each side's progress lifts the other side's cap,
 * so neither can run far ahead. Behind `featureOn('leapfrog')` (off; Q2's sim sets it) and the rival ladder. A leaf:
 * caps.ts and raid.ts (in the entry bundle) read the few numbers here. The heroes' step is stored on the save as the
 * dungeon it opens (`rivalLadder.lfAt`, written by leapfrogSteps.ts when a ladder trip is filed), so the step rules, their
 * knobs and the text stay lazy (leapfrogSteps.ts, leapfrogHeroes.ts, leapfrogView.ts).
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

/** The villains' monster level cap at leapfrog dungeon n: base + perDungeon × n (fitted to real play; Q2's study, 8 × 40 h). */
export const LEAPFROG_MONSTER = { base: 18, perDungeon: 1.45 };
export type LeapfrogShape = Partial<Pick<CompanyState, 'rivalLadder'>>;
export const leapfrogOn = () => featureOn('leapfrog') && featureOn('rivalLadder');
/** The dungeon whose cap the villains' monster level and crew grade follow (heroes' step + 1 + slack, stored); null while off or before the first trip. */
export const leapfrogDungeon = (c: LeapfrogShape): number | null => (leapfrogOn() && c.rivalLadder?.lfAt !== undefined ? c.rivalLadder.lfAt : null);
/**
 * The lead's frontier gate (2026-12-27, "Market Research clearance"): clearing HQ dungeon `n` opens dungeon n + 1 only
 * while the heroes' step ≥ n − slack, so the villains never run more than slack + 1 steps ahead. Open dungeons stay
 * playable; leapfrogHeroes.ts `releaseExpansion` opens a held one once the heroes step (or the switch is off).
 */
export const expansionHeld = (c: LeapfrogShape, n: number) => { const d = leapfrogDungeon(c); return d !== null && d <= n; }; // heroes' step < n − slack
/** The villains' monster level cap at leapfrog dungeon `n` (before renewal stars). */
export const leapfrogMonsterLevel = (n: number) => Math.round(LEAPFROG_MONSTER.base + LEAPFROG_MONSTER.perDungeon * n);
