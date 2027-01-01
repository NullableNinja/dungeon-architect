// H1 (M3, for Q2): the Dungeon Enterprise curve report. Skipped unless ENTERPRISE_SIM=1.
//   npm run sim:enterprise                       # 120 minutes; prints the report
//   ENTERPRISE_SIM=1 ENTERPRISE_SIM_MIN=240 ENTERPRISE_SIM_OUT=enterprise-sim.md npx vitest run src/enterprise/sim --silent=false
// Tunables: BUSINESSES, ENTERPRISE and INVESTORS (src/enterprise/engine/content.ts), PLAYER (./report.ts).
// @ts-ignore -- Node built-in (the report can write its table)
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { enterpriseReport } from './report';

const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};

describe.runIf(env.ENTERPRISE_SIM === '1')('the Enterprise curve (ENTERPRISE_SIM=1)', () => {
  it('prints the report', () => {
    const started = Date.now();
    const report = enterpriseReport(Number(env.ENTERPRISE_SIM_MIN ?? 120));
    const out = `Dungeon Enterprise sim · model player (1 s ticks, best payback) · ${Math.round((Date.now() - started) / 1000)} s\n\n${report}\n`;
    console.log(`\n${out}`);
    if (env.ENTERPRISE_SIM_OUT) writeFileSync(env.ENTERPRISE_SIM_OUT, out);
    expect(report).toContain('| 1 |');
  }, 900_000);
});
