// @ts-ignore -- Node built-in
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../../../src/v04/engine/company';
import { decodeSave } from '../../../src/v04/engine/save';
import { collectAll } from '../../../src/v04/engine/away';
import { claimAll, inTray } from '../../../src/v04/ui/hq/inTray';

/**
 * Vera v0.29: Collect / Claim all under clock skew and double taps (HQ desk in-tray, Package D collect).
 *   VERA29_PROBES=1 npx vitest run tests/audit-probes/vera29/collect-clock.test.ts --reporter=verbose --silent=false
 */
declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.VERA29_PROBES;
const log = (label: string, data: unknown) => console.log(`${label}: ${JSON.stringify(data)}`);
const open = (f: string): CompanyState => { const c = decodeSave(readFileSync(`tests/fixtures/saves/${f}`, 'utf8')); return { ...c, raid: null, lastOutcome: null }; };
const H = 3_600_000;
const w = (c: CompanyState) => ({ gold: Math.round(c.gold), souls: Math.round(c.souls) });

describe.skipIf(!ON)('vera29 collect and the clock', () => {
  it('CK1 collect at t1, clock back to t0, collect, clock forward to t1 and t2: never more than one honest collect at t2', () => {
    const rows: Record<string, unknown> = {};
    for (const f of ['8h.json', '20h.json', 'v022-40h.json']) {
      const c0 = open(f);
      const base = Math.max(0, ...c0.dungeons.map(d => d.lastClaim ?? 0), c0.lastActive ?? 0);
      const t0 = base + 1 * H, t1 = base + 5 * H, t2 = base + 9 * H;
      const honest = collectAll(c0, t2);
      const honest2 = collectAll(collectAll(c0, t1), t2); // collecting more often is allowed (the offline taper)
      const back = collectAll(collectAll(c0, t1), t0);
      const lc = (c: CompanyState) => Math.min(...c.dungeons.filter(d => d.manager).map(d => d.lastClaim ?? 0));
      let s = collectAll(c0, t1); s = collectAll(s, t0); s = collectAll(s, t0 + 0.5 * H); s = collectAll(s, t1); s = collectAll(s, t2);
      const twice = collectAll(collectAll(c0, t2), t2);
      const today = new Date(t2).toISOString().slice(0, 10);
      const items = inTray(c0, t2, today);
      const all1 = claimAll(c0, items, t2), all2 = claimAll(all1, items, t2);
      rows[f] = { honest: w(honest), honest2: w(honest2), skewed: w(s), lastClaimAfterBack: { t0: t0 - base, t1: t1 - base, lc: lc(back) - base, goldBack: Math.round(back.gold - collectAll(c0, t1).gold) }, twice: w(twice), claimAll: w(all1), claimAllTwice: w(all2), rows: items.length };
      expect(s.gold).toBeLessThanOrEqual(honest2.gold + 1);
      expect(twice.gold).toBe(honest.gold);
      expect(all2.gold).toBe(all1.gold);
    }
    log('CK1', rows);
  });
});
