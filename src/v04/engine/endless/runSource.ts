/**
 * v1.0 E2b (docs/78 §1.5, docs/71 §2): where the Endless run finds its board, its crew and its tier.
 *
 * This is the ONE seam between the run (E2b, `engine/endless/run*`) and the Endless Dungeon itself (E2: catalogue,
 * layouts, placement, the crew lock, the builder). E2's module has landed, so the run reads the Endless Dungeon:
 * the board is the player's own Endless floor plan (`endlessDungeon`, `n` = the tier), the crew is whoever is posted
 * there (`endlessCrew`, break room excluded, never temps), and the tier is the deepest cleared Headquarters dungeon.
 * The run's own state is `company.endless.farm` (E2's slice declares the field; this file reads and writes it).
 */
import type { CompanyState } from '../company';
import type { DungeonState } from '../dungeon';
import { ENDLESS, endlessDungeon, endlessOpen as e2Open, tierOf } from './state';
import { endlessCrew } from './lock';
import type { EndlessFarm } from './runState';

/** What a run needs from the Endless Dungeon. */
export interface RunSource {
  /** The board the parties walk: a normal DungeonState, drawn by BoardStage unchanged. */
  d: DungeonState;
  /** The monsters posted there (no temps); only they fight. */
  crew: string[];
  /** Tier k: the deepest cleared Headquarters dungeon. Parties and pay scale on it. */
  tier: number;
}

/** Opens at the Dungeon 3 clear (docs/71 §2.1). */
export const ENDLESS_OPENS_AT = ENDLESS.opensAt;
/** Tier k: the deepest cleared Headquarters dungeon (0 = none). Only clearing a real dungeon raises it (docs/71 §2.1). */
export const endlessTier = (c: CompanyState): number => tierOf(c);
/** Behind the `endless` switch (docs/78 §3.3), Headquarters, then the Dungeon 3 clear. */
export const endlessOpen = (c: CompanyState): boolean => e2Open(c);

/** The Endless board and its posted crew (null until the player opens the Endless Dungeon). */
export function runSource(c: CompanyState): RunSource | null {
  if (!endlessOpen(c)) return null;
  const d = endlessDungeon(c);
  if (!d) return null;
  const owned = new Set(c.monsters.map(m => m.uid));
  return { d, crew: endlessCrew(c).filter(uid => owned.has(uid)), tier: endlessTier(c) };
}

/** Read and write the run's own part of the slice (the only two places that know the path). */
export const farmOf = (c: CompanyState): EndlessFarm | undefined => c.endless?.farm;
export const withFarm = (c: CompanyState, farm: EndlessFarm): CompanyState => (c.endless ? { ...c, endless: { ...c.endless, farm } } : c);
