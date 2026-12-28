/**
 * v0.8 board legibility (Tommy, 2026-12-23: "I can barely tell what they are, on an actual phone screen").
 * Presentation only, no gameplay: every board tile kind gets a category (coloured ring) and a bold one-colour glyph
 * that reads at 24 px; tiles are sized from the space the layout leaves; long-press (or hover / keyboard focus) opens
 * a tooltip card; a Legend sheet explains every kind. Colours live in v08-board.css (one :root block of
 * custom properties) so a palette swap never touches this file.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type FocusEvent as RFocusEvent, type MouseEvent as RMouseEvent, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { CompanyState } from '../engine/company';
import { monsterText } from '../engine/content';
import { CONTENT05, tileText, trapText } from '../engine/content05';
import { roomName } from '../engine/content07';
import { capacity, tempsAt, type DungeonState } from '../engine/dungeon';
import { BOARD_ASPECT, type BoardLayout } from '../engine/board';
import { BOSS_GATES, DIVISION_TILE_IDS, TILE_IDS, type BossGate, type TileId } from '../engine/types';
import { BoardTileIcon, TrapIcon } from './art05';
import { Drawer } from './paper';
import './v08-board.css';

// ---------- categories ----------
export type TileCategory = 'danger' | 'help' | 'loot' | 'perk' | 'boss' | 'neutral';
export type LegendKind = TileId | BossGate;
/** Every board kind's category. Danger = hurts or stalls the heroes (your side); help = helps the heroes. */
export const TILE_CATEGORY: Record<LegendKind, TileCategory> = {
  minion_room: 'danger', trap: 'danger', sorting: 'danger', walk_in: 'danger', grill: 'danger',
  campfire: 'help', shrine: 'help',
  vault: 'loot', start: 'loot', dead_letter: 'loot',
  build: 'perk', card_shrine: 'perk', memo: 'perk',
  corridor: 'neutral',
  // v0.9 Remodel: the Franchise Builder's special rooms. Records and Furnace hurt or strip the heroes; the Break Room is a perk for your staff.
  records: 'danger', furnace: 'danger', break_room: 'perk',
  mini: 'boss', mid: 'boss', final: 'boss',
};
export const CATEGORY_ORDER: TileCategory[] = ['danger', 'help', 'loot', 'perk', 'boss', 'neutral'];
export const CATEGORY_TEXT: Record<TileCategory, { label: string; meaning: string }> = {
  danger: { label: 'Danger', meaning: 'Your rooms and traps: they hurt or stall the heroes.' },
  help: { label: 'Hero aid', meaning: 'Heals or blesses the heroes. Herd them away from these.' },
  loot: { label: 'Loot', meaning: 'Gold, gems or treasure change hands here.' },
  perk: { label: 'Your perk', meaning: 'A free build, a new trick for your crew, or a choice.' },
  boss: { label: 'Boss room', meaning: 'Your bosses wait here. The alarm sends the party in.' },
  neutral: { label: 'Corridor', meaning: 'Empty floor. A build site can put a trap here.' },
};
export const categoryOf = (kind: LegendKind): TileCategory => TILE_CATEGORY[kind] ?? 'neutral';

