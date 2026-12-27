/**
 * Leapfrog caps, the read side (the lead's item 3): the tug-of-war gauge for the Head Office, the GO line for H1, and
 * Q2's sim contract. The numbers live in the leaf leapfrog.ts; this module reads the hero roster and E8's caps, so keep
 * it out of the entry bundle (import it from lazy UI). Everything is "nothing capped" while the switch is off.
 */
import type { CompanyState } from './company';
import { capFor } from './caps';
import { MONSTER_RARITIES, type MonsterRarity } from './types';
import { leapfrogDungeon, leapfrogOn } from './leapfrog';
import { LEAPFROG } from './leapfrogSteps';
import { LEAPFROG_HEROES, expansionOnHold, heroLevelCap, heroStep, ladderLevelCap, ladderLevelFor, levelForSteps, villainStep } from './leapfrogHeroes';
import { heroCapped, heroLevel } from './heroRoster';

export type Leader = 'villains' | 'heroes' | 'even';
/** Each side's progress in cap steps: villains = deepest dungeon cleared; heroes = their start step + 10th ladder levels. */
export function capSteps(c: CompanyState): { villain: number; hero: number } {
  const villain = villainStep(c);
  return { villain, hero: heroStep(c) ?? villain };
}
/** Who is ahead on the gauge (even before the first ladder trip). */
export function leader(c: CompanyState): Leader {
  const s = capSteps(c);
  return s.villain > s.hero ? 'villains' : s.hero > s.villain ? 'heroes' : 'even';
}
/** A monster held at the leapfrog level cap (the heroes' step is what lifts it). */
const atCap = (c: CompanyState, lv: number) => c.monsters.some(m => m.level >= lv + 25 * Math.max(0, Math.floor(m.renewals ?? 0)));
/** Which side is held by a cap right now. */
/** The frontier gate holds the next HQ dungeon (Q2's study reads this directly). */
export const gated = (c: CompanyState): boolean => leapfrogOn() && expansionOnHold(c);
/** The rival ladder level that grants the Market Research clearance a held expansion waits for (null: none held). */
export function clearanceLevel(c: CompanyState): number | null {
  if (!gated(c)) return null;
  // The next dungeon opens at hero step ≥ villains' − slack: the first ladder level that reaches it.
  return levelForSteps(villainStep(c) - LEAPFROG.slack - (c.rivalLadder?.lfBase ?? 0));
}
export function capped(c: CompanyState): { heroes: boolean; monsters: boolean; expansion: boolean } {
  if (!leapfrogOn()) return { heroes: false, monsters: false, expansion: false };
  const lf = leapfrogDungeon(c);
  const monsters = lf !== null && capFor(c, 'monsterLevel') < Infinity && atCap(c, capFor(c, 'monsterLevel'));
  // Heroes are held when a hero is at its level cap, or the ladder is at the top level the villains allow.
  const ladderHeld = (c.rivalLadder?.best ?? 0) >= ladderLevelCap(c);
  return { heroes: ladderHeld || (c.siteVisits?.roster ?? []).some(a => heroCapped(c, a.card)), monsters, expansion: gated(c) };
}
export interface SideCaps {
  /** A hero's level cap (Infinity while off). */
  heroCap: number;
  /** The monster level cap before renewal stars, and the top crew grade, with E8's caps and leapfrog together (Infinity / undefined: none). */
  monsterCap: number; rarityCap: MonsterRarity | undefined;
  leading: Leader; steps: { villain: number; hero: number }; capped: { heroes: boolean; monsters: boolean; expansion: boolean };
  /** One line naming what lifts a cap that holds a side, or null. */
  line: string | null;
}
/** The gauge, the caps and the GO line in one read (the lead's contract: `sideCaps(c)`). */
export function sideCaps(c: CompanyState): SideCaps {
  const steps = capSteps(c), held = capped(c), heroCap = heroLevelCap(c), monsterCap = capFor(c, 'monsterLevel');
  const lf = leapfrogDungeon(c);
  const level = clearanceLevel(c);
  const line = level !== null ? `Expansion on hold: clear rival level ${level} for Market Research`
    : held.monsters && lf !== null
    ? `Monsters are held at level ${monsterCap}: reach rival ladder level ${ladderLevelFor(c, lf + 1)} to raise it`
    : held.heroes ? `Heroes are held at level ${heroCap}: clear Dungeon ${steps.villain + 1} to raise it` : null;
  return { heroCap, monsterCap, rarityCap: MONSTER_RARITIES[capFor(c, 'crewGrade')], leading: leader(c), steps, capped: held, line };
}
/** For Q2's driver: whether this hero can still train (false at the leapfrog cap). */
export const heroCanTrain = (c: CompanyState, card: string) => !heroCapped(c, card);
export { LEAPFROG, LEAPFROG_HEROES, heroLevel };
