/**
 * Q2: the board probe (tools/sim/boardProbe.ts) with economy v2 off and on: tile share, board damage and heal, win %
 * (random and smart forks), at the 1 h and 3 h saves, 12 seeds. Q2_BOARD=1 npx vitest run --config tools/sim/vitest.config.ts tools/sim/q2Board.sim.ts
 */
import { describe, it } from 'vitest';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { ECON_V2, resetEconV2Override } from '../../src/v04/engine/econV2';
import { boardProbe, seedsFor } from './boardProbe';

export const BOARD_SEEDS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l'].map(s => `exp-${s}`);
describe.skipIf(!env.Q2_BOARD)('Q2 board probe, economy v2 off and on', () => {
  it('measures', () => {
    for (const on of [false, true]) {
      ECON_V2.enabled = on;
      try {
        const seeds = env.Q2_BOARD_SEEDS ? seedsFor(Number(env.Q2_BOARD_SEEDS)) : BOARD_SEEDS;
        const row = (forks: 'random' | 'smart') => [1, 3].map(h => boardProbe(h, seeds, forks));
        console.log(JSON.stringify({ v2: on, random: row('random'), smart: row('smart') }));
      } finally { resetEconV2Override(); }
    }
  }, 3_600_000);
});
