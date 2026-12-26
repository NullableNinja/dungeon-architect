// E2 · what the Endless Dungeon pays, and the brake (doc 71 §2.3, §2.6): "Payouts must never out-earn moving on."
// The guards hold for every tier on today's curve and on doc 70's magnitude ladder (the placeholder until E1's
// progression.ts selectors land), so the swap can't break them.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { floorPay as overtimeFloorPay } from '../src/v04/engine/projects';
import { raidPot } from '../src/v04/engine/data05';
import { setFeature } from '../src/v04/engine/features';
const resetFeatures = () => setFeature('endless', null);
import {
  DOC70_PLACEHOLDER, PAY, TODAY_CURVE, bankFloor, bonusPermits, emptyBank, endlessCurve, floorKind, floorPayOf, openEndless, payBank, runGoldCap,
  setEndlessCurve, shiftBank, shiftsPerDayMax, type EndlessCurve,
} from '../src/v04/engine/endless';

const CURVES: EndlessCurve[] = [TODAY_CURVE, DOC70_PLACEHOLDER];
const TIERS = Array.from({ length: 58 }, (_, i) => i + 3); // D3 (the open) to D60
beforeEach(() => setFeature('endless', true));
afterEach(() => { setEndlessCurve(TODAY_CURVE); resetFeatures(); });

describe('per floor', () => {
  it('gold is 10% of the tier’s raid-1 pay × (1 + 4% a floor); souls are Overtime’s; no gems', () => {
    expect(floorPayOf(12, 1).gold).toBe(Math.round(0.1 * raidPot(12, 1, false)));
    expect(floorPayOf(12, 11).gold).toBe(Math.round(0.1 * raidPot(12, 1, false) * 1.4));
    expect(floorPayOf(12, 7).souls).toBe(overtimeFloorPay(12, 7).souls);
    expect(Object.keys(floorPayOf(5, 1)).sort()).toEqual(['crates', 'gold', 'rareCrates', 'souls']);
  });
  it('a Supply Crate every 5th floor; the raider every other 10th; the Nemesis every 25th with a Rare Crate', () => {
    expect([1, 4, 5, 10, 15].map(f => floorPayOf(5, f).crates)).toEqual([0, 0, 1, 1, 1]);
    expect([9, 10, 20, 25, 30, 50, 100].map(floorKind)).toEqual(['party', 'raider', 'raider', 'nemesis', 'raider', 'nemesis', 'nemesis']);
    expect(floorPayOf(5, 25).rareCrates).toBe(1);
    expect(floorPayOf(5, 24).rareCrates).toBe(0);
  });
  it('permits: +1 per 25 best floors, at most +4', () => {
    expect([0, 24, 25, 99, 100, 200].map(bonusPermits)).toEqual([0, 0, 1, 3, 4, 4]);
  });
  it('the curve is swappable (E1’s seam) and the pay follows it', () => {
    setEndlessCurve(DOC70_PLACEHOLDER);
    expect(endlessCurve().id).toBe('doc70-placeholder');
    expect(floorPayOf(4, 1).gold).toBe(Math.round(0.1 * 1.5e9));
    expect(DOC70_PLACEHOLDER.raidOnePay(13)).toBeCloseTo(1.5e36, -30);
  });
});

describe('the brake: farming never out-earns moving on', () => {
  for (const curve of CURVES) {
    it(`${curve.id}: the tier lags the frontier (P(k) < P(k + 1)) at every tier`, () => {
      setEndlessCurve(curve);
      for (const k of TIERS) expect(curve.raidOnePay(k + 1)).toBeGreaterThan(curve.raidOnePay(k));
    });
    it(`${curve.id}: one shift's gold never passes ${PAY.runCapPots} frontier raid-1 pays, however deep`, () => {
      setEndlessCurve(curve);
      for (const k of TIERS) {
        const cap = runGoldCap(k);
        expect(shiftBank(k, 200).gold).toBeLessThanOrEqual(cap);
        expect(cap).toBeLessThanOrEqual(PAY.runCapPots * curve.raidOnePay(k + 1) + 1);
      }
    });
    it(`${curve.id}: a day's Endless gold < ${PAY.dayGuardRaids} frontier raids' (one clear quota)`, () => {
      setEndlessCurve(curve);
      for (const k of TIERS) expect(shiftsPerDayMax() * runGoldCap(k)).toBeLessThan(PAY.dayGuardRaids * curve.raidOnePay(k + 1));
    });
    it(`${curve.id}: gold a minute played ≤ ${PAY.rateGuardPct}% of a frontier raid's, for any shift length`, () => {
      setEndlessCurve(curve);
      for (const k of TIERS) {
        const frontierPerMin = curve.raidOnePay(k + 1) / (PAY.frontierRaidSeconds / 60);
        for (const floors of [1, 5, 10, 12, 16, 20, 25, 40, 80, 200]) {
          const perMin = shiftBank(k, floors).gold / ((floors * PAY.floorSeconds) / 60);
          expect(perMin, `D${k} ${floors} floors`).toBeLessThanOrEqual((PAY.rateGuardPct / 100) * frontierPerMin);
        }
      }
    });
  }
});

describe('paying the bank', () => {
  it('Clock out pays gold, souls and crates, records the best floor and earns milestone boards', () => {
    const c0 = openEndless({ ...decodeSave(readFileSync('tests/fixtures/saves/8h.json', 'utf8')), raid: null } as CompanyState, 0);
    let bank = emptyBank();
    for (let f = 1; f <= 10; f++) bank = bankFloor(bank, 5, f);
    const { company, items } = payBank(c0, bank, 10);
    expect(company.gold).toBe(c0.gold + bank.gold);
    expect(company.souls).toBe(c0.souls + bank.souls);
    expect(items.length).toBeGreaterThan(0); // two Supply Crates
    expect(company.endless!.best).toBe(10);
    expect(company.endless!.earned).toContain('postal:twin');
    expect(company.endless!.paid).toEqual({ gold: bank.gold, souls: bank.souls, crates: 2 });
    expect(payBank(company, emptyBank(), 3).company.endless!.best).toBe(10); // a shorter shift never lowers the best
  });
});
