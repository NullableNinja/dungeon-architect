// G4 caps and grades in play (docs/78 Q2; E8's capAudit): shared body of tests/econv2-caps-guard-*.test.ts, which split
// the 8 seeds 2 a file so vitest runs them side by side (each seed drives 3 players × 40 h, ~6 min).
// With the caps and economy v2 on from a fresh company, the roaming, dedicated and 2× selling players (raids, Forge,
// Tavern hires, crates, Mergers, contracts, Investor Buyouts: every source the realistic driver uses) never hold a monster,
// item or rank over its cap, after any raid. Sources the driver does not use yet (Store, live events, Endless) are
// covered when their streams land in the driver.
// Rank catch-up (lead: rank reachable within 1–2 h at each frontier) is measured in tools/sim/q2Caps.sim.ts and held as
// a todo in tests/econv2-guard.test.ts: ranks 9–12 take 2.5–5.7 h on pace-a (e192a5a).
// @ts-ignore -- Node built-in; the browser project has no Node type dependency.
import { env } from 'node:process';
import { describe, expect, it } from 'vitest';
import { ECON_V2, resetEconV2Override } from '../src/v04/engine/econV2';
import { setCaps } from '../src/v04/engine/caps';
import { POLICIES } from '../tools/sim/marcus';
import { PLAYERS } from '../tools/sim/proposals/economy-v2/econv2';
import { capStudy } from '../tools/sim/econV2Play';

export function capsGuard(seeds: string[]): void {
  describe.skipIf(!env.LONG_GUARDS)(`G4 caps and grades in play (LONG_GUARDS, caps + economy v2 on, 40 h): ${seeds.join(', ')}`, () => {
    for (const seed of seeds) for (const [name, o] of [['roaming', POLICIES.real!.o], ['dedicated', PLAYERS.dedicated!], ['seller2x', PLAYERS['roaming-seller2x']!]] as const) {
      it(`${seed} ${name}: nothing over a cap after any raid`, () => {
        ECON_V2.enabled = true; setCaps(true);
        try {
          const r = capStudy(seed, 40, name, o);
          expect(r.raids, `${seed} ${name}`).toBeGreaterThan(100);
          expect(r.breaches, `${seed} ${name}`).toEqual([]);
          // Lead (2026-12-26): a player blocked only by rank is always shown the way up (whyCapped names the dungeon).
          expect(r.rankBlind, `${seed} ${name}: raids at the rank cap with no way up shown`).toBe(0);
        } finally { resetEconV2Override(); setCaps(null); }
      }, 3_600_000);
    }
  });
}
