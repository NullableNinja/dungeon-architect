// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { expect, it } from 'vitest';
import { directiveStudy, guardLine, nemesisStudy, pacingPair, snapshots } from './special';
import { longStudy } from './balance';
import { NEMESIS } from '../../src/v04/engine/nemesis';

/**
 * v1.0 "make it special" (docs/50). Skipped unless SPECIAL_STUDY=1:
 *   SPECIAL_STUDY=1 [SPECIAL_PARTS=nemesis,pacing,directives,envelopes] [SPECIAL_SEEDS=pace-a,...] [SPECIAL_HOURS=40]
 *     [SPECIAL_OUT=dir] npx vitest run --config tools/sim/vitest.config.ts tools/sim/special.sim.ts
 */
const list = (raw: string | undefined, fallback: readonly string[]) => (raw ? raw.split(',').map(x => x.trim()).filter(Boolean) : [...fallback]);
const PARTS = list(env.SPECIAL_PARTS, ['nemesis', 'pacing', 'directives', 'envelopes']);
const SEEDS = list(env.SPECIAL_SEEDS, ['pace-a', 'pace-b', 'pace-c', 'pace-d']);
const OUT = env.SPECIAL_OUT ?? 'tools/sim/out/special';
const HOURS = Number(env.SPECIAL_HOURS ?? 40);

it.skipIf(!env.SPECIAL_STUDY)('v1.0 special study', () => {
  mkdirSync(OUT, { recursive: true });
  if (env.SPECIAL_NEMESIS_OFF) NEMESIS.on = false; // the "before" of the Nemesis numbers (same seeds, same build)
  const save = (name: string, data: unknown) => { writeFileSync(`${OUT}/${name}.json`, `${JSON.stringify(data, null, 1)}\n`); console.log(`${name}: ${JSON.stringify(data).slice(0, 2500)}`); };
  if (PARTS.includes('nemesis')) for (const p of list(env.SPECIAL_POLICIES, ['real', 'real-idle'])) save(`nemesis-${p}`, nemesisStudy(p, SEEDS, HOURS));
  if (PARTS.includes('pacing')) for (const p of list(env.SPECIAL_POLICIES, ['real', 'real-idle'])) { const r = pacingPair(p, SEEDS, HOURS); save(`pacing-${p}`, { on: guardLine(r.on), off: guardLine(r.off) }); }
  if (PARTS.includes('directives')) {
    const snaps = snapshots('real', SEEDS, list(env.SPECIAL_SNAP_HOURS, ['6', '12', '20', '40']).map(Number));
    save('directives', { at: snaps.map(s => ({ seed: s.seed, h: s.h })), ...directiveStudy(snaps.map(s => s.company), Number(env.SPECIAL_RAIDS ?? 24)) });
  }
  if (PARTS.includes('envelopes')) for (const p of list(env.SPECIAL_ENV_POLICIES, ['real-env', 'real-env-greedy', 'real-idle-env', 'real-idle-env-greedy'])) save(`envelopes-${p}`, guardLine(longStudy(p, SEEDS, HOURS)));
  expect(true).toBe(true);
}, 14_400_000);