// ---------- glyphs: bold, one colour (currentColor), drawn on a 24 px grid ----------
const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const GLYPHS: Record<LegendKind, ReactNode> = {
  minion_room: <><path {...S} d="M5 19 17 7M19 19 7 7" /><path {...S} strokeWidth={3.2} d="M4 15l5 5M20 15l-5 5" /><path fill="currentColor" d="M16 4h4v4zM8 4H4v4z" /></>,
  trap: <path fill="currentColor" d="M1.5 21 6 9l4.5 12zM7.5 21 12 4l4.5 17zM13.5 21 18 9l4.5 12z" />,
  vault: <><path fill="currentColor" d="M12 2.5 21.5 9.5 12 21.5 2.5 9.5z" /><path fill="none" stroke="var(--v8b-cat, #fff)" strokeWidth={1.5} d="M2.5 9.5h19M8 9.5l4 12 4-12M8 9.5 12 2.5l4 7" /></>,
  campfire: <><path fill="currentColor" d="M12 1.5c1.6 4.4 6.5 6.4 6.5 11.5a6.5 6.5 0 0 1-13 0c0-3 1.6-4.9 3-6.6.4 2.2 1.4 3.4 2.6 3.9C10.6 7.3 11 4.6 12 1.5z" /><path {...S} strokeWidth={2.6} d="M4 22 20 19M4 19l16 3" /></>,
  shrine: <path fill="currentColor" d="M12 1.5 14.6 9.4 22.5 12 14.6 14.6 12 22.5 9.4 14.6 1.5 12 9.4 9.4z" />,
  build: <><rect fill="currentColor" x="3" y="3" width="15" height="7" rx="1.5" transform="rotate(-20 10.5 6.5)" /><path {...S} strokeWidth={3.6} d="M12 10.5 16 21.5" /></>,
  card_shrine: <><rect fill="none" stroke="currentColor" strokeWidth={2.4} x="2.5" y="5.5" width="11" height="16" rx="2" transform="rotate(-14 8 13.5)" /><rect fill="currentColor" x="9.5" y="2.5" width="12" height="17" rx="2" transform="rotate(10 15.5 11)" /></>,
  memo: <><rect fill="none" stroke="currentColor" strokeWidth={2.8} x="2.5" y="5" width="19" height="14" rx="2" /><path {...S} strokeWidth={2.6} d="M3.5 6.5 12 13.5l8.5-7" /></>,
  corridor: <><circle fill="currentColor" cx="4.5" cy="12" r="2.6" /><circle fill="currentColor" cx="12" cy="12" r="2.6" /><circle fill="currentColor" cx="19.5" cy="12" r="2.6" /></>,
  start: <><path {...S} d="M5.5 2.5v19" /><path fill="currentColor" d="M7 3.5 20 7.5 7 12.5z" /></>,
  sorting: <><path fill="currentColor" d="M9 2.5h6v7.5h4.5V15h-15v-5H9z" /><rect fill="currentColor" x="3" y="17.5" width="18" height="3.5" rx="1" /></>,
  dead_letter: <><rect fill="none" stroke="currentColor" strokeWidth={2.8} x="2.5" y="5" width="19" height="14" rx="2" /><path {...S} strokeWidth={2.6} d="M8 8.5l8 7M16 8.5l-8 7" /></>,
  walk_in: <><path {...S} strokeWidth={2.8} d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17" /><path {...S} strokeWidth={2.2} d="M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5" /></>,
  grill: <><path {...S} d="M3.5 9.5h17M3.5 14h17" /><path {...S} strokeWidth={2.6} d="M6 9.5v4.5M12 9.5v4.5M18 9.5v4.5M7 18.5l-2 3M17 18.5l2 3" /><path fill="currentColor" d="M9 7.5c0-2 1.5-2.5 1.5-4.5 1.5 1 2 2.2 1.6 4.5zM13.5 7.5c0-1.6 1.2-2 1.2-3.6 1.2.8 1.6 1.8 1.3 3.6z" /></>,
  // v0.9 Remodel: a mug with steam, a three-drawer cabinet, a furnace door with a grate.
  break_room: <><path fill="currentColor" d="M4 10h12v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" /><path {...S} strokeWidth={2.6} d="M16 12h2a2.5 2.5 0 0 1 0 5h-2M8 7.5c0-1.5 1.5-2 1.5-3.5M12 7.5c0-1.5 1.5-2 1.5-3.5" /></>,
  records: <><rect fill="none" stroke="currentColor" strokeWidth={2.6} x="4" y="2.5" width="16" height="19" rx="1.5" /><path {...S} strokeWidth={2.6} d="M4.5 9h15M4.5 15h15M10 6h4M10 12h4M10 18h4" /></>,
  furnace: <><path fill="currentColor" d="M3.5 21.5V11a8.5 8.5 0 0 1 17 0v10.5z" /><path fill="none" stroke="var(--v8b-cat, #fff)" strokeWidth={2} strokeLinecap="round" d="M8 13v6M12 13v6M16 13v6" /></>,
  mini: <><path fill="currentColor" d="M2.5 18 3.5 6.5l5 5L12 4l3.5 7.5 5-5 1 11.5z" /><rect fill="currentColor" x="3" y="19" width="18" height="2.6" rx="1" /></>,
  mid: <><path fill="currentColor" d="M2.5 18 3.5 6.5l5 5L12 4l3.5 7.5 5-5 1 11.5z" /><rect fill="currentColor" x="3" y="19" width="18" height="2.6" rx="1" /></>,
  final: <><path fill="currentColor" d="M2.5 18 3.5 6.5l5 5L12 4l3.5 7.5 5-5 1 11.5z" /><rect fill="currentColor" x="3" y="19" width="18" height="2.6" rx="1" /></>,
};
export const hasGlyph = (kind: LegendKind) => kind in GLYPHS;

