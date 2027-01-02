// Q2 (M3): the Dungeon Enterprise economy model's invariants, and the lead's pacing targets as guards.
// @ts-ignore -- Node built-in (the isolation check reads the sources)
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  ENTERPRISE, advance, autoRate, batchPay, businessIds, buyLevels, freshEnterprise, hireSupervisor, investorOffer, levelsPrice,
  maxAffordable, restartWithInvestors, settleAway, startBatch, formatRevenue, formatRevenueShort, PROVISIONAL_NAMES, type EnterpriseState,
} from './economy';
import { ACTIVE, play, playLoops } from './player';

const withCash = (cash: number, s = freshEnterprise()): EnterpriseState => ({ ...s, cash });
const stepSum = (id: string, from: number, to: number) => { let t = 0; for (let k = from; k < to; k++) t += levelsPrice(id, k, k + 1); return t; };

describe('Enterprise economy: the model', () => {
  it('a new company: the first business open at level 1, opening cash, nothing automated, no investors', () => {
    const s = freshEnterprise();
    expect(s.cash).toBe(ENTERPRISE.openingCash);
    expect(businessIds().map(id => s.ops[id]!.level)).toEqual(businessIds().map((_, i) => (i === 0 ? 1 : 0)));
    expect(businessIds().some(id => s.ops[id]!.auto)).toBe(false);
    expect(s.investors).toBe(0);
  });
  it('level prices: the closed form equals the sum of single levels, and a level costs base × growth^level', () => {
    for (const id of businessIds()) {
      expect(levelsPrice(id, 0, 1)).toBeCloseTo(ENTERPRISE.businesses.find(b => b.id === id)!.base, 6);
      for (const [a, b] of [[0, 10], [7, 33], [40, 100]]) expect(levelsPrice(id, a!, b!) / stepSum(id, a!, b!)).toBeCloseTo(1, 9);
    }
  });
  it('the most affordable levels fit the cash exactly: one more would not', () => {
    const s = withCash(1e7);
    for (const id of businessIds().slice(0, 4)) {
      const m = maxAffordable(s, id), lv = s.ops[id]!.level;
      expect(m.price).toBeLessThanOrEqual(s.cash);
      expect(levelsPrice(id, lv, lv + m.levels + 1)).toBeGreaterThan(s.cash);
    }
  });
  it('actions are pure, refuse what is unaffordable or invalid, and never go below zero cash', () => {
    const s = freshEnterprise(), before = JSON.stringify(s);
    expect(buyLevels(s, 'biz1', 1).ok).toBe(true);
    expect(buyLevels(s, 'biz12', 1).ok).toBe(false);
    expect(hireSupervisor(s, 'biz1').ok).toBe(false);
    expect(hireSupervisor(s, 'biz2').ok).toBe(false); // not open
    expect(buyLevels(s, 'biz1', 0).ok).toBe(false);
    expect(startBatch(s, 'biz2').ok).toBe(false);
    expect(JSON.stringify(s)).toBe(before);
  });
  it('time: a supervised company earns the same in one long step as in many short ones, and a manual batch pays once', () => {
    let s = withCash(1e9);
    for (const id of ['biz1', 'biz2', 'biz3']) { s = (buyLevels(s, id, s.ops[id]!.level ? 20 : 21) as { state: EnterpriseState }).state; s = (hireSupervisor(s, id) as { state: EnterpriseState }).state; }
    const long = advance(s, 600).earned;
    let short = 0, x = s; for (let i = 0; i < 200; i++) { const r = advance(x, 3); short += r.earned; x = r.state; }
    expect(short / long).toBeCloseTo(1, 6);
    const m = (startBatch(freshEnterprise(), 'biz1') as { state: EnterpriseState }).state;
    expect(advance(m, 3600).earned).toBeCloseTo(batchPay(m, 'biz1'), 9);
  });
  it('offline: supervised businesses earn their full rate up to the cap, a manual batch finishes once, and it settles once', () => {
    let s = withCash(1e9);
    s = (buyLevels(s, 'biz1', 30) as { state: EnterpriseState }).state; s = (hireSupervisor(s, 'biz1') as { state: EnterpriseState }).state;
    s = (buyLevels(s, 'biz2', 10) as { state: EnterpriseState }).state; s = (startBatch(s, 'biz2') as { state: EnterpriseState }).state;
    const cap = ENTERPRISE.offlineCapHours * 3600;
    const a = settleAway(s, 3600), b = settleAway(s, cap * 3);
    // One rule online and away: exactly `advance` over the counted time (whole batches), so within one batch of rate × time.
    expect(a.earned).toBe(advance(s, 3600).earned);
    expect(Math.abs(a.earned - (autoRate(s) * 3600 + batchPay(s, 'biz2')))).toBeLessThanOrEqual(batchPay(s, 'biz1'));
    expect(b.capped).toBe(true); expect(b.countedSeconds).toBe(cap);
    expect(b.earned).toBe(advance(s, cap).earned);
    expect(settleAway(a.state, 0).earned).toBe(0);
  });
  it('investors: none before the first threshold, the offer never shrinks as earnings grow, spending never lowers it', () => {
    const s = freshEnterprise();
    expect(investorOffer({ ...s, earned: ENTERPRISE.investorAt * 0.99 }).gain).toBe(0);
    let last = 0;
    for (const e of [1, 2, 5, 10, 100, 1e4].map(k => k * ENTERPRISE.investorAt)) { const g = investorOffer({ ...s, earned: e }).gain; expect(g).toBeGreaterThanOrEqual(last); last = g; }
    expect(investorOffer({ ...s, earned: 1e10, cash: 0 }).gain).toBe(investorOffer({ ...s, earned: 1e10, cash: 1e10 }).gain);
  });
  it('a restart (DA-060) starts the businesses over and keeps investors, restarts, lifetime Revenue and time', () => {
    let s = play(freshEnterprise(), 3600, ACTIVE);
    s = { ...s, earned: Math.max(s.earned, ENTERPRISE.investorAt * 4) };
    const r = restartWithInvestors(s);
    expect(r.ok).toBe(true);
    const n = (r as { state: EnterpriseState }).state;
    expect(n.investors).toBe(s.investors + investorOffer(s).gain);
    expect(n.restarts).toBe(1); expect(n.lifetime).toBe(s.lifetime); expect(n.totalSeconds).toBe(s.totalSeconds);
    expect(n.cash).toBe(ENTERPRISE.openingCash); expect(n.earned).toBe(0);
    expect(businessIds().every(id => n.ops[id]!.level === (id === 'biz1' ? 1 : 0) && !n.ops[id]!.auto)).toBe(true);
    expect(restartWithInvestors(freshEnterprise()).ok).toBe(false);
  });
  it('ids are role-based (biz1 … biz12) and every business has a provisional display name; partners resolve', () => {
    expect(businessIds()).toEqual(Array.from({ length: 12 }, (_, i) => `biz${i + 1}`));
    for (const b of ENTERPRISE.businesses) { expect(PROVISIONAL_NAMES[b.id], b.id).toBeTruthy(); expect(businessIds(), b.id).toContain(b.partner); }
  });
  it('one Revenue formatter: compact suffixes, and the report and refusals format through it', () => {
    expect(formatRevenue(950)).toBe('950'); expect(formatRevenue(1500)).toBe('1.50K'); expect(formatRevenue(3.2e12)).toBe('3.20T');
    // M8 (the lead 2027-01-02): from a quadrillion, the name spelled out; a short form with a dot for tight spots.
    expect(formatRevenue(999.96e12)).toBe('1.00 quadrillion'); expect(formatRevenue(2.7e27)).toBe('2.70 octillion');
    expect(formatRevenue(1e23)).toBe('100.0 sextillion'); expect(formatRevenue(45.5e18)).toBe('45.50 quintillion');
    expect(formatRevenueShort(2.7e27)).toBe('2.70 oct.'); expect(formatRevenueShort(3.2e12)).toBe('3.20T'); expect(formatRevenueShort(1500)).toBe('1.50K');
    expect(formatRevenue(999.99e18)).toBe('1.00 sextillion'); expect(formatRevenue(1.5e63)).toBe('1.50 vigintillion'); expect(formatRevenue(2e66)).toBe('2.00e+66');
    expect(formatRevenue(-1.5e16)).toBe('-15.00 quadrillion'); expect(formatRevenue(999.7e9)).toBe('1.00T');
    expect(formatRevenue(Number.POSITIVE_INFINITY)).toBe('—');
    const src = readFileSync('src/enterprise/sim/report.ts', 'utf8');
    expect(src).toMatch(/const fmt = formatRevenue;/);
    expect(src).not.toMatch(/toLocaleString|toExponential/);
    expect((hireSupervisor(freshEnterprise(), 'biz1') as { reason: string }).reason).toBe(`Need ${formatRevenue(60 - ENTERPRISE.openingCash)} more Revenue.`);
  });
  it('Revenue stays in Enterprise: the model imports nothing from the other modes (no Gold, combat or live game)', () => {
    for (const f of ['economy.ts', 'player.ts', 'report.ts']) {
      const src = readFileSync(`src/enterprise/sim/${f}`, 'utf8');
      const imports = [...src.matchAll(/from '([^']+)'/g)].map(m => m[1]!);
      expect(imports.filter(i => !i.startsWith('./') && !i.startsWith('node:')), f).toEqual([]);
    }
  });
});

