/**
 * Q2: print the economy v2 guard report for runs already written by tools/sim/proposals/economy-v2/run.sh.
 *
 *   VARIANTS="v2 v2-h145" PLAYERS="roaming dedicated roaming-seller2x" OUT=dir tools/sim/proposals/economy-v2/run.sh
 *   VARIANTS="v2 v2-h145" PLAYERS="roaming-idle" SEEDS="pace-a pace-b pace-c pace-d" OUT=dir tools/sim/proposals/economy-v2/run.sh
 *   Q2_GUARDS=dir Q2_VARIANTS="v2 v2-h145" npx vitest run --config tools/sim/vitest.config.ts tools/sim/econV2Guards.sim.ts
 */
import { describe, it } from 'vitest';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { readdirSync, readFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import type { Measure } from './proposals/economy-v2/econv2';
import { guardReport } from './econV2Guards';
import { ECON_V2 } from '../../src/v04/engine/econV2';

describe.skipIf(!env.Q2_GUARDS)('Q2 economy v2 guard report', () => {
  it('reduces', () => {
    const dir = env.Q2_GUARDS!;
    const runs: Measure[] = (readdirSync(dir) as string[]).filter(f => f.endsWith('.json')).map(f => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')));
    const variants = (env.Q2_VARIANTS ?? [...new Set(runs.map(r => r.variant))].join(' ')).split(/\s+/).filter(Boolean);
    for (const v of variants) console.log(JSON.stringify(guardReport(v, runs, ECON_V2.partners.sharePct), null, 1));
  });
});
