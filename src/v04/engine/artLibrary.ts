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
/** Docs 56/57 battle scene as processed: one of a kit's places for a fight kind, in variant order, with its floor band. */
export interface StageVariantMeta extends StageFloor { place: string }
/** A scene with its stages/ file id: `<kit>-<kind>` for variant 1 (the old single-stage name), else `<kit>-<kind>-v<n>`. */
export interface StageVariant extends StageVariantMeta { file: string; variant: number }
export interface ArtLibrary {
  ui: { ui: string[]; stat: string[]; rank: string[]; stamp: string[]; texture: string[]; chest: { id: string; baseline: number }[]; background: string[];
    /** Doc 60 section 1 extras (ui/<id>.webp): class glyphs, tickets, rank badges, the star chest, the raider, the certificate, supervisor busts. */
    redesign?: string[] };
  biome: { stages: Record<string, Partial<Record<StageKind, StageFloor>>>; tiles: Record<string, string[]>; boards: string[]; divisions: string[];
    /** Docs 56/57: the battle scenes per kit and kind, in variant order (absent or one = the single-stage path). */
    variants?: Record<string, Partial<Record<StageKind, StageVariantMeta[]>>> };
  gear: { legacy: Record<string, string>; entries: Record<string, { slot: string; family: string; variant: number }> };
  traps: Record<string, { levels: { look: string; minLevel: number }[]; triggered: boolean }>;
  portraits: string[];
  /** v0.9 theme-library (docs/39): paper surfaces, singed edges, seals, stationery, tapes and the ember loop. */
  theme: Record<string, ThemeArt>;
  /** v0.9 WP-02: art-source/paper-kit emblems processed to ui/emblem-<id>.webp (red_tape, winded, goals ...). */
  paperKit: { emblems: string[] };
  /** Docs 53/57: board kit piece ids by kit (boardkit/<id>.webp), for the board renderer; kinds and sizes: board-library. */
  boardKit?: Record<string, string[]>;
  /** Doc 59: the Town's pieces (town/<id>-base.webp ...) with their 2x canvas, lit overlay box and animated part boxes. */
  town?: Record<string, TownPiece>;
  /** Portrait stages (PS1+, art-source/biome-library/portrait): stages/portrait/<biome>-<panel>.webp, 1170×1560, with the floor row and the walk panels' sign plate. */
  portraitStages?: Record<string, Partial<Record<PortraitPanel, PortraitStage>>>;
}
/** A portrait stage panel: four walk rooms that tile in any order, the secret room and the CEO's office. */
export type PortraitPanel = 'walk_1' | 'walk_2' | 'walk_3' | 'walk_4' | 'secret' | 'ceo';
/** A portrait panel's canvas, its floor row (characters stand on it) and its blank sign plate (a box, walk panels and the CEO's office). */
export interface PortraitStage { w: number; h: number; floorY: number; plate?: { x: number; y: number; w: number; h: number } }
/** A box on a Town piece's 2x canvas. */
export interface TownBox { x: number; y: number; w: number; h: number }
export interface TownPiece {
  w: number; h: number; baked?: boolean; /** first row of the art (the sign hangs here) */ top?: number; lit?: TownBox; parts?: Record<string, TownBox & { frames: number }>;
  /** Town repaint (S1-S3, manifest v2): the painted emblem banner or shield, and the doorway (the light pool goes under it). */
  emblem?: TownBox; door?: TownBox;
}
export interface ThemeArt { kind: 'surface' | 'edge' | 'seal' | 'stationery' | 'tape' | 'fx'; tile: 'xy' | 'x' | 'none'; alpha: boolean; width: number; height: number; frames?: number; fps?: number; loop?: boolean }
const EMPTY: ArtLibrary = {
  ui: { ui: [], stat: [], rank: [], stamp: [], texture: [], chest: [], background: [] },
  biome: { stages: {}, tiles: {}, boards: [], divisions: [] }, gear: { legacy: {}, entries: {} }, traps: {}, portraits: [], theme: {}, paperKit: { emblems: [] },
};
export const ART_LIBRARY: ArtLibrary = { ...EMPTY, ...(data as Partial<ArtLibrary>) };
/**
 * A1 (bundle size, 2026-12-28): resolves once the whole library is in ART_LIBRARY. A build keeps only the parts the entry
 * chunk's code reads (scripts/art-library-split.mjs EAGER) and loads the rest, the Site Visit's portrait stages among
 * them, as a small chunk; dev and tests import the whole file, so this is already true there. A screen that reads a
 * lazy part (`portraitStage`) awaits it before it renders.
 */
export const loadArtLibrary = (): Promise<void> => Promise.resolve();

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

/** A biome's portrait panel metadata, or null until its batch lands (callers fall back to the 960×640 stages). */
export const portraitStage = (biome: string, panel: PortraitPanel): PortraitStage | null => ART_LIBRARY.portraitStages?.[biome]?.[panel] ?? null;
/** Floor band of a kit's stage, or null when the stage has no metadata. */
export const stageFloor = (kit: string, kind: StageKind): StageFloor | null => ART_LIBRARY.biome.stages[kit]?.[kind] ?? null;
/** Tile ids a kit's atlas covers (16 per kit: the ten tiles, three gates and three fillers). */
export const kitTiles = (kit: string): readonly string[] => ART_LIBRARY.biome.tiles[kit] ?? [];
export const kitHasTile = (kit: string, tile: TileId | BossGate | string) => kitTiles(kit).includes(tile);

// ---------- docs 56/57: battle scene variants (queue items 14 and 15) ----------
/** FNV-1a 32-bit: a stable string hash (same value in every browser, build and save). */
function hash32(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
/**
 * Which of `count` scenes a fight shows: a pure function of the dungeon number and, for a room fight, its tile index.
 * The same room always gets the same scene (reloads, saves, replays), and a dungeon's offset is its own, so Basement II
 * does not repeat Basement's rooms. Room fights step one variant per tile, so rooms within three tiles of each other on
 * the route never share a scene. Boss gates pick by dungeon number per kind. Nothing here touches the battle or its RNG.
 */
export function sceneVariant(count: number, kind: StageKind, dungeon: number, tile?: number): number {
  if (!(count > 1)) return 0;
  const base = hash32(`scene:${Math.floor(dungeon)}:${kind}`) % count;
  const step = kind === 'battle' && tile !== undefined && Number.isFinite(tile) ? Math.max(0, Math.floor(tile)) : 0;
  return (base + step) % count;
}
/** The scenes a kit has for a fight kind (empty when the kit has no variants: callers keep the single-stage path). */
export const stageVariants = (kit: string, kind: StageKind): readonly StageVariant[] =>
  (ART_LIBRARY.biome.variants?.[kit]?.[kind] ?? []).map((v, i) => ({ ...v, variant: i + 1, file: i ? `${kit}-${kind}-v${i + 1}` : `${kit}-${kind}` }));
/** The scene for a fight in dungeon `dungeon` (room fights also by `tile`), or null without variants. */
export function stageVariantFor(kit: string, kind: StageKind, dungeon: number, tile?: number): StageVariant | null {
  const list = stageVariants(kit, kind);
  return list.length ? list[sceneVariant(list.length, kind, dungeon, tile)]! : null;
}
