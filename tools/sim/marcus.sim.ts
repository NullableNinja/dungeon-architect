// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { expect, it } from 'vitest';
import { POLICIES, drive } from './marcus';
import { runRecruiting } from './recruiting';

/**
 * Marcus systems review (docs/audits/2026-12-24-marcus-systems.md). Skipped unless MARCUS_STUDY=1:
 *   MARCUS_STUDY=1 [MARCUS_POLICIES=active,idle] [MARCUS_SEEDS=pace-a,...] [MARCUS_HOURS=40] [MARCUS_OUT=dir] \
 *     npx vitest run --config tools/sim/vitest.config.ts tools/sim/marcus.sim.ts
 * Policy 'merge' runs the doc 36 merge-focused player (`runRecruiting`, v0.8 rules) for comparison.
 * Writes one JSON per policy to MARCUS_OUT (default tools/sim/out/marcus, gitignored by the caller's choice).
 */
const list = (raw: string | undefined, fallback: readonly string[]) => (raw ? raw.split(',').map(x => x.trim()).filter(Boolean) : [...fallback]);
const SEEDS = list(env.MARCUS_SEEDS, ['pace-a', 'pace-b', 'pace-c', 'pace-d']);
const HOURS = Number(env.MARCUS_HOURS ?? 40);
const OUT = env.MARCUS_OUT ?? 'tools/sim/out/marcus';

it.skipIf(!env.MARCUS_STUDY)('marcus policy study', () => {
  mkdirSync(OUT, { recursive: true });
  for (const name of list(env.MARCUS_POLICIES, [...Object.keys(POLICIES), 'merge'])) {
    const t = Date.now();
    const runs = SEEDS.map(seed => {
      if (name === 'merge') {
        const r = runRecruiting(seed, HOURS, 'v08/merge-focus', { mergeFocus: true });
        return { seed, firstClear: r.clearHours, firstRare: r.firstRare, firstEpic: r.firstEpic, checkpoints: r.checkpoints, merges: r.merges.length };
      }
      return { seed, ...drive(seed, { ...POLICIES[name]!.o, activeHours: HOURS }) };
    });
    writeFileSync(`${OUT}/${name}.json`, `${JSON.stringify({ policy: name, note: POLICIES[name]?.note ?? 'doc 36 merge-focused player', hours: HOURS, runs })}\n`);
    console.log(`${name}: ${SEEDS.length} seeds in ${((Date.now() - t) / 1000).toFixed(0)} s; D5 ${runs.map(r => (r.firstClear[5] ?? NaN).toFixed(2)).join(' ')}; D10 ${runs.map(r => (r.firstClear[10] ?? NaN).toFixed(2)).join(' ')}; D20 ${runs.map(r => (r.firstClear[20] ?? NaN).toFixed(2)).join(' ')}`);
  }
  expect(true).toBe(true);
}, 7_200_000);
