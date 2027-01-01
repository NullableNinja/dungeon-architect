// H1 (M1, for Q2): the Defense shift sim report. Skipped unless SHIFT_SIM=1.
//   npm run sim:shift                          # 100 seeds, crew levels 1, 2, 3, 5; prints the table
//   SHIFT_SIM=1 SHIFT_SIM_SEEDS=200 SHIFT_SIM_LEVELS=1,3 npx vitest run src/shift/sim
//   SHIFT_SIM_OUT=shift-sim.md                 # also writes the table to a file
// The tunables are SHIFT_COMBAT (src/shift/combat.ts) and TUNING (src/shift/engine/shift.ts).
// @ts-ignore -- Node built-in (the report can write its table)
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SHIFT_COMBAT } from '../combat';
import { TUNING } from '../engine/shift';
import { shiftSim, simTable } from './report';

const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};

describe.runIf(env.SHIFT_SIM === '1')('the Defense shift sim (SHIFT_SIM=1)', () => {
  it('prints the win rate per lap by crew level', () => {
    const seeds = Number(env.SHIFT_SIM_SEEDS ?? 100);
    const levels = (env.SHIFT_SIM_LEVELS ?? '1,2,3,5').split(',').map(Number).filter(n => n > 0);
    const started = Date.now();
    const table = simTable(shiftSim({ seeds, levels }));
    const tuning = `SHIFT_COMBAT heroBase ${SHIFT_COMBAT.heroBase}, heroGrowth ${SHIFT_COMBAT.heroGrowth}, bossMult ${SHIFT_COMBAT.bossMult}, levelStride ${SHIFT_COMBAT.levelStride}; TUNING thirdRaiderPct ${TUNING.thirdRaiderPct} from lap ${TUNING.thirdRaiderFromLap}`;
    const report = `Defense shift sim · ${seeds} seeds · Auto (forks alternate, first offer option) · ${Math.round((Date.now() - started) / 1000)} s\n${tuning}\n\n${table}\n`;
    console.log(`\n${report}`);
    if (env.SHIFT_SIM_OUT) writeFileSync(env.SHIFT_SIM_OUT, report);
    expect(table).toContain('| 1 |');
  }, 900_000);
});
