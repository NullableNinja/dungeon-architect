/**
 * E5 placeholders for the economy-v2 selectors (doc 78 E1, `engine/progression.ts`, not landed yet).
 *
 * The Store's prices and caps read the frontier only through these three functions, so swapping them for E1's
 * selectors is one edit here. Until then they read today's tables:
 *  - `frontierRaidGold`: the frontier's first-raid prize pot (`raidPot(n, 1, false)`), what one won frontier raid pays
 *    before bonuses;
 *  - `frontierSoulsPerWin`: a full party of four downed at the frontier (`RAID.soulsPerHero × 1.25^(n−1) × 4`);
 *  - `frontierGrade`: the best rarity the frontier has unlocked. Doc 73 §9 has one fixed point, Mythic at D11; below it,
 *    everything up to Legendary, as today. Absurd is merge-only and never drops from a chest or a contract.
 * A leaf of the engine: no imports from treasury, roster or dungeon (they import the Store rules).
 */
import { RAID, raidPot } from '../data05';
import { RARITY_IDS, type Rarity } from '../types';
import type { CompanyState } from '../company';

/** The newest dungeon opened (the same rule as `treasury.chestFrontier`). */
export const storeFrontier = (c: Pick<CompanyState, 'dungeons'>) => c.dungeons.reduce((n, d) => Math.max(n, d.n), 1);
/** Placeholder heroes in a frontier party (the v0.5 board's full party). */
export const PLACEHOLDER_PARTY = 4;
/** Doc 73 §9: Mythic unlocks at Dungeon 11. */
export const MYTHIC_FROM_DUNGEON = 11;

export const frontierRaidGold = (n: number) => Math.max(1, raidPot(Math.max(1, Math.floor(n)), 1, false));
export const frontierSoulsPerWin = (n: number) =>
  Math.max(1, Math.round(PLACEHOLDER_PARTY * RAID.soulsPerHero * RAID.soulsDungeonGrowth ** (Math.max(1, Math.floor(n)) - 1)));
export const frontierGrade = (n: number): Rarity => (n >= MYTHIC_FROM_DUNGEON ? 'mythic' : 'legendary');
/** Rarity `r` capped at grade `cap` (by RARITY_IDS order). */
export const capRarity = (r: Rarity, cap: Rarity): Rarity => (RARITY_IDS.indexOf(r) > RARITY_IDS.indexOf(cap) ? cap : r);
