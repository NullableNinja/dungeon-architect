/**
 * Q2: run tools/sim/econV2Play.ts with the economy v2 switch on and print G2 (wall in play) and G3 (Ready fairness).
 *
 *   Q2_PLAY=1 [Q2_SEEDS="pace-a pace-b"] [Q2_HOURS=20] [Q2_OUT=file.json] npx vitest run --config tools/sim/vitest.config.ts tools/sim/econV2Play.sim.ts
 */
import { describe, it } from 'vitest';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { writeFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { ECON_V2, resetEconV2Override } from '../../src/v04/engine/econV2';
import { playStudy, readyPools, wallMisses, type PlayStudy } from './econV2Play';

describe.skipIf(!env.Q2_PLAY)('Q2 economy v2 in play', () => {
  it('measures', () => {
    const seeds = (env.Q2_SEEDS ?? 'pace-a').split(/\s+/), hours = Number(env.Q2_HOURS ?? 20), out: PlayStudy[] = [];
    ECON_V2.enabled = true;
    try { for (const s of seeds) out.push(playStudy(s, hours)); } finally { resetEconV2Override(); }
    const text = JSON.stringify(out);
    if (env.Q2_OUT) writeFileSync(env.Q2_OUT, text);
    for (const r of out) {
      console.log(r.seed, 'walls', r.walls.map(w => `D${w.n}:${w.wallH === null ? '–' : Math.round((w.wallH - w.enterH) * 60)}/${w.clearH === null ? '–' : Math.round((w.clearH - w.enterH) * 60)}m@${w.maxShare}`).join(' '));
      console.log(r.seed, 'ready', r.ready.map(x => `D${x.n}${x.ready ? '!' : ''}@${x.read.toFixed(2)}:${x.after.filter(Boolean).length}/${x.after.length}`).join(' '));
    }
    console.log('ready pools', JSON.stringify(readyPools(out)));
    console.log('wall misses', JSON.stringify(wallMisses(out)));
  }, 7_200_000);
});
