// H1 (M1, for Q2): the Defense shift sim report. Skipped unless SHIFT_SIM=1.
//   npm run sim:shift                          # 100 seeds, crew levels 1, 2, 3, 5; prints the table
//   SHIFT_SIM=1 SHIFT_SIM_SEEDS=200 SHIFT_SIM_LEVELS=1,3 npx vitest run src/shift/sim
//   SHIFT_SIM_OUT=shift-sim.md                 # also writes the tables to a file
//   SHIFT_SIM_PLAYERS=100 SHIFT_SIM_SHIFTS=20   # the between-shifts table (campaigns from level 1)
//   SHIFT_SIM_POLICY=retreat|max|base          # how the campaign player picks a threat (L-01)
// The tunables are SHIFT_COMBAT (src/shift/combat.ts) and TUNING (src/shift/engine/shift.ts).
// @ts-ignore -- Node built-in (the report can write its table)
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SHIFT_COMBAT } from '../combat';
import { TUNING } from '../engine/shift';
import { campaignTable, shiftSim, simTable, threatTable, type ThreatPolicy } from './report';

const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};

describe.runIf(env.SHIFT_SIM === '1')('the Defense shift sim (SHIFT_SIM=1)', () => {
  it('prints the win rate per lap by crew level', () => {
    const seeds = Number(env.SHIFT_SIM_SEEDS ?? 100);
    const levels = (env.SHIFT_SIM_LEVELS ?? '1,2,3,5').split(',').map(Number).filter(n => n > 0);
    const started = Date.now();
    const table = simTable(shiftSim({ seeds, levels }));
    const tuning = `SHIFT_COMBAT heroBase ${SHIFT_COMBAT.heroBase}, heroGrowth ${SHIFT_COMBAT.heroGrowth}, bossMult ${SHIFT_COMBAT.bossMult}, levelStride ${SHIFT_COMBAT.levelStride}; TUNING thirdRaiderPct ${TUNING.thirdRaiderPct} from lap ${TUNING.thirdRaiderFromLap}, threat +${TUNING.threatLevels} level and +${TUNING.threatRewardPct}% rewards each`;
    const players = Number(env.SHIFT_SIM_PLAYERS ?? 100), shifts = Number(env.SHIFT_SIM_SHIFTS ?? 20);
    const policy = (env.SHIFT_SIM_POLICY ?? 'retreat') as ThreatPolicy;
    const campaign = campaignTable(players, shifts, policy);
    const grid = threatTable(seeds);
    const report = `Defense shift sim · ${seeds} seeds · Auto (forks alternate, first offer option) · ${Math.round((Date.now() - started) / 1000)} s\n${tuning}\n\n`
      + `One shift at a fixed crew level:\n\n${table}\n\n`
      + `Clear rate by crew level and threat (L-01):\n\n${grid}\n\n`
      + `Between shifts: ${players} players × ${shifts} shifts in a row, banking after each (settle, then levels from XP, then the next prep), starter crew from level 1:\n\n${campaign}\n`;
    console.log(`\n${report}`);
    if (env.SHIFT_SIM_OUT) writeFileSync(env.SHIFT_SIM_OUT, report);
    expect(table).toContain('| 1 |');
  }, 900_000);
});
