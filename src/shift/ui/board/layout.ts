/**
 * M1 board scene (docs/99), pure helpers: board units to world pixels, the camera frame, the production tile art for each
 * tile type, and the tile copy. No DOM; the React scene (Board.tsx) and the tests both use these.
 */
import type { BoardDef, TileType } from '../../engine/types';
import { TUNING } from '../../engine/shift';

/** World pixels per board unit (one tile). */
export const UNIT = 96;
/** A tile slab's side, world px (the gap between slabs shows the stitched path). */
export const TILE = 76;
/** Margin of backdrop around the board, world px. */
export const MARGIN = UNIT * 1.25;

export interface Pt { x: number; y: number }
export interface World { w: number; h: number; at: (id: string) => Pt }

/** Board units to world px: each node's centre, the world's size. */
export function worldOf(b: BoardDef): World {
  const xs = b.nodes.map(n => n.x), ys = b.nodes.map(n => n.y);
  const minX = Math.min(...xs), minY = Math.min(...ys);
  const pos = new Map(b.nodes.map(n => [n.id, { x: MARGIN + (n.x - minX) * UNIT + UNIT / 2, y: MARGIN + (n.y - minY) * UNIT + UNIT / 2 }]));
  return {
    w: MARGIN * 2 + (Math.max(...xs) - minX + 1) * UNIT,
    h: MARGIN * 2 + (Math.max(...ys) - minY + 1) * UNIT,
    at: id => pos.get(id) ?? { x: 0, y: 0 },
  };
}

export interface Camera { zoom: number; x: number; y: number }
/** How many tiles across the follow camera shows (a readable crew on a phone). */
export const FOLLOW_TILES = 4.6;
export const ZOOM_MIN = 0.45, ZOOM_MAX = 1.6;

/** The follow camera: the crew's tile in the middle, about FOLLOW_TILES across, kept inside the world where it can be. */
export function followCamera(world: World, view: { w: number; h: number }, at: Pt): Camera {
  const zoom = clamp(view.w / (UNIT * FOLLOW_TILES), ZOOM_MIN, ZOOM_MAX);
  return { zoom, x: keepIn(at.x, world.w, view.w / zoom), y: keepIn(at.y, world.h, view.h / zoom) };
}

/**
 * The fork camera: every point (the crew's tile and both landings) in frame with `pad` px of screen around them, no
 * closer than the follow zoom. `reserve` keeps screen px free at the top and bottom (the one decision's banner).
 * `minZoom`: how far out it may go (the road's forks go further: their tags stay full size on the view).
 */
export function fitCamera(world: World, view: { w: number; h: number }, pts: Pt[], pad = 56, reserve = { top: 0, bottom: 0 }, minZoom = ZOOM_MIN): Camera {
  const l = Math.min(...pts.map(p => p.x)) - TILE / 2, r = Math.max(...pts.map(p => p.x)) + TILE / 2;
  const t = Math.min(...pts.map(p => p.y)) - TILE / 2, b = Math.max(...pts.map(p => p.y)) + TILE / 2;
  const vw = Math.max(1, view.w - pad * 2), vh = Math.max(1, view.h - pad * 2 - reserve.top - reserve.bottom);
  const follow = clamp(view.w / (UNIT * FOLLOW_TILES), ZOOM_MIN, ZOOM_MAX);
  const zoom = clamp(Math.min(vw / (r - l), vh / (b - t), follow), minZoom, ZOOM_MAX);
  const cy = (t + b) / 2 - (reserve.top - reserve.bottom) / 2 / zoom; // the free band's middle
  return { zoom, x: (l + r) / 2, y: cy };
}

/** The plane's CSS transform for a camera in a view (world point `cam.x/y` at the view's centre). */
export const planeTransform = (cam: Camera, view: { w: number; h: number }) =>
  `translate(${r2(view.w / 2 - cam.x * cam.zoom)}px, ${r2(view.h / 2 - cam.y * cam.zoom)}px) scale(${r3(cam.zoom)})`;

/** Where a world point lands on screen under a camera (for hit boxes and tests). */
export const toScreen = (cam: Camera, view: { w: number; h: number }, p: Pt): Pt =>
  ({ x: view.w / 2 + (p.x - cam.x) * cam.zoom, y: view.h / 2 + (p.y - cam.y) * cam.zoom });

/** The production board-kit stop art for each tile type (src/v04 art: art-source/v05 board kits). */
export const TILE_ART: Record<TileType, string> = {
  gate: 'start', path: 'corridor', treasure: 'vault', raid: 'minion_room', sanctuary: 'shrine', mutation: 'card_shrine', camp: 'campfire', trap: 'trap',
};

/** Tile names and what landing there does, in the player's words (copy; ids stay stable). */
export const TILE_NAME: Record<TileType, string> = {
  gate: 'The gate', path: 'Path', treasure: 'Treasure', raid: 'Raid', sanctuary: 'Sanctuary', mutation: 'Mutation', camp: 'Camp', trap: 'Trap',
};
export function tileEffect(t: TileType, lap: number): string {
  switch (t) {
    case 'gate': return 'The invasion';
    case 'treasure': return `+${TUNING.treasureGold(lap)} Gold · +${TUNING.treasureOre} ore`;
    case 'raid': return 'A short fight';
    case 'sanctuary': return `Heal ${Math.round(TUNING.sanctuaryPct * 100)}% · revive`;
    case 'mutation': return 'Pick a perk';
    case 'camp': return 'An ally, or rest';
    case 'trap': return 'Charges your next fight';
    default: return 'Nothing here';
  }
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
/** A camera centre on one axis: inside the world when the world is wider than the view, else the world's middle. */
const keepIn = (c: number, world: number, span: number) => (world <= span ? world / 2 : clamp(c, span / 2, world - span / 2));
const r2 = (n: number) => Math.round(n * 100) / 100, r3 = (n: number) => Math.round(n * 1000) / 1000;
