/**
 * Q2: do old saves get ambushed by economy v2? For each golden save: its frontier, gold, and the win % of 24 paired
 * scratch raids there with the switch off and on (tools/sim/balance.ts `trial`). Also each dungeon's raid-1 pot with
 * the switch on (the magnitude anchor E1b proposes for G1a).
 *
 *   Q2_OLDSAVES=1 npx vitest run --config tools/sim/vitest.config.ts tools/sim/q2OldSaves.sim.ts
 */
import { describe, it } from 'vitest';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { readdirSync, readFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { ECON_V2, resetEconV2Override } from '../../src/v04/engine/econV2';
import { raidPot } from '../../src/v04/engine/data05';
import { decodeSave } from '../../src/v04/engine/save';
import { frontierOf, trial } from './balance';

describe.skipIf(!env.Q2_OLDSAVES)('Q2 old saves under economy v2', () => {
  it('measures', () => {
    const dir = 'tests/fixtures/saves', out: Record<string, unknown>[] = [];
    const files = (readdirSync(dir) as string[]).filter(f => f.endsWith('.json') && !f.startsWith('raid-')).sort();
    for (const f of files) {
      const c = decodeSave(readFileSync(`${dir}/${f}`, 'utf8')), n = frontierOf(c);
      const row: Record<string, unknown> = { f, n, gold: Number(c.gold.toPrecision(3)) };
      for (const on of [false, true]) { ECON_V2.enabled = on; try { row[on ? 'winOn' : 'winOff'] = trial(c, 24, n); } finally { resetEconV2Override(); } }
      out.push(row);
    }
    ECON_V2.enabled = true;
    try { out.push({ pots: Array.from({ length: 14 }, (_, i) => Number(Math.log10(raidPot(i + 1, 1, false)).toFixed(2))) }); } finally { resetEconV2Override(); }
    console.log(JSON.stringify(out));
  }, 3_600_000);
});
