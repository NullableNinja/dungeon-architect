import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../../../src/v04/engine/company';
import { arrange, simulatePacing } from '../../../src/v04/engine/simulate';
import { abandonRaid, dismissOutcome, startRaid } from '../../../src/v04/engine/raid';

/**
 * Vera v0.29: why the old VERA-13 probe (turn-0 Leave loop, vera-probes.test.ts) now fails: what a turn-0 Leave changes.
 *   VERA29_PROBES=1 npx vitest run tests/audit-probes/vera29/leave-loop.test.ts --reporter=verbose --silent=false
 */
declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.VERA29_PROBES;
const log = (label: string, data: unknown) => console.log(`${label}: ${JSON.stringify(data)}`);

describe.skipIf(!ON)('vera29 Leave loop', () => {
  it('LV1 200 turn-0 Leaves at D8 (12 h pace-a): gold, souls, tavern, stars, petty cash, streak, lossStreak deltas', () => {
    let c: CompanyState = arrange(simulatePacing('pace-a', 12).company, 8);
    const c0 = c;
    const deltas: { gold: number; refresh: number }[] = [];
    for (let i = 0; i < 200; i++) {
      c = startRaid(dismissOutcome(c), 8);
      const g = c.gold, tav = c.tavern.refresh;
      c = abandonRaid(c);
      if (c.gold !== g || c.tavern.refresh !== tav) deltas.push({ gold: c.gold - g, refresh: (c.tavern.refresh as number) - (tav as number) });
    }
    log('LV1', { pendingAtStart: c0.pettyCash?.pending, lastPick: c.pettyCash?.last, changed: deltas.length, first: deltas.slice(0, 5), tavernBefore: c0.tavern.refresh, tavernAfter: c.tavern.refresh, goldBefore: c0.gold, goldAfter: c.gold, souls: c.souls - c0.souls, stars: JSON.stringify(c.stars) === JSON.stringify(c0.stars), petty: c.pettyCash === c0.pettyCash, lossStreak: c.lossStreak ?? 0, outcome: { gold: c.lastOutcome?.gold, abandoned: c.lastOutcome?.abandoned } });
    // The one change is the envelope the 12 h company left unopened, opened by itself once (settlePettyCash), not a Leave payout.
    expect(!!c0.pettyCash?.pending).toBe(true);
    expect(deltas.length).toBe(1);
    expect(c.gold - c0.gold).toBe(c.pettyCash!.last!.envelopes[c.pettyCash!.last!.pick]!.gold);
  }, 120_000);
});