/** The bold glyph alone (decorative: the tile's name is announced by its button or caption). */
export function TileGlyph({ kind, className = '' }: { kind: LegendKind; className?: string }) {
  return <svg className={`v8b-glyph ${className}`} viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" data-glyph={kind}>{GLYPHS[kind] ?? GLYPHS.corridor}</svg>;
}
/** The die-cut category tag on a chit: the glyph in ink on the category colour. */
export function GlyphTag({ kind, className = '' }: { kind: LegendKind; className?: string }) {
  return <span className={`v8b-tag ${className}`} data-cat={categoryOf(kind)} aria-hidden="true"><TileGlyph kind={kind} /></span>;
}

// ---------- tile sizing: use the space the layout leaves ----------
export const TILE_MIN_TAP = 44;
export const TILE_MAX = 64;
const PAD = 0.11;
/** Point on the ring rectangle at arc length `t` (board units, clockwise from START at the bottom-left). */
function ringPoint(t: number): { x: number; y: number } {
  const w = 1 - 2 * PAD, h = BOARD_ASPECT - 2 * PAD, total = 2 * (w + h);
  let d = ((t % total) + total) % total;
  if (d < h) return { x: PAD, y: BOARD_ASPECT - PAD - d };
  d -= h; if (d < w) return { x: PAD + d, y: PAD };
  d -= w; if (d < h) return { x: 1 - PAD, y: PAD + d };
  d -= h; return { x: 1 - PAD - d, y: BOARD_ASPECT - PAD };
}
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
export function minSpacing(pos: { x: number; y: number }[]): number {
  let m = Infinity;
  for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) m = Math.min(m, dist(pos[i]!, pos[j]!));
  return m;
}
export interface TilePlot { pos: { x: number; y: number }[]; circle: number; box: number }
const plots = new WeakMap<BoardLayout, Map<number, TilePlot>>();
/**
 * Where to draw each tile (px) on a board `W` px wide, and how big. The engine spaces ring tiles evenly by arc length,
 * so two tiles straddling a corner sit ~30% closer than the rest; here (display only: links, forks and the engine's
 * positions are untouched) those ring tiles slide along their walls until every neighbour pair is as far apart as the
 * ring's average step allows. The chit circle then takes 94% of the closest pair's distance, capped at 64 px; the
 * button box never drops below the 44 px tap target.
 */
export function plotTiles(layout: BoardLayout, W: number): TilePlot {
  let byW = plots.get(layout);
  if (!byW) { byW = new Map(); plots.set(layout, byW); }
  const hit = byW.get(W); if (hit) return hit;
  // v0.12: only the original ring sits on the rectangle; every other shape is drawn where its generator put it.
  if (layout.shape !== 'ring') {
    const pos = layout.pos.map(p => ({ x: p.x * W, y: p.y * W }));
    const circle = Math.max(28, Math.min(TILE_MAX, Math.floor(minSpacing(pos) * 0.94)));
    const plot = { pos, circle, box: Math.max(TILE_MIN_TAP, circle) };
    byW.set(W, plot);
    return plot;
  }
  const w = 1 - 2 * PAD, h = BOARD_ASPECT - 2 * PAD, total = 2 * (w + h), ring = layout.ring;
  const t = Array.from({ length: ring }, (_, i) => (i / ring) * total);
  const want = (total / ring) * 0.97;
  for (let iter = 0; iter < 400 && ring > 2; iter++) {
    let moved = false;
    for (let i = 0; i < ring; i++) {
      const j = (i + 1) % ring;
      const tj = j === 0 ? t[0]! + total : t[j]!;
      const d = dist(ringPoint(t[i]!), ringPoint(tj));
      if (d >= want - 1e-4) continue;
      const step = Math.min((want - d) * 0.5, (tj - t[i]!) * 0.2);
      // START stays on its corner; its neighbour takes the whole step.
      const back = i === 0 ? 0 : j === 0 ? step : step / 2;
      t[i] = t[i]! - back; if (j !== 0) t[j] = t[j]! + (step - back);
      moved = true;
    }
    if (!moved) break;
  }
  const norm = [...t.map(ringPoint), ...layout.pos.slice(ring)];
  const pos = norm.map(p => ({ x: p.x * W, y: p.y * W }));
  const circle = Math.max(28, Math.min(TILE_MAX, Math.floor(minSpacing(pos) * 0.94)));
  const plot = { pos, circle, box: Math.max(TILE_MIN_TAP, circle) };
  byW.set(W, plot);
  return plot;
}

