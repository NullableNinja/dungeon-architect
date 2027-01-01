// Q2 (M3): the Dungeon Enterprise economy report. Skipped unless ENTERPRISE_SIM=1.
//   npm run sim:enterprise                       # prints the tables
//   ENTERPRISE_SIM=1 ENTERPRISE_SIM_OUT=enterprise-sim.md npx vitest run src/enterprise/sim   # also writes them to a file
// The tunables are ENTERPRISE (src/enterprise/sim/economy.ts) and the player styles (src/enterprise/sim/player.ts).
// @ts-ignore -- Node built-in (the report can write its tables)
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { enterpriseReport } from './report';

const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};

describe.runIf(env.ENTERPRISE_SIM === '1')('the Dungeon Enterprise economy report (ENTERPRISE_SIM=1)', () => {
  it('prints runs in a row, the revenue curve, automation, prices, offline and player styles', () => {
    const started = Date.now();
    const { text } = enterpriseReport({ loops: Number(env.ENTERPRISE_SIM_LOOPS ?? 8) });
    const out = `${text}\n\n(${Math.round((Date.now() - started) / 1000)} s)\n`;
    console.log(`\n${out}`);
    if (env.ENTERPRISE_SIM_OUT) writeFileSync(env.ENTERPRISE_SIM_OUT, out);
    expect(text).toContain('**Runs in a row**');
  }, 600_000);
});
