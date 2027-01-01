/**
 * v0.12 board redesign (docs/53, Tommy's decisions §7.1; change 20261225-claude-board-build-001): the Board Stage.
 *
 * Same props as FloorPlan, so the raid HUD can change around it. Settings › Board picks the renderer:
 * - Classic: today's flat FloorPlan (also every edit mode: the Remodel editor keeps the flat plan).
 * - Diorama (default), by shape family:
 *   - loop family (ring, loop, twin loops, spokes): A's tilted papercraft model, the camera following the party;
 *   - run family (long run, braids, switchbacks, lanes): B's road climbing the floor, the camera leading up it, a
 *     progress rail beside it and the Heart's door at the end.
 *
 * Performance (docs/53 §5.5): ONE tilted 3D plane (floor, walkway and slabs, never re-rendered while the camera moves)
 * and a flat 2D overlay of stand-ups and tap targets placed by projecting plane points through the same camera in JS.
 * Nothing nests in preserve-3d and nothing carries a CSS filter. Transforms are written only while something moves.
 *
 * Accessibility: every slot is a button (or a named group) in the flat overlay, named exactly as FloorPlan names it,
 * at least 48 px whatever the perspective; tile kinds read by stand-up, marker shape and the long-press tooltip before
 * colour; reduced motion cuts the camera instead of gliding and drops the hop arc and the landing ring.
 *
 * Board kit art (docs/53 §8, change 20261225-claude-boardkit-001; the seam is ./kitArt.ts): the board draws its dungeon's
 * kit (its stored theme, or the active division's) when that kit is in the build: the tiled floor, a slab under every
 * stop by topology (junction, bridge, worn, plain) and walkway slabs between stops, Postal and Kitchen stops from their
 * own stop sheet, the three boss-room façades, the landmark, biome props and floor decals, the shared kit (signposts at
 * forks, the lift car or a lantern at the start, the stand base under the party and every monster, the step coin), and
 * the blueprint fog over unseen stops when a board asks for it (`fog`). Floor, slabs and decals live in the one plane
 * (painted once); stand-ups are flat overlay elements as before. A frame budget drops props and decals for the rest of
 * the mount on a device that cannot keep up while the board moves (kitArt.ts FrameBudget).
 */
import type { HopKind, TokenFrame } from './tokenMotion';
import { Suspense, lazy, memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent as RMouseEvent, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { featureOn } from '../../engine/features'; // A1 trueScale (preview)
import { CONTENT05, tileText, trapText } from '../../engine/content05';
import { capacity, layoutOf, tempsAt } from '../../engine/dungeon';
import { roomName } from '../../engine/content07';
import { branchLabel, roomSpots, shapeFamily, type BoardLayout } from '../../engine/board';
import type { BossGate } from '../../engine/types';
import { activeDivision } from '../../engine/divisions';
import { BoardTileIcon, CharacterSprite, MonsterSprite, TrapIcon, boardBackgroundUrl, bossRoomUrl, dungeonKit, kitTileUrl } from '../art05';
import { GlyphTag, TileTip, categoryOf, tileInfo, useTileTips } from '../boardLegibility';
import { FloorPlan, type FloorPlanProps } from '../FloorPlan';
import { prefersReducedMotion } from '../juice/motion';
import { useBoardPref } from './boardPref';
import { useScreenLoads } from '../lazyScreens';
import { FrameBudget, WALK_SLAB, boardKitArt, dressBoard } from './kitArt';
import './board.css';
import '../system/boardLayers.css'; // S2: the badge band over the characters (LAYER)

const GATE_LABEL: Record<BossGate, string> = { mini: 'Mini-boss', mid: 'Mid-boss', final: 'Final boss' };
const GATE_INDEX: Record<BossGate, number> = { mini: 0, mid: 1, final: 2 };

/**
 * FloorPlan's props, plus two Board Stage options:
 * - `fog`: a reveal radius in steps (docs/53 C, for event and endless boards): stops farther than this from the party
 *   lie under the blueprint fog, their stand-ups hidden and their names "Unseen stop". Raids in your own dungeon pass none.
 * - `dock`: something another team mounts on the board (Package D's dice), laid over the board's bottom edge. The board
 *   only places it; the component stays theirs.
 */
export type BoardStageProps = FloorPlanProps & { fog?: number; dock?: ReactNode } & BoardStaffProps & BoardChoiceProps;
/**
 * S2 × S7 (docs/96, the calm raid): a decision made on the board. While `choices` is set (a Red Tape pause), each listed
 * tile is the button (named by its `label`), with its short `tag` drawn beside it, and the rest of the board steps back.
 * `forkTags` adds a landing tag under a fork's corridor names ("Fight · 2 crew").
 */
export interface BoardChoiceProps { choices?: { tile: number; tag: string; label: string }[]; onChoice?: (tile: number) => void; forkTags?: Record<number, string>;
  /** The lead (one focus at a time): the die or the party is moving. Callouts, tile tags and stickers step back; only the walked path is lit. */
  moving?: boolean;
  /** S2, redesign C (docs/98 rule 4, "one label at a time"): while the party moves, the one label on the board is where
   *  they land ("Lands here · Hop 3", the place, its line); the next room's plate steps back to its crown meanwhile. */
  landing?: { tile: number; kicker: string; title: string; line?: string } | null }
/**
 * Staffing on the Dungeons board (Package A prototypes 03/04, change 20261225-claude-dungeons-first-001). The board only
 * places these; the staffing layer that owns them lives in ../dungeons/:
 * - every post's tap target carries `data-post` (the engine's postKey: `room:<tile>`, `boss:<gate>`), so a drag layer can
 *   measure posts as drop targets;
 * - `postDecor(key)` draws inside a post's tap target (the guards' faces, a fit badge while carrying);
 * - `postNote(key)` ends a post's accessible name (what dropping the carried monster there would do);
 * - while `holdPan()` is true (a monster is being carried) a finger moving on the board does not pan the camera.
 */
export interface BoardStaffProps { postDecor?: (key: string) => ReactNode; postNote?: (key: string) => string | null; holdPan?: () => boolean;
  /** v1.0 E3 live events: drawn inside every stop's tap target on the overlay (event stickers); the stage's art is untouched. */
  tileDecor?: (tile: number) => ReactNode;
  /** v1.0 E2 (S2 seam): the board flipped left to right (an Endless layout variant). World positions only: no art is mirrored. */
  mirrored?: boolean }
/**
 * The board: Classic (FloorPlan) or the Diorama by shape family.
 *
 * Perf (C10, docs/65 B20, change 20261225-claude-perf-001): the board is a memo boundary. Its parent (the raid screen)
 * re-renders on every step of a turn (the dice, each hop, a popup) and on every company change, while the board's own
 * inputs change far less often. `boardPropsEqual` compares what the board draws from: the company minus the two keys
 * every raid step rewrites (`raid`, which the board takes through its own props, and `lastActive`, the act stamp),
 * small props by value, and the event callbacks by presence only: the board always calls the latest ones, through
 * `latest`. `postDecor` and `postNote` are called while rendering, so they count by identity (see `boardPropsEqual`).
 */
export function BoardStage(props: BoardStageProps) {
  const latest = useRef(props);
  useLayoutEffect(() => { latest.current = props; });
  const calls = useMemo(() => ({
    onChoose: (n: number) => latest.current.onChoose?.(n),
    onTile: (t: { tile: number }) => latest.current.onTile?.(t),
    onBossRoom: (g: BossGate) => latest.current.onBossRoom?.(g),
    holdPan: () => latest.current.holdPan?.() ?? false,
    onChoice: (t: number) => latest.current.onChoice?.(t),
  }), []);
  return <BoardStageMemo {...props} onChoose={props.onChoose && calls.onChoose} onTile={props.onTile && calls.onTile} onBossRoom={props.onBossRoom && calls.onBossRoom} holdPan={props.holdPan && calls.holdPan} onChoice={props.onChoice && calls.onChoice} />;
}
const BoardStageMemo = memo(function BoardStageView({ fog, dock, ...props }: BoardStageProps) {
  const pref = useBoardPref();
  useScreenLoads(); // a chunk that arrives (art, a screen) still redraws the board, as it redraws the app
  if (pref === 'classic' || props.edit) return dock ? <><FloorPlan {...props} />{dock}</> : <FloorPlan {...props} />;
  return <Diorama {...props} fog={fog} dock={dock} />;
}, boardPropsEqual);

/** A stable number per function (0 for none): the overlay cache keys elements a render-time callback draws into on it. */
const fnIds = new WeakMap<object, number>();
let nextFnId = 1;
function fnId(f: unknown): number {
  if (typeof f !== 'function') return 0;
  let id = fnIds.get(f); if (id === undefined) { id = nextFnId++; fnIds.set(f, id); }
  return id;
}
/** Company keys a raid step rewrites that the board never reads from `company` (it gets the raid through its props). */
const STEP_ONLY_KEYS = new Set(['raid', 'lastActive']);
/** Value equality a few levels deep (Maps, arrays, plain objects); anything else by identity. */
function sameValue(a: unknown, b: unknown, depth: number): boolean {
  if (Object.is(a, b)) return true;
  if (depth <= 0 || typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (a instanceof Map || b instanceof Map) {
    if (!(a instanceof Map && b instanceof Map) || a.size !== b.size) return false;
    for (const [k, v] of a) if (!b.has(k) || !sameValue(v, b.get(k), depth - 1)) return false;
    return true;
  }
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!(Array.isArray(a) && Array.isArray(b)) || a.length !== b.length) return false;
    return a.every((v, i) => sameValue(v, b[i], depth - 1));
  }
  if (Object.getPrototypeOf(a) !== Object.prototype || Object.getPrototypeOf(b) !== Object.prototype) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every(k => Object.prototype.hasOwnProperty.call(b, k) && sameValue((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], depth - 1));
}
/** Exported for the tests. */
export function boardPropsEqual(prev: BoardStageProps, next: BoardStageProps): boolean {
  const keys = new Set([...Object.keys(prev), ...Object.keys(next)]) as Set<keyof BoardStageProps>;
  for (const k of keys) {
    const a = prev[k], b = next[k];
    if (k === 'company') {
      if (a === b) continue;
      const ca = a as unknown as Record<string, unknown>, cb = b as unknown as Record<string, unknown>;
      const ck = new Set([...Object.keys(ca), ...Object.keys(cb)]);
      for (const c of ck) if (!STEP_ONLY_KEYS.has(c) && ca[c] !== cb[c]) return false;
    } else if (k === 'postDecor' || k === 'postNote' || k === 'tileDecor') {
      if (a !== b) return false; // called while rendering: a new function may draw something new
    } else if (typeof a === 'function' || typeof b === 'function') {
      if (typeof a !== typeof b) return false;
    } else if (k === 'd' || k === 'edit' || k === 'dock') {
      if (a !== b) return false;
    } else if (!sameValue(a, b, 3)) return false;
  }
  return true;
}

