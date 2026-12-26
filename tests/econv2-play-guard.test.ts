// Economy v2 in play (docs/78 Q2): E1b's Ready prompt and soft wall read while the realistic player plays, switch on,
// 8 seeds, 40 h (tools/sim/econV2Play.ts, a few minutes). Its own file so vitest runs it beside tests/econv2-guard.test.ts.
//
// G3, re-ruled with E1b's Ready fix (70b52f1: Ready shows between a clear and the first raid of the next dungeon; the
// read crews a copy for it). The 10-raid window cannot tell Ready from not-Ready (the realistic player grows into the
// dungeon either way), so the guard is on the first raid: after Ready it is won ≥ 85%, and ≥ 15 points more often
// than after a not-Ready read. First measured on 70b52f1, 2 seeds × 12 h: Ready 12/12, not-Ready 6/12.
// (The earlier rule, the raids after Ready pooled ≥ 80%, read 81.5% on df8d923, before the fix.)
//
// G2, the lead's ruling (2026-12-26): the wall must be visible. E1b e192a5a: wallHours 1/3 (~20 min of income) and the
// move-on line on every item while Ready. Measured on e192a5a, 4 seeds × 40 h:
//   - whenever Ready fired, the line showed (live below);
//   - the lead's form, "the line shows at each frontier D2–D13 before its clear", failed there: 4–8 of 12 frontiers a seed
//     (a frontier item's line needed moveOn, which needed a next dungeon). The lead ruled (b); see below.
// @ts-ignore -- Node built-in; the browser project has no Node type dependency.
import { env } from 'node:process';
import { beforeAll, describe, expect, it } from 'vitest';
import { ECON_V2, resetEconV2Override } from '../src/v04/engine/econV2';
import { playStudy, readyPools, wallMisses, type PlayStudy } from '../tools/sim/econV2Play';

const SEEDS = ['pace-a', 'pace-b', 'pace-c', 'pace-d', 'pace-e', 'pace-f', 'pace-g', 'pace-h'];

describe.skipIf(!env.LONG_GUARDS)('economy v2 in play (LONG_GUARDS, switch on, 8 seeds, 40 h)', () => {
  let runs: PlayStudy[] = [];
  beforeAll(() => {
    ECON_V2.enabled = true;
    try { runs = SEEDS.map(s => playStudy(s, 40)); } finally { resetEconV2Override(); }
  }, 3_600_000);
  it('G3 Ready prompt fair: the first raid after Ready is won ≥ 85%, and ≥ 15 points more than after not-Ready', () => {
    const p = readyPools(runs), j = JSON.stringify(p);
    // A floor on the sample, not a band: 45 Ready reads on 70b52f1, 34 on f11e447 (the smoke trim made Ready rarer).
    expect(p.ready.reads, j).toBeGreaterThanOrEqual(24);
    expect(p.notReady.reads, j).toBeGreaterThanOrEqual(20);
    expect(p.ready.firstPct, j).toBeGreaterThanOrEqual(85);
    expect(p.ready.firstPct - p.notReady.firstPct, j).toBeGreaterThanOrEqual(15);
  });
  it('G3 the prompt is read at every clear: a read for each dungeon entered after D1, on every seed', () => {
    for (const r of runs) {
      const entered = r.walls.filter(w => w.n >= 2).map(w => w.n), read = new Set(r.ready.map(x => x.n));
      expect(entered.filter(n => !read.has(n)), `${r.seed}: no Ready read for`).toEqual([]);
    }
  });
  it('G2 the wall is visible when it matters: whenever Ready fires, the move-on line shows on the dungeon just cleared', () => {
    const m = wallMisses(runs), j = JSON.stringify(m);
    for (const r of m) expect(r.readyWithoutLine, `${r.seed}: Ready without the line, D`).toEqual([]);
    expect(runs.reduce((a, r) => a + r.ready.filter(x => x.ready).length, 0), j).toBeGreaterThanOrEqual(24);
  });
  // Lead ruled (b), 2026-12-26; E1b f11e447: past the wall before the next dungeon opens, the line reads "Each level now
  // takes ~25 min · clear this dungeon to reach ×1,000"; the wall is 5 min of income in D1–D5, 20 min from D6.
  // Measured on f11e447, 8 seeds × 40 h: D3–D13 show it before the clear on 8/8 seeds; D2 on 6/8 (pace-a, pace-c miss:
  // D2 lasts ~30 min and rank-2 training caps at L20, just under its ~L21 wall). D2 is with the lead.
  it('G2 the line shows at every frontier D3–D13 before its clear, every seed', () => {
    for (const r of wallMisses(runs, 3, 13)) { expect(r.cleared, r.seed).toBe(11); expect(r.missedBefore, `${r.seed}: no wall line before the clear of D`).toEqual([]); }
  });
  it.todo('G2 D2 too: the line shows before D2\'s clear on every seed (6/8 on f11e447; the lead rules on D2)');
});
