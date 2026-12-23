import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import { newCompany } from '../src/v04/engine/company';
import { boardLayout, BOARD_ASPECT } from '../src/v04/engine/board';
import { dungeonOf, layoutOf, station } from '../src/v04/engine/dungeon';
import { roomName } from '../src/v04/engine/content07';
import { tileText, trapText } from '../src/v04/engine/content05';
import { boardSize } from '../src/v04/engine/data05';
import { BOSS_GATES, DIVISION_TILE_IDS, FRANCHISE_TILE_IDS, TILE_IDS } from '../src/v04/engine/types';
import { startRaid } from '../src/v04/engine/raid';
import {
  BoardLegend, CATEGORY_ORDER, CATEGORY_TEXT, LONG_PRESS_MS, PRESS_SLOP_PX, TILE_CATEGORY, TILE_MAX, TILE_MIN_TAP, TileGlyph, TileTipCard,
  categoryOf, createLongPress, hasGlyph, legendEntries, minSpacing, plotTiles, tileInfo, type LegendKind,
} from '../src/v04/ui/boardLegibility';
import { FloorPlan } from '../src/v04/ui/FloorPlan';
import { DungeonsScreen } from '../src/v04/ui/DungeonsScreen';
import type { Act } from '../src/v04/ui/act';

const ALL_KINDS: LegendKind[] = [...TILE_IDS, ...DIVISION_TILE_IDS, ...FRANCHISE_TILE_IDS, ...BOSS_GATES];
const css: string = readFileSync(new URL('../src/v04/ui/v08-board.css', import.meta.url), 'utf8');
const act: Act = () => {};

