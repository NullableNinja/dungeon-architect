import data from './artLibrary.json';
import type { BossGate, ThemeId, TileId, TrapId } from './types';

/**
 * Art wire (2026-12-23): runtime metadata for the Codex art stack, written by tools/process-v05-art.py from the
 * committed manifests (ui-kit, biome-library, gear-library, trap-library, portrait-library). Art only: nothing here
 * changes ids, saves or gameplay. Every field may be empty (a library not processed yet), so callers fall back.
 */
export type StageKind = 'battle' | `boss_${BossGate}`;
/** Floor band of a stage as fractions of its height (manifest estimates, `estimated: true`). */
export interface StageFloor { floorTop: number; floorHeight: number; estimated: boolean }
export interface ArtLibrary {
  ui: { ui: string[]; stat: string[]; rank: string[]; stamp: string[]; texture: string[]; chest: { id: string; baseline: number }[]; background: string[] };
  biome: { stages: Record<string, Partial<Record<StageKind, StageFloor>>>; tiles: Record<string, string[]>; boards: string[]; divisions: string[] };
  gear: { legacy: Record<string, string>; entries: Record<string, { slot: string; family: string; variant: number }> };
  traps: Record<string, { levels: { look: string; minLevel: number }[]; triggered: boolean }>;
  portraits: string[];
  /** v0.9 theme-library (docs/39): paper surfaces, singed edges, seals, stationery, tapes and the ember loop. */
  theme: Record<string, ThemeArt>;
  /** v0.9 WP-02: art-source/paper-kit emblems processed to ui/emblem-<id>.webp (red_tape, winded, goals ...). */
  paperKit: { emblems: string[] };
}
export interface ThemeArt { kind: 'surface' | 'edge' | 'seal' | 'stationery' | 'tape' | 'fx'; tile: 'xy' | 'x' | 'none'; alpha: boolean; width: number; height: number; frames?: number; fps?: number; loop?: boolean }
const EMPTY: ArtLibrary = {
  ui: { ui: [], stat: [], rank: [], stamp: [], texture: [], chest: [], background: [] },
  biome: { stages: {}, tiles: {}, boards: [], divisions: [] }, gear: { legacy: {}, entries: {} }, traps: {}, portraits: [], theme: {}, paperKit: { emblems: [] },
};
export const ART_LIBRARY: ArtLibrary = { ...EMPTY, ...(data as Partial<ArtLibrary>) };

/** A board/stage kit: one of the six dungeon themes or an Expansion Division (postal, kitchen). */
export type ArtKit = ThemeId | 'postal' | 'kitchen';
/** The kit a dungeon draws with: the active division's kit when it has one, else the dungeon's theme. */
export const artKit = (theme: string, division?: string | null): string =>
  division && division !== 'hq' && ART_LIBRARY.biome.divisions.includes(division) ? division : theme;

/** Legacy gear id -> gear-library icon id (families.json), or the id itself when it is a gear-library id; else null. */
export function gearArtId(defId: string): string | null {
  if (ART_LIBRARY.gear.legacy[defId]) return ART_LIBRARY.gear.legacy[defId]!;
  return ART_LIBRARY.gear.entries[defId] ? defId : null;
}

/** The trap-library resting look for a trap at a level: the highest look whose minLevel the level reaches. */
export function trapLook(trap: TrapId, level = 1): string | null {
  const t = ART_LIBRARY.traps[trap];
  if (!t || !t.levels.length) return null;
  let pick = t.levels[0]!.look;
  for (const l of t.levels) if (level >= l.minLevel) pick = l.look;
  return pick;
}

/** Floor band of a kit's stage, or null when the stage has no metadata. */
export const stageFloor = (kit: string, kind: StageKind): StageFloor | null => ART_LIBRARY.biome.stages[kit]?.[kind] ?? null;
/** Tile ids a kit's atlas covers (16 per kit: the ten tiles, three gates and three fillers). */
export const kitTiles = (kit: string): readonly string[] => ART_LIBRARY.biome.tiles[kit] ?? [];
export const kitHasTile = (kit: string, tile: TileId | BossGate | string) => kitTiles(kit).includes(tile);
