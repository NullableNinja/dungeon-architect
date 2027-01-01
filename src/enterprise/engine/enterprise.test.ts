// H1 fh-h1-015 (M3, DA-058/059/060): the Dungeon Enterprise engine: businesses, supervisors, offline, investors.
import { describe, expect, it } from 'vitest';
// @ts-ignore -- Node built-ins (the isolation test reads the engine's own sources)
import { readdirSync, readFileSync } from 'node:fs';
import { BUSINESSES, BUSINESS_ORDER, ENTERPRISE, INVESTORS } from './content';
import { buy, buyCost, costOf, cycleMs, hire, investorOffer, maxAffordable, newEnterprise, profitMult, restart, revenuePerSec, settle, tap } from './enterprise';
import { readEnterprise, serializeEnterprise } from './save';

const T0 = 1_000_000;
const sec = (n: number) => n * 1000;
const first = BUSINESS_ORDER[0]!, second = BUSINESS_ORDER[1]!;

describe('businesses', () => {
  it('a new company owns one level of the first business and no Revenue; costs grow exponentially', () => {
    const s = newEnterprise(T0);
    expect(s.revenue).toBe(0);
    expect(s.businesses[first]!.level).toBe(1);
    expect(BUSINESS_ORDER.slice(1).every(id => s.businesses[id]!.level === 0)).toBe(true);
    const b = BUSINESSES[first]!;
    expect(costOf(first, 0)).toBeCloseTo(b.cost);
    expect(costOf(first, 10)).toBeCloseTo(b.cost * b.growth ** 10);
    expect(buyCost(first, 1, 3)).toBeCloseTo(costOf(first, 1) + costOf(first, 2) + costOf(first, 3));
  });
  it('a tap runs one cycle, which pays once when it ends; tapping while it runs does nothing', () => {
    let s = tap(newEnterprise(T0), first, T0);
    expect(s.businesses[first]!.running).toBe(true);
    expect(tap(s, first, T0 + 10)).toBe(s);
    const half = settle(s, T0 + cycleMs(s, first) / 2).state;
    expect(half.revenue).toBe(0);
    const done = settle(s, T0 + cycleMs(s, first) * 3).state;
    expect(done.revenue).toBeCloseTo(BUSINESSES[first]!.revenue);
    expect(done.businesses[first]!.running).toBe(false); // no supervisor: one cycle, then it waits
  });
  it('an unowned business can\'t run; buying needs the Revenue and levels up by the count or the max', () => {
    let s = newEnterprise(T0);
    expect(tap(s, second, T0)).toBe(s);
    expect(buy(s, first, 1, T0)).toBe(s); // can't afford
    s = { ...s, revenue: 1e6 };
    const one = buy(s, first, 1, T0);
    expect(one.businesses[first]!.level).toBe(2);
    expect(one.revenue).toBeCloseTo(1e6 - costOf(first, 1));
    const max = buy(s, first, 'max', T0);
    const n = maxAffordable(s, first);
    expect(max.businesses[first]!.level).toBe(1 + n);
    expect(max.revenue).toBeGreaterThanOrEqual(0);
    expect(max.revenue).toBeLessThan(costOf(first, 1 + n));
  });
  it('milestone levels speed a business up', () => {
    const s = newEnterprise(T0);
    const at = (level: number) => cycleMs({ ...s, businesses: { ...s.businesses, [first]: { ...s.businesses[first]!, level } } }, first);
    const m = ENTERPRISE.milestones[0]!;
    expect(at(m)).toBeCloseTo(at(m - 1) / ENTERPRISE.milestoneSpeed);
  });
});

describe('supervisors and time', () => {
  const supervised = () => hire({ ...newEnterprise(T0), revenue: BUSINESSES[first]!.supervisor }, first, T0);
  it('a supervisor keeps the business cycling, online and offline by the same rule', () => {
    const s = supervised();
    expect(s.businesses[first]!.supervisor).toBe(true);
    expect(s.revenue).toBe(0);
    const c = cycleMs(s, first), per = BUSINESSES[first]!.revenue;
    const stepped = [1, 2, 3, 4, 5].reduce((x, k) => settle(x, T0 + c * 2 * k).state, s);
    const once = settle(s, T0 + c * 10).state;
    expect(once.revenue).toBeCloseTo(per * 10);
    expect(stepped.revenue).toBeCloseTo(once.revenue);
    expect(hire(s, first, T0)).toBe(s); // already hired
  });
  it('away time is capped; the checkpoint still moves once; reopening at the same instant adds nothing', () => {
    const s = supervised();
    const far = T0 + sec(ENTERPRISE.awayCapSec * 3);
    const r = settle(s, far);
    expect(r.seconds).toBeCloseTo(ENTERPRISE.awayCapSec);
    expect(r.capped).toBe(true);
    expect(r.state.lastSettled).toBe(far);
    expect(settle(r.state, far).earned).toBe(0);
  });
  it('a clock rewind pays nothing and never moves the checkpoint back; recovery pays once', () => {
    const s = settle(supervised(), T0 + sec(100)).state;
    const back = settle(s, T0 + sec(10));
    expect(back.earned).toBe(0);
    expect(back.state.lastSettled).toBe(s.lastSettled);
    const fwd = settle(back.state, T0 + sec(160));
    expect(fwd.seconds).toBeCloseTo(60);
  });
  it('revenue per second sums the supervised businesses', () => {
    const s = supervised();
    expect(revenuePerSec(s)).toBeCloseTo((BUSINESSES[first]!.revenue * profitMult(s)) / (cycleMs(s, first) / 1000));
    expect(revenuePerSec(newEnterprise(T0))).toBe(0);
  });
});

