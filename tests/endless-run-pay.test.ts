// v1.0 E2b (docs/71 §2.3 and §2.6): Endless pay and its brakes. Farming never out-earns moving on: at every tier, on
// today's curve and on doc 70's ladder, a floor pays at most 60% of what the same minutes earn in frontier raids, a run
// at most 3 frontier raid-1 pays, and a full day of tickets less than 10 frontier raids. Then the same on real runs.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { setFeature } from '../src/v04/engine/features';
import { withEndless } from './endlessSetup';
import { decodeSave } from '../src/v04/engine/save';
import type { CompanyState } from '../src/v04/engine/company';
import { ENDLESS_PAY, PAY_CURVE, TODAY_CURVE, cappedGold, floorGoldCap, floorPay, payGrowth, raidOnePay, runGoldCap } from '../src/v04/engine/endless/runPay';
import { fileRun, playRun } from '../src/v04/engine/endless/run';
import { farmOf } from '../src/v04/engine/endless/runSource';
import { RUN_TICKETS } from '../src/v04/engine/endless/runState';

/** Economy v2's raid-1 pay P(n) (decision 20261226-claude-econ-curve-002): D1 150, ×100 to D3, ×1,000 a dungeon to D13, ×10 after. */
function doc70(n: number): number {
  let p = 150;
  for (let k = 2; k <= n; k++) p *= k <= 3 ? 100 : k <= 13 ? 1000 : 10;
  return Math.min(p, 1e300);
}
const CURVES = { today: TODAY_CURVE, doc70 };
afterEach(() => { PAY_CURVE.raidOnePay = TODAY_CURVE; });
beforeAll(() => setFeature('endless', true));
afterAll(() => setFeature('endless', null));

describe.each(Object.entries(CURVES))('the brakes on the %s curve', (_name, curve) => {
  it('a floor pays 10% of the tier’s raid-1 pay, +4% a floor, souls at Overtime’s rate, a crate every 5th floor', () => {
    PAY_CURVE.raidOnePay = curve;
    const p1 = floorPay(5, 1), p6 = floorPay(5, 6);
    expect(p1.gold).toBe(Math.round(Math.min(0.1 * raidOnePay(5), floorGoldCap(5))));
    expect(payGrowth(6)).toBeCloseTo(1.2);
    expect(p6.gold).toBeGreaterThanOrEqual(p1.gold);
    expect([1, 4, 5, 10, 15].map(f => floorPay(5, f).crate)).toEqual([false, false, true, true, true]);
    expect(floorPay(5, 1).souls).toBe(floorPay(5, 30).souls);
  });
  it.each(Array.from({ length: 60 }, (_, i) => i + 1))('tier %i: per minute ≤ 60% of frontier raids, per run ≤ 3 raids, per day < 10 raids', k => {
    PAY_CURVE.raidOnePay = curve;
    const frontier = raidOnePay(k + 1);
    const perMinuteFrontier = frontier / (ENDLESS_PAY.raidSeconds / 60);
    for (const f of [1, 5, 12, 25, 50, 100, 200]) {
      const perMinuteFloor = floorPay(k, f).gold / (ENDLESS_PAY.floorSeconds / 60);
      expect(perMinuteFloor).toBeLessThanOrEqual(perMinuteFrontier * 0.6 + 1); // +1: rounding to whole gold
    }
    expect(runGoldCap(k)).toBeLessThanOrEqual(3 * frontier + 1);
    // a day at steady state: one ticket every 8 h, each run at its cap, stays under doc 71's 10-raid volume guard
    const perDay = (24 * 3_600_000 / RUN_TICKETS.refillMs) * runGoldCap(k);
    expect(perDay).toBeLessThan(ENDLESS_PAY.dayCapRaids * frontier);
    // the tier lags the frontier: the Endless Dungeon pays on D(k), the frontier on D(k + 1)
    expect(raidOnePay(k)).toBeLessThan(frontier);
  });
});

describe('the run cap', () => {
  it('cuts the floor that would pass it, and nothing after', () => {
    const cap = runGoldCap(5);
    expect(cappedGold(5, 0, 100)).toBe(100);
    expect(cappedGold(5, cap - 10, 100)).toBe(10);
    expect(cappedGold(5, cap, 100)).toBe(0);
  });
});

describe('on real runs (golden saves, today’s curve)', () => {
  // E2 landed: Overtime walks the Endless board, so each save opens it with its deepest staffed dungeon's crew posted there.
const load = (name: string): CompanyState => withEndless({ ...decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8')), raid: null, lastOutcome: null });
  it.each(['8h', '20h'])('%s: 3 runs a day stay under the brakes, and each run pays something', name => {
    let c = load(name);
    let day = 0;
    for (let i = 0; i < 3; i++) {
      c = playRun(c, 1_800_000_000_000 + i * RUN_TICKETS.refillMs);
      const s = farmOf(c)!.summary!;
      const frontier = raidOnePay(s.tier + 1);
      expect(s.paid.gold).toBeLessThanOrEqual(runGoldCap(s.tier));
      const minutes = Math.max(1, s.log.length) * ENDLESS_PAY.floorSeconds / 60;
      expect(s.paid.gold / minutes).toBeLessThanOrEqual(0.6 * frontier / (ENDLESS_PAY.raidSeconds / 60) + 1);
      expect(s.paid.souls).toBeGreaterThanOrEqual(0);
      day += s.paid.gold;
      c = fileRun(c);
    }
    const tier = farmOf(c)!.summary!.tier;
    expect(day).toBeLessThan(ENDLESS_PAY.dayCapRaids * raidOnePay(tier + 1));
  });
});
