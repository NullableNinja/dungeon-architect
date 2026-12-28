import { afterAll, beforeAll, describe, expect, it } from 'vitest';
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import { decodeSave } from '../src/v04/engine/save';
import type { CompanyState } from '../src/v04/engine/company';
import { hirePrice } from '../src/v04/engine/actions';
import { ECON, LITE_R6, setEconLiteR6 } from '../src/v04/engine/econ';
import { EXIT_INTERVIEW } from '../src/v04/engine/data07';
import { RAID, incomePerHour } from '../src/v04/engine/data05';
import { backOfficeRate, frontierDesks, hireCostFor, promoteMonster, promoteDonors } from '../src/v04/engine/roster';
import { V2_ACTIVE } from './econGate';
import { oldPrices } from './fixtures/oldPrices'; // S3: flatHires is live

/**
 * Package B "Lite + R6" (docs/proposals/pkg-B §9, B2 §6; the 4-seed guard run in docs/44 §8): R1 back-office hiring at 3% of a pot (B2: 5%),
 * R2 a voucher a Merger, R3 Exit Interviews 30% / hold 6 (B2: 50%), R4 souls 1.5 a downed hero, R6 the supervisor staff bonus
 * capped at +60% (B2: +100%). These tests switch the flag on themselves.
 */
const load = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'))!;
let was = false;
beforeAll(() => { was = setEconLiteR6(true); });
afterAll(() => { setEconLiteR6(was); });
const sixty = (c: CompanyState) => Array.from({ length: 60 }, (_, k) => hireCostFor(c, 'goblin_grunt', 'common', c.monsters.length + k)).reduce((a, b) => a + b, 0);

describe('Lite + R6 rules', () => {
  const c8 = load('8h');
  it.skipIf(V2_ACTIVE)('R1: past the frontier\u2019s desks a hire is back-office, flat (8 h: 315 → 107; 60 commons 256,922 → 6,420)', () => {
    oldPrices(); // the old price ladder: flatHires off for this test
    expect(ECON.liteR6).toBe(true);
    expect(frontierDesks(c8)).toBe(17);
    expect(hirePrice(c8)).toBe(107);
    expect(sixty(c8)).toBe(6420);
    expect(backOfficeRate(c8, 'goblin_grunt', 'common')).toBe(Math.round(LITE_R6.backOfficePotPct / 100 * 1443));
    setEconLiteR6(false);
    try { expect(hirePrice(c8)).toBe(315); expect(sixty(c8)).toBe(256922); } finally { setEconLiteR6(true); }
  });
  it('R1 leaves the frontier crew on today\u2019s curve: below the frontier\u2019s desks nothing changes', () => {
    const fd = frontierDesks(c8);
    for (let owned = 0; owned <= fd; owned++) {
      const on = hireCostFor(c8, 'goblin_grunt', 'common', owned);
      setEconLiteR6(false);
      const off = hireCostFor(c8, 'goblin_grunt', 'common', owned);
      setEconLiteR6(true);
      expect(on).toBe(off);
    }
  });
  it.skipIf(V2_ACTIVE)('R2: every Merger leaves one free-hire voucher, held up to the cap', () => {
    const c = { ...c8, gold: 1e7, exitVouchers: 0 };
    const keep = c.monsters.find(m => promoteDonors(c, m.uid).length >= 2)!;
    const merged = promoteMonster(c, keep.uid, promoteDonors(c, keep.uid).slice(0, 2).map(m => m.uid));
    expect(merged.exitVouchers).toBe(1);
    const full = promoteMonster({ ...c, exitVouchers: EXIT_INTERVIEW.cap }, keep.uid, promoteDonors(c, keep.uid).slice(0, 2).map(m => m.uid));
    expect(full.exitVouchers).toBe(EXIT_INTERVIEW.cap);
  });
  it('R3, R4 and R6 values, and the flag switches them back', () => {
    expect(EXIT_INTERVIEW).toEqual({ chance: 0.3, cap: 6 }); // B2: 50%; 40% before the v0.16 boards (docs/44 §8.4)
    expect(RAID.soulsPerHero).toBe(1.5);
    const cap = LITE_R6.staffBonusCap;
    expect(cap).toBe(6); // +60% (B2 proposed +100%; docs/44 §8)
    expect(incomePerHour(6, 120, 30, 10, 3)).toBe(incomePerHour(6, 120, cap, 10, 3));
    expect(incomePerHour(6, 120, cap - 1, 10, 3)).toBeLessThan(incomePerHour(6, 120, cap, 10, 3));
    setEconLiteR6(false);
    try {
      expect(EXIT_INTERVIEW).toEqual({ chance: 0.25, cap: 3 });
      expect(RAID.soulsPerHero).toBe(1);
      expect(incomePerHour(6, 120, 30, 10, 3)).toBeGreaterThan(incomePerHour(6, 120, 10, 10, 3));
    } finally { setEconLiteR6(true); }
  });
});
