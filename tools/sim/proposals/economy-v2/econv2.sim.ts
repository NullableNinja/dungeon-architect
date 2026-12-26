/**
 * Economy v2 (docs/70_ECONOMY_V2.md): one driver run per process, written as JSON for report.mjs. Skipped unless
 * ECON2_STUDY=1.
 *
 *   ECON2_STUDY=1 ECON2_VARIANT=today ECON2_PLAYER=roaming ECON2_SEED=pace-a ECON2_HOURS=40 ECON2_OUT=dir \
 *     npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/economy-v2/econv2.sim.ts
 *
 * ECON2_FEATURES=currencyMerge,caps turns those feature switches on for the run (the ship config).
 *
 * Variants live in variants.ts (today, A, B, C and their screens). run.sh runs the whole grid four at a time.
 */
import { describe, it } from 'vitest';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { measure } from './econv2';
import { setFeature, type FeatureId } from '../../../../src/v04/engine/features';
import { VARIANTS } from './variants';

describe.skipIf(!env.ECON2_STUDY)('economy v2 runs', () => {
  it('runs', () => {
    const variant = env.ECON2_VARIANT ?? 'today', player = env.ECON2_PLAYER ?? 'roaming', seed = env.ECON2_SEED ?? 'pace-a';
    const hours = Number(env.ECON2_HOURS ?? 40), out = env.ECON2_OUT ?? 'tools/sim/out/econv2';
    const v = VARIANTS[variant] ?? JSON.parse(env.ECON2_TUNE ?? 'null');
    if (!v) throw new Error(`Unknown variant ${variant}`);
    for (const id of (env.ECON2_FEATURES ?? '').split(',').filter(Boolean)) setFeature(id as FeatureId, true); // e.g. ECON2_FEATURES=currencyMerge (the ship config)
    mkdirSync(out, { recursive: true });
    const t = Date.now();
    const m = measure(seed, player, variant, v, hours);
    writeFileSync(`${out}/${variant}__${player}__${seed}.json`, JSON.stringify({ ...m, seconds: Math.round((Date.now() - t) / 1000) }));
    console.log(`${variant} ${player} ${seed}: best D${m.bestByHour.at(-1)} in ${Math.round((Date.now() - t) / 1000)} s`);
  }, 24 * 3600_000);
});
