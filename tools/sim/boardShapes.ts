/**
 * v0.12 board redesign (docs/53 §4.3, §7.1; change 20261225-claude-board-build-001): the simulator pass per shape.
 * Nothing here changes an engine rule; every number comes from the engine through the REAL_PLAYER simulator.
 *
 * 1. `pairedShapes`: the company partway into dungeon n (`midFrontier`), then its frontier dungeon rebuilt as each shape
 *    (same tiles and levels: `reshapeDungeon`), and the same raids (same party and dice seeds) played on each. Win % is
 *    the dungeon's; income is the gold a raid pays the company (pot or consolation, ticket booth, memos, less theft).
 * 2. `pacingShapes`: the whole realistic run with the v0.12 depth shapes against every board a ring (`BOARD_SHAPES`).
 */
import type { CompanyState } from '../../src/v04/engine/company';
import { BOARD_SHAPES, dungeonOf } from '../../src/v04/engine/dungeon';
import { RUN_DOOR } from '../../src/v04/engine/raid';
import { reshapeDungeon } from '../../src/v04/engine/reshape';
import { REAL_PLAYER, arrange, playRaid, simulatePacing } from '../../src/v04/engine/simulate';
import type { ShapeId } from '../../src/v04/engine/board';
import { midFrontier } from './balance';

export const STUDY_SHAPES: ShapeId[] = ['ring', 'loop', 'twin', 'spokes', 'run', 'braids', 'switchbacks', 'lanes'];
const r1 = (x: number) => Math.round(x * 10) / 10;
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);

export interface ShapeRow { shape: ShapeId; win: number; gold: number; tickets: number; laps: number; turns: number; fights: number }
/** The frontier dungeon of `c0` as `shape`, played `raids` times (paired: the same raid counters for every shape). */
export function shapeTrial(c0: CompanyState, n: number, shape: ShapeId, raids: number): ShapeRow {
  const d0 = dungeonOf(c0, n);
  const d = shape === 'ring' ? { ...d0, shape: 'ring' as const } : reshapeDungeon(c0.seed, { ...d0, shape: 'ring' }, 'hq', shape, 'update').d;
  let wins = 0; const gold: number[] = [], tickets: number[] = [], laps: number[] = [], turns: number[] = [], fights: number[] = [];
  for (let k = 0; k < raids; k++) {
    let c: CompanyState = { ...c0, raid: null, lastOutcome: null, dungeons: c0.dungeons.map(x => (x.n === n ? d : x)), counters: { ...c0.counters, raids: c0.counters.raids + k } };
    c = arrange(c, n);
    const book: Record<string, number> = {};
    const out = playRaid(c, n, (kind, amount) => { book[kind] = (book[kind] ?? 0) + amount; });
    wins += out.won ? 1 : 0;
    gold.push((book.pot ?? 0) + (book.consolation ?? 0) + (book.tickets ?? 0) + (book.memos ?? 0) - (book.theft ?? 0) - (book.salary ?? 0));
    tickets.push(book.tickets ?? 0); laps.push(out.company.counters.laps - c.counters.laps); turns.push(out.shape.rolls); fights.push(out.shape.battles);
  }
  return { shape, win: r1((100 * wins) / raids), gold: Math.round(mean(gold)), tickets: Math.round(mean(tickets)), laps: r1(mean(laps)), turns: r1(mean(turns)), fights: r1(mean(fights)) };
}
export interface PairedResult { n: number; seeds: string[]; rows: Record<ShapeId, { win: number[]; gold: number[]; tickets: number[]; laps: number[]; turns: number[]; fights: number[] }>; summary: (ShapeRow & { winVsRing: number; goldVsRingPct: number })[] }
export function pairedShapes(n: number, seeds: string[], raids = 24, shapes = STUDY_SHAPES): PairedResult {
  const rows = Object.fromEntries(shapes.map(s => [s, { win: [] as number[], gold: [] as number[], tickets: [] as number[], laps: [] as number[], turns: [] as number[], fights: [] as number[] }])) as PairedResult['rows'];
  const used: string[] = [];
  for (const seed of seeds) {
    const c = midFrontier(seed, n, REAL_PLAYER);
    if (!c) continue;
    used.push(seed);
    for (const s of shapes) { const row = shapeTrial(c, n, s, raids); for (const k of ['win', 'gold', 'tickets', 'laps', 'turns', 'fights'] as const) rows[s][k].push(row[k]); }
  }
  const ring = rows.ring;
  const summary = shapes.map(s => {
    const x = rows[s];
    const row: ShapeRow = { shape: s, win: r1(mean(x.win)), gold: Math.round(mean(x.gold)), tickets: Math.round(mean(x.tickets)), laps: r1(mean(x.laps)), turns: r1(mean(x.turns)), fights: r1(mean(x.fights)) };
    return { ...row, winVsRing: r1(row.win - mean(ring.win)), goldVsRingPct: r1(((row.gold - mean(ring.gold)) / Math.max(1, mean(ring.gold))) * 100) };
  });
  return { n, seeds: used, rows, summary };
}
/** The realistic run with and without the depth shapes: clear hours of D1–D12, the frontier and win % at `hours`. */
export function pacingShapes(seeds: string[], hours = 20): { shapes: boolean; seed: string; frontier: number; winPct: number; clears: Record<number, number> }[] {
  const out: { shapes: boolean; seed: string; frontier: number; winPct: number; clears: Record<number, number> }[] = [];
  for (const enabled of [false, true]) {
    BOARD_SHAPES.enabled = enabled;
    try {
      for (const seed of seeds) {
        const r = simulatePacing(seed, hours, REAL_PLAYER);
        const frontier = (r.company.dungeons.filter(d => !d.cleared).at(-1) ?? r.company.dungeons.at(-1)!).n;
        out.push({ shapes: enabled, seed, frontier, winPct: r1((100 * r.wins) / Math.max(1, r.raids)), clears: Object.fromEntries(Object.entries(r.clearHours).map(([k, v]) => [k, r1(v)])) });
      }
    } finally { BOARD_SHAPES.enabled = true; }
  }
  return out;
}
/** The run-board door timing knob, for the study (restored afterwards). */
export function withDoorLead<T>(lead: number, fn: () => T): T { const was = RUN_DOOR.leadTurns; RUN_DOOR.leadTurns = lead; try { return fn(); } finally { RUN_DOOR.leadTurns = was; } }