// ---------- what a tile is, for the tooltip ----------
export interface TileInfo {
  tile: number; kind: TileId; category: TileCategory; name: string; does: string;
  level?: number;
  staff?: { names: string[]; temps: number; filled: number; desks: number };
}
export function tileInfo(company: CompanyState, d: DungeonState, i: number, monsterHp: Record<string, number> = {}, burnt: number[] = []): TileInfo | null {
  const tile = d.tiles[i]; if (!tile) return null;
  const kind = tile.kind;
  const base = { tile: i, kind, category: categoryOf(kind) };
  if (kind === 'trap') {
    const t = trapText(tile.trap ?? 'spikes');
    return { ...base, name: t.name, does: `${tileText('trap').description} ${t.description}`, level: tile.level };
  }
  if (kind === 'minion_room') {
    const post = { kind: 'room' as const, tile: i };
    const uids = d.rooms[String(i)] ?? [];
    const names = uids.flatMap(uid => { const m = company.monsters.find(x => x.uid === uid); if (!m) return []; const n = m.name ?? monsterText(m.type).name; return [(monsterHp[uid] ?? 1) <= 0 ? `${n} (down)` : n]; });
    const alive = uids.filter(uid => (monsterHp[uid] ?? 1) > 0).length, temps = tempsAt(d, post, company);
    return { ...base, name: roomName(d, i), does: tileText(kind).description, level: tile.level, staff: { names, temps, filled: alive + temps, desks: capacity(d, post, company) } };
  }
  const text = tileText(kind);
  if (kind === 'campfire' && burnt.includes(i)) return { ...base, name: `${text.name} (burnt out)`, does: 'Cold ashes: it already healed them once this raid.' }; // v0.8 WP-01 Burn-out
  return { ...base, name: text.name, does: text.description };
}
const staffLine = (s: NonNullable<TileInfo['staff']>) => {
  const who = [...s.names, ...(s.temps ? [`${s.temps} temp${s.temps === 1 ? '' : 's'}`] : [])];
  return `${who.length ? who.join(', ') : 'Nobody posted'} · ${s.filled}/${s.desks} desks`;
};

/** The tooltip card's content (also used by tests). */
export function TileTipCard({ info, id }: { info: TileInfo; id?: string }) {
  const cat = CATEGORY_TEXT[info.category];
  return <div className="v8b-tip" role="tooltip" id={id} data-cat={info.category}>
    <header><GlyphTag kind={info.kind} /><b>{info.name}</b><span className="v8b-tip-cat">{cat.label}</span></header>
    <p>{info.does}</p>
    {(info.level !== undefined || info.staff) && <dl>
      {info.level !== undefined && <div><dt>Level</dt><dd>{info.level}</dd></div>}
      {info.staff && <div><dt>Staffed</dt><dd>{staffLine(info.staff)}</dd></div>}
    </dl>}
  </div>;
}