// ---------- camera maths (exported for the tests) ----------
/** World pixels per board unit (a board is 1 unit wide). */
export const UNIT = 720;
/** A stop slab's side, world px. */
export const STOP = 84;
export interface Camera { tilt: number; persp: number; zoom: number; cx: number; cy: number; tx: number; ty: number }
export interface Family { tilt: number; persp: number; fit: number; anchorY: number; lead: number; minZoom: number; maxZoom: number }
/** A: the tilted model. B: a lower tilt and a camera that leads up the road. `fit`: world px across the viewport. */
export const FAMILY: Record<'loop' | 'run', Family> = {
  loop: { tilt: 46, persp: 1100, fit: 560, anchorY: 0.56, lead: 0, minZoom: 0.42, maxZoom: 1.1 },
  run: { tilt: 42, persp: 1100, fit: 600, anchorY: 0.62, lead: -100, minZoom: 0.42, maxZoom: 1.1 },
};
/** Where world point (wx, wy) lands on screen, and its scale there (perspective: near rows bigger, far rows smaller). */
export function project(c: Camera, wx: number, wy: number): { x: number; y: number; k: number; z: number } {
  const t = (c.tilt * Math.PI) / 180;
  const u = c.zoom * (wx - c.tx), v = c.zoom * (wy - c.ty);
  const z = v * Math.sin(t);
  const k = c.persp / Math.max(1, c.persp - z);
  return { x: c.cx + u * k, y: c.cy + v * Math.cos(t) * k, k, z };
}
/** The CSS that puts the plane under camera `c` (the same matrix `project` applies). */
// S2 s2-086 (Q3: a near-row stop's centre hit-tested to the stage, the stop not in elementsFromPoint at all): the
// perspective is the plane's own (about its camera point, as `project` has it), not the stage's. A stage with
// `perspective` put the plane and the flat overlay in one 3D hit-test, where the floor's near rows stood in front.
export const planeTransform = (c: Camera) => `translate(${r2(c.cx)}px, ${r2(c.cy)}px) perspective(${c.persp}px) rotateX(${c.tilt}deg) scale(${r3(c.zoom)}) translate(${r2(-c.tx)}px, ${r2(-c.ty)}px)`;
const r2 = (x: number) => Math.round(x * 100) / 100, r3 = (x: number) => Math.round(x * 1000) / 1000;
/** Every stop is at least this big as a tap target (px), whatever the perspective does to its slab. */
export const TAP_MIN = 48;
/** A boss room's name plate is about this tall with its guards' faces (px); a pinned plate keeps this much room. */
export const PLATE_H = 78;
/** The board's top band (its corner button or chips, about 48 px plus margins): a plate the top edge would cut sits under it. */
export const PLATE_TOP = 56;
/**
 * Far rows of a dense board (change 20261225-claude-dungeons-first-001): the perspective packs far stops closer than
 * TAP_MIN on screen (about 35 px on the 20 h save's Basement III), so their tap boxes must overlap to stay 44 px and up,
 * and a tap in the overlap went to whichever box was drawn on top. Now a pointer tap goes to the stop whose centre is
 * nearest among the boxes under it (the drag layer already drops this way). Boxes, art and keyboard focus are unchanged.
 * Returns the index of the box to tap, or -1 when none is under the point.
 */
export function nearestTap(x: number, y: number, boxes: readonly { left: number; top: number; width: number; height: number }[]): number {
  let best = -1, bestD = Infinity;
  boxes.forEach((b, i) => {
    if (x < b.left || x > b.left + b.width || y < b.top || y > b.top + b.height) return;
    const d = Math.hypot(x - (b.left + b.width / 2), y - (b.top + b.height / 2));
    if (d < bestD) { best = i; bestD = d; }
  });
  return best;
}
/** The over layer's click capture: re-aim a pointer tap that landed in an overlap at the nearest stop. */
function aimTap(e: RMouseEvent<HTMLDivElement>) {
  if (e.detail === 0) return; // keyboard (Enter / Space) or a programmatic click: the focused stop is the one meant
  const hit = (e.target as Element).closest<HTMLElement>('button.bs-tap');
  if (!hit) return;
  const taps = [...e.currentTarget.querySelectorAll<HTMLElement>('button.bs-tap')].filter(el => el.style.opacity !== '0' && !(el as HTMLButtonElement).disabled);
  const i = nearestTap(e.clientX, e.clientY, taps.map(el => el.getBoundingClientRect()));
  const to = i >= 0 ? taps[i]! : hit;
  if (to === hit) return;
  e.preventDefault(); e.stopPropagation();
  to.click();
}

/**
 * Raid room (change 20261225-claude-raidroom-001): the whole-board camera. Same tilt and anchor as the family's camera,
 * centred on the board and zoomed out until every stop, the stand-ups over the far row and the near row fit inside the
 * viewport with `pad` px to spare. The fit is searched (the perspective makes near rows wider than far ones), never
 * past the family's closest zoom.
 */
export function overviewCamera(world: { w: number; h: number }, view: { w: number; h: number }, F: Pick<Family, 'tilt' | 'persp' | 'anchorY' | 'maxZoom'>, pad = 12): { zoom: number; tx: number; ty: number } {
  const top = -OVERVIEW_ABOVE, bottom = world.h + OVERVIEW_BELOW, tx = world.w / 2;
  const camAt = (zoom: number, ty: number): Camera => ({ tilt: F.tilt, persp: F.persp, zoom, cx: view.w / 2, cy: view.h * F.anchorY, tx, ty });
  // For a zoom, the target row that centres the board vertically (projected y falls as ty grows).
  const centre = (zoom: number) => {
    let lo = -world.h, hi = world.h * 2;
    for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2, c = camAt(zoom, mid); if ((project(c, tx, top).y + project(c, tx, bottom).y) / 2 > view.h / 2) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  };
  const fits = (zoom: number) => {
    const ty = centre(zoom), c = camAt(zoom, ty);
    const a = project(c, 0, top), b = project(c, 0, bottom), e = project(c, world.w, bottom);
    if (F.persp - b.z < 160) return null;
    return b.y - a.y <= view.h - 2 * pad && e.x - b.x <= view.w - 2 * pad ? ty : null;
  };
  let lo = 0.05, hi = F.maxZoom;
  if (fits(hi) !== null) return { zoom: hi, tx, ty: fits(hi)! };
  for (let k = 0; k < 30; k++) { const mid = (lo + hi) / 2; if (fits(mid) !== null) lo = mid; else hi = mid; }
  return { zoom: lo, tx, ty: fits(lo) ?? centre(lo) };
}
/** World px kept above the far row (the stand-ups rise over it) and below the near row (the boss rooms' name plates). */
const OVERVIEW_ABOVE = 120, OVERVIEW_BELOW = 70;
/** The fill and follow cameras keep only the slab's lip below the near row (the plates settle inside the board, settlePlates). */
const FOLLOW_BELOW = 24;
/** The closest the fill camera zooms (a tall stage): past the family's follow zoom, short of the near row reaching the lens. */
export const FILL_MAX_ZOOM = 1.8;
/**
 * The lead (S7's calm captures: the D2 board drew in the top 60% of a 600 px stage): the board camera fills its stage.
 * The follow camera zooms to the stage's width (`view.w / F.fit`). When the whole board at that zoom is shorter than the
 * stage, the height binds instead: zoom until the board (its stand-ups and plates included) fills the height, and hold it
 * centred vertically. The party is then always in view vertically, and the camera follows it across. Returns null while
 * the width binds (the board is taller than the stage), where the follow camera is unchanged.
 */
export function fillCamera(world: { w: number; h: number }, view: { w: number; h: number }, F: Pick<Family, 'tilt' | 'persp' | 'anchorY' | 'fit' | 'minZoom' | 'maxZoom'>, pad = 4): { zoom: number; ty: number } | null {
  const top = -OVERVIEW_ABOVE, bottom = world.h + FOLLOW_BELOW, tx = world.w / 2; // the near edge to the stage's bottom (s2-062)
  const camAt = (zoom: number, ty: number): Camera => ({ tilt: F.tilt, persp: F.persp, zoom, cx: view.w / 2, cy: view.h * F.anchorY, tx, ty });
  const centre = (zoom: number) => {
    let lo = -world.h, hi = world.h * 2;
    for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2, c = camAt(zoom, mid); if ((project(c, tx, top).y + project(c, tx, bottom).y) / 2 > view.h / 2) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  };
  const span = (zoom: number) => { const ty = centre(zoom), c = camAt(zoom, ty), a = project(c, tx, top), b = project(c, tx, bottom); return F.persp - b.z < 160 ? Infinity : b.y - a.y; };
  const want = view.h - 2 * pad;
  const zoomW = Math.max(F.minZoom, Math.min(F.maxZoom, view.w / F.fit));
  if (!(view.w > 0 && view.h > 0) || span(zoomW) >= want) return null;
  let lo = zoomW, hi = FILL_MAX_ZOOM;
  if (span(hi) < want) return { zoom: hi, ty: centre(hi) };
  for (let k = 0; k < 30; k++) { const mid = (lo + hi) / 2; if (span(mid) < want) lo = mid; else hi = mid; }
  return { zoom: lo, ty: centre(lo) };
}

/**
 * The lead (camera fit: the raid board left the bottom ~35% of its stage empty): how far the follow camera may look, by
 * projection. Following the party to the near row put the board's front edge mid-stage. `hi` is the furthest down it may
 * look with the near edge (plus `below`, the slab's lip) still at the stage's bottom; `lo` the furthest up with the far
 * row's stand-ups (`above`) still at its top. When the whole board is shorter than the stage (and fillCamera, with its
 * wider margins, doesn't take it), the near edge holds the stage's bottom and the spare room goes to the far side.
 */
export function followBounds(world: { w: number; h: number }, view: { w: number; h: number }, F: Pick<Family, 'tilt' | 'persp' | 'anchorY'>, zoom: number, above = 60, below = FOLLOW_BELOW): { lo: number; hi: number } | null {
  if (!(view.w > 0 && view.h > 0)) return null;
  const tx = world.w / 2, camAt = (ty: number): Camera => ({ tilt: F.tilt, persp: F.persp, zoom, cx: view.w / 2, cy: view.h * F.anchorY, tx, ty });
  // A point's screen y falls as the camera looks further down (ty grows): bisect for where an edge meets the stage's edge.
  const solve = (wy: number, sy: number) => {
    let a = -world.h, b = world.h * 2;
    for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (project(camAt(m), tx, wy).y > sy) a = m; else b = m; }
    return (a + b) / 2;
  };
  const lo = solve(-above, 0), hi = solve(world.h + below, view.h);
  return lo <= hi ? { lo, hi } : { lo: hi, hi };
}

