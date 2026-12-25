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
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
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

const GATE_LABEL: Record<BossGate, string> = { mini: 'Mini-boss', mid: 'Mid-boss', final: 'Final boss' };
const GATE_INDEX: Record<BossGate, number> = { mini: 0, mid: 1, final: 2 };

/**
 * FloorPlan's props, plus two Board Stage options:
 * - `fog`: a reveal radius in steps (docs/53 C, for event and endless boards): stops farther than this from the party
 *   lie under the blueprint fog, their stand-ups hidden and their names "Unseen stop". Raids in your own dungeon pass none.
 * - `dock`: something another team mounts on the board (Package D's dice), laid over the board's bottom edge. The board
 *   only places it; the component stays theirs.
 */
export type BoardStageProps = FloorPlanProps & { fog?: number; dock?: ReactNode };
/**
 * The board: Classic (FloorPlan) or the Diorama by shape family.
 *
 * Perf (C10, docs/65 B20, change 20261225-claude-perf-001): the board is a memo boundary. Its parent (the raid screen)
 * re-renders on every step of a turn (the dice, each hop, a popup) and on every company change, while the board's own
 * inputs change far less often. `boardPropsEqual` compares what the board draws from: the company minus the two keys
 * every raid step rewrites (`raid`, which the board takes through its own props, and `lastActive`, the act stamp),
 * small props by value, and callbacks by presence only: the board always calls the latest ones, through `latest`.
 */
export function BoardStage(props: BoardStageProps) {
  const latest = useRef(props);
  useLayoutEffect(() => { latest.current = props; });
  const calls = useMemo(() => ({
    onChoose: (n: number) => latest.current.onChoose?.(n),
    onTile: (t: { tile: number }) => latest.current.onTile?.(t),
    onBossRoom: (g: BossGate) => latest.current.onBossRoom?.(g),
  }), []);
  return <BoardStageMemo {...props} onChoose={props.onChoose && calls.onChoose} onTile={props.onTile && calls.onTile} onBossRoom={props.onBossRoom && calls.onBossRoom} />;
}
const BoardStageMemo = memo(function BoardStageView({ fog, dock, ...props }: BoardStageProps) {
  const pref = useBoardPref();
  useScreenLoads(); // a chunk that arrives (art, a screen) still redraws the board, as it redraws the app
  if (pref === 'classic' || props.edit) return dock ? <><FloorPlan {...props} />{dock}</> : <FloorPlan {...props} />;
  return <Diorama {...props} fog={fog} dock={dock} />;
}, boardPropsEqual);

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
export const planeTransform = (c: Camera) => `translate(${r2(c.cx)}px, ${r2(c.cy)}px) rotateX(${c.tilt}deg) scale(${r3(c.zoom)}) translate(${r2(-c.tx)}px, ${r2(-c.ty)}px)`;
const r2 = (x: number) => Math.round(x * 100) / 100, r3 = (x: number) => Math.round(x * 1000) / 1000;
/** Every stop is at least this big as a tap target (px), whatever the perspective does to its slab. */
export const TAP_MIN = 48;

