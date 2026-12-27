/**
 * S5, building levels (docs/92; the lead via E9, 2026-12-27): the Tavern's level gates the rival ladder. A leaf: it reads
 * H1's `ladderClassesOpen` (engine/buildings, already in the entry through unlocks) and nothing of the ladder engine, so
 * the Farm credit (rivalLadderFarm, a leaf), the Site Visit engine and the Tavern's UI all ask it. With `buildingLevels` off
 * every classification is open, so nothing changes; with it on, progress already earned stays open (the lead's ruling).
 */
import type { CompanyState } from './company';
import { ladderClassesOpen } from './buildings';

/** Levels per classification (engine/rivalLadder LADDER.perClass; tests/v1-ladder-gate.test.ts keeps them equal). */
export const LADDER_PER_CLASS = 100;
/** The classification (0-based) of a ladder level. */
export const classOfLevel = (level: number): number => Math.floor((Math.max(1, Math.floor(level)) - 1) / LADDER_PER_CLASS);
/** The Tavern level that opens classification `k`: Lv 2 opens 1–2, Lv 3 3–5, Lv 4 6–8, Lv 5 9–10 (H1's table). */
export const tavernLevelFor = (k: number): number => (k < 2 ? 2 : k < 5 ? 3 : k < 8 ? 4 : 5);
/**
 * Classifications open (0–10): the Tavern's (H1's ladderClassesOpen), but never fewer than the player has reached. The
 * lead's ruling (2026-12-27): earned progress is never locked, so no migration: a best in classification k (0-based)
 * keeps classes 0…k open, levels and Farm alike. A best on a class's last level (400) opens that class, not the next.
 */
export function ladderOpenClasses(c: CompanyState): number {
  const best = Math.max(0, Math.floor(c.rivalLadder?.best ?? 0));
  return Math.min(10, Math.max(ladderClassesOpen(c), best > 0 ? classOfLevel(Math.min(best, 10 * LADDER_PER_CLASS)) + 1 : 0));
}
/** Whether ladder level `level` is open (the Tavern's classes, or ones already reached). */
export const ladderLevelOpen = (c: CompanyState, level: number): boolean => classOfLevel(level) < ladderOpenClasses(c);
/** "Opens at Tavern Lv N" while the Tavern hasn't opened `level`, else null. */
export const ladderGateLine = (c: CompanyState, level: number): string | null =>
  (ladderLevelOpen(c, level) ? null : `Opens at Tavern Lv ${tavernLevelFor(classOfLevel(level))}`);
