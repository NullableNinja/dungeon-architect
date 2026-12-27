/** Leapfrog caps, the heroes' side and the villains' step (leapfrog.ts has the rules). Lazy: the hero roster, the rival ladder and the gauge read it. */
import type { CompanyState } from './company';
import { bestCleared } from './milestones';
import { leapfrogOn } from './leapfrog';

export const LEAPFROG_HEROES = { base: 10, perDungeon: 5 } as const;
/** The villains' step: the deepest HQ dungeon ever cleared. */
export const villainStep = (c: Pick<CompanyState, 'dungeons' | 'directors' | 'division' | 'divisions' | 'milestones'>) => bestCleared(c);
/** A hero's level cap: 10 + 5 a dungeon cleared (Infinity while off). */
export const heroLevelCap = (c: Pick<CompanyState, 'dungeons' | 'directors' | 'division' | 'divisions' | 'milestones'>) =>
  (leapfrogOn() ? LEAPFROG_HEROES.base + LEAPFROG_HEROES.perDungeon * villainStep(c) : Infinity);