/** World positions of a layout: stops, the walkway, boss rooms and a few props off the path. */
export interface World { w: number; h: number; stops: { x: number; y: number }[]; rooms: Record<BossGate, { x: number; y: number }>; props: { x: number; y: number }[]; segs: [number, number][]; lift: [number, number] | null }
const worlds = new WeakMap<BoardLayout, World>();
/** Exported for the tests (tests/perf-board-world.test.ts). */
export function worldOf(layout: BoardLayout): World {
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
export function placeStyle(c: Camera, wx: number, wy: number, size: number, anchor: Anchor, view: { w: number; h: number }): { transform: string; width?: number; height?: number; zIndex: number; hidden: boolean } {
  const s = project(c, wx, wy);
  const hidden = c.persp - s.z < 120 || s.x < -160 || s.x > view.w + 160 || s.y < -220 || s.y > view.h + 260;
  const z = Math.round(s.y);
  if (anchor === 'tap') {
    const sz = size * c.zoom * s.k, w = Math.max(TAP_MIN, sz), h = Math.max(TAP_MIN, sz * Math.cos((c.tilt * Math.PI) / 180));
    return { transform: `translate(${r2(s.x - w / 2)}px, ${r2(s.y - h / 2)}px)`, width: Math.round(w), height: Math.round(h), zIndex: z + 2000, hidden };
  }
  // A name plate stays whole on screen (clamped to the viewport's sides) and reads over the slab markers.
  if (anchor === 'plate') return { transform: `translate(${r2(Math.max(84, Math.min(view.w - 84, s.x)))}px, ${r2(s.y)}px) translate(-50%, 0)`, zIndex: z + 2400, hidden };
  if (anchor === 'label') return { transform: `translate(${r2(s.x)}px, ${r2(s.y)}px) translate(-50%, -50%)`, zIndex: z + 2600, hidden };
  return { transform: `translate(${r2(s.x)}px, ${r2(s.y)}px) translate(-50%, ${anchor === 'foot' ? '-100%' : '-50%'}) scale(${r3(c.zoom * s.k)})`, zIndex: z, hidden };
}

function Diorama({ company, d, token, reach, forkOptions = [], onChoose, onTile, onBossRoom, monsterHp = {}, gatesDone, follow = true, spotlight, promoted, scrollTail, burnt = [], hope, callout, fog, dock }: BoardStageProps) {
  const layout = layoutOf(d);
  const family = shapeFamily(layout.shape);
  const F = FAMILY[family];
  const world = worldOf(layout);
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
  const reduced = useMemo(() => prefersReducedMotion(), []);
  const kind = follow ? 'raid' : 'home';
  const box = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const [view, setView] = useState(() => lastView[kind] ?? { w: 360, h: follow ? 300 : 420 });
  useLayoutEffect(() => {
    const el = box.current; if (!el) return;
    const measure = () => { const next = { w: el.clientWidth, h: el.clientHeight }; if (!next.w || !next.h) return; lastView[kind] = next; setView(v => (v.w === next.w && v.h === next.h ? v : next)); };
    if (typeof ResizeObserver === 'undefined') { measure(); return; }
    const ro = new ResizeObserver(measure); ro.observe(el);
    return () => ro.disconnect();
  }, [kind]);
  const zoom = Math.max(F.minZoom, Math.min(F.maxZoom, view.w / F.fit));
  const halfW = view.w / zoom / 2;
  const clampX = (x: number) => (world.w <= halfW * 2 ? world.w / 2 : Math.max(halfW * 0.9, Math.min(world.w - halfW * 0.9, x)));
  // The far side recedes under the tilt, so the camera stops well inside the top edge (no empty sky over the board).
  const clampY = (y: number) => (world.h < UNIT * 0.8 ? world.h / 2 : Math.max(UNIT * 0.28, Math.min(world.h - UNIT * 0.12, y)));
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
  const target = { x: clampX(goal.x), y: clampY(goal.y) };

  // ---------- animation state (refs: the frame loop writes the DOM directly) ----------
  const cam = useRef<Camera | null>(null);
  if (!cam.current) cam.current = { tilt: F.tilt, persp: F.persp, zoom, cx: view.w / 2, cy: view.h * F.anchorY, tx: target.x, ty: target.y };
  const want = useRef({ ...target, zoom, punch: 1 });
  want.current = { ...want.current, ...target, zoom };
  const tok = useRef<{ x: number; y: number; lift: number; from: { x: number; y: number }; to: { x: number; y: number }; t0: number; ms: number; fade: boolean } | null>(null);
  if (!tok.current && here) tok.current = { x: here.x, y: here.y, lift: 0, from: here, to: here, t0: 0, ms: 0, fade: false };
  const placed = useRef<Map<string, Placed>>(new Map());
  const tokenEl = useRef<HTMLDivElement>(null);
  const countEl = useRef<HTMLSpanElement>(null); // the party count: unscaled, so its number stays 12 px and up
  const frame = useRef(0);
  const [ring, setRing] = useState<{ key: number; at: number } | null>(null);

  const write = useCallback(() => {
    const c = cam.current!;
    if (plane.current) plane.current.style.transform = planeTransform(c);
    for (const p of placed.current.values()) {
      const st = placeStyle(c, p.wx, p.wy, p.size, p.anchor, view);
      p.el.style.transform = st.transform;
      if (st.width !== undefined) { p.el.style.width = `${st.width}px`; p.el.style.height = `${st.height}px`; }
      p.el.style.opacity = st.hidden ? '0' : '';
      p.el.style.zIndex = String(st.zIndex);
    }
    const t = tok.current;
    if (t && tokenEl.current) {
      const s = project(c, t.x, t.y);
      // The party never shrinks below 90% on the far rows: it is the one thing the eye must find.
      const foot = s.y + STOP * 0.18 * c.zoom * s.k - t.lift * s.k, scale = c.zoom * Math.max(0.9, s.k);
      tokenEl.current.style.transform = `translate(${r2(s.x)}px, ${r2(foot)}px) translate(-50%, -100%) scale(${r3(scale)})`;
      tokenEl.current.style.zIndex = String(Math.round(s.y) + 1500);
      if (countEl.current) { countEl.current.style.transform = `translate(${r2(s.x + 30 * scale)}px, ${r2(foot - 120 * scale)}px)`; countEl.current.style.zIndex = String(Math.round(s.y) + 1501); }
    }
  }, [view.w, view.h]);

  const lastFrame = useRef(0);
  const tick = useCallback((now: number) => {
    frame.current = 0;
    if (lastFrame.current && budget.current!.sample(now - lastFrame.current)) setLean(true);
    const c = cam.current!, g = want.current;
    let moving = false;
    const t = tok.current;
    if (t && t.ms > 0) {
      const k = Math.min(1, (now - t.t0) / t.ms);
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      if (t.fade) { if (k >= 0.5) { t.x = t.to.x; t.y = t.to.y; } if (tokenEl.current) tokenEl.current.style.opacity = String(Math.abs(1 - 2 * k)); }
      else { t.x = t.from.x + (t.to.x - t.from.x) * e; t.y = t.from.y + (t.to.y - t.from.y) * e; t.lift = Math.sin(Math.PI * k) * 34; }
      if (k >= 1) { t.ms = 0; t.lift = 0; t.x = t.to.x; t.y = t.to.y; if (tokenEl.current) tokenEl.current.style.opacity = ''; } else moving = true;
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
  useEffect(() => { kick(); }, [target.x, target.y, zoom, kick]);
  // The token moved: hop to the next stop (a long jump, like the lift, fades instead).
  const lastAt = useRef(token?.at);
  const wasHopping = useRef(!!token?.hopping);
  useEffect(() => {
    if (!token || !tok.current) return;
    const to = stopAt(token.at), t = tok.current;
    if (lastAt.current !== token.at) {
      const far = Math.hypot(to.x - t.x, to.y - t.y) > UNIT * 0.42;
      if (reduced) { t.x = to.x; t.y = to.y; t.ms = 0; }
      else { t.from = { x: t.x, y: t.y }; t.to = to; t.t0 = performance.now(); t.ms = far ? 420 : 190; t.fade = far; }
      lastAt.current = token.at;
      kick();
    }
    // Landing: the hop sequence just ended here (a ring). No zoom punch: rescaling the plane re-rasterises it (docs/53 §5.5).
    if (wasHopping.current && !token.hopping) { if (!reduced) setRing({ key: Date.now(), at: token.at }); }
    wasHopping.current = !!token.hopping;
  }, [token?.at, token?.hopping]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!ring) return; const t = window.setTimeout(() => setRing(null), 700); return () => window.clearTimeout(t); }, [ring]);

  // Register an overlay element at a world point (the frame loop places it).
  const reg = (key: string, wx: number, wy: number, size: number, anchor: Anchor) => (el: HTMLElement | null) => {
    if (el) placed.current.set(key, { el, wx, wy, size, anchor }); else placed.current.delete(key);
  };
  // First paint (and SSR): place everything from the current camera in the markup itself.
  const at = (wx: number, wy: number, size: number, anchor: Anchor): CSSProperties => {
    const st = placeStyle(cam.current!, wx, wy, size, anchor, view);
    return { transform: st.transform, zIndex: st.zIndex, ...(st.width !== undefined ? { width: st.width, height: st.height } : {}), ...(st.hidden ? { opacity: 0 } : {}) };
  };
  useLayoutEffect(() => { write(); });

  // ---------- Home: drag to look around (the raid follows the party) ----------
  const drag = useRef<{ id: number; x: number; y: number; tx: number; ty: number; moved: boolean } | null>(null);
  const onDown = (e: RPointerEvent<HTMLDivElement>) => { if (follow || e.button !== 0) return; const c = cam.current!; drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, tx: c.tx, ty: c.ty, moved: false }; };
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const g = drag.current; if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.moved && Math.hypot(dx, dy) < 8) return;
    g.moved = true;
    const c = cam.current!;
    setPan({ x: clampX(g.tx - dx / c.zoom), y: clampY(g.ty - dy / c.zoom / Math.cos((c.tilt * Math.PI) / 180)) });
  };
  const onUp = () => { drag.current = null; };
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
      if (lead) standups.push(stand(`m${i}`, p.x, foot, 74, () => <>{base}<MonsterSprite look={lead.look} type={lead.type} className={down ? 'down' : ''} /></>, 'bs-monster', `${lead.look}|${lead.type}|${down}|${art?.base}`));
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
    // The building and its boss stand up (scaled art); the name plate below is the button (never scaled: 12 px text, 44 px tall).
    return [
      cached(`art-${gate}`, `${where}|${facade}|${boss?.look}|${boss?.type}|${bossDown}`, () => <div key={`art-${gate}`} ref={reg(`art-${gate}`, foot.x, foot.y, size, 'foot')} className={`bs-stand bs-room-stand ${done ? 'done' : ''}`} style={{ ...at(foot.x, foot.y, size, 'foot'), width: size }} aria-hidden="true">
        {facade && <img className="bs-room-art" src={facade} alt="" draggable={false} />}
        {boss && <span className="bs-room-boss"><MonsterSprite look={boss.look} type={boss.type} className={bossDown ? 'down' : ''} /></span>}
      </div>),
      cached(`room-${gate}`, `${where}|${next}|${!!onBossRoom}|${family}|${staff.length}`, () => <Tag key={`room-${gate}`} ref={reg(`room-${gate}`, foot.x, foot.y + 6, size, 'plate') as never} {...(onBossRoom ? { type: 'button' as const, onClick: () => onBossRoom(gate), 'data-boss-room': gate } : {})}
        className={`bs-room ${done ? 'done' : ''} ${next ? 'next' : ''} ${onBossRoom ? 'tappable' : ''}`} style={at(foot.x, foot.y + 6, size, 'plate')}>
        <b><GlyphTag kind={gate} />{CONTENT05.board.bosses[gate]}</b>
        <small>{family === 'run' && gate === 'final' ? 'The end of the road' : GATE_LABEL[gate]} · {staff.length ? `${staff.length} on duty` : 'unstaffed'}{done ? ' · cleared' : next ? ' · next' : ''}</small>
        {onBossRoom && <span className="a11y-sr">. Staff the {GATE_LABEL[gate]} room</span>}
      </Tag>),
    ];
  });

  // The step coin (doc 53 K3): the step number printed on a brass disc (the ink badge without the kit).
  const coin: CSSProperties | undefined = art?.coin ? { background: `url(${art.coin}) center / 100% 100% no-repeat`, color: '#23304B', boxShadow: 'none', minWidth: 32, height: 32, lineHeight: '32px', top: -32 } : undefined;
  const tiles = d.tiles.map((tile, i) => {
    const p = stopAt(i);
    const staff = tile.kind === 'minion_room' ? (d.rooms[String(i)] ?? []) : [];
    const alive = staff.filter(uid => (monsterHp[uid] ?? 1) > 0).length;
    const step = reach?.get(i);
    const fork = forkOptions.includes(i);
    const manageable = !!onTile && (tile.kind === 'minion_room' || tile.kind === 'trap' || tile.kind === 'corridor');
    const label = tile.kind === 'trap' ? trapText(tile.trap ?? 'spikes').name : tile.kind === 'minion_room' ? roomName(d, i) : tileText(tile.kind).name;
    const click = fork ? () => onChoose?.(i) : manageable ? () => onTile!({ tile: i }) : undefined;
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
    const sig = [d.n, p.x, p.y, tile.kind, tile.level, named, corridor, step, fork, manageable, !!click, token?.at === i, spotlight === i, promoted?.tile === i, quiet,
      step && hope?.best === i, hope?.tiles.get(i)?.hope, tip?.tile === i, unseen, raidView, filled, desks, art?.coin].join('|');
    return cached(key, sig, () => <Tag key={key} ref={reg(key, p.x, p.y, STOP, 'tap') as never}
      {...(click ? { type: 'button' as const, onClick: click, onFocus: () => lookAt(i), 'aria-label': fork ? `Send them this way: ${named} (${corridor})` : `Manage ${named}` } : { role: 'group', 'aria-label': named })}
      {...tipProps(i)} aria-describedby={tip?.tile === i ? tipId : undefined} data-cat={categoryOf(tile.kind)}
      className={`bs-tap bs-kind-${tile.kind} ${step ? 'reach' : ''} ${fork ? 'fork-option' : ''} ${manageable ? 'manageable' : ''} ${token?.at === i ? 'here' : ''} ${spotlight === i ? 'v61-spotlight' : ''} ${promoted?.tile === i ? 'v61-promoted' : ''} ${quiet ? 'bs-quiet' : ''}${step && hope?.best === i ? ' jc-best' : ''}`}
      style={at(p.x, p.y, STOP, 'tap')}>
      {!unseen && <GlyphTag kind={tile.kind} />}
      <i className="a11y-ring" aria-hidden="true" />
      {(tile.kind === 'trap' || tile.kind === 'minion_room') && tile.level > 1 && !raidView && <span className="bs-level" aria-hidden="true" data-badge={tile.level} />}
      {tile.kind === 'minion_room' && !raidView && <span className={`bs-staff ${!filled ? 'empty' : filled >= desks ? 'full' : ''}`} aria-hidden="true" data-badge={`${filled}/${desks}`} />}
      {step && <span className="bs-step" data-hope={hope?.tiles.get(i)?.hope} aria-hidden="true" data-badge={step} style={coin} />}
    </Tag>);
  });

  // Fork options name their corridor on the board (beside the button, not in it: the button's name already says it).
  const corridors = forkOptions.map(o => { const p = stopAt(o), key = `cor${o}`; return <span key={key} ref={reg(key, p.x, p.y + STOP * 0.62, STOP, 'label')} className="bs-corridor" style={at(p.x, p.y + STOP * 0.62, STOP, 'label')} aria-hidden="true">{branchLabel(layout, o, token?.at)}</span>; });
  const t = tok.current;
  const progress = family === 'run' && layout.end !== null && token ? Math.max(0, Math.min(1, 1 - (stopAt(token.at).y - stopAt(layout.end).y) / Math.max(1, stopAt(0).y - stopAt(layout.end).y))) : null;
  return <div className={`v5-board-viewport bs-viewport ${scrollTail !== undefined ? 'bs-home' : ''}`} data-board={family === 'run' ? 'road' : 'diorama'} data-shape={layout.shape}>
    <div className={`bs-stage v5-plan-stage bs-${family}`} ref={box} data-lean={lean || undefined} style={{ perspective: `${F.persp}px`, perspectiveOrigin: `${view.w / 2}px ${view.h * F.anchorY}px`,
      ...(art ? { background: `radial-gradient(120% 78% at 50% ${family === 'run' ? 85 : 78}%, ${art.sky.hi}, ${art.sky.lo} 74%)`, ['--bs-lip' as string]: art.sky.lip } : {}) }}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
      {planeEl}
      <div className="bs-over">
        {standups}
        {rooms}
        {ring && (() => { const p = stopAt(ring.at); return <div key={ring.key} ref={reg('ring', p.x, p.y, STOP * 1.3, 'center')} className="bs-ring" style={{ ...at(p.x, p.y, STOP * 1.3, 'center'), width: STOP * 1.3, height: STOP * 1.3 }} aria-hidden="true" />; })()}
        {token && t && <div className={`bs-token ${token.hopping ? 'hop' : ''}`} ref={tokenEl} aria-hidden="true">
          <i className="bs-token-base" />{baseOf(46)}<CharacterSprite look={token.look} classId={token.classId} pose="idle" />
        </div>}
        {token && t && <span className="bs-count" ref={countEl} aria-hidden="true">{token.count}</span>}
        {tiles}
        {corridors}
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
