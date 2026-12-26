/**
 * Q2 (docs/78): the numbers behind the long guards, printed instead of only asserted, so every integration report can
 * give the measured values, not just a pass. It reads what tests/v10-balance.test.ts asserts under LONG_GUARDS (same
 * seeds, same policies) and writes one JSON object. Skipped unless Q2_REPORT=1. About 20 min on 4 cores.
 *
 *   Q2_REPORT=1 Q2_OUT=out/q2.json npx vitest run --config tools/sim/vitest.config.ts tools/sim/q2Report.sim.ts
 *
 * Q2_PARTS (comma list, default all): long (40 h roaming + idle, 4 seeds), band (8–12 h, 8 seeds, roaming and dedicated),
 * dedicated (20 h Package B study, 4 seeds).
 */
import { describe, it } from 'vitest';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { dedicatedStudy, longStudy, type LongResult } from './balance';
import { POLICIES, drive } from './marcus';

const SEEDS4 = ['pace-a', 'pace-b', 'pace-c', 'pace-d'];
const SEEDS8 = [...SEEDS4, 'pace-e', 'pace-f', 'pace-g', 'pace-h'];
const pick = (r: LongResult) => ({
  frontierWin812: r.frontierWin812, frontierWin3040: r.frontierWin3040, rate812: r.rate812, rate3040: r.rate3040, ratio: r.ratio,
  bestMedian: r.bestMedian, depth40: r.depth40, peakGold: r.peakGold, peakGoldDay35: r.peakGoldDay35, realDays: r.realDays,
});

describe.skipIf(!env.Q2_REPORT)('Q2 long-guard report', () => {
  it('measures', () => {
    const parts = new Set((env.Q2_PARTS ?? 'long,band,dedicated').split(','));
    const out: Record<string, unknown> = { at: new Date().toISOString() };
    if (parts.has('long')) {
      const cont = longStudy('real', SEEDS4, 40), idle = longStudy('real-idle', SEEDS4, 40);
      out.long = { real: pick(cont), idle: pick(idle), idleDepthRatio: Math.round((100 * idle.bestMedian.h40) / cont.bestMedian.h40) / 100 };
    }
    if (parts.has('band')) {
      const band: Record<string, number> = {};
      for (const policy of ['real', 'real-dedicated']) {
        let w = 0, n = 0;
        for (const seed of SEEDS8) for (const h of drive(seed, { ...POLICIES[policy]!.o, activeHours: 12 }).hours.slice(8, 12)) { w += h.frontierWins; n += h.frontierRaids; }
        band[policy] = Math.round((1000 * w) / n) / 10;
      }
      out.band812 = band;
    }
    if (parts.has('dedicated')) out.dedicated = dedicatedStudy(SEEDS4, 20);
    const text = JSON.stringify(out, null, 1);
    console.log(text);
    if (env.Q2_OUT) { mkdirSync(env.Q2_OUT.replace(/\/[^/]*$/, '') || '.', { recursive: true }); writeFileSync(env.Q2_OUT, text); }
  }, 7_200_000);
});
