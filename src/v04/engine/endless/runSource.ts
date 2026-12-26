/**
 * v1.0 E2b (docs/78 §1.5, docs/71 §2): where the Endless run finds its board, its crew and its tier.
 *
 * This is the ONE seam between the run (E2b, `engine/endless/run*`) and the Endless Dungeon itself (E2: catalogue,
 * layouts, placement, the crew lock, the builder). Until E2's module lands, the placeholder below stands in: the board
 * is the deepest Headquarters dungeon with a crew in its boss rooms (today's Overtime board), its crew is whoever is
 * posted there, and the tier is the deepest cleared Headquarters dungeon. When E2 lands, only this file changes.
 */
import type { CompanyState } from '../company';
import type { DungeonState } from '../dungeon';
import { stationedIn } from '../dungeon';
import { activeDivision } from '../divisions';
import { BOSS_GATES } from '../types';
import { featureOn } from '../features';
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

/**
 * The Endless slice (docs/78 §3.2: an optional slice; absent = never started). E2 owns the slice and its other fields;
 * E2b owns `farm`. PLACEHOLDER until E2's state module lands: then E2's declaration replaces this one.
 */
export interface EndlessSlice { farm?: EndlessFarm }
declare module '../company' {
  interface CompanyState {
    /** v1.0 E2/E2b: the Endless Dungeon (optional; absent = never opened). */
    endless?: EndlessSlice;
  }
}

/** Opens at the Dungeon 3 clear (docs/71 §2.1). */
export const ENDLESS_OPENS_AT = 3;

const hqTrack = (c: CompanyState): DungeonState[] => (activeDivision(c) === 'hq' ? c.dungeons : c.divisions?.hq ?? []);
/** Tier k: the deepest cleared Headquarters dungeon (0 = none). Only clearing a real dungeon raises it (docs/71 §2.1). */
export const endlessTier = (c: CompanyState): number => hqTrack(c).filter(d => d.cleared).reduce((n, d) => Math.max(n, d.n), 0);
/** Behind the `endless` switch (docs/78 §3.3), then the Dungeon 3 clear. */
export const endlessOpen = (c: CompanyState): boolean => featureOn('endless') && endlessTier(c) >= ENDLESS_OPENS_AT;

const staffed = (c: CompanyState, d: DungeonState) => BOSS_GATES.some(g => d.bosses[g].some(uid => c.monsters.some(m => m.uid === uid)));

/** PLACEHOLDER: the board and crew (E2 replaces this with the Endless Dungeon's own board and posted crew). */
export function runSource(c: CompanyState): RunSource | null {
  if (!endlessOpen(c) || activeDivision(c) !== 'hq') return null;
  const d = [...c.dungeons].reverse().find(x => staffed(c, x));
  if (!d) return null;
  return { d, crew: stationedIn(d).filter(uid => c.monsters.some(m => m.uid === uid)), tier: endlessTier(c) };
}

/** Read and write the run's own part of the slice (the only two places that know the path). */
export const farmOf = (c: CompanyState): EndlessFarm | undefined => c.endless?.farm;
export const withFarm = (c: CompanyState, farm: EndlessFarm): CompanyState => ({ ...c, endless: { ...(c.endless ?? {}), farm } });