describe('Enterprise economy: the lead\'s pacing targets (active player, restart when the offer doubles profits)', () => {
  const loops = playLoops(8, ACTIVE, { checkEvery: 60, maxSeconds: 4 * 3600, rule: 'double' });
  it('the first investor restart comes at 45–90 minutes of active play', () => {
    expect(loops[0]!.paysAt).not.toBeNull();
    expect(loops[0]!.paysAt! / 60).toBeGreaterThanOrEqual(45);
    expect(loops[0]!.paysAt! / 60).toBeLessThanOrEqual(90);
  });
  it('runs 1–8 stay above 20 minutes, each at most 10% longer than the one before (docs/103 L-16, with M7 regions; runs 9–16: regions.test.ts)', () => {
    expect(loops.length).toBe(8);
    for (let i = 1; i < loops.length; i++) expect(loops[i]!.paysAt!, `run ${i + 1}`).toBeLessThanOrEqual(1.1 * loops[i - 1]!.paysAt!);
    for (let i = 0; i < loops.length; i++) expect(loops[i]!.paysAt! / 60, `run ${i + 1}`).toBeGreaterThanOrEqual(20);
  });
  it('the early game is slower than the PoC (level 41 in ~30 s): the first business (biz1) under level 30 at 2 minutes, a first supervisor after 30 s', () => {
    const log: Record<string, number> = {};
    let t = 0;
    const s = play(freshEnterprise(), 120, ACTIVE, e => { log[e] ??= t; });
    expect(s.ops.biz1!.level).toBeLessThan(30);
    let x = freshEnterprise(), first = Infinity;
    for (t = 0; t < 600 && first === Infinity; t += ACTIVE.attention) { x = play(x, ACTIVE.attention, ACTIVE); if (businessIds().some(id => x.ops[id]!.auto)) first = t; }
    expect(first).toBeGreaterThanOrEqual(30);
  });
});