// ---------- colour maths (WCAG 2.x relative luminance and contrast) ----------
const token = (name: string): string => {
  const root = /:root\s*\{([\s\S]*?)\n\}/.exec(css)![1]!;
  const m = new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`).exec(root);
  if (!m) throw new Error(`--${name} is not a hex colour in the :root block`);
  return m[1]!;
};
const channel = (v: number) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = (hex: string) => { const n = parseInt(hex.slice(1), 16); return 0.2126 * channel(n >> 16) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255); };
const contrastL = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const contrast = (a: string, b: string) => contrastL(lum(a), lum(b));
/**
 * Median relative luminance of each painted board behind the tile ring (sampled along the ring path ±6% either side
 * from src/v04/art/v05/boards/*.webp, 2026-12-23), plus each board's brightest decile.
 */
const BOARDS: Record<string, { median: number; p90: number }> = {
  basement: { median: 0.213, p90: 0.280 }, crypt: { median: 0.328, p90: 0.375 }, foundry: { median: 0.294, p90: 0.354 },
  kitchen: { median: 0.022, p90: 0.026 }, postal: { median: 0.079, p90: 0.093 }, sewer: { median: 0.328, p90: 0.395 },
  tower: { median: 0.208, p90: 0.245 }, vault: { median: 0.384, p90: 0.435 },
};
const CAT_TOKEN: Record<string, string> = { danger: 'tile-danger', help: 'tile-help', loot: 'tile-loot', perk: 'tile-perk', boss: 'tile-boss', neutral: 'tile-neutral' };

describe('v0.8 board legibility: categories and glyphs', () => {
  it('maps every tile kind, division tile and boss gate to a category, a glyph and a colour token', () => {
    for (const kind of ALL_KINDS) {
      expect(TILE_CATEGORY[kind], kind).toBeDefined();
      expect(CATEGORY_ORDER).toContain(categoryOf(kind));
      expect(hasGlyph(kind), `${kind} glyph`).toBe(true);
      expect(renderToStaticMarkup(<TileGlyph kind={kind} />)).toContain(`data-glyph="${kind}"`);
    }
    expect(Object.keys(TILE_CATEGORY).sort()).toEqual([...ALL_KINDS].sort());
    for (const cat of CATEGORY_ORDER) {
      expect(CATEGORY_TEXT[cat].label.length).toBeGreaterThan(0);
      expect(token(CAT_TOKEN[cat]!)).toMatch(/^#/);
      expect(css).toContain(`[data-cat="${cat}"] { --v8b-cat: var(--${CAT_TOKEN[cat]}); }`);
    }
  });
  it('follows the owner brief: red for rooms and traps, green for campfire and shrine, gold for the vault, purple for bosses', () => {
    expect([categoryOf('trap'), categoryOf('minion_room')]).toEqual(['danger', 'danger']);
    expect([categoryOf('campfire'), categoryOf('shrine')]).toEqual(['help', 'help']);
    expect(categoryOf('vault')).toBe('loot');
    expect(BOSS_GATES.map(categoryOf)).toEqual(['boss', 'boss', 'boss']);
    expect(categoryOf('corridor')).toBe('neutral');
  });
  it('keeps every colour in the one :root block of custom properties (palette-swappable)', () => {
    const outside = css.replace(/:root\s*\{[\s\S]*?\n\}/, '');
    expect(outside.match(/#[0-9a-fA-F]{3,8}\b/g) ?? []).toEqual([]);
    for (const name of ['tooltip-bg', 'tooltip-ink', 'tile-keyline', 'tile-edge', 'tile-face', 'tile-glyph-ink']) expect(token(name)).toMatch(/^#/);
  });
  it('rings reach 3:1 against every painted board, bands stand out from the keyline and face, glyphs and badges read', () => {
    const keyline = token('tile-keyline'), edge = token('tile-edge'), face = token('tile-face'), ink = token('tile-glyph-ink');
    for (const [theme, b] of Object.entries(BOARDS)) {
      // The ring's outer boundary is the dark keyline wrapped in the paper edge: one of them clears 3:1 on any board.
      const best = Math.max(contrastL(lum(keyline), b.median), contrastL(lum(edge), b.median));
      expect(best, theme).toBeGreaterThanOrEqual(3);
      expect(Math.max(contrastL(lum(keyline), b.p90), contrastL(lum(edge), b.p90)), `${theme} bright areas`).toBeGreaterThanOrEqual(3);
    }
    for (const cat of CATEGORY_ORDER) {
      const band = token(CAT_TOKEN[cat]!);
      expect(contrast(band, keyline), `${cat} vs keyline`).toBeGreaterThanOrEqual(3);
      expect(contrast(band, face), `${cat} vs face`).toBeGreaterThanOrEqual(3);
      expect(contrast(band, ink), `${cat} glyph`).toBeGreaterThanOrEqual(4.5);
    }
    for (const badge of ['tile-badge-staffed', 'tile-badge-empty', 'tile-badge-level', 'tile-badge-step']) expect(contrast(token(badge), token('tile-badge-ink')), badge).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token('tooltip-bg'), token('tooltip-ink'))).toBeGreaterThanOrEqual(7);
    expect(contrast(token('tooltip-bg'), token('tooltip-dim'))).toBeGreaterThanOrEqual(4.5);
  });
  it('draws glyphs on a 24 px grid and respects reduced motion', () => {
    expect(renderToStaticMarkup(<TileGlyph kind="trap" />)).toMatch(/viewBox="0 0 24 24" width="24" height="24"/);
    expect(css).toMatch(/\.v8b-tag \{ --tag: 22px;/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\.v8b-tip \{ animation: none; \}/);
  });
});

describe('v0.8 board legibility: tile sizing', () => {
  it('never overlaps chits, keeps the 44 px tap target and caps at 64 px on every engine layout', () => {
    for (let n = 1; n <= 13; n++) for (const chords of [0, 3]) for (const W of [280, 330, 360, 460]) {
      const layout = boardLayout(boardSize(n), chords);
      const plot = plotTiles(layout, W);
      expect(plot.pos).toHaveLength(layout.pos.length);
      expect(plot.circle).toBeLessThanOrEqual(TILE_MAX);
      expect(plot.box).toBeGreaterThanOrEqual(TILE_MIN_TAP);
      expect(minSpacing(plot.pos), `dungeon ${n} chords ${chords} at ${W}px`).toBeGreaterThanOrEqual(plot.circle);
      for (const p of plot.pos) { expect(p.x).toBeGreaterThan(0); expect(p.x).toBeLessThan(W); expect(p.y).toBeGreaterThan(0); expect(p.y).toBeLessThan(W * BOARD_ASPECT); }
    }
  });
  it('grows the first dungeon well past the old 46 px chit on a phone, and keeps the route order of the ring', () => {
    const layout = boardLayout(24, 3);
    expect(plotTiles(layout, 330).circle).toBeGreaterThanOrEqual(58);
    expect(plotTiles(layout, 360).circle).toBe(TILE_MAX);
    // dungeons 8–9 had corner tiles 34 px apart at 330 px; display spreading gives them a usable chit
    const dense = plotTiles(boardLayout(38, 3), 330);
    expect(minSpacing(boardLayout(38, 3).pos.map(p => ({ x: p.x * 330, y: p.y * 330 })))).toBeLessThan(35);
    expect(dense.circle).toBeGreaterThanOrEqual(42);
    const ring = layout.ring, pts = plotTiles(layout, 360).pos.slice(0, ring);
    // START stays where the engine put it
    expect(pts[0]!.x).toBeCloseTo(layout.pos[0]!.x * 360, 6);
    expect(pts[0]!.y).toBeCloseTo(layout.pos[0]!.y * 360, 6);
    // each ring tile's nearest neighbours are still its route neighbours
    for (let i = 0; i < ring; i++) {
      const d = (j: number) => Math.hypot(pts[i]!.x - pts[j]!.x, pts[i]!.y - pts[j]!.y);
      const others = pts.map((_, j) => j).filter(j => j !== i).sort((a, b) => d(a) - d(b));
      expect(others.slice(0, 2).sort()).toEqual([(i + 1) % ring, (i - 1 + ring) % ring].sort());
    }
  });
  it('the floor plan draws a categorised chit with a glyph tag for every tile, sized from the plot', () => {
    const c = newCompany('legible');
    const d = dungeonOf(c, 1);
    const html = renderToStaticMarkup(<FloorPlan company={c} d={d} />);
    expect(html.match(/class="v5-node /g)).toHaveLength(d.tiles.length);
    expect(html.match(/class="v8b-tag ?" data-cat=/g)!.length).toBe(d.tiles.length + 3); // tiles + three boss rooms
    for (const tile of d.tiles) expect(html).toContain(`data-cat="${categoryOf(tile.kind)}"`);
    const plot = plotTiles(layoutOf(d), 360); // the SSR default viewport is 360 wide
    expect(html).toContain(`--chit:${plot.circle}px`);
    expect(html).toContain(`width:${plot.box}px`);
  });
});

describe('v0.8 board legibility: tooltip content', () => {
  const base = newCompany('tips');
  const d0 = dungeonOf(base, 1);
  const room = d0.tiles.findIndex(t => t.kind === 'minion_room');
  const uid = base.monsters[0]!.uid;
  const c = station(base, 1, { kind: 'room', tile: room }, [uid]);
  const d = dungeonOf(c, 1);
  it('a minion room shows its name, what it does, its level and who is staffed', () => {
    const info = tileInfo(c, d, room)!;
    const m = c.monsters[0]!;
    expect(info.name).toBe(roomName(d, room));
    expect(info.category).toBe('danger');
    expect(info.does).toBe(tileText('minion_room').description);
    expect(info.level).toBe(d.tiles[room]!.level);
    expect(info.staff!.names).toEqual([m.name!]);
    expect(info.staff!.filled).toBe(1);
    const html = renderToStaticMarkup(<TileTipCard info={info} id="t" />);
    expect(html).toContain('role="tooltip"');
    expect(html).toContain(roomName(d, room));
    expect(html).toContain('Danger');
    expect(html).toMatch(/Level<\/dt><dd>1</);
    expect(html).toContain(`${m.name} · 1/${info.staff!.desks} desks`);
  });
  it('marks a downed monster, and an empty room says nobody is posted', () => {
    expect(tileInfo(c, d, room, { [uid]: 0 })!.staff!.names[0]).toMatch(/\(down\)$/);
    const html = renderToStaticMarkup(<TileTipCard info={tileInfo(base, d0, room)!} />);
    expect(html).toContain('Nobody posted');
  });
  it('a trap names the trap, its effect and level; a campfire has no level or staff line', () => {
    const t = d.tiles.findIndex(x => x.kind === 'trap');
    const tile = d.tiles[t]!;
    const info = tileInfo(c, d, t)!;
    expect(info.name).toBe(trapText(tile.kind === 'trap' ? tile.trap ?? 'spikes' : 'spikes').name);
    expect(info.does).toContain(tileText('trap').description);
    expect(info.level).toBe(tile.level);
    const fire = tileInfo(c, d, d.tiles.findIndex(x => x.kind === 'campfire'))!;
    expect(fire.category).toBe('help');
    expect(fire.level).toBeUndefined();
    expect(fire.staff).toBeUndefined();
    expect(renderToStaticMarkup(<TileTipCard info={fire} />)).not.toContain('<dl>');
  });
});

describe('v0.8 board legibility: legend', () => {
  it('lists every HQ tile kind and the three boss rooms, grouped by category, division tiles only when asked', () => {
    const plain = legendEntries(false).map(e => e.kind);
    expect([...plain].sort()).toEqual([...TILE_IDS, ...BOSS_GATES].sort());
    const withDivision = legendEntries(true).map(e => e.kind);
    expect([...withDivision].sort()).toEqual([...TILE_IDS, ...DIVISION_TILE_IDS, ...BOSS_GATES].sort());
    const order = legendEntries(true).map(e => CATEGORY_ORDER.indexOf(e.category));
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });
  it('the sheet shows each kind with its look (art and glyph tag) and meaning', () => {
    const html = renderToStaticMarkup(<BoardLegend open onClose={() => {}} withDivision />);
    expect(html).toContain('Board legend');
    for (const e of legendEntries(true)) {
      expect(html).toContain(`data-kind="${e.kind}"`);
      expect(html).toContain(e.name.replace(/&/g, '&amp;').replace(/'/g, '&#x27;').replace(/"/g, '&quot;'));
    }
    for (const cat of CATEGORY_ORDER) expect(html).toContain(CATEGORY_TEXT[cat].label);
    expect(renderToStaticMarkup(<BoardLegend open={false} onClose={() => {}} />)).toBe('');
  });
  it('the raid board header carries a Legend button', () => {
    const c = startRaid(newCompany('legend-btn'), 1);
    const html = renderToStaticMarkup(<DungeonsScreen company={c} act={act} speed={1} onSpeed={() => {}} />);
    expect(html).toMatch(/class="v8b-legend-btn[^"]*"[^>]*aria-haspopup="dialog"/);
    expect(html).toContain('Legend</span>');
  });
});

describe('v0.8 board legibility: long-press', () => {
  afterEach(() => { vi.useRealTimers(); });
  const timers = { set: (fn: () => void, ms: number) => setTimeout(fn, ms) as unknown as number, clear: (id: number) => clearTimeout(id) };
  it('fires after the hold and swallows the click that follows the lift, once', () => {
    vi.useFakeTimers();
    const onLong = vi.fn();
    const press = createLongPress(onLong, timers);
    press.down({ clientX: 10, clientY: 10 });
    vi.advanceTimersByTime(LONG_PRESS_MS - 1);
    expect(onLong).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onLong).toHaveBeenCalledTimes(1);
    press.up();
    expect(press.consumeClick()).toBe(true);
    expect(press.consumeClick()).toBe(false);
  });
  it('a short tap never fires and its click goes through', () => {
    vi.useFakeTimers();
    const onLong = vi.fn();
    const press = createLongPress(onLong, timers);
    press.down({ clientX: 0, clientY: 0 });
    vi.advanceTimersByTime(120);
    press.up();
    vi.advanceTimersByTime(LONG_PRESS_MS * 2);
    expect(onLong).not.toHaveBeenCalled();
    expect(press.consumeClick()).toBe(false);
  });
  it('moving past the slop (a drag or scroll) or a pointer cancel disarms it', () => {
    vi.useFakeTimers();
    const onLong = vi.fn();
    const press = createLongPress(onLong, timers);
    press.down({ clientX: 0, clientY: 0 });
    press.move({ clientX: PRESS_SLOP_PX - 2, clientY: 0 });
    expect(press.armed).toBe(true);
    press.move({ clientX: PRESS_SLOP_PX + 1, clientY: 0 });
    expect(press.armed).toBe(false);
    vi.advanceTimersByTime(LONG_PRESS_MS * 2);
    press.down({ clientX: 0, clientY: 0 });
    press.cancel();
    vi.advanceTimersByTime(LONG_PRESS_MS * 2);
    expect(onLong).not.toHaveBeenCalled();
  });
});