/** World positions of a layout: stops, the walkway, boss rooms and a few props off the path. */
export interface World { w: number; h: number; stops: { x: number; y: number }[]; rooms: Record<BossGate, { x: number; y: number }>; props: { x: number; y: number }[]; segs: [number, number][]; lift: [number, number] | null }
const worlds = new WeakMap<BoardLayout, World>();
const mirroredWorlds = new WeakMap<BoardLayout, World>();
/** Exported for the tests (tests/perf-board-world.test.ts). `mirrored` (E2): every world point flipped about the centre line. */
export function worldOf(layout: BoardLayout, mirrored = false): World {
  if (mirrored) {
    const hit = mirroredWorlds.get(layout); if (hit) return hit;
    const base = worldOf(layout), flip = (p: { x: number; y: number }) => ({ x: base.w - p.x, y: p.y });
    const out: World = { ...base, stops: base.stops.map(flip), props: base.props.map(flip), rooms: { mini: flip(base.rooms.mini), mid: flip(base.rooms.mid), final: flip(base.rooms.final) } };
    mirroredWorlds.set(layout, out);
    return out;
  }
  const hit = worlds.get(layout); if (hit) return hit;
  const w = UNIT, h = Math.round(UNIT * layout.aspect);
  const stops = layout.pos.map(p => ({ x: p.x * UNIT, y: p.y * UNIT }));
  const spots = roomSpots(layout);
  const rooms = { mini: { x: spots.mini.x * UNIT, y: spots.mini.y * UNIT }, mid: { x: spots.mid.x * UNIT, y: spots.mid.y * UNIT }, final: { x: spots.final.x * UNIT, y: spots.final.y * UNIT } };
  const segs: [number, number][] = [];
  let lift: [number, number] | null = null;
  layout.links.forEach((next, i) => next.forEach(j => { if (layout.end === i && j === 0) lift = [i, j]; else segs.push([i, j]); }));
  // Props: grid points far from every stop and room (at most one per 0.45 units of board height).
  const taken = [...stops, ...Object.values(rooms)];
  const props: { x: number; y: number }[] = [];
  const want = Math.min(10, Math.max(4, Math.round(layout.aspect / 0.32))); // the kit's dressing (boardkit-001: was 3–8)
  for (let k = 0; k < want; k++) {
    let best: { x: number; y: number } | null = null, score = 0;
    // perf (20261225-claude-perf-001): ~180 ms of the Defend tap at 4x was this search building two arrays per grid point.
    // Same distances and the same strict "better" test, minus the arrays, and a point stops as soon as it can't win.
    for (let y = 60; y < h - 40; y += 36) for (let x = 50; x < w - 40; x += 36) {
      let sc = Infinity;
      for (const p of taken) { const d = Math.hypot(p.x - x, p.y - y); if (d < sc) { sc = d; if (sc <= score) break; } }
      if (sc > score) for (const p of props) { const d = Math.hypot(p.x - x, p.y - y); if (d < sc) { sc = d; if (sc <= score) break; } }
      if (sc > score) { score = sc; best = { x, y }; }
    }
    if (!best || score < 84) break;
    props.push(best);
  }
  const out = { w, h, stops, rooms, props, segs, lift };
  worlds.set(layout, out);
  return out;
}

/**
 * The lead (callouts never overlap each other): the boss rooms' name plates, placed on their rooms, are pushed apart
 * vertically when two would overlap (the lower one moves down, or up when the board's bottom edge is in the way), and
 * stay inside the board. A moved plate gets `--bs-lt` / `--bs-lh` (where its leader line starts and how long it is) for boardLayers.css.
 * Sizes are read once per plate (12 px text never changes size with the camera).
 */
export type Rect = { l: number; t: number; r: number; b: number };
export function settlePlates(plates: { el: HTMLElement; x: number; y: number }[], view: { w: number; h: number }, stops: Rect[] = [], hard: Rect[] = [], targets = true): void {
  if (!plates.length) return;
  const box = plates.map(p => {
    const el = p.el as HTMLElement & { _bsSize?: { w: number; h: number; k: string } };
    const k = `${el.hasAttribute('data-collapsed')}|${el.textContent?.length ?? 0}|${fontGen}`; // fontGen: a face that loads later re-measures // a collapsed plate, or a tag's new text: re-read
    const sz = el._bsSize && el._bsSize.w && el._bsSize.k === k ? el._bsSize : (el._bsSize = { w: el.offsetWidth, h: el.offsetHeight, k });
    const w = sz.w || 120, half = Math.min(w / 2 + 4, view.w / 2);
    return { ...p, x: Math.max(half, Math.min(view.w - half, p.x)), w, h: sz.h || 44, y0: p.y }; // wholly inside the board, side to side
  }).sort((a, b) => a.y - b.y);
  // Each plate in turn (top first) takes the free height nearest its room: clear of the tiles' tap boxes (Tommy's plate:
  // a stop under a plate still takes its tap) and of the plates already settled, inside the board, within PLATE_REACH of
  // its room (or of the board's edge, for a room beyond it). With no free height there, the one covering the least.
  const done: Rect[] = [...hard]; // hard obstacles (the Whole-board button) are kept clear like a settled plate
  const hits = (l: number, r: number, t: number, b: number, o: Rect) => l < o.r + 1 && o.l < r + 1 && t < o.b + 1 && o.t < b + 1;
  for (const b of box) {
    const l = b.x - b.w / 2, r = b.x + b.w / 2, maxY = Math.max(0, view.h - b.h);
    const near = stops.concat(done).filter(o => l < o.r + 1 && o.l < r + 1);
    const base = Math.max(0, Math.min(maxY, b.y0)); // a room below the board's edge starts from the edge
    const ys = [base];
    for (const o of near) ys.push(o.b + 2, o.t - b.h - 2);
    const fits = ys.filter(y => y >= 0 && y <= maxY && Math.abs(y - base) <= PLATE_REACH).sort((p, q) => Math.abs(p - base) - Math.abs(q - base));
    const covered = (y: number) => near.reduce((sum, o) => sum + (hits(l, r, y, y + b.h, o) ? (Math.min(r, o.r) - Math.max(l, o.l)) * (Math.min(y + b.h, o.b) - Math.max(y, o.t)) : 0), 0);
    // The nearest free height; with none, the one covering least (the plates first: two plates never overlap).
    const free = fits.find(y => covered(y) === 0);
    if (free !== undefined) b.y = free;
    else {
      // No free height: never on another plate or tag (search the whole board height for that if need be), then the least
      // tile covered (Q3's calm gate: two tags must never overlap).
      const clearOf = (y: number) => !done.some(o => hits(l, r, y, y + b.h, o));
      let clear = fits.filter(clearOf);
      if (!clear.length) clear = [0, maxY, ...done.flatMap(o => [o.b + 2, o.t - b.h - 2])].filter(y => y >= 0 && y <= maxY && clearOf(y)).sort((p, q) => Math.abs(p - base) - Math.abs(q - base));
      const pool = clear.length ? clear : fits;
      b.y = pool.reduce((best, y) => (covered(y) < covered(best) ? y : best), pool[0] ?? base);
    }
    done.push({ l, r, t: b.y, b: b.y + b.h });
  }
  for (const b of box) {
    b.el.style.transform = `translate(${r2(b.x)}px, ${r2(b.y)}px) translate(-50%, 0)`;
    const lead = Math.round(b.y - b.y0);
    // Styles only (like every frame-loop write): the leader is two CSS variables, never an attribute. Moved down, it rises
    // from the plate's top to its room; moved up, it drops from the plate's bottom (boardLayers.css, one ::before).
    b.el.style.setProperty('--bs-lt', `${lead > 0 ? -lead : Math.round(b.h)}px`); b.el.style.setProperty('--bs-lh', `${Math.abs(lead)}px`);
    // The lead (raid-room:81): in the raid a plate never takes a stop's tap. One the settle could not keep clear of every
    // stop (no free height in reach) still shows, but takes no pointer events while over one, so the tap goes to the stop
    // under it (keyboard focus still reaches it). A Red Tape tag is the choice itself and always keeps its taps. On the
    // Home board (`targets`: no party) a boss room's plate is the post target and keeps its taps (the lead,
    // dungeons-first:153: "a non-interactive plate never takes a stop's tap", not "plates never take taps").
    const l = b.x - b.w / 2, r = b.x + b.w / 2;
    const keep = b.el.hasAttribute('data-choice') || (targets && b.el.matches(PLATE_TARGET));
    b.el.style.pointerEvents = !keep && stops.some(o => hits(l, r, b.y, b.y + b.h, o)) ? 'none' : '';
  }
}
/** Bumped when a web font finishes loading: a plate measured in the fallback face is re-measured (it grows), so the
 * settle and its no-taps-over-a-stop rule work on the plate's real size (I1: raid-room:81 right after a long run). */
let fontGen = 0;
/**
 * S2 (Q3's per-hit dump, v0.36.14): the settle decides a plate's tap-through from the geometry it computes, yet in play a
 * raid plate was painted over a stop with its taps on (4 steady cases, 63 brief ones right after a roll or pan). So once
 * the board stands still, check what is painted: in the raid, a visible plate whose box overlaps a visible stop button's
 * box takes no pointer events; one clear of every stop takes them back. A Red Tape tag is the choice and keeps its taps.
 */
export function tapThroughPlates(stage: Element): void {
  const vis = (e: HTMLElement) => e.style.visibility !== 'hidden' && e.style.opacity !== '0' && !e.style.clipPath.startsWith('inset(50%');
  const stops = [...stage.querySelectorAll<HTMLElement>('button.bs-tap')].filter(vis).map(e => e.getBoundingClientRect());
  for (const p of stage.querySelectorAll<HTMLElement>('.bs-room')) {
    if (p.hasAttribute('data-choice') || !vis(p)) continue;
    const r = p.getBoundingClientRect();
    const over = stops.some(o => r.left < o.right && o.left < r.right && r.top < o.bottom && o.top < r.bottom);
    p.style.pointerEvents = over ? 'none' : '';
  }
}

/** A plate that is itself a tap target (never made tap-through by the settle). */
const PLATE_TARGET = 'button, [data-post], .tappable';
/** How far (px) a plate may move off its room to clear the stops and the other plates. */
const PLATE_REACH = 140;

/** The last measured viewport of each kind of board (a new mount starts there, like FloorPlan). */
const lastView: Partial<Record<'raid' | 'home', { w: number; h: number }>> = {};

/**
 * How an overlay element sits on its world point: 'foot' and 'center' scale with the perspective (art); 'plate' (top
 * centre) and 'label' (centre) never scale, so their text stays at its CSS size (12 px and up); 'tap' is an unscaled box
 * at least TAP_MIN square over the slab.
 */
