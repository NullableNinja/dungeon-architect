// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { expect, it } from 'vitest';
import { QUICK_DEFAULT, longStudy, quickStudy, stanceSpread } from './balance';

/**
 * v0.10 balance pass (docs/44_BALANCE_PASS.md). Skipped unless BALANCE_STUDY=1:
 *   BALANCE_STUDY=1 [BALANCE_PARTS=quick,stance,long,idle] [BALANCE_POLICIES=real,real-attentive,real-remodel] [BALANCE_SEEDS=pace-a,...]
 *     [BALANCE_HOURS=40] [BALANCE_OUT=dir] npx vitest run --config tools/sim/vitest.config.ts tools/sim/balance.sim.ts
 * Writes one JSON per part to BALANCE_OUT (default tools/sim/out/balance).
 */
const list = (raw: string | undefined, fallback: readonly string[]) => (raw ? raw.split(',').map(x => x.trim()).filter(Boolean) : [...fallback]);
const PARTS = list(env.BALANCE_PARTS, ['quick', 'stance', 'long']);
const SEEDS = list(env.BALANCE_SEEDS, QUICK_DEFAULT.seeds);
const OUT = env.BALANCE_OUT ?? 'tools/sim/out/balance';
const HOURS = Number(env.BALANCE_HOURS ?? 40);

it.skipIf(!env.BALANCE_STUDY)('v0.10 balance study', () => {
  mkdirSync(OUT, { recursive: true });
  const save = (name: string, data: unknown) => { writeFileSync(`${OUT}/${name}.json`, `${JSON.stringify(data, null, 1)}\n`); console.log(`${name}: ${JSON.stringify(data).slice(0, 1500)}`); };
  if (PARTS.includes('quick')) save('quick', quickStudy({ ...QUICK_DEFAULT, seeds: SEEDS }));
  if (PARTS.includes('stance')) save('stance', { h12: stanceSpread(SEEDS, { hours: 12 }, Number(env.BALANCE_RAIDS ?? 24)), d8: stanceSpread(SEEDS, { dungeon: 8 }, Number(env.BALANCE_RAIDS ?? 24)) });
  if (PARTS.includes('long')) for (const p of list(env.BALANCE_POLICIES, ['real', 'real-attentive', 'real-remodel'])) save(`long-${p}`, longStudy(p, SEEDS, HOURS));
  // v1.0 readiness (docs/44 §6): the idle schedule (3 × 20 min a day) beside the continuous realistic player.
  if (PARTS.includes('idle')) save('long-real-idle', longStudy('real-idle', SEEDS, HOURS));
  expect(true).toBe(true);
}, 14_400_000);