/** Fixed-position tooltip beside the tile element, flipped below when there is no room above; never clipped by the board. */
export function TileTip({ info, anchor, id }: { info: TileInfo; anchor: HTMLElement; id: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<CSSProperties>({ left: -9999, top: -9999 });
  useLayoutEffect(() => {
    const card = ref.current; if (!card) return;
    const r = anchor.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight;
    const cw = card.offsetWidth, ch = card.offsetHeight, gap = 10;
    const left = Math.max(8, Math.min(vw - cw - 8, r.left + r.width / 2 - cw / 2));
    const above = r.top - ch - gap;
    const top = above >= 8 ? above : Math.min(vh - ch - 8, r.bottom + gap);
    setAt({ left, top });
  }, [anchor, info]);
  const card = <div ref={ref} className="v8b-tip-layer" style={at}><TileTipCard info={info} id={id} /></div>;
  return typeof document !== 'undefined' && document.body ? createPortal(card, document.body) : card;
}

// ---------- long-press ----------
export const LONG_PRESS_MS = 450;
export const PRESS_SLOP_PX = 10;
export interface PressPoint { clientX: number; clientY: number }
/**
 * Tap-and-hold recogniser (pure: timers injected for tests). `down` arms a timer; moving more than the slop, lifting
 * or cancelling disarms it. When it fires, `onLong` runs and the click that follows the lift is swallowed once.
 */
export function createLongPress(onLong: () => void, timers: { set: (fn: () => void, ms: number) => number; clear: (id: number) => void } = { set: (fn, ms) => window.setTimeout(fn, ms), clear: id => window.clearTimeout(id) }, delay = LONG_PRESS_MS) {
  let timer: number | null = null, origin: PressPoint | null = null, fired = false;
  const disarm = () => { if (timer !== null) timers.clear(timer); timer = null; origin = null; };
  return {
    down(p: PressPoint) { disarm(); fired = false; origin = { clientX: p.clientX, clientY: p.clientY }; timer = timers.set(() => { timer = null; fired = true; onLong(); }, delay); },
    move(p: PressPoint) { if (origin && Math.hypot(p.clientX - origin.clientX, p.clientY - origin.clientY) > PRESS_SLOP_PX) disarm(); },
    up() { disarm(); },
    cancel() { disarm(); fired = false; },
    /** True (once) if the press became a long-press: the click after the lift must not act. */
    consumeClick() { const f = fired; fired = false; return f; },
    get armed() { return timer !== null; },
  };
}

type Tip = { tile: number; el: HTMLElement; via: 'press' | 'hover' | 'focus' };
/**
 * S2 (audit B14, the lead: a room's tooltip popped up uninvited over the HUD): a tooltip opens only when the player asks:
 * a long press (touch or mouse), or a tile reached with Tab. Not on a resting mouse (hover), and not when the game moves
 * focus itself (a fork, a coach step): Chrome can count that focus as `:focus-visible`.
 */
let keyNav = false;
if (typeof window !== 'undefined') {
  window.addEventListener('keydown', e => { if (e.key === 'Tab') keyNav = true; }, true);
  window.addEventListener('pointerdown', () => { keyNav = false; }, true);
}
/**
 * Per-board tooltip state and the handlers to spread onto each tile. Long press, or Tab focus; any other press, Escape,
 * a scroll or `resetKey` changing closes it.
 */
export function useTileTips(resetKey: unknown) {
  const [tip, setTip] = useState<Tip | null>(null);
  const target = useRef<{ tile: number; el: HTMLElement } | null>(null);
  const hover = useRef<number | null>(null);
  const press = useRef<ReturnType<typeof createLongPress> | null>(null);
  if (!press.current && typeof window !== 'undefined') press.current = createLongPress(() => { const t = target.current; if (t) setTip({ ...t, via: 'press' }); });
  useEffect(() => { setTip(null); }, [resetKey]);
  useEffect(() => {
    if (!tip) return;
    const close = (e: Event) => { if (e.type === 'keydown' && (e as KeyboardEvent).key !== 'Escape') return; if (e.type === 'pointerdown' && tip.el.contains(e.target as Node) && tip.via === 'hover') return; setTip(null); };
    window.addEventListener('pointerdown', close, true); window.addEventListener('keydown', close); window.addEventListener('scroll', close, true); window.addEventListener('resize', close);
    return () => { window.removeEventListener('pointerdown', close, true); window.removeEventListener('keydown', close); window.removeEventListener('scroll', close, true); window.removeEventListener('resize', close); };
  }, [tip]);
  useEffect(() => () => { if (hover.current !== null) window.clearTimeout(hover.current); press.current?.cancel(); }, []);
  const clearHover = () => { if (hover.current !== null) window.clearTimeout(hover.current); hover.current = null; };
  const props = useCallback((tile: number) => ({
    onPointerDown: (e: RPointerEvent<HTMLElement>) => { if (e.pointerType === 'mouse' && e.button !== 0) return; target.current = { tile, el: e.currentTarget }; press.current?.down(e); },
    onPointerMove: (e: RPointerEvent<HTMLElement>) => press.current?.move(e),
    onPointerUp: () => press.current?.up(),
    onPointerCancel: () => press.current?.cancel(),
    onPointerLeave: () => press.current?.up(),
    onClickCapture: (e: RMouseEvent<HTMLElement>) => { if (press.current?.consumeClick()) { e.preventDefault(); e.stopPropagation(); } },
    onContextMenu: (e: RMouseEvent<HTMLElement>) => { if ((e.nativeEvent as PointerEvent).pointerType !== 'mouse') e.preventDefault(); },
    onFocus: (e: RFocusEvent<HTMLElement>) => { const el = e.currentTarget; if (keyNav && el.matches?.(':focus-visible')) setTip({ tile, el, via: 'focus' }); },
    onBlur: () => setTip(t => (t?.via === 'focus' && t.tile === tile ? null : t)),
  }), []);
  return { tip, props };
}

// ---------- legend ----------
export interface LegendEntry { kind: LegendKind; category: TileCategory; name: string; does: string }
/** Every kind the board can show, grouped in category order. Division tiles only when the board has them. */
export function legendEntries(withDivision: boolean): LegendEntry[] {
  const kinds: LegendKind[] = [...TILE_IDS, ...(withDivision ? DIVISION_TILE_IDS : []), ...BOSS_GATES];
  const entry = (kind: LegendKind): LegendEntry => {
    if (kind === 'mini' || kind === 'mid' || kind === 'final') {
      const gate = { mini: 'Mini-boss', mid: 'Mid-boss', final: 'Final boss' }[kind];
      return { kind, category: 'boss', name: `${gate}: ${CONTENT05.board.bosses[kind]}`, does: kind === 'final' ? 'The last stand. Win here and the raid is yours.' : 'The boss alarm sends the party in on its turn.' };
    }
    const t = tileText(kind);
    return { kind, category: categoryOf(kind), name: t.name, does: t.description };
  };
  return CATEGORY_ORDER.flatMap(cat => kinds.filter(k => categoryOf(k) === cat).map(entry));
}

/** A legend swatch: the chit as it looks on the board (category ring, art and glyph tag). */
function LegendChit({ kind, kit }: { kind: LegendKind; kit?: string | null }) {
  return <span className="v8b-legend-chit" data-cat={categoryOf(kind)}>
    {kind === 'trap' ? <TrapIcon trap="spikes" level={1} /> : <BoardTileIcon id={kind} kit={kit} />}
    <GlyphTag kind={kind} />
    <i className="a11y-ring" aria-hidden="true" />{/* v1.0 W5 R-056 */}
  </span>;
}
export function BoardLegend({ open, onClose, withDivision = false, kit, redTape = false }: { open: boolean; onClose: () => void; withDivision?: boolean; kit?: string | null; redTape?: boolean /* v0.9 WP-02 */ }) {
  const entries = legendEntries(withDivision);
  return <Drawer open={open} onClose={onClose} title="Board legend">
    <div className="v8b-legend">
      <p className="v8b-legend-how">Ring colour and pattern say whose side a tile is on (solid: danger; split: hero aid; dashed: loot; dotted: your perk); the glyph says what it is. Press and hold any tile (or hover it) for details.</p>
      {CATEGORY_ORDER.map(cat => {
        const rows = entries.filter(e => e.category === cat); if (!rows.length) return null;
        return <section key={cat} data-cat={cat}>
          <h3><i className="v8b-swatch" data-cat={cat} aria-hidden="true" />{CATEGORY_TEXT[cat].label}<small>{CATEGORY_TEXT[cat].meaning}</small></h3>
          <ul>{rows.map(e => <li key={e.kind} data-kind={e.kind}><LegendChit kind={e.kind} kit={kit} /><span><b>{e.name}</b><small>{e.does}</small></span></li>)}</ul>
        </section>;
      })}
      {/* v0.9 WP-02 */}{redTape && <p className="v8b-legend-how" data-legend="red_tape"><b>Red Tape.</b> Each raid starts with 1 token (hold up to 3; memos and build sites file more). After a roll, spend one to move one tile less or more: the chips show where the party would land. Boss alarms still ring on their turn.</p>}
    </div>
  </Drawer>;
}
/** The board header's Legend button and its sheet. */
export function LegendButton({ withDivision = false, kit, className = '', redTape = false, iconOnly = false }: { withDivision?: boolean; kit?: string | null; className?: string; redTape?: boolean; iconOnly?: boolean /* raid room: the three dots, named "Legend" */ }) {
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" className={`v8b-legend-btn ${className}`} onClick={() => setOpen(true)} aria-haspopup="dialog">
      <span><i data-cat="danger" aria-hidden="true" /><i data-cat="help" aria-hidden="true" /><i data-cat="loot" aria-hidden="true" />{iconOnly ? <span className="a11y-sr">Legend</span> : 'Legend'}</span>
    </button>
    {open && <BoardLegend open onClose={() => setOpen(false)} withDivision={withDivision} kit={kit} redTape={redTape} />}{/* Q3 perf: mounted only while open */}
  </>;
}
