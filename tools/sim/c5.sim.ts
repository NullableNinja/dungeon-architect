/**
 * v1.0 criterion C5 (docs/44 §10): one 40 h driver run per process, dumped whole, so any window (8–12 h, 10–12 h,
 * 30–40 h) and any seed set can be pooled afterwards by tools/sim/c5-report.mjs. Skipped unless C5_STUDY=1.
 *
 *   C5_STUDY=1 C5_POLICY=real C5_SEED=pace-e C5_OUT=/tmp/c5/real.pace-e.json \
 *     npx vitest run --config tools/sim/vitest.config.ts tools/sim/c5.sim.ts
 *
 * C5_TUNE (optional JSON) mutates exported tuning objects in this process only, for screening levers without an edit:
 * {"ACTIVE_STREAK":{"maxPct":5}}, {"RAID":{"lateHpPower":1.34}}, or {"LOOT_POOLS":{"pools":{}}} (every theme on the original pools).
 */
import { describe, it } from 'vitest';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { writeFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { ACTIVE_STREAK } from '../../src/v04/engine/activeStreak';
import { RAID } from '../../src/v04/engine/data05';
import LOOT_POOLS from '../../src/v04/content/lootPools.json';
import { drive, POLICIES } from './marcus';

const TUNABLE: Record<string, object> = { ACTIVE_STREAK, RAID, LOOT_POOLS };

describe.skipIf(!env.C5_STUDY)('C5 frontier-win runs', () => {
  it('runs', () => {
    const tune = JSON.parse(env.C5_TUNE ?? '{}') as Record<string, Record<string, unknown>>;
    for (const [k, v] of Object.entries(tune)) Object.assign(TUNABLE[k] as Record<string, unknown>, v);
    const policy = env.C5_POLICY ?? 'real', seed = env.C5_SEED ?? 'pace-a', hours = Number(env.C5_HOURS ?? 40);
    const t = Date.now();
    const r = drive(seed, { ...POLICIES[policy]!.o, activeHours: hours });
    writeFileSync(env.C5_OUT ?? `c5.${policy}.${seed}.json`, JSON.stringify({
      policy, seed, activeHours: hours, tune, seconds: Math.round((Date.now() - t) / 1000),
      firstClear: r.firstClear, bestByHour: r.bestByHour, realDays: r.realDays, peakGoldDay35: r.peakGoldDay35, deepest: r.final.deepest,
      hours: r.hours.map(h => ({ fr: h.frontierRaids, fw: h.frontierWins, frontier: h.frontier })),
    }));
  }, 24 * 3600_000);
});
