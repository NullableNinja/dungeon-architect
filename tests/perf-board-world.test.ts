// Change 20261225-claude-perf-001 (C10): roomSpots (engine) and worldOf (Board Stage) lost their per-grid-point arrays and
// stop scoring a point once it can't win. This checks both still give exactly what the old code gave, on every shape and
// board size the game makes. The reference functions below are the code as it was before the change.
import { describe, expect, it } from 'vitest';
import { SHAPE_IDS, SHAPE_MIN, boardLayout, roomSpots, type BoardLayout, type RoomSpots } from '../src/v04/engine/board';
import { UNIT, worldOf } from '../src/v04/ui/board/BoardStage';

type P = { x: number; y: number };
function oldRoomSpots(layout: BoardLayout): RoomSpots {
  const segs: [P, P][] = [];
  layout.links.forEach((next, i) => next.forEach(j => { if (!(layout.end === i && j === 0)) segs.push([layout.pos[i]!, layout.pos[j]!]); }));
  const segDist = (p: P, a: P, b: P) => {
    const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy;
    const t = l2 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2)) : 0;
    return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
  };
  const clearance = (p: P, taken: P[]) => Math.min(...segs.map(([a, b]) => segDist(p, a, b)), ...taken.map(q => Math.hypot(p.x - q.x, p.y - q.y) * 0.6));
  const H = layout.aspect, run = layout.end !== null;
  const ys = layout.pos.map(p => p.y), top = Math.min(...ys), bottom = Math.max(...ys);
  const bands: Record<'mini' | 'mid' | 'final', [number, number]> = run
    ? { final: [Math.max(0.04, top - 0.3), top + 0.05], mid: [top + (bottom - top) * 0.25, top + (bottom - top) * 0.45], mini: [top + (bottom - top) * 0.6, top + (bottom - top) * 0.8] }
    : { final: [top + 0.12, top + (bottom - top) * 0.42], mid: [top + (bottom - top) * 0.4, top + (bottom - top) * 0.62], mini: [top + (bottom - top) * 0.58, bottom - 0.14] };
  const taken: P[] = [];
  const out = {} as RoomSpots;
  for (const gate of ['final', 'mid', 'mini'] as const) {
    const [y0, y1] = bands[gate];
    let best = { x: 0.5, y: (y0 + y1) / 2 }, score = -1;
    for (let y = y0; y <= y1 + 1e-9; y += 0.025) for (let x = 0.14; x <= 0.86 + 1e-9; x += 0.02) {
      const p = { x, y: Math.max(0.04, Math.min(H - 0.04, y)) };
      const sc = clearance(p, taken) - Math.abs(x - 0.5) * 0.02;
      if (sc > score) { score = sc; best = p; }
    }
    out[gate] = { x: Math.round(best.x * 1e3) / 1e3, y: Math.round(best.y * 1e3) / 1e3 };
    taken.push(best);
  }
  return out;
}
function oldWorldProps(layout: BoardLayout, spots: RoomSpots): P[] {
  const w = UNIT, h = Math.round(UNIT * layout.aspect);
  const stops = layout.pos.map(p => ({ x: p.x * UNIT, y: p.y * UNIT }));
  const rooms = { mini: { x: spots.mini.x * UNIT, y: spots.mini.y * UNIT }, mid: { x: spots.mid.x * UNIT, y: spots.mid.y * UNIT }, final: { x: spots.final.x * UNIT, y: spots.final.y * UNIT } };
  const taken = [...stops, ...Object.values(rooms)];
  const props: P[] = [];
  const want = Math.min(10, Math.max(4, Math.round(layout.aspect / 0.32)));
  for (let k = 0; k < want; k++) {
    let best: P | null = null, score = 0;
    for (let y = 60; y < h - 40; y += 36) for (let x = 50; x < w - 40; x += 36) {
      const sc = Math.min(...[...taken, ...props].map(p => Math.hypot(p.x - x, p.y - y)));
      if (sc > score) { score = sc; best = { x, y }; }
    }
    if (!best || score < 84) break;
    props.push(best);
  }
  return props;
}

const cases: [string, number, number][] = [];
for (const shape of SHAPE_IDS) for (let n = SHAPE_MIN[shape]; n <= 64; n += shape === 'ring' ? 5 : 3) for (const chords of shape === 'ring' ? [0, 3] : [0]) cases.push([shape, n, chords]);

describe('perf: board geometry is unchanged (roomSpots, worldOf)', () => {
  it(`boss-room spots match the old search on ${cases.length} boards`, () => {
    for (const [shape, n, chords] of cases) {
      const a = boardLayout(n, chords, shape as never), b = boardLayout(n, chords, shape as never);
      expect(roomSpots(a), `${shape} ${n} ${chords}`).toEqual(oldRoomSpots(b));
    }
  }, 60_000);
  it(`stand-up prop spots match the old search on ${cases.length} boards`, () => {
    for (const [shape, n, chords] of cases) {
      const layout = boardLayout(n, chords, shape as never);
      expect(worldOf(layout).props, `${shape} ${n} ${chords}`).toEqual(oldWorldProps(layout, oldRoomSpots(layout)));
    }
  }, 60_000);
});