export type Anchor = 'foot' | 'center' | 'plate' | 'label' | 'tap';
type Placed = { el: HTMLElement; wx: number; wy: number; size: number; anchor: Anchor };
/** The overlay style of a world point under camera `c` (shared by the first paint and the frame loop). */
/**
 * The board's layers (the lead's contract, bottom to top), each depth-sorted by its screen row y:
 *   tiles and their rings (the tap boxes: the hit area, the a11y ring, the party's outline) · props, characters and the
 *   party (LAYER.stand) · tile badges (category tag, step coin, level and staff counts: LAYER.badge, set in CSS from the
 *   box's `--bs-row`) · room name plates (LAYER.plate) · labels (corridor names, choice tags, callouts: LAYER.label).
 * A tap box is placed by left/top with no z-index, so it makes no stacking context: its ring paints under the characters
 * while its badges (their own z-index) paint over them. Stand-ups take no pointer events, so taps still reach the boxes.
 */
// S5 (S2's item 5; entry budget): the token's motion curves and the landing dust are a lazy chunk, fetched as this module
// loads. Until it lands the token moves as it always did (a sine hop; the long jump, the lap, fades), so nothing waits on it.
let motion: typeof import('./tokenMotion') | null = null;
if (typeof window !== 'undefined') void import('./tokenMotion').then(m => { motion = m; }, () => { /* the plain hop stays */ });
const plainFrame = (kind: HopKind, k: number): TokenFrame & { along: number } => kind === 'lap'
  ? { lift: 0, sx: 1, sy: 1, dy: 0, opacity: Math.abs(1 - 2 * k), along: k >= 0.5 ? 1 : 0 }
  : { lift: kind === 'brace' ? 0 : Math.sin(Math.PI * k) * 34, sx: 1, sy: 1, dy: 0, opacity: 1, along: kind === 'brace' ? 1 : k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2 };
const tokenFrame = (kind: HopKind, k: number) => (motion ? motion.tokenFrame(kind, k) : plainFrame(kind, k));
const hopMs = (kind: HopKind, pace: number) => (motion ? motion.hopMs(kind, pace) : kind === 'lap' ? 420 : 190);
export const LAYER = { stand: 1000, badge: 2000, face: 2400, plate: 3000, label: 3200 } as const; // face: a posted monster's portrait on its tile (boardLayers.css), over every badge
export function placeStyle(c: Camera, wx: number, wy: number, size: number, anchor: Anchor, view: { w: number; h: number; pinPlates?: boolean }): { transform: string; width?: number; height?: number; zIndex: number; hidden: boolean; off?: boolean; left?: number; top?: number; px?: number; py?: number } {
  const s = project(c, wx, wy);
  const hidden = c.persp - s.z < 120 || s.x < -160 || s.x > view.w + 160 || s.y < -220 || s.y > view.h + 260;
  const z = Math.round(s.y);
  if (anchor === 'tap') {
    const sz = size * c.zoom * s.k, w = Math.max(TAP_MIN, sz), h = Math.max(TAP_MIN, sz * Math.cos((c.tilt * Math.PI) / 180));
    // S2: a tap box never pokes over the board's top or bottom edge. A stop on the board whose box the edge would cut
    // keeps the box inside (the one-line Dungeons header sits right above the board). A stop whose centre is off the
    // board puts its box wholly outside, clipped, so a sliver of it never sits under the next stop's box (K1's Big Call
    // axe report); focusing it still pans the camera to it. The art is unchanged; boxes stay TAP_MIN tall.
    // S2 s2-062: the same at the left and right edges (the camera fit brought a far-row stop to the right edge, its box
    // half outside and under its neighbour's: a11y:144 target-size).
    const top = s.y - h / 2, left = s.x - w / 2;
    const y = s.y < 0 ? Math.min(top, -h) : s.y > view.h ? Math.max(top, view.h) : top < 0 ? 0 : top + h > view.h && view.h >= h ? view.h - h : top;
    const x = s.x < 0 ? Math.min(left, -w) : s.x > view.w ? Math.max(left, view.w) : left < 0 ? 0 : left + w > view.w && view.w >= w ? view.w - w : left;
    // S2 (a11y:144): a box put wholly outside is clipped to nothing as well (the sr-only pattern). The stage's own clip
    // still let axe count two stacked off-board boxes at its right edge as on screen; clipped, nothing hit-tests them,
    // yet Tab and a screen reader still reach them, and focusing one pans the camera, which brings it back on the board.
    const off = s.x < 0 || s.x > view.w || s.y < 0 || s.y > view.h;
    return { transform: `translate(${r2(x)}px, ${r2(y)}px)`, left: r2(x), top: r2(y), width: Math.round(w), height: Math.round(h), zIndex: z, hidden, off }; // zIndex: the row (--bs-row), no z of its own
  }
  // A name plate stays whole on screen (clamped to the viewport's sides). Raid room: it sits under the party and the
  // stops' tap targets (their markers and step coins read over it), so a plate never covers a stop.
  // Home (change 20261225-claude-dungeons-first-001): a plate the board's bottom edge would cut lifts to sit whole
  // above it, tappable, instead of a clipped sliver (the fresh save's mini-boss room, which Now names). A plate wholly
  // below the edge stays off-screen, so lifted plates never pile up on a small board.
  // Top (change 20261226-claude-v1-s2-019): a plate the board's top edge would cut (the Heart's, at the far end of
  // every run board) drops to sit whole under the top band (the raid's Whole-board button, home's Break room chip),
  // instead of losing its name under them. A plate wholly above the edge stays off-screen, as at the bottom.
  if (anchor === 'plate') {
    const px = Math.max(84, Math.min(view.w - 84, s.x)), py = s.y < PLATE_TOP && s.y > -PLATE_H ? PLATE_TOP : view.pinPlates && s.y < view.h ? Math.min(view.h - PLATE_H, s.y) : s.y;
    return { transform: `translate(${r2(px)}px, ${r2(py)}px) translate(-50%, 0)`, zIndex: z + LAYER.plate, hidden, left: undefined, px, py };
  }
  if (anchor === 'label') return { transform: `translate(${r2(s.x)}px, ${r2(s.y)}px) translate(-50%, -50%)`, zIndex: z + LAYER.label, hidden };
  return { transform: `translate(${r2(s.x)}px, ${r2(s.y)}px) translate(-50%, ${anchor === 'foot' ? '-100%' : '-50%'}) scale(${r3(c.zoom * s.k)})`, zIndex: z + LAYER.stand, hidden };
}

/**
 * Q3 perf budget (the lead: "Back to the dungeon" under 150 ms at 4× CPU): the next home board mount draws its floor,
 * slabs, rooms and tap targets first and its stand-up art (monsters, traps, props, the landmark) one frame later, so
 * the browser's style and paint come in two tasks. Set by the statement's Back; the finished board is unchanged.
 */
