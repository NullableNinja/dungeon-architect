// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { expect, it } from 'vitest';
import { drive, POLICIES, type DriverResult } from './marcus';
import { empireGuards, empireTable } from './empire';

/**
 * Package C (docs/proposals/pkg-C/PROPOSAL.md §2.3): the real-simulator pass. One process per policy and seed, merged
 * afterwards, so a 40 h study shards over cores:
 *   EMPIRE_STUDY=1 EMPIRE_POLICIES=real,real-idle EMPIRE_SEEDS=pace-a EMPIRE_OUT=dir npx vitest run --config tools/sim/vitest.config.ts tools/sim/empire.sim.ts
 *   EMPIRE_MERGE=dir npx vitest run --config tools/sim/vitest.config.ts tools/sim/empire.sim.ts   (prints the guard table, writes guards.json)
 */
const list = (raw: string | undefined) => (raw ? raw.split(',').map(x => x.trim()).filter(Boolean) : []);

it.skipIf(!env.EMPIRE_STUDY)('Package C empire study: drive and save', () => {
  const out = env.EMPIRE_OUT ?? 'tools/sim/out/empire';
  mkdirSync(out, { recursive: true });
  const hours = Number(env.EMPIRE_HOURS ?? 40);
  for (const policy of list(env.EMPIRE_POLICIES)) for (const seed of list(env.EMPIRE_SEEDS)) {
    const t0 = Date.now();
    const r = drive(seed, { ...POLICIES[policy]!.o, activeHours: hours });
    writeFileSync(`${out}/${policy}__${seed}.json`, JSON.stringify(r));
    console.log(`${policy} ${seed}: D${r.final.deepest} best ${r.bestByHour.at(-1)} in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
  }
  expect(true).toBe(true);
}, 14_400_000);

it.skipIf(!env.EMPIRE_MERGE)('Package C empire study: merge and print the guards', () => {
  const dir = env.EMPIRE_MERGE!;
  const runs = new Map<string, { seed: string; r: DriverResult }[]>();
  for (const f of readdirSync(dir).filter((x: string) => x.endsWith('.json') && x.includes('__'))) {
    const [policy, seed] = f.replace(/\.json$/, '').split('__') as [string, string];
    runs.set(policy, [...(runs.get(policy) ?? []), { seed, r: JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as DriverResult }]);
  }
  const guards = empireGuards(runs, Number(env.EMPIRE_HOURS ?? 40));
  writeFileSync(`${dir}/guards.json`, `${JSON.stringify(guards, null, 1)}\n`);
  console.log(empireTable(guards));
  expect(true).toBe(true);
}, 600_000);
