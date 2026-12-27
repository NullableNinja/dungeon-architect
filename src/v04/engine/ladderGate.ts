/**
 * S5, building levels (docs/92; the lead via E9, 2026-12-27): the Tavern's level gates the rival ladder. A leaf: it reads
 * H1's `ladderClassesOpen` (engine/buildings, already in the entry through unlocks) and nothing of the ladder engine, so
 * the Farm credit (rivalLadderFarm, a leaf) and the Site Visit engine can both ask it. With `buildingLevels` off every
 * classification is open, so nothing changes.
 */
import type { CompanyState } from './company';
import { ladderClassesOpen } from './buildings';

/** Levels per classification (engine/rivalLadder LADDER.perClass; tests/v1-ladder-gate.test.ts keeps them equal). */
export const LADDER_PER_CLASS = 100;
/** The classification (0-based) of a ladder level. */
export const classOfLevel = (level: number): number => Math.floor((Math.max(1, Math.floor(level)) - 1) / LADDER_PER_CLASS);
/** The Tavern level that opens classification `k`: Lv 2 opens 1–2, Lv 3 3–5, Lv 4 6–8, Lv 5 9–10 (H1's table). */
export const tavernLevelFor = (k: number): number => (k < 2 ? 2 : k < 5 ? 3 : k < 8 ? 4 : 5);
/** Whether the Tavern has opened ladder level `level`. */
export const ladderLevelOpen = (c: CompanyState, level: number): boolean => classOfLevel(level) < ladderClassesOpen(c);
/** "Opens at Tavern Lv N" while the Tavern hasn't opened `level`, else null. */
export const ladderGateLine = (c: CompanyState, level: number): string | null =>
  (ladderLevelOpen(c, level) ? null : `Opens at Tavern Lv ${tavernLevelFor(classOfLevel(level))}`);