// A1 trueScale (preview switch): the standing monsters at true relative heights (a stand-size change only; the board is
// unchanged, doc 78 §3.6). Lazy, so the entry carries none of it. A human adventurer stands about 45 px on a stand.
const TrueMonster = lazy(() => import('../trueScaleSprite'));
const TRUE_STAND = { display: 'contents', ['--true-human' as string]: '45px' } as CSSProperties;
let stageNext = false;
export const stageNextBoard = () => { stageNext = true; };
/** Whether the next home board mount is staged (the page under it can wait a task too). */
export const boardStaging = () => stageNext;
function Diorama({ company, d, token, reach, forkOptions = [], onChoose, onTile, onBossRoom, monsterHp = {}, gatesDone, follow = true, spotlight, promoted, scrollTail, burnt = [], hope, callout, fog, dock, postDecor, postNote, holdPan, tileDecor, mirrored = false, choices, onChoice, forkTags, moving = false, landing = null }: BoardStageProps) {
  const layout = layoutOf(d);
  const family = shapeFamily(layout.shape);
  const F = FAMILY[family];
  const world = worldOf(layout, mirrored);
  const division = activeDivision(company);
  const kit = dungeonKit(d.theme, division);
  const floorUrl = boardBackgroundUrl(d.theme, division);
  const pathUrl = kitTileUrl(kit, 'path');
  const propUrl = kitTileUrl(kit, 'prop');
  // The board kit (docs/53 §8): null when this kit has no board art in the build (the stand-ins above stay).
  const art = boardKitArt(kit);
  const dress = art ? dressBoard(layout, world, STOP) : null;
  // The frame budget: a device that cannot keep up while the board moves loses props and decals for this mount.
  const budget = useRef<FrameBudget | null>(null);
  if (!budget.current) budget.current = new FrameBudget();
  const [lean, setLean] = useState(false);
  const trueScale = featureOn('trueScale'); // A1 (preview)
  const [staged, setStaged] = useState(() => { if (follow || !stageNext) return true; stageNext = false; return false; });
  useEffect(() => {
    if (staged) return;
    let t = 0; const id = requestAnimationFrame(() => { t = window.setTimeout(() => setStaged(true), 0); });
    return () => { cancelAnimationFrame(id); window.clearTimeout(t); };
  }, [staged]);
  const reduced = useMemo(() => prefersReducedMotion(), []);
  const kind = follow ? 'raid' : 'home';
  const box = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const [view, setView] = useState(() => lastView[kind] ?? { w: 360, h: follow ? 300 : 420 });
  const pinView = useMemo(() => ({ ...view, pinPlates: scrollTail !== undefined && !follow }), [view, scrollTail, follow]);
  // S2 (the lead, Tommy's empty band): a spotlit tile keeps the fit unless a sheet over the board ([data-covers-board],
  // the build site's) really covers the stage's bottom (a small phone): then the looser limit lifts the tile above it.
  const [covered, setCovered] = useState(false);
  useEffect(() => {
    if (spotlight == null) { setCovered(false); return; }
    const check = () => {
      const st = box.current?.getBoundingClientRect(), sheet = document.querySelector('[data-covers-board]')?.getBoundingClientRect();
      setCovered(!!st && !!sheet && sheet.height > 0 && sheet.top < st.bottom - 8);
    };
    const raf = requestAnimationFrame(check);
    // The sheet slides in (an animation fires no scroll or resize): measure again as each animation or transition ends.
    const evs = ['scroll', 'animationend', 'transitionend'] as const;
    for (const e of evs) document.addEventListener(e, check, { capture: true, passive: true });
    window.addEventListener('resize', check);
    return () => { cancelAnimationFrame(raf); for (const e of evs) document.removeEventListener(e, check, { capture: true }); window.removeEventListener('resize', check); };
  }, [spotlight, view]);
  useLayoutEffect(() => {
    const el = box.current; if (!el) return;
    const measure = () => { const next = { w: el.clientWidth, h: el.clientHeight }; if (!next.w || !next.h) return; lastView[kind] = next; setView(v => (v.w === next.w && v.h === next.h ? v : next)); };
    if (typeof ResizeObserver === 'undefined') { measure(); return; }
    const ro = new ResizeObserver(measure); ro.observe(el);
    return () => ro.disconnect();
  }, [kind]);
  const filled = useMemo(() => fillCamera(world, view, F), [world, view, F]); // the lead: the board fills its stage
  const zoom = filled ? filled.zoom : Math.max(F.minZoom, Math.min(F.maxZoom, view.w / F.fit));
  const halfW = view.w / zoom / 2;
  const clampX = (x: number) => (world.w <= halfW * 2 ? world.w / 2 : Math.max(halfW * 0.9, Math.min(world.w - halfW * 0.9, x)));
  // The far side recedes under the tilt, so the camera stops well inside the top edge (no empty sky over the board).
  const bounds = useMemo(() => (filled ? null : followBounds(world, view, F, zoom)), [filled, world, view, F, zoom]);
  const clampLoose = (y: number) => (world.h < UNIT * 0.8 ? world.h / 2 : Math.max(UNIT * 0.28, Math.min(world.h - UNIT * 0.12, y)));
  const clampY = (y: number) => (bounds ? Math.max(bounds.lo, Math.min(bounds.hi, y)) : clampLoose(y));
  const stopAt = (i: number) => world.stops[i] ?? world.stops[0]!;

  // ---------- where the camera wants to be ----------
  const here = token ? stopAt(token.at) : null;
  const focusTile = spotlight != null ? spotlight : promoted ? promoted.tile : null;
  const [pan, setPan] = useState<{ x: number; y: number } | null>(null); // Home: dragged by the player
  const home = family === 'run' ? { x: world.w / 2, y: stopAt(0).y - UNIT * 0.35 } : { x: world.w / 2, y: world.h * 0.52 };
  // A dead-zone camera: while the party stays near the middle of the view the camera holds still, so a hop moves one
  // element (the token) instead of re-projecting the whole overlay every frame (docs/53 §5.5: write only what moves).
  const held = useRef<{ x: number; y: number } | null>(null);
  let follow0 = here && follow ? { x: here.x, y: here.y + F.lead } : null;
  if (follow0) {
    const h = held.current, zone = { x: (view.w / Math.max(0.1, zoom)) * 0.18, y: (view.h / Math.max(0.1, zoom)) * 0.16 };
    if (h && Math.abs(follow0.x - h.x) < zone.x && Math.abs(follow0.y - h.y) < zone.y) follow0 = h; else held.current = follow0;
  } else held.current = null;
  let goal = focusTile != null ? stopAt(focusTile) : follow0 ?? pan ?? home;
  if (follow && forkOptions.length && here) { const o = forkOptions.map(stopAt); goal = { x: (here.x + o.reduce((t, p) => t + p.x, 0) / o.length) / 2, y: (here.y + o.reduce((t, p) => t + p.y, 0) / o.length) / 2 }; }
  // A spotlit tile (the build sheet's work orders, a promotion) may take the camera past the near edge: the sheet that
  // asks for it covers the stage's bottom, and the tile must clear it (qa-v011). Following the party keeps the fit.
  const target = { x: clampX(goal.x), y: filled ? filled.ty : focusTile != null && covered ? clampLoose(goal.y) : clampY(goal.y) }; // S2: a spotlit tile keeps the fit unless a sheet covers the stage (above) // filled: the whole height is in view, held centred
  // Raid room: the whole board (a button or a pinch). Following the party stays the default: a hop returns to it.
  const [overview, setOverview] = useState(false);
  const fit = useMemo(() => overviewCamera(world, view, F), [world, view, F]);
  const camGoal = overview ? { x: fit.tx, y: fit.ty, zoom: fit.zoom } : { ...target, zoom };

  // ---------- animation state (refs: the frame loop writes the DOM directly) ----------
  const cam = useRef<Camera | null>(null);
  if (!cam.current) cam.current = { tilt: F.tilt, persp: F.persp, zoom: camGoal.zoom, cx: view.w / 2, cy: view.h * F.anchorY, tx: camGoal.x, ty: camGoal.y };
  const want = useRef({ ...camGoal, punch: 1 });
  want.current = { ...want.current, ...camGoal };
  // S5 (S2's item 5): the token's motion curves live in tokenMotion (hop arc and squash, the lap's sink and drop-in, the brace).
  const tok = useRef<{ x: number; y: number; lift: number; from: { x: number; y: number }; to: { x: number; y: number }; t0: number; ms: number; kind: HopKind; sx: number; sy: number; dy: number } | null>(null);
  if (!tok.current && here) tok.current = { x: here.x, y: here.y, lift: 0, from: here, to: here, t0: 0, ms: 0, kind: 'hop', sx: 1, sy: 1, dy: 0 };
  const placed = useRef<Map<string, Placed>>(new Map());
  const tokenEl = useRef<HTMLDivElement>(null);
  const countEl = useRef<HTMLSpanElement>(null); // the party count: unscaled, so its number stays 12 px and up
  const frame = useRef(0);
  const [ring, setRing] = useState<{ key: number; at: number } | null>(null);

  const write = useCallback(() => {
    const c = cam.current!;
    if (plane.current) plane.current.style.transform = planeTransform(c);
    const plates: { el: HTMLElement; x: number; y: number }[] = [];
    const stops: Rect[] = [];
    for (const p of placed.current.values()) {
      const st = placeStyle(c, p.wx, p.wy, p.size, p.anchor, pinView);
      // A Red Tape choice is never hidden: its landing may be off screen, but its tag (the button) settles inside the board
      // with a leader toward it (Q3's calm gate: every option tappable).
      if (st.hidden && p.el.hasAttribute('data-choice')) st.hidden = false;
      if (st.px !== undefined && !st.hidden) plates.push({ el: p.el, x: st.px, y: st.py! });
      if (st.left !== undefined) { // a tap box: no transform, no z (its badges carry their own; see LAYER)
        p.el.style.left = `${st.left}px`; p.el.style.top = `${st.top}px`; p.el.style.transform = ''; p.el.style.zIndex = '';
        p.el.style.setProperty('--bs-row', String(st.zIndex));
        p.el.style.clipPath = st.off ? 'inset(50%)' : '';
        if (!st.hidden && !st.off && st.width !== undefined) stops.push({ l: st.left, t: st.top!, r: st.left + st.width, b: st.top! + st.height! });
      } else { p.el.style.transform = st.transform; p.el.style.zIndex = String(st.zIndex); }
      if (st.width !== undefined) { p.el.style.width = `${st.width}px`; p.el.style.height = `${st.height}px`; }
      p.el.style.opacity = st.hidden ? '0' : '';
      // A plate out of view takes no taps either (opacity alone still hit-tests: an unseen plate covered a choice).
      if (st.px !== undefined) p.el.style.visibility = st.hidden ? 'hidden' : '';
    }
    { // S2: the party is an obstacle too, so no plate or Red Tape tag settles over it (a choice tag hid the party's head)
      const tt = tok.current, te = tokenEl.current as (HTMLDivElement & { _bsSize?: { w: number; h: number } }) | null;
      if (tt && te) {
        const sz = te._bsSize?.w ? te._bsSize : (te._bsSize = { w: te.offsetWidth, h: te.offsetHeight });
        const sp = project(c, tt.x, tt.y), sc = c.zoom * Math.max(0.9, sp.k), ft = sp.y + STOP * 0.18 * c.zoom * sp.k - tt.lift * sp.k;
        stops.push({ l: sp.x - (sz.w * sc) / 2, t: ft - sz.h * sc, r: sp.x + (sz.w * sc) / 2, b: ft });
      }
    }
    { // S2 (Q3): the Whole-board button (top left, over the board) is an obstacle too, so no tag settles under it
      const zb = box.current?.parentElement?.querySelector<HTMLElement & { _bsBox?: Rect }>(':scope > .bs-zoom'); // the stage's sibling, same origin
      settlePlates(plates, pinView, stops, zb ? [zb._bsBox ??= { l: zb.offsetLeft - 4, t: zb.offsetTop - 4, r: zb.offsetLeft + zb.offsetWidth + 4, b: zb.offsetTop + zb.offsetHeight + 4 }] : [], !tok.current /* Home: target plates keep their taps */);
      // In the raid a plate takes no taps while the board moves (the settle can lag what is painted mid-pan: Q3's brief hits);
      // once it has stood still for 120 ms, the painted check gives the plates clear of every stop their taps back.
      if (tok.current && typeof window !== 'undefined') {
        for (const pl of plates) if (!pl.el.hasAttribute('data-choice')) pl.el.style.pointerEvents = 'none';
        window.clearTimeout(verifyT.current); verifyT.current = window.setTimeout(() => { if (box.current) tapThroughPlates(box.current); }, 120);
      }
    }
    const t = tok.current;
    if (t && tokenEl.current) {
      const s = project(c, t.x, t.y);
      // The party never shrinks below 90% on the far rows: it is the one thing the eye must find.
      const foot = s.y + STOP * 0.18 * c.zoom * s.k - (t.lift - t.dy) * s.k, scale = c.zoom * Math.max(0.9, s.k);
      tokenEl.current.style.transform = `translate(${r2(s.x)}px, ${r2(foot)}px) translate(-50%, -100%) scale(${r3(scale * t.sx)}, ${r3(scale * t.sy)})`; // S5: the squash (origin: the feet)
      tokenEl.current.style.zIndex = String(Math.round(s.y) + LAYER.stand + 1); // the party: among the stand-ups, by its row
      if (countEl.current) { countEl.current.style.transform = `translate(${r2(s.x + 30 * scale)}px, ${r2(foot - 120 * scale)}px)`; countEl.current.style.zIndex = String(Math.round(s.y) + LAYER.badge + 1); } // its count: a badge over the art
    }
  }, [pinView]);

  // S2: once the board has stood still for a moment, check the painted plates against the stops (raid only; tapThroughPlates).
  const verifyT = useRef(0);
  useEffect(() => () => window.clearTimeout(verifyT.current), []);
  const lastFrame = useRef(0);
  const tick = useCallback((now: number) => {
    frame.current = 0;
    if (lastFrame.current && budget.current!.sample(now - lastFrame.current)) setLean(true);
    const c = cam.current!, g = want.current;
    let moving = false;
    const t = tok.current;
    if (t && t.ms > 0) {
      const k = Math.min(1, (now - t.t0) / t.ms);
      const f = tokenFrame(t.kind, k); // S5
      t.x = t.from.x + (t.to.x - t.from.x) * f.along; t.y = t.from.y + (t.to.y - t.from.y) * f.along;
      t.lift = f.lift; t.sx = f.sx; t.sy = f.sy; t.dy = f.dy;
      if (tokenEl.current) tokenEl.current.style.opacity = f.opacity < 1 ? String(r3(f.opacity)) : '';
      if (k >= 1) { t.ms = 0; t.lift = 0; t.sx = 1; t.sy = 1; t.dy = 0; t.x = t.to.x; t.y = t.to.y; if (tokenEl.current) tokenEl.current.style.opacity = ''; } else moving = true;
    }
    const ease = reduced ? 1 : 0.14;
    const zoomGoal = g.zoom * g.punch;
    c.tx += (g.x - c.tx) * ease; c.ty += (g.y - c.ty) * ease; c.zoom += (zoomGoal - c.zoom) * ease;
    if (g.punch !== 1) { g.punch = 1 + (g.punch - 1) * 0.9; if (Math.abs(g.punch - 1) < 0.002) g.punch = 1; moving = true; }
    if (Math.abs(g.x - c.tx) + Math.abs(g.y - c.ty) > 0.4 || Math.abs(zoomGoal - c.zoom) > 0.0015) moving = true;
    else { c.tx = g.x; c.ty = g.y; c.zoom = zoomGoal; }
    write();
    lastFrame.current = moving ? now : 0;
    if (moving) frame.current = requestAnimationFrame(tick);
  }, [reduced, write]);
  const kick = useCallback(() => { if (!frame.current && typeof requestAnimationFrame !== 'undefined') frame.current = requestAnimationFrame(tick); }, [tick]);
  useEffect(() => () => { if (frame.current) cancelAnimationFrame(frame.current); }, []);

  // The viewport moved or resized: re-anchor the camera.
  useLayoutEffect(() => { const c = cam.current!; c.cx = view.w / 2; c.cy = view.h * F.anchorY; c.tilt = F.tilt; c.persp = F.persp; write(); kick(); }, [view.w, view.h, F, write, kick]);
  // The camera's goal changed.
  useEffect(() => { kick(); }, [camGoal.x, camGoal.y, camGoal.zoom, kick]);
  // The token moved: hop to the next stop (a long jump, like the lift, fades instead).
  const lastAt = useRef(token?.at);
  const wasHopping = useRef(!!token?.hopping);
  useEffect(() => {
    if (!token || !tok.current) return;
    const to = stopAt(token.at), t = tok.current;
    if (lastAt.current !== token.at) {
      const far = Math.hypot(to.x - t.x, to.y - t.y) > UNIT * 0.42;
      if (reduced) { t.x = to.x; t.y = to.y; t.ms = 0; }
      else { t.from = { x: t.x, y: t.y }; t.to = to; t.t0 = performance.now(); t.kind = far ? 'lap' : 'hop'; t.ms = hopMs(t.kind, token.pace ?? 1); } // S5: a long jump (the lift) is the lap's sink and drop-in
      lastAt.current = token.at;
      kick();
    }
    // Landing: the hop sequence just ended here (a ring). No zoom punch: rescaling the plane re-rasterises it (docs/53 §5.5).
    if (wasHopping.current && !token.hopping) { if (!reduced) setRing({ key: Date.now(), at: token.at }); }
    if (!wasHopping.current && token.hopping) setOverview(false); // raid room: a hop always follows the party
    wasHopping.current = !!token.hopping;
  }, [token?.at, token?.hopping]); // eslint-disable-line react-hooks/exhaustive-deps
  // S5 (S2's item 5): the beat before a room fight: a short jump on the spot while RaidView pauses before the battle.
  useEffect(() => {
    const t = tok.current;
    if (!token?.brace || !t || reduced) return;
    t.from = { x: t.x, y: t.y }; t.to = t.from; t.t0 = performance.now(); t.kind = 'brace'; t.ms = hopMs('brace', token.pace ?? 1);
    kick();
  }, [token?.brace]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!ring) return; const t = window.setTimeout(() => setRing(null), 700); return () => window.clearTimeout(t); }, [ring]);

  // Register an overlay element at a world point (the frame loop places it).
  const reg = (key: string, wx: number, wy: number, size: number, anchor: Anchor) => (el: HTMLElement | null) => {
    if (el) placed.current.set(key, { el, wx, wy, size, anchor }); else placed.current.delete(key);
  };
  // First paint (and SSR): place everything from the current camera in the markup itself.
  const at = (wx: number, wy: number, size: number, anchor: Anchor): CSSProperties => {
    const st = placeStyle(cam.current!, wx, wy, size, anchor, pinView);
    const box = st.left !== undefined ? { left: st.left, top: st.top, ['--bs-row' as string]: st.zIndex } : { transform: st.transform, zIndex: st.zIndex };
    return { ...box, ...(st.width !== undefined ? { width: st.width, height: st.height } : {}), ...(st.hidden ? { opacity: 0 } : {}), ...(st.off ? { clipPath: 'inset(50%)' } : {}) };
  };
  useLayoutEffect(() => { write(); });
  useEffect(() => { // S2: a face that loads after the first settle resizes the plates: settle them again at their real size
    const f = typeof document !== 'undefined' ? document.fonts : undefined;
    if (!f?.addEventListener) return;
    const again = () => { fontGen++; write(); };
    f.addEventListener('loadingdone', again);
    return () => f.removeEventListener('loadingdone', again);
  }, [write]);

  // ---------- Home: drag to look around (the raid follows the party) ----------
  const drag = useRef<{ id: number; x: number; y: number; tx: number; ty: number; moved: boolean } | null>(null);
  // Raid room: in a raid two fingers pinch in for the whole board and out to follow the party again.
  const touches = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<number | null>(null);
  const spread = () => { const [a, b] = [...touches.current.values()]; return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0; };
  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (follow) { touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); pinch.current = touches.current.size === 2 ? spread() : null; return; }
    if (e.button !== 0) return; const c = cam.current!; drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, tx: c.tx, ty: c.ty, moved: false };
  };
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (follow) {
      if (!touches.current.has(e.pointerId)) return;
      touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const start = pinch.current; if (!start || touches.current.size !== 2) return;
      const k = spread() / start;
      if (k < 0.8 || k > 1.25) { setOverview(k < 0.8); pinch.current = null; }
      return;
    }
    const g = drag.current; if (!g || g.id !== e.pointerId) return;
    if (holdPan?.()) { drag.current = null; return; } // a monster is being carried: the finger is not panning
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.moved && Math.hypot(dx, dy) < 8) return;
    g.moved = true;
    const c = cam.current!;
    setPan({ x: clampX(g.tx - dx / c.zoom), y: clampY(g.ty - dy / c.zoom / Math.cos((c.tilt * Math.PI) / 180)) });
  };
  const onUp = (e: RPointerEvent<HTMLDivElement>) => { drag.current = null; touches.current.delete(e.pointerId); if (touches.current.size < 2) pinch.current = null; };
  const lookAt = (i: number) => { if (!follow) setPan({ x: clampX(stopAt(i).x), y: clampY(stopAt(i).y) }); };

  const { tip, props: tipProps } = useTileTips(token?.at);
  const tipInfo = tip ? tileInfo(company, d, tip.tile, monsterHp, burnt) : null;
  const tipId = `bs-tip-${d.n}`;
  const raidView = !!token;

  // ---------- fog (docs/53 C): stops more than `fog` steps from the party, either way along the road ----------
  const fogged = useMemo(() => {
    if (fog === undefined || !token) return null;
    const back: number[][] = layout.links.map(() => []);
    layout.links.forEach((next, i) => next.forEach(j => back[j]!.push(i)));
    const seen = new Map<number, number>([[token.at, 0]]), queue = [token.at];
    while (queue.length) { const i = queue.shift()!, k = seen.get(i)!; if (k >= fog) continue; for (const j of [...layout.links[i]!, ...back[i]!]) if (!seen.has(j)) { seen.set(j, k + 1); queue.push(j); } }
    return new Set(layout.pos.map((_, i) => i).filter(i => !seen.has(i)));
  }, [fog, token?.at, layout]); // eslint-disable-line react-hooks/exhaustive-deps
  const fogKey = fogged ? [...fogged].join(',') : '';

  // ---------- the plane: floor, walkway and slabs (one 3D layer) ----------
  const burntKey = burnt.join(',');
  const tileKey = d.tiles.map(t => `${t.kind}:${t.trap ?? ''}`).join(',');
  const planeEl = useMemo(() => {
    const slabSize = Math.round(STOP * 1.2), stopArt = (kind: string) => art?.stop(kind);
    return <div className="bs-plane" ref={plane} style={{ width: world.w, height: world.h, transform: planeTransform(cam.current!) }} aria-hidden="true" data-kit={art ? art.kit : undefined}>
      <div className={`bs-floor ${family === 'run' ? 'bs-floor-run' : ''}`} style={art
        ? { backgroundImage: `url(${art.floor})`, backgroundSize: '256px 256px', backgroundRepeat: 'repeat', backgroundPosition: 'center top', boxShadow: `0 0 0 14px ${art.sky.lip}, 0 0 0 17px ${art.sky.hi}` }
        : floorUrl ? { backgroundImage: `url(${floorUrl})` } : undefined} />
      <svg className="bs-walk" width={world.w} height={world.h} viewBox={`0 0 ${world.w} ${world.h}`}>
        {!art && pathUrl && <defs><pattern id={`bs-path-${d.n}`} patternUnits="userSpaceOnUse" width="56" height="56"><image href={pathUrl} width="56" height="56" /></pattern></defs>}
        {art && !lean && dress!.decals.map((k, n) => { const url = art.decals[k.i % art.decals.length]; return url ? <image key={`d${n}`} href={url} x={k.x - k.size / 2} y={k.y - k.size / 2} width={k.size} height={k.size} transform={`rotate(${k.angle} ${r2(k.x)} ${r2(k.y)})`} opacity="0.92" /> : null; })}
        {world.segs.map(([i, j]) => { const a = stopAt(i), b = stopAt(j); return <line key={`l${i}-${j}`} className="bs-walk-lip" x1={a.x} y1={a.y + 6} x2={b.x} y2={b.y + 6} style={art ? { stroke: art.sky.lip, strokeWidth: WALK_SLAB + 8 } : undefined} />; })}
        {art
          ? dress!.walk.map((w, n) => { const url = art.slab[w.kind] ?? art.slab.plain; return url ? <image key={`w${n}`} href={url} x={w.x - WALK_SLAB / 2} y={w.y - WALK_SLAB / 2} width={WALK_SLAB} height={WALK_SLAB} transform={`rotate(${w.angle} ${r2(w.x)} ${r2(w.y)})`} /> : null; })
          : world.segs.map(([i, j]) => { const a = stopAt(i), b = stopAt(j); return <line key={`w${i}-${j}`} className="bs-walk-top" x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={pathUrl ? `url(#bs-path-${d.n})` : undefined} />; })}
        {world.lift && (() => { const a = stopAt(world.lift[0]), b = stopAt(world.lift[1]); const x = world.w - 34; return <path className="bs-lift" d={`M${a.x} ${a.y} H${x} V${b.y} H${b.x}`} />; })()}
      </svg>
      {d.tiles.map((tile, i) => {
        const p = stopAt(i), ash = tile.kind === 'campfire' && burnt.includes(i), own = stopArt(tile.kind);
        const slab = art ? art.slab[dress!.stopSlab[i]!] ?? art.slab.plain : undefined;
        return <div key={i} className={`bs-slab ${ash ? 'bs-ash' : ''}`} style={art
          ? { left: p.x - slabSize / 2, top: p.y - slabSize / 2, width: slabSize, height: slabSize, overflow: 'visible', background: slab ? `url(${slab}) center / 100% 100% no-repeat` : undefined, boxShadow: `0 7px 0 ${art.sky.lip}`, borderRadius: 10, padding: Math.round((slabSize - STOP) / 2), boxSizing: 'border-box' }
          : { left: p.x - STOP / 2, top: p.y - STOP / 2, width: STOP, height: STOP }}>
          {own ? <img src={own} alt="" draggable={false} decoding="async" style={{ width: '128%', height: '128%', margin: '-14%', objectFit: 'contain' }} /> : <BoardTileIcon id={tile.kind} kit={kit} />}
        </div>;
      })}
      {art && fogged && art.fog && [...fogged].map(i => { const p = stopAt(i), sz = Math.round(STOP * 1.5); return <div key={`f${i}`} className="bs-fog" data-fog={i} style={{ position: 'absolute', left: p.x - sz / 2, top: p.y - sz / 2, width: sz, height: sz, background: `url(${art.fog}) center / 256px 256px repeat`, borderRadius: 8, opacity: 0.94 }}>
        {art.peel && <img src={art.peel} alt="" draggable={false} style={{ position: 'absolute', left: 0, top: 0, width: '46%', height: '46%' }} />}
      </div>; })}
    </div>;
  }, [layout, world, kit, art, dress, lean, floorUrl, pathUrl, burntKey, tileKey, family, d.n, fogKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- the overlay: stand-ups, boss rooms, the token and the tap targets ----------
  // Perf (C10, docs/65 B20, change 20261225-claude-perf-001): each overlay element is kept from the last render while the
  // inputs it draws from (its `sig`) are the same, so React skips it. A hop then rebuilds the two tap targets whose "the
  // party is here" changed, not the whole board. Positions are in every sig; the frame loop writes transforms itself.
  const cache = useRef(new Map<string, { sig: string; el: ReactNode }>());
  const cached = (key: string, sig: string, make: () => ReactNode): ReactNode => {
    const hit = cache.current.get(key);
    if (hit && hit.sig === sig) return hit.el;
    const el = make(); cache.current.set(key, { sig, el }); return el;
  };
  const stand = (key: string, wx: number, wy: number, size: number, child: () => ReactNode, cls = '', sig = '') => cached(key, `${wx}|${wy}|${size}|${cls}|${sig}`, () =>
    <div key={key} ref={reg(key, wx, wy, size, 'foot')} className={`bs-stand ${cls}`} style={{ ...at(wx, wy, size, 'foot'), width: size }} aria-hidden="true">{child()}</div>);
  // The kit's cardboard foot (doc 53 K1) under the party and every monster: heroes and monsters stand on the same base.
  const baseOf = (w: number) => (art?.base ? <img src={art.base} alt="" draggable={false} style={{ position: 'absolute', left: `${(100 - w) / 2}%`, width: `${w}%`, height: 'auto', aspectRatio: '2 / 1', bottom: '-4%', zIndex: -1 }} /> : null);
  const base = baseOf(66);
  const standups: ReactNode[] = [];
  if (art && dress!.landmark && art.landmark) { const l = dress!.landmark; const url = art.landmark; standups.push(stand('landmark', l.x, l.y, l.size, () => <img src={url} alt="" draggable={false} decoding="async" />, 'bs-landmark', url)); }
  d.tiles.forEach((tile, i) => {
    if (fogged?.has(i)) return; // unseen: what stands there stays hidden until the party is close
    const p = stopAt(i), foot = p.y + STOP * 0.22;
    if (tile.kind === 'minion_room') {
      const staff = (d.rooms[String(i)] ?? []).map(uid => company.monsters.find(m => m.uid === uid)).filter((m): m is NonNullable<typeof m> => !!m);
      const lead = staff.find(m => (monsterHp[m.uid] ?? 1) > 0) ?? staff[0];
      const down = (lead ? monsterHp[lead.uid] ?? 1 : 1) <= 0;
      if (lead) standups.push(stand(`m${i}`, p.x, foot, 74, () => <>{base}{trueScale
        ? <span style={TRUE_STAND}><Suspense fallback={<MonsterSprite look={lead.look} type={lead.type} className={down ? 'down' : ''} />}><TrueMonster look={lead.look} type={lead.type} className={down ? 'down' : ''} /></Suspense></span>
        : <MonsterSprite look={lead.look} type={lead.type} className={down ? 'down' : ''} />}</>, 'bs-monster', `${lead.look}|${lead.type}|${down}|${art?.base}|${trueScale}`));
    } else if (tile.kind === 'trap') { const triggered = token?.at === i; standups.push(stand(`t${i}`, p.x, foot, 60, () => <TrapIcon trap={tile.trap ?? 'spikes'} level={tile.level} triggered={triggered} />, 'bs-trap', `${tile.trap}|${tile.level}|${triggered}`)); }
    else if (tile.kind === 'vault') standups.push(stand(`v${i}`, p.x, foot, 54, () => <BoardTileIcon id="vault" kit={kit} />, 'bs-chest', kit));
  });
  if (art) {
    if (!lean) dress!.props.forEach((p, k) => { const url = art.props[p.i % Math.max(1, art.props.length)]; if (url) standups.push(stand(`p${k}`, p.x, p.y, 70, () => <img src={url} alt="" draggable={false} decoding="async" />, 'bs-prop', url)); });
    dress!.pieces.forEach((p, k) => { const url = art.piece[p.piece]; if (url) standups.push(stand(`k${k}`, p.x, p.y, p.piece === 'lift_car' ? 78 : 56, () => <img src={url} alt="" draggable={false} decoding="async" />, 'bs-prop', url)); });
  } else world.props.forEach((p, k) => { if (propUrl) standups.push(stand(`p${k}`, p.x, p.y, 64, () => <img src={propUrl} alt="" draggable={false} />, 'bs-prop', `plain|${propUrl}`)); });

  const rooms = (['final', 'mid', 'mini'] as const).flatMap(gate => {
    const p = world.rooms[gate];
    const staff = d.bosses[gate];
    const done = gatesDone !== undefined && gatesDone > GATE_INDEX[gate], next = gatesDone === GATE_INDEX[gate];
    const facade = art?.bossroom[gate] ?? kitTileUrl(kit, gate) ?? bossRoomUrl(kit, gate);
    const boss = staff.map(uid => company.monsters.find(m => m.uid === uid)).find(Boolean);
    const Tag = onBossRoom ? 'button' : 'div';
    const size = gate === 'final' ? 150 : 118;
    const foot = { x: p.x, y: p.y + size * 0.42 };
    const bossDown = (boss ? monsterHp[boss.uid] ?? 1 : 1) <= 0;
    const where = `${foot.x}|${foot.y}|${size}|${done}`;
    const quiet = !!token && (!next || !!landing); // redesign C: while a landing label shows, the next plate is its crown too
    // The building and its boss stand up (scaled art); the name plate below is the button (never scaled: 12 px text, 44 px tall).
    return [
      cached(`art-${gate}`, `${where}|${facade}|${boss?.look}|${boss?.type}|${bossDown}`, () => <div key={`art-${gate}`} ref={reg(`art-${gate}`, foot.x, foot.y, size, 'foot')} className={`bs-stand bs-room-stand ${done ? 'done' : ''}`} style={{ ...at(foot.x, foot.y, size, 'foot'), width: size }} aria-hidden="true">
        {facade && <img className="bs-room-art" src={facade} alt="" draggable={false} />}
        {boss && <span className="bs-room-boss"><MonsterSprite look={boss.look} type={boss.type} className={bossDown ? 'down' : ''} /></span>}
      </div>),
      cached(`room-${gate}`, `${where}|${next}|${!!token}|${quiet}|v2|${!!onBossRoom}|${family}|${staff.length}|${fnId(postDecor)}|${fnId(postNote)}`, () => <Tag key={`room-${gate}`} ref={reg(`room-${gate}`, foot.x, foot.y + 6, size, 'plate') as never} {...(onBossRoom ? { type: 'button' as const, onClick: () => onBossRoom(gate), 'data-boss-room': gate, 'data-post': `boss:${gate}` } : {})}
        data-coach={token && next ? 'raid.boss-room' : undefined} data-intro={token && next ? 'boss-room' : undefined} /* S2: E6's coach id for the room the alarm rings to (an attribute; no art or geometry) */
        className={`bs-room ${done ? 'done' : ''} ${next ? 'next' : ''} ${onBossRoom ? 'tappable' : ''}`} style={at(foot.x, foot.y + 6, size, 'plate')}
        data-collapsed={quiet ? '' : undefined} /* the lead (focus): in the raid only the room it heads for shows its name; the rest are their crown */>
        <b><GlyphTag kind={gate} /><span className={`bs-room-name${quiet ? ' a11y-sr' : ''}`}>{CONTENT05.board.bosses[gate]}</span></b>
        <small className={quiet ? 'a11y-sr' : undefined}>{family === 'run' && gate === 'final' ? 'The end of the road' : GATE_LABEL[gate]} · {staff.length ? `${staff.length} on duty` : 'unstaffed'}{done ? ' · cleared' : next ? ' · next' : ''}</small>
        {onBossRoom && <span className="a11y-sr">. Staff the {GATE_LABEL[gate]} room{postNote?.(`boss:${gate}`) ? `. ${postNote(`boss:${gate}`)}` : ''}</span>}
        {postDecor?.(`boss:${gate}`)}
      </Tag>),
    ];
  });

  // The step coin (doc 53 K3): the step number printed on a brass disc (the ink badge without the kit).
  const coin: CSSProperties | undefined = art?.coin ? { background: `url(${art.coin}) center / 100% 100% no-repeat`, color: '#23304B', boxShadow: 'none', minWidth: 32, height: 32, lineHeight: '32px' } : undefined; // under the tile, never over a head (board.css)
  const tiles = d.tiles.map((tile, i) => {
    const p = stopAt(i);
    const staff = tile.kind === 'minion_room' ? (d.rooms[String(i)] ?? []) : [];
    const alive = staff.filter(uid => (monsterHp[uid] ?? 1) > 0).length;
    const step = reach?.get(i);
    const fork = forkOptions.includes(i);
    const choice = choices?.find(x => x.tile === i);
    const manageable = !!onTile && (tile.kind === 'minion_room' || tile.kind === 'trap' || tile.kind === 'corridor');
    const label = tile.kind === 'trap' ? trapText(tile.trap ?? 'spikes').name : tile.kind === 'minion_room' ? roomName(d, i) : tileText(tile.kind).name;
    // While choosing (a Red Tape pause), a candidate tile is not a button: its tag is (below), so two neighbouring tiles
    // never cover each other's target (Q3's calm gate). The tile keeps its ring and stays lit.
    const click = choice && onChoice ? undefined : fork ? () => onChoose?.(i) : manageable ? () => onTile!({ tile: i }) : undefined;
    const Tag = click ? 'button' : 'div';
    const desks = tile.kind === 'minion_room' ? capacity(d, { kind: 'room', tile: i }, company) : 0;
    const filled = tile.kind === 'minion_room' ? alive + tempsAt(d, { kind: 'room', tile: i }, company) : 0;
    const facts = [tile.level > 1 && (tile.kind === 'trap' || tile.kind === 'minion_room') ? `level ${tile.level}` : '', tile.kind === 'minion_room' ? `${filled} of ${desks} desks filled` : '',
      step ? `${step} step${step === 1 ? '' : 's'} away` : '', token?.at === i ? 'the party is here' : ''].filter(Boolean).join(', ');
    const unseen = !!fogged?.has(i);
    const named = unseen ? (step ? `Unseen stop, ${step} step${step === 1 ? '' : 's'} away` : 'Unseen stop') : facts ? `${label}, ${facts}` : label;
    const corridor = fork ? branchLabel(layout, i, token?.at) : null;
    const quiet = raidView && !step && !fork; // markers only where the roll can reach (the rest stays a picture)
    const key = `tap${i}`;
    const sig = [d.n, p.x, p.y, tile.kind, tile.level, named, corridor, step, fork, manageable, !!click, choice?.label ?? '', token?.at === i, spotlight === i, promoted?.tile === i, quiet,
      step && hope?.best === i, hope?.tiles.get(i)?.hope, tip?.tile === i, unseen, raidView, filled, desks, art?.coin, fnId(postDecor), fnId(postNote), fnId(tileDecor)].join('|');
    return cached(key, sig, () => <Tag key={key} ref={reg(key, p.x, p.y, STOP, 'tap') as never}
      {...(click ? { type: 'button' as const, onClick: click, onFocus: () => lookAt(i), 'aria-label': fork ? `Send them this way: ${named} (${corridor})` : `Manage ${named}${(tile.kind === 'minion_room' && postNote?.(`room:${i}`)) ? `. ${postNote!(`room:${i}`)}` : ''}` } : { role: 'group', 'aria-label': named })}
      {...tipProps(i)} aria-describedby={tip?.tile === i ? tipId : undefined} data-cat={categoryOf(tile.kind)} data-tile={i} /* S2: useTileScreenPos (E3) */ data-coach={raidView && token?.at === i && tile.kind === 'trap' ? 'raid.trap' : undefined} data-intro={raidView && token?.at === i && tile.kind === 'trap' ? 'trap-tile' : undefined} /* S2: E6's coach id */ data-post={tile.kind === 'minion_room' && manageable ? `room:${i}` : undefined}
      className={`bs-tap bs-kind-${tile.kind} ${step ? 'reach' : ''} ${fork ? 'fork-option' : ''} ${manageable ? 'manageable' : ''} ${token?.at === i ? 'here' : ''} ${spotlight === i ? 'v61-spotlight' : ''} ${promoted?.tile === i ? 'v61-promoted' : ''} ${quiet ? 'bs-quiet' : ''}${step && hope?.best === i ? ' jc-best' : ''}${choice && onChoice ? ' bs-choice reach' : ''}` /* a choice is a landing: the reach ring */}
      style={at(p.x, p.y, STOP, 'tap')}>
      {!unseen && <GlyphTag kind={tile.kind} />}
      <i className="a11y-ring" aria-hidden="true" />
      {(tile.kind === 'trap' || tile.kind === 'minion_room') && tile.level > 1 && !raidView && <span className="bs-level" aria-hidden="true" data-badge={tile.level} data-posted={tile.kind === 'minion_room' && manageable && postDecor && filled ? '' : undefined} /* the lead: never over the posted monster's face (boardLayers.css) */ />}
      {tile.kind === 'minion_room' && !raidView && <span className={`bs-staff ${!filled ? 'empty' : filled >= desks ? 'full' : ''}`} aria-hidden="true" data-badge={`${filled}/${desks}`} />}
      {step && <span className="bs-step" data-hope={hope?.tiles.get(i)?.hope} aria-hidden="true" data-badge={step} style={coin} />}
      {tile.kind === 'minion_room' && manageable && postDecor?.(`room:${i}`)}
    </Tag>);
  });
  // v1.0 E3 live events: a tile's sticker sits on the tile but outside its button (S7's calm a11y: text inside a tile button
  // that its name doesn't include failed axe label-content-name-mismatch). Its own box, the same place, takes no taps; its
  // screen-reader line ("Confidential bin: +10 Brownie Points") is read where it is.
  const decors = tileDecor ? d.tiles.map((_, i) => {
    const node = tileDecor(i);
    if (!node) return null;
    const p = stopAt(i), key = `decor${i}`;
    return <span key={key} ref={reg(key, p.x, p.y, STOP, 'tap')} className="bs-decor" data-decor={i} style={at(p.x, p.y, STOP, 'tap')}>{node}</span>;
  }) : null;

  // Fork options name their corridor on the board (beside the button, not in it: the button's name already says it).
  const corridors = forkOptions.map(o => { const p = stopAt(o), key = `cor${o}`; return <span key={key} ref={reg(key, p.x, p.y + STOP * 0.62, STOP, 'label')} className="bs-corridor" style={at(p.x, p.y + STOP * 0.62, STOP, 'label')} aria-hidden="true">{branchLabel(layout, o, token?.at)}{forkTags?.[o] && <><br /><span data-fork-tag={o}>{forkTags[o]}</span></>}{/* its landing, a second line in the label's own type */}</span>; });
  // S2 × S7: a Red Tape choice is its tag: a button (at least 44 px, named by the whole choice) that settles like a room
  // plate (settlePlates: inside the board, clear of every tile and of the other tags, a leader line back to its tile), so
  // each option has its own unobstructed target however close the landings are (Q3's calm gate).
  const choiceTags = onChoice ? (choices ?? []).map(x => { const p = stopAt(x.tile), key = `choice${x.tile}`; return <button key={key} type="button" ref={reg(key, p.x, p.y + STOP * 0.62, STOP, 'plate') as never} className="bs-corridor" data-choice={x.tile} data-choice-tag={x.tile} aria-label={x.label} style={at(p.x, p.y + STOP * 0.62, STOP, 'plate')} onClick={() => onChoice(x.tile)}>{x.tag}</button>; }) : null;
  // S2, redesign C: the one label while they move (aria-hidden: the dice tray says the same, as a status).
  const landingEl = landing ? (() => { const p = stopAt(landing.tile), key = `landing${landing.tile}`; return <div key={key} ref={reg(key, p.x, p.y + STOP * 0.62, STOP, 'plate')} className="bs-landing" data-landing={landing.tile} aria-hidden="true" style={at(p.x, p.y + STOP * 0.62, STOP, 'plate')}>
    <small>{landing.kicker}</small><b>{landing.title}</b>{landing.line && <span>{landing.line}</span>}
  </div>; })() : null;
  const t = tok.current;
  const progress = family === 'run' && layout.end !== null && token ? Math.max(0, Math.min(1, 1 - (stopAt(token.at).y - stopAt(layout.end).y) / Math.max(1, stopAt(0).y - stopAt(layout.end).y))) : null;
  return <div className={`v5-board-viewport bs-viewport ${scrollTail !== undefined ? 'bs-home' : ''}`} data-board={family === 'run' ? 'road' : 'diorama'} data-shape={layout.shape} data-overview={overview || undefined}>
    {follow && token && <button type="button" className="bs-zoom" data-board-zoom aria-pressed={overview} onClick={() => setOverview(o => !o)}>{/* raid room: the whole board, and back to the party (first in the board's focus order) */}
      <svg viewBox="0 0 24 24" aria-hidden="true" className="ds-i">{overview ? <><circle cx="12" cy="12" r="3.2" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3" /></> : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}</svg>
      <span className="a11y-sr">Whole board</span>
    </button>}
    <div className={`bs-stage v5-plan-stage bs-${family}`} ref={box} data-lean={lean || undefined} data-choosing={onChoice && choices?.length ? '' : undefined} data-moving={moving ? '' : undefined} style={{
      ...(art ? { background: `radial-gradient(120% 78% at 50% ${family === 'run' ? 85 : 78}%, ${art.sky.hi}, ${art.sky.lo} 74%)`, ['--bs-lip' as string]: art.sky.lip } : {}) }}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
      {planeEl}
      <div className="bs-over" onClickCapture={aimTap}>
        {staged && standups}
        {rooms}
        {ring && (() => { const p = stopAt(ring.at); return <div key={ring.key} ref={reg('ring', p.x, p.y, STOP * 1.3, 'center')} className="bs-ring" style={{ ...at(p.x, p.y, STOP * 1.3, 'center'), width: STOP * 1.3, height: STOP * 1.3 }} aria-hidden="true">{motion && <motion.LandingDust size={STOP} />}</div>; })()}{/* S5: paper dust on the floor where the party lands */}
        {token && t && <div className={`bs-token ${token.hopping ? 'hop' : ''}`} ref={tokenEl} aria-hidden="true">
          <i className="bs-token-base" />{baseOf(46)}<CharacterSprite look={token.look} classId={token.classId} pose="idle" />
        </div>}
        {token && t && <span className="bs-count" ref={countEl} aria-hidden="true">{token.count}</span>}
        {tiles}
        {decors}
        {corridors}
        {choiceTags}{landingEl}
        {promoted && (() => { const p = stopAt(promoted.tile); return <div key={`promo${promoted.key}`} ref={reg('promo', p.x, p.y - STOP * 0.6, 120, 'label')} className="bs-promo" style={at(p.x, p.y - STOP * 0.6, 120, 'label')} aria-live="polite"><b>{promoted.label}</b></div>; })()}
        {callout && (() => { const p = stopAt(callout.tile); return <div key={`call${callout.key}`} ref={reg('call', p.x, p.y - STOP * 0.9, 140, 'label')} className="jc-callout bs-callout" data-kind={callout.kind} style={at(p.x, p.y - STOP * 0.9, 140, 'label')}>{callout.text}</div>; })()}
      </div>
      {progress !== null && <div className="bs-rail" aria-hidden="true">
        {(['mini', 'mid'] as const).map(g => { const y = world.rooms[g].y; const f = 1 - (y - stopAt(layout.end!).y) / Math.max(1, stopAt(0).y - stopAt(layout.end!).y); return <i key={g} className={`bs-rail-boss ${gatesDone !== undefined && gatesDone > GATE_INDEX[g] ? 'done' : ''}`} style={{ bottom: `${Math.max(4, Math.min(96, f * 100))}%` }} />; })}
        <i className="bs-rail-heart" style={{ bottom: '96%' }} />
        <b style={{ bottom: `${Math.round(progress * 92 + 2)}%` }} />
      </div>}
      {tip && tipInfo && <TileTip info={tipInfo} anchor={tip.el} id={tipId} />}
    </div>
    {dock && <div className="bs-dock" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 6000, display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}><div style={{ pointerEvents: 'auto' }}>{dock}</div></div>}
  </div>;
}
