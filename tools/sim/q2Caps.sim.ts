/**
 * Q2: G4 caps and grades in play (E8's capAudit after every raid), caps + economy v2 on.
 *   Q2_CAPS=1 [Q2_SEEDS=…] [Q2_HOURS=40] [Q2_V2=off] npx vitest run --config tools/sim/vitest.config.ts tools/sim/q2Caps.sim.ts
 */
import { describe, it } from 'vitest';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { ECON_V2, resetEconV2Override } from '../../src/v04/engine/econV2';
import { setCaps } from '../../src/v04/engine/caps';
import { POLICIES } from './marcus';
import { PLAYERS } from './proposals/economy-v2/econv2';
import { capStudy } from './econV2Play';

describe.skipIf(!env.Q2_CAPS)('Q2 caps in play', () => {
  it('audits', () => {
    const seeds = (env.Q2_SEEDS ?? 'pace-a').split(/\s+/), hours = Number(env.Q2_HOURS ?? 40);
    ECON_V2.enabled = env.Q2_V2 !== 'off'; setCaps(true);
    try {
      for (const [name, o] of [['roaming', POLICIES.real!.o], ['dedicated', PLAYERS.dedicated!], ['seller2x', PLAYERS['roaming-seller2x']!]] as const)
        for (const s of seeds) { const r = capStudy(s, hours, name, o); console.log(JSON.stringify({ seed: r.seed, player: r.player, raids: r.raids, bound: r.bound, rankBlind: r.rankBlind, nBreaches: r.breaches.length, catchUp: r.rankCatchUp.map(e => `r${e.cap}@${e.atH}:${e.hours}`).join(' ') })); }
    } finally { resetEconV2Override(); setCaps(null); }
  }, 7_200_000);
});