describe('investors (DA-059, DA-060)', () => {
  it('the offer grows with all-time earnings, not the balance (spending never lowers it)', () => {
    const s = { ...newEnterprise(T0), earnedRun: 1e12, earnedTotal: 1e12 };
    const rich = investorOffer(s), spent = investorOffer({ ...s, revenue: 0 });
    expect(rich).toBeGreaterThan(0);
    expect(spent).toBe(rich);
    expect(investorOffer({ ...s, earnedTotal: 4e12, earnedRun: 4e12 })).toBeGreaterThan(rich);
    expect(investorOffer(newEnterprise(T0))).toBe(0);
  });
  it('restarting with investors raises profits and starts only the businesses over', () => {
    const s = { ...newEnterprise(T0), revenue: 5e9, earnedRun: 1e12, earnedTotal: 1e12 };
    const offer = investorOffer(s);
    const r = restart(s, T0 + 5);
    expect(r.investors).toBe(offer);
    expect(r.revenue).toBe(0);
    expect(r.earnedRun).toBe(0);
    expect(r.earnedTotal).toBe(s.earnedTotal);
    expect(r.restarts).toBe(1);
    expect(r.businesses).toEqual(newEnterprise(T0 + 5).businesses);
    expect(profitMult(r)).toBeCloseTo(1 + (INVESTORS.pctEach / 100) * offer);
    expect(investorOffer(r)).toBe(0); // the same earnings can't be offered twice
    expect(restart(r, T0 + 6)).toBe(r); // nothing to accept
  });
  it('a restart never changes anything outside Enterprise state (separate modes, separate saves)', () => {
    const s = { ...newEnterprise(T0), earnedRun: 1e12, earnedTotal: 1e12 };
    const r = restart(s, T0);
    expect(Object.keys(r).sort()).toEqual(Object.keys(s).sort());
  });
  it('the engine touches no other mode: no imports from Defense, Expeditions or the live game, and no Gold', () => {
    const dir = new URL('.', import.meta.url).pathname;
    for (const f of readdirSync(dir).filter((x: string) => x.endsWith('.ts') && !x.endsWith('.test.ts'))) {
      const src: string = readFileSync(dir + f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''); // code, not comments
      expect(src, f).not.toMatch(/from '\.\.\/\.\.\/(shift|expedition|v04)/);
      expect(src, f).not.toMatch(/\bgold\b/i);
    }
  });
});

describe('saves', () => {
  it('round-trips; a broken, newer or mis-shaped save reads as null with a reason, never throwing', () => {
    const s = settle(hire({ ...newEnterprise(T0), revenue: 1e9 }, first, T0), T0 + sec(30)).state;
    expect(readEnterprise(serializeEnterprise(s)).state).toEqual(s);
    expect(readEnterprise('').failure).toBe('empty');
    expect(readEnterprise('{').failure).toBe('corrupt');
    expect(readEnterprise(JSON.stringify({ ...s, v: 99 })).failure).toBe('version');
    expect(readEnterprise(JSON.stringify({ ...s, revenue: -1 })).failure).toBe('shape');
    expect(readEnterprise(JSON.stringify({ ...s, revenue: 'x' })).failure).toBe('shape');
    expect(readEnterprise(JSON.stringify({ ...s, businesses: { ...s.businesses, nope: { level: 1 } } })).failure).toBe('shape');
  });
  it('a save missing a business added later reads with it at level 0', () => {
    const s = newEnterprise(T0);
    const { [BUSINESS_ORDER.at(-1)!]: _gone, ...rest } = s.businesses;
    const r = readEnterprise(JSON.stringify({ ...s, businesses: rest })).state!;
    expect(r.businesses[BUSINESS_ORDER.at(-1)!]).toEqual({ level: 0, progressMs: 0, running: false, supervisor: false });
  });
});
