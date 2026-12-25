/**
 * The board kit seam (docs/53 §8, change 20261225-claude-boardkit-001): which processed board-library pieces
 * (src/v04/art/v05/boardkit/<id>.webp, 479 ids in 15 kits plus the shared kit) a Board Stage draws, and where.
 *
 * - `boardKitArt(kit)`: the URLs of one kit (13 HQ themes, Postal, Kitchen), or null when that kit has no floor in the
 *   build (the renderer then keeps its stand-ins). Pieces are already downscaled by tools/process-v05-art.py (floors
 *   512, landmarks 384, façades 256, everything else 128) and only the drawn kit's files are fetched.
 * - `dressBoard(layout, world)`: deterministic set dressing for a layout (slab kinds, walkway slabs, decals, prop and
 *   kit stand-ups). Pure: the same layout always dresses the same way, so a raid and its replay look alike.
 *
 * The ids follow art-source/board-library/manifest.json (doc 53 §8 "Manifest"): `<kit>_floor`, `<kit>_slab_*`,
 * `<kit>_stop_<tile>` (Postal and Kitchen), `<kit>_bossroom_*`, `<kit>_landmark`, `<kit>_prop_00…11`,
 * `<kit>_decal_*`, and the shared `kit_*`, `stand_base`, `step_coin`, `fog_sheet`, `fog_peel`.
 */
import type { BossGate } from '../../engine/types';
import type { BoardLayout } from '../../engine/board';
import { boardKitUrl } from '../art05';

/** The kits with board art: the 13 HQ themes (doc 57 order) and the two Expansion Divisions. */
export const BOARD_KITS = ['basement', 'crypt', 'vault', 'sewer', 'foundry', 'tower', 'parking', 'callcentre', 'servers', 'hr', 'marketing', 'legal', 'executive', 'postal', 'kitchen'] as const;
export const SLAB_KINDS = ['plain', 'worn', 'bridge', 'junction'] as const;
export type SlabKind = typeof SLAB_KINDS[number];
export const DECAL_IDS = ['rug', 'spill', 'scorch', 'arrow', 'grate', 'chalk', 'crack', 'papers'] as const;
export const KIT_PIECES = ['lift_car', 'signpost', 'pennant', 'stanchions', 'cone', 'switch', 'lantern', 'chute'] as const;
export type KitPiece = typeof KIT_PIECES[number];

/**
 * Each biome's own surround (the stage behind the tilted floor): a dark tint of the kit's doc 53 accent (doc 57 for the
 * seven new dungeons). Before this every raid board sat on the same backdrop, whatever the biome.
 */
export const KIT_SKY: Record<string, { hi: string; lo: string; lip: string }> = {
  basement: { hi: '#2f4b47', lo: '#121c1b', lip: '#1d2a28' },
  crypt: { hi: '#46305a', lo: '#170f1f', lip: '#28193a' },
  vault: { hi: '#5a2a24', lo: '#1e0d0b', lip: '#331713' },
  sewer: { hi: '#28463a', lo: '#0d1a15', lip: '#173025' },
  foundry: { hi: '#5a3121', lo: '#1f110b', lip: '#2a1712' },
  tower: { hi: '#2c2f5e', lo: '#0f1024', lip: '#1c1d3c' },
  parking: { hi: '#46443f', lo: '#191816', lip: '#2a2925' },
  callcentre: { hi: '#2e4157', lo: '#10171f', lip: '#1b2735' },
  servers: { hi: '#23403a', lo: '#0b1512', lip: '#142824' },
  hr: { hi: '#5a3341', lo: '#1f1116', lip: '#341d26' },
  marketing: { hi: '#4b2741', lo: '#1a0d16', lip: '#2c1626' },
  legal: { hi: '#2b3552', lo: '#0f121d', lip: '#1a2033' },
  executive: { hi: '#3e3a22', lo: '#15130b', lip: '#262313' },
  postal: { hi: '#2c4a4c', lo: '#0f1a1b', lip: '#1a2d2e' },
  kitchen: { hi: '#5a2620', lo: '#1f0c0a', lip: '#33150f' },
};

export interface BoardKitArt {
  kit: string;
  floor: string;
  slab: Record<SlabKind, string | undefined>;
  /** Postal and Kitchen draw their stops from their own top-down stop sheet; the HQ kits keep the biome tile atlas. */
  stop: (tile: string) => string | undefined;
  bossroom: Record<BossGate, string | undefined>;
  landmark: string | undefined;
  props: string[];
  decals: string[];
  piece: Record<KitPiece, string | undefined>;
  base: string | undefined;
  coin: string | undefined;
  fog: string | undefined;
  peel: string | undefined;
  sky: { hi: string; lo: string; lip: string };
}

