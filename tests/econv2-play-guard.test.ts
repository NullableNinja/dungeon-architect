// Economy v2 in play (docs/78 Q2): E1b's Ready prompt read while the realistic player plays, switch on, 8 seeds, 40 h
// (tools/sim/econV2Play.ts, about 6 min). Its own file so vitest runs it beside tests/econv2-guard.test.ts.
// G3 as the economy designer ruled it (2026-12-26): the raids after "Ready for Dungeon N" win ≥ 80% pooled, and a
// read of 60–80% never wins under 70%. First measured on E1b df8d923: 60–80% reads 79.4% (277 raids), ≥ 80% reads
// 83.4% (320 raids), pooled 81.6%.
// G2 in play is not guarded: on df8d923 no frontier ever has more than 29% of its items at the wall before it is
// cleared (the player moves on first). Reported to the lead and E1b; see tests/econv2-guard.test.ts's todo.
// @ts-ignore -- Node built-in; the browser project has no Node type dependency.
import { env } from 'node:process';
import { beforeAll, describe, expect, it } from 'vitest';
import { ECON_V2, resetEconV2Override } from '../src/v04/engine/econV2';
import { playStudy, readyBuckets, type PlayStudy } from '../tools/sim/econV2Play';

const SEEDS = ['pace-a', 'pace-b', 'pace-c', 'pace-d', 'pace-e', 'pace-f', 'pace-g', 'pace-h'];

describe.skipIf(!env.LONG_GUARDS)('economy v2 in play (LONG_GUARDS, switch on, 8 seeds, 40 h)', () => {
  let runs: PlayStudy[] = [];
  beforeAll(() => {
    ECON_V2.enabled = true;
    try { runs = SEEDS.map(s => playStudy(s, 40)); } finally { resetEconV2Override(); }
  }, 3_600_000);
  it('G3 Ready prompt fair: the raids after Ready win ≥ 80% pooled; a 60–80% read never wins under 70%', () => {
    const b = readyBuckets(runs), j = JSON.stringify(b);
    const raids = b.reduce((a, x) => a + x.raids, 0), wins = b.reduce((a, x) => a + (x.raids * x.winPct) / 100, 0);
    expect(raids, j).toBeGreaterThanOrEqual(300); // enough raids to read: ~600 on df8d923
    expect((100 * wins) / raids, j).toBeGreaterThanOrEqual(80);
    expect(b[0]!.winPct, j).toBeGreaterThanOrEqual(70);
  });
  it('G3 the prompt fires: Ready shows for at least 8 dungeons a seed in 40 h', () => {
    for (const r of runs) expect(r.ready.length, `${r.seed}: ${r.ready.map(x => x.n).join(',')}`).toBeGreaterThanOrEqual(8);
  });
});
