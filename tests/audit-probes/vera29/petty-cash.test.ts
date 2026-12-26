import { describe, expect, it } from 'vitest';
import { PETTY_CASH, afterRaidPettyCash, dealEnvelopes, openEnvelope, pettyCashDue, settlePettyCash, autoPick } from '../../../src/v04/engine/pettyCash';
import type { RaidState } from '../../../src/v04/engine/raid';
import type { CompanyState } from '../../../src/v04/engine/company';

/**
 * Vera v0.29: Petty Cash odds against the stated ladder, the pity rule over a long chain, and double open / re-deal.
 *   VERA29_PROBES=1 npx vitest run tests/audit-probes/vera29/petty-cash.test.ts --reporter=verbose --silent=false
 */
declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.VERA29_PROBES;
const log = (label: string, data: unknown) => console.log(`${label}: ${JSON.stringify(data)}`);
const raidOf = (seed: string, dungeon = 5) => ({ seed, dungeon, replay: false, division: undefined, starParty: undefined } as unknown as RaidState);

describe.skipIf(!ON)('vera29 Petty Cash', () => {
  it('PC1 odds of the picked envelope (hand pick slot 0/1/2, auto pick) match 5/60/28/7; the deal chance is 1 in 6', () => {
    const N = 30_000;
    const tally = (pick: (key: string) => number) => { const t: Record<string, number> = { blank: 0, small: 0, medium: 0, large: 0 }; for (let i = 0; i < N; i++) { const k = `s${i}`; t[dealEnvelopes(raidOf(k), 1000, false)[pick(k)]!.tier]!++; } return Object.fromEntries(Object.entries(t).map(([a, b]) => [a, +(b / N * 100).toFixed(2)])); };
    let due = 0; for (let i = 0; i < N; i++) if (pettyCashDue(raidOf(`s${i}`), true, false)) due++;
    const rows = { slot0: tally(() => 0), slot1: tally(() => 1), slot2: tally(() => 2), auto: tally(autoPick), duePct: +(due / N * 100).toFixed(2), bestOf3: (() => { const order = ['blank', 'small', 'medium', 'large']; const t: Record<string, number> = { blank: 0, small: 0, medium: 0, large: 0 }; for (let i = 0; i < N; i++) { const e = dealEnvelopes(raidOf(`s${i}`), 1000, false); const b = e.map(x => x.tier).sort((a, b2) => order.indexOf(b2) - order.indexOf(a))[0]!; t[b]!++; } return Object.fromEntries(Object.entries(t).map(([a, b]) => [a, +(b / N * 100).toFixed(2)])); })() };
    log('PC1', rows);
    for (const s of ['slot0', 'slot1', 'slot2', 'auto'] as const) { expect(Math.abs(rows[s].blank! - 5)).toBeLessThan(0.8); expect(Math.abs(rows[s].large! - 7)).toBeLessThan(0.8); }
  });

  it('PC2 pity: over a long chain of deals (each opened by hand at slot 0), never two blanks in a row; double open pays once; afterRaid twice re-deals (VQ-32)', () => {
    let c = { gold: 0, pettyCash: undefined, lastOutcome: null } as unknown as CompanyState;
    let prevBlank = false, twice = 0, blanks = 0;
    for (let i = 0; i < 20_000; i++) {
      const r = raidOf(`chain${i}`);
      if (!pettyCashDue(r, true, false)) continue;
      c = { ...c, lastOutcome: { won: true, abandoned: false, gold: 1000 } as never };
      c = afterRaidPettyCash(c, r);
      const before = c.gold;
      c = openEnvelope(c, 0);
      const blank = c.pettyCash!.last!.envelopes[0]!.tier === 'blank';
      if (blank) blanks++;
      if (blank && prevBlank) twice++;
      prevBlank = blank;
      expect(openEnvelope(c, 0).gold).toBe(c.gold);
      expect(c.gold).toBeGreaterThanOrEqual(before);
    }
    // VQ-32 still: the seam run twice on the same raid pays the first set (auto) and deals a second one.
    const r = raidOf('vq32');
    let d = { gold: 0, lastOutcome: { won: true, abandoned: false, gold: 1000 } } as unknown as CompanyState;
    let k = 0; while (!pettyCashDue(raidOf(`vq32-${k}`), true, false)) k++;
    const rr = raidOf(`vq32-${k}`);
    const once = afterRaidPettyCash(d, rr), twiceC = afterRaidPettyCash(once, rr);
    log('PC2', { blanks, twoInARow: twice, vq32: { goldOnce: once.gold, goldTwice: twiceC.gold, pendingAfterTwice: !!twiceC.pettyCash?.pending }, r: r.seed, settleNoop: settlePettyCash(twiceC).gold });
    expect(twice).toBe(0);
  });
});