const cache = new Map<string, BoardKitArt | null>();
/** One kit's board art, or null when the kit has no floor in this build. */
export function boardKitArt(kit: string): BoardKitArt | null {
  if (cache.has(kit)) return cache.get(kit)!;
  const floor = kit ? boardKitUrl(`${kit}_floor`) : undefined;
  let out: BoardKitArt | null = null;
  if (floor) {
    const pick = <K extends string>(ids: readonly K[], f: (id: K) => string) => Object.fromEntries(ids.map(id => [id, boardKitUrl(f(id))])) as Record<K, string | undefined>;
    out = {
      kit, floor,
      slab: pick(SLAB_KINDS, s => `${kit}_slab_${s}`),
      stop: tile => boardKitUrl(`${kit}_stop_${tile}`),
      bossroom: pick(['mini', 'mid', 'final'] as const, g => `${kit}_bossroom_${g}`),
      landmark: boardKitUrl(`${kit}_landmark`),
      props: Array.from({ length: 12 }, (_, i) => boardKitUrl(`${kit}_prop_${String(i).padStart(2, '0')}`)).filter((u): u is string => !!u),
      decals: DECAL_IDS.map(id => boardKitUrl(`${kit}_decal_${id}`)).filter((u): u is string => !!u),
      piece: pick(KIT_PIECES, p => `kit_${p}`),
      base: boardKitUrl('stand_base'), coin: boardKitUrl('step_coin'), fog: boardKitUrl('fog_sheet'), peel: boardKitUrl('fog_peel'),
      sky: KIT_SKY[kit] ?? KIT_SKY.basement!,
    };
  }
  cache.set(kit, out);
  return out;
}

