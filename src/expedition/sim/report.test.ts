// Hero Expedition sim report (M2 groundwork). Skipped unless EXPEDITION_SIM=1.
//   npm run sim:expedition                                   # 100 seeds, every job, mastery ranks 0, 3, 5
//   EXPEDITION_SIM=1 EXPEDITION_SIM_SEEDS=200 EXPEDITION_SIM_OUT=expedition-sim.md npx vitest run src/expedition/sim --silent=false
// Tunables: EXPEDITION_COMBAT (src/expedition/combat.ts), TRIP, MASTERY and DESTINATIONS (src/expedition/engine/content.ts).
// @ts-ignore -- Node built-in (the report can write its table)
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { EXPEDITION_COMBAT } from '../combat';
import { day12Test, expeditionSim, simTable } from './report';

const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};

describe.runIf(env.EXPEDITION_SIM === '1')('the Hero Expedition sim (EXPEDITION_SIM=1)', () => {
  it('prints clears by job and mastery, and the design\'s day-12 test', () => {
    const seeds = Number(env.EXPEDITION_SIM_SEEDS ?? 100);
    const started = Date.now();
    const table = simTable(expeditionSim({ seeds }));
    const d12 = day12Test(seeds).map(r => `| ${r.choice} | offered on ${r.offered}/${r.trips} trips | cleared ${Math.round((100 * r.clears) / r.trips)}% | avg day ${r.avgDay.toFixed(1)} |`).join('\n');
    const report = `Hero Expedition sim · ${seeds} seeds · knight, level 1 · Auto (build match; forks and events by Auto's rules) · ${Math.round((Date.now() - started) / 1000)} s\n`
      + `EXPEDITION_COMBAT ${JSON.stringify(EXPEDITION_COMBAT)}\n\n${table}\n\nDay-12 test (stormcaller, rank 0): Arc Jump vs Vampiric Grip\n| choice | | | |\n|---|---|---|---|\n${d12}\n`;
    console.log(`\n${report}`);
    if (env.EXPEDITION_SIM_OUT) writeFileSync(env.EXPEDITION_SIM_OUT, report);
    expect(table).toContain('| vanguard | 0 |');
  }, 900_000);
});
