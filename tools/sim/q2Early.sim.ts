/**
 * Q2: the early pacing guards' numbers (tests/v05-economy.test.ts "keeps the first hours on the designed curve") on
 * several seeds, with the economy v2 switch off and on, so a v2 change can be read against today's early game.
 *
 *   Q2_EARLY=1 [Q2_SEEDS="pace-a pace-b"] npx vitest run --config tools/sim/vitest.config.ts tools/sim/q2Early.sim.ts
 */
import { describe, it } from 'vitest';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { ECON_V2, resetEconV2Override } from '../../src/v04/engine/econV2';
import { simulatePacing } from '../../src/v04/engine/simulate';

const r2 = (x: number | null | undefined) => (x == null ? null : Math.round(x * 100) / 100);
describe.skipIf(!env.Q2_EARLY)('Q2 early pacing, switch off and on', () => {
  it('measures', () => {
    const seeds = (env.Q2_SEEDS ?? 'pace-a pace-b pace-c pace-d pace-e pace-f pace-g pace-h').split(/\s+/);
    const rows: Record<string, unknown>[] = [];
    for (const on of [false, true]) for (const seed of seeds) {
      ECON_V2.enabled = on;
      try {
        const r = simulatePacing(seed, 6);
        rows.push({ v2: on, seed, firstWin: r2(r.firstWinHours), d1: r2(r.clearHours[1]), rank3: r2(r.rankHours[3]), d2: r2(r.clearHours[2]), d3: r2(r.clearHours[3]), m20: r2(r.monsterHours[20]), starvedMax: r2(r.longestStarvedMin), winPct: Math.round((100 * r.wins) / Math.max(1, r.raids)) });
      } finally { resetEconV2Override(); }
    }
    console.log(JSON.stringify(rows));
  }, 3_600_000);
});
