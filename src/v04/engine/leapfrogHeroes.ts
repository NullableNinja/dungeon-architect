/** Leapfrog caps, the heroes' side and the villains' step (leapfrog.ts has the rules). Lazy: the hero roster, the rival ladder and the gauge read it. */
import type { CompanyState } from './company';
import { bestCleared } from './milestones';
import { LEAPFROG, expansionHeld, leapfrogOn, stepsAt } from './leapfrog';
import { newDungeon } from './dungeon';
import { franchiseFee } from './franchise';

export const LEAPFROG_HEROES = { base: 10, perDungeon: 5 } as const;
/** The heroes' step (their start step + one a `levelsPerStep` ladder levels), or null before the first ladder trip. */
export const heroStep = (c: Pick<CompanyState, 'rivalLadder'>): number | null =>
  c.rivalLadder?.lfBase === undefined ? null : c.rivalLadder.lfBase + stepsAt(c.rivalLadder.best ?? 0);
/** The first ladder level that gives `s` hero steps (the inverse of stepsAt). */
export const levelForSteps = (s: number) => {
  const early = Math.floor(99 / LEAPFROG.levelsPerStep);
  return s <= early ? Math.max(0, s) * LEAPFROG.levelsPerStep : s <= early + LEAPFROG.classSteps ? 100 : 100 + (s - early - LEAPFROG.classSteps) * LEAPFROG.levelsPerStepLate;
};
/** The rival ladder level that lifts the villains' caps to dungeon `n`'s (the inverse of leapfrogDungeon). */
export const ladderLevelFor = (c: Pick<CompanyState, 'rivalLadder'>, n: number) => levelForSteps(n - 1 - LEAPFROG.slack - (c.rivalLadder?.lfBase ?? 0));
/** The villains' step: the deepest HQ dungeon ever cleared. */
export const villainStep = (c: Pick<CompanyState, 'dungeons' | 'directors' | 'division' | 'divisions' | 'milestones'>) => bestCleared(c);
/**
 * The highest rival ladder level the villains' step allows the heroes to hold (their step ≤ villains' + slack); Infinity
 * while off or before the first trip. The lead's lever (2026-12-27): the agent's power stops at the rival's power at
 * this level (rivalLadder.ts `ladderPowerOf`), so the company's growth alone cannot carry the heroes past the villains.
 */
export function ladderLevelCap(c: Pick<CompanyState, 'dungeons' | 'directors' | 'division' | 'divisions' | 'milestones' | 'rivalLadder'>): number {
  const base = c.rivalLadder?.lfBase;
  if (!leapfrogOn() || base === undefined) return Infinity;
  return Math.max(levelForSteps(1) - 1, levelForSteps(villainStep(c) + LEAPFROG.slack - base + 1) - 1);
}
/** A hero's level cap: 10 + 5 a dungeon cleared (Infinity while off). */
export const heroLevelCap = (c: Pick<CompanyState, 'dungeons' | 'directors' | 'division' | 'divisions' | 'milestones'>) =>
  (leapfrogOn() ? LEAPFROG_HEROES.base + LEAPFROG_HEROES.perDungeon * villainStep(c) : Infinity);

/**
 * The frontier gate's release: a cleared last HQ dungeon with no next one opens it once the heroes' step allows it
 * (leapfrog.ts `expansionHeld`), paying the franchise fee the raid would have. Called after every ladder trip filed; a
 * won raid at the held frontier opens it too (raid.ts), so a save never loses access when the switch is off.
 */
export function releaseExpansion(c: CompanyState): CompanyState {
  const onHq = !c.division || c.division === 'hq';
  const track = onHq ? c.dungeons : c.divisions?.hq;
  if (!track?.length) return c;
  const last = track.reduce((a, d) => (d.n > a.n ? d : a));
  if (!last.cleared || expansionHeld(c, last.n)) return c;
  const opened = newDungeon(c.seed, last.n + 1, last.lastClaim);
  const paid = { ...c, gold: c.gold - Math.min(c.gold, franchiseFee(opened.n)) };
  return onHq ? { ...paid, dungeons: [...c.dungeons, opened] } : { ...paid, divisions: { ...c.divisions, hq: [...track, opened] } };
}
/** The frontier gate holds the next HQ dungeon right now (Q2's `gated`). */
export function expansionOnHold(c: CompanyState): boolean {
  const track = !c.division || c.division === 'hq' ? c.dungeons : c.divisions?.hq ?? [];
  const last = track.reduce<CompanyState['dungeons'][number] | null>((a, d) => (!a || d.n > a.n ? d : a), null);
  return !!last?.cleared && expansionHeld(c, last.n);
}