// ---------- set dressing (pure, deterministic) ----------
/** A small seeded generator (mulberry32) so dressing never touches the game's RNG domains. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const layoutSeed = (layout: BoardLayout) => layout.pos.reduce((h, p, i) => (Math.imul(h ^ Math.round(p.x * 997 + p.y * 991 + i), 16777619) >>> 0), 2166136261 ^ layout.pos.length);

export interface WorldPoints { w: number; h: number; stops: { x: number; y: number }[]; segs: [number, number][]; props: { x: number; y: number }[]; rooms: Record<BossGate, { x: number; y: number }> }
export interface Dressing {
  /** The slab under each stop: a junction where the road forks, a bridge on a branch, worn here and there, else plain. */
  stopSlab: SlabKind[];
  /** Walkway slabs between stops (world px, angle in degrees), bridges on branch corridors. */
  walk: { x: number; y: number; angle: number; kind: SlabKind }[];
  /** Flat floor decals near the road, never on a stop. */
  decals: { x: number; y: number; angle: number; i: number; size: number }[];
  /** The landmark's foot and its size (world px), at the most open spot of the board. */
  landmark: { x: number; y: number; size: number } | null;
  /** Prop stand-ups (biome dressing index). */
  props: { x: number; y: number; i: number }[];
  /** Shared-kit stand-ups: signposts at forks, the lift car at a run's start, a lantern at a loop's start. */
  pieces: { x: number; y: number; piece: KitPiece }[];
}
export const WALK_SLAB = 44;
const dressings = new WeakMap<BoardLayout, Dressing>();
export function dressBoard(layout: BoardLayout, world: WorldPoints, stop: number): Dressing {
  const hit = dressings.get(layout); if (hit) return hit;
  const r = rng(layoutSeed(layout));
  const { stops, segs } = world;
  const fork = (i: number) => (layout.links[i]?.length ?? 0) > 1;
  const branch = (i: number) => i >= layout.ring;
  const stopSlab = stops.map((_, i): SlabKind => (fork(i) ? 'junction' : branch(i) ? 'bridge' : r() < 0.22 ? 'worn' : 'plain'));
  // Walkway: slabs in the gap between two stops' edges, along the corridor.
  const walk: Dressing['walk'] = [];
  for (const [i, j] of segs) {
    const a = stops[i]!, b = stops[j]!, dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
    const gap = len - stop * 0.92;
    if (gap < WALK_SLAB * 0.45) continue;
    const n = Math.max(1, Math.min(8, Math.round(gap / WALK_SLAB)));
    const angle = Math.round((Math.atan2(dy, dx) * 180) / Math.PI);
    const kind: SlabKind = branch(i) || branch(j) || (j !== i + 1 && i !== j + 1) ? 'bridge' : 'plain';
    for (let k = 0; k < n; k++) {
      const t = (stop * 0.46 + (gap / n) * (k + 0.5)) / len;
      walk.push({ x: a.x + dx * t, y: a.y + dy * t, angle, kind: kind === 'plain' && r() < 0.18 ? 'worn' : kind });
    }
  }
  // The landmark: the open spot farthest from every stop and room (prefer the layout's own landmark point when open).
  const blockers = [...stops, ...Object.values(world.rooms)];
  const clear = (x: number, y: number, extra: { x: number; y: number }[] = []) => Math.min(...[...blockers, ...extra].map(p => Math.hypot(p.x - x, p.y - y)));
  let landmark: Dressing['landmark'] = null;
  {
    const lx = layout.landmark.x * world.w, ly = layout.landmark.y * world.w;
    let best = { x: lx, y: ly, s: clear(lx, ly) };
    for (const p of world.props) { const s = clear(p.x, p.y); if (s > best.s + 20) best = { ...p, s }; }
    if (best.s >= 110) landmark = { x: best.x, y: best.y + Math.min(140, best.s * 0.65) * 0.42, size: Math.round(Math.min(200, best.s * 1.4)) };
  }
  // Props: the world's open spots, minus the landmark's, each with a biome prop (no two the same in a row).
  const props: Dressing['props'] = [];
  const order = Array.from({ length: 12 }, (_, i) => i).sort(() => r() - 0.5);
  world.props.forEach((p, k) => { if (landmark && Math.hypot(p.x - landmark.x, p.y - landmark.y) < landmark.size * 0.55) return; props.push({ ...p, i: order[k % 12]! }); });
  // Decals: beside corridors, clear of stops, props and each other.
  const decals: Dressing['decals'] = [];
  const want = Math.min(12, Math.max(4, Math.round(stops.length / 3)));
  for (let tries = 0; tries < want * 8 && decals.length < want && segs.length; tries++) {
    const [i, j] = segs[Math.floor(r() * segs.length)]!;
    const a = stops[i]!, b = stops[j]!, len = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
    const side = r() < 0.5 ? -1 : 1, off = stop * (0.95 + r() * 0.6), t = 0.25 + r() * 0.5;
    const x = a.x + (b.x - a.x) * t - ((b.y - a.y) / len) * off * side, y = a.y + (b.y - a.y) * t + ((b.x - a.x) / len) * off * side;
    if (x < 40 || y < 40 || x > world.w - 40 || y > world.h - 40) continue;
    if (clear(x, y, [...props, ...decals]) < stop * 0.9) continue;
    decals.push({ x, y, angle: Math.round(r() * 360), i: Math.floor(r() * 8), size: Math.round(60 + r() * 26) });
  }
  // Shared kit: a signpost beside each fork (outside the road), the lift car or a lantern at the start.
  const pieces: Dressing['pieces'] = [];
  const cx = world.w / 2, cy = world.h / 2;
  stops.forEach((p, i) => {
    if (!fork(i)) return;
    const dx = p.x - cx, dy = p.y - cy, d = Math.max(1, Math.hypot(dx, dy));
    pieces.push({ x: p.x + (dx / d) * stop * 0.8, y: p.y + (dy / d) * stop * 0.5 + stop * 0.3, piece: 'signpost' });
  });
  const s0 = stops[0]!;
  if (layout.end !== null) pieces.push({ x: Math.min(world.w - 30, s0.x + stop * 0.95), y: s0.y + stop * 0.35, piece: 'lift_car' });
  else pieces.push({ x: s0.x + (s0.x < cx ? -1 : 1) * stop * 0.72, y: s0.y + stop * 0.3, piece: 'lantern' });
  const out = { stopSlab, walk, decals, landmark, props, pieces };
  dressings.set(layout, out);
  return out;
}

// ---------- the frame budget (the automatic fallback for slow devices) ----------
/**
 * Watches frame times while the board moves. When the median of the last `window` moving frames is over `budgetMs`,
 * the board drops to "lean" (no prop stand-ups, no decals); it never comes back during that mount, so it cannot flicker.
 */
export class FrameBudget {
  private times: number[] = [];
  lean = false;
  constructor(readonly budgetMs = 42, readonly window = 40) {}
  /** One moving frame's duration (ms). Returns true when this frame tipped the board into lean. */
  sample(ms: number): boolean {
    // `__boardFullDress`: a measuring hook (tests/e2e/board-fps-probe.mjs NOLEAN=1) to time the full dressing.
    if (this.lean || !(ms > 0) || ms > 1000 || (globalThis as { __boardFullDress?: boolean }).__boardFullDress) return false;
    this.times.push(ms);
    if (this.times.length > this.window) this.times.shift();
    if (this.times.length < this.window) return false;
    const s = [...this.times].sort((a, b) => a - b), median = s[Math.floor(s.length / 2)]!;
    if (median > this.budgetMs) { this.lean = true; return true; }
    return false;
  }
}
