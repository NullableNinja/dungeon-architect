// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { decodeSave, encodeSave } from '../src/v04/engine/save'; // first: the engine's import order
import type { CompanyState } from '../src/v04/engine/company';
import { setFeature } from '../src/v04/engine/features';
import {
  CLASSIFICATIONS, HQ_BONUSES, INTEL_PRICES, LADDER, agentLevel, buyHqBonus, companyPower, forgeLegendary, hqBonusCost, intelHeld, intelRecruit,
  ladderChapter, ladderClass, ladderFoeScale, ladderGold, ladderGoldMult, ladderIntel, ladderName, ladderPay, ladderPowerOf, ladderScale, ladderTier, nextLadderLevel,
  recordLadder, repairRivalLadder, setLadderLevel, useLegendaryTicket, intelSellRate, intelSaleGold, sellIntel, INTEL_SALE,
} from '../src/v04/engine/rivalLadder';
import { autoStep, beginVisit, fileReport, reportOf } from '../src/v04/engine/siteVisit';
import { siteCompany } from '../tools/sim/siteVisit';
import { investorBuyout } from '../src/v04/engine/buyout';
import { raidPot } from '../src/v04/engine/data05';
import { CHAPTERS } from '../src/v04/engine/siteVisitRivals';
import { agentPower, classOf, intelPrice, intelSinks, marketSharePct, matchedLevel, milestonePct, rivalPower } from '../src/v04/engine/rivalLadder';
import { playTrip, tripPay } from '../src/v04/engine/rivalLadderPlay';

const hero = { card: 'card-mage', cls: 'mage' as const, name: 'Agent', look: 'a' };
beforeEach(() => { setFeature('rivalLadder', true); });
afterEach(() => { setFeature('rivalLadder', null); });

/** Play a started trip to the Field Report under Auto. */
function autoToReport(c: CompanyState): CompanyState {
  for (let guard = 0; c.siteVisit && c.siteVisit.stage !== 'over' && guard < 20_000; guard++) c = autoStep(c);
  return c;
}

describe('rival ladder: the levels', () => {
  it('ten classifications of 100 levels; the 8 firms rotate as themes', () => {
    expect(CLASSIFICATIONS).toHaveLength(10);
    expect(ladderClass(1)).toBe(0); expect(ladderClass(100)).toBe(0); expect(ladderClass(101)).toBe(1); expect(ladderClass(1000)).toBe(9); expect(ladderClass(5000)).toBe(9);
    expect([1, 2, 8, 9, 16, 17].map(ladderChapter)).toEqual([1, 2, 8, 1, 8, 1]);
    expect(ladderName(1)).toMatch(/^Startups 1 · /);
    expect(ladderName(101)).toMatch(/^Local Firms 1 · /);
    expect(ladderName(1000)).toMatch(/^The Board 100 · /);
    expect(CHAPTERS).toBe(8);
  });
  it('foes: Startups a smooth climb; then +1.5% a level, ×1.15 every 10th, ×1.6 a class, one tier up a class; rising throughout; one-trip spikes', () => {
    expect(ladderScale(1)).toBe(1);
    expect(ladderScale(2) / ladderScale(1)).toBeCloseTo(Math.exp(LADDER.startupEarly), 10);
    expect(ladderScale(60) / ladderScale(59)).toBeCloseTo(Math.exp(LADDER.startupLate), 10);
    expect(ladderScale(100)).toBeCloseTo(Math.exp(LADDER.startupEarly * 49 + LADDER.startupLate * 50), 10); // Startups: a smooth climb
    // The one-trip spikes: a CEO trip (every 10th level) and a class's first level, never carried to the next level.
    expect(ladderFoeScale(20) / ladderScale(20)).toBeCloseTo(LADDER.bite * LADDER.tenthSpike, 10);
    expect(ladderFoeScale(101) / ladderScale(101)).toBeCloseTo(LADDER.bite * LADDER.classSpike, 10);
    expect(ladderFoeScale(21) / ladderScale(21)).toBeCloseTo(LADDER.bite, 10);
    expect(ladderScale(101) / ladderScale(100)).toBeCloseTo(1.015 * 1.6, 10);
    expect(ladderScale(102) / ladderScale(101)).toBeCloseTo(1.015, 10);
    expect(ladderScale(110) / ladderScale(109)).toBeCloseTo(1.015 * 1.15, 10);
    expect(ladderScale(200) / ladderScale(101)).toBeCloseTo(1.015 ** 99 * 1.15 ** 10, 6); // a full spec class after Startups
    expect(ladderScale(1001)).toBe(ladderScale(1000));
    for (let l = 2; l <= LADDER.top; l++) expect(ladderScale(l)).toBeGreaterThan(ladderScale(l - 1));
    expect(Number.isFinite(ladderScale(1000))).toBe(true);
    expect([1, 100, 101, 1000].map(ladderTier)).toEqual([0, 0, 1, 9]);
  });
});

describe('rival ladder: the agent grows with the company', () => {
  it('company power rises with rank and training; the ladder power is at least 1 and rises with both', () => {
    const c = siteCompany('ladder-power');
    const strong = { ...c, rank: 8, attributes: { might: 80, grit: 80, hustle: 80, luck: 80, sorcery: 80 } };
    expect(companyPower(strong)).toBeGreaterThan(companyPower(c));
    expect(ladderPowerOf(c, 0)).toBeGreaterThanOrEqual(1);
    expect(ladderPowerOf(strong, 0)).toBeGreaterThan(ladderPowerOf(c, 0));
  });
  it('the agent level has no cap: days past Seniority 10 still add power', () => {
    const c = siteCompany('ladder-agent');
    expect(agentLevel(15 * 55)).toBe(10);
    expect(agentLevel(15 * 210)).toBe(20);
    expect(ladderPowerOf(c, 15 * 210)).toBeGreaterThan(ladderPowerOf(c, 15 * 55));
    expect(ladderPowerOf(c, 15 * 55)).toBe(ladderPowerOf(c, 0) * 1); // within the cap, Seniority itself carries it
  });
});

describe('rival ladder: a trip', () => {
  it('with the switch on, a visit with no chapter runs the next ladder level and fixes the agent power', () => {
    const c = { ...siteCompany('ladder-start'), rivalLadder: { best: 11, current: 12 } };
    const v = beginVisit(c, hero, 0).siteVisit!;
    expect(v.ladder).toBe(12);
    expect(v.chapter).toBe(ladderChapter(12));
    expect(v.ladderPower).toBe(ladderPowerOf(c, 0));
    expect(beginVisit(c, hero, 0, { chapter: 1 }).siteVisit!.ladder).toBeUndefined(); // a named chapter plays as before
    setFeature('rivalLadder', false);
    expect(beginVisit(c, hero, 0).siteVisit!.ladder).toBeUndefined();
    expect(beginVisit(c, hero, 0).siteVisit!.ladderPower).toBeUndefined();
  });
  it('a filed trip pays the ladder on a completed CEO, and moves the ladder only then', () => {
    let c = beginVisit(siteCompany('ladder-trip'), hero, 0);
    c = autoToReport(c);
    const r = reportOf(c, 0);
    expect(r.ladder?.level).toBe(1);
    expect(r.opened).toBeUndefined();
    const filed = fileReport(c, 0);
    if (r.ladder!.completed) {
      expect(r.gold).toBeGreaterThanOrEqual(ladderGold(4, 1));
      // Leapfrog (live since v0.36.1) also stamps its start (lfBase) and held frontier (lfAt) on the first ladder trip.
      expect(filed.rivalLadder).toEqual({ best: 1, current: 2, lfBase: expect.any(Number), lfAt: expect.any(Number) });
      expect(filed.siteVisits!.intelPoints).toBeGreaterThanOrEqual(ladderIntel(1));
    } else {
      expect(filed.rivalLadder?.best ?? 0).toBe(0);
      expect(nextLadderLevel(filed)).toBe(1);
    }
    expect(filed.gold).toBe(c.gold + r.gold);
  });
  it('the trip survives a save and a reload mid-visit', () => {
    let c = beginVisit({ ...siteCompany('ladder-save'), rivalLadder: { best: 4, current: 5 } }, hero, 0);
    for (let i = 0; i < 12; i++) c = autoStep(c);
    const back = decodeSave(encodeSave(c));
    expect(back.siteVisit!.ladder).toBe(5);
    expect(back.siteVisit!.ladderPower).toBe(c.siteVisit!.ladderPower);
    expect(back.rivalLadder).toEqual({ best: 4, current: 5 });
  });
});

describe('rival ladder: pay and milestones', () => {
  it('gold = the frontier first-raid pot × (1 + level/100), capped at ×2.5 (under a raid a minute); Intel scales with level', () => {
    expect(ladderGold(4, 1)).toBe(Math.round(raidPot(4, 1, false) * 1.01));
    expect(ladderGold(4, 100)).toBe(Math.round(raidPot(4, 1, false) * 2));
    expect(ladderGold(4, 150)).toBe(Math.round(raidPot(4, 1, false) * 2.5));
    expect(ladderGold(4, 1000)).toBe(Math.round(raidPot(4, 1, false) * 2.5));
    expect(ladderIntel(1000)).toBeGreaterThan(ladderIntel(1));
  });
  it('first clear of a 10th level: +1 Market Share and a crate; of a classification: a legendary ticket; repeats pay neither', () => {
    let c = siteCompany('ladder-ms') as CompanyState;
    const at10 = ladderPay(c, 4, 10, true);
    expect([at10.first, at10.marketShare, at10.crates, at10.tickets]).toEqual([true, 1, 1, 0]);
    c = recordLadder(c, at10);
    expect(c.rivalLadder).toEqual({ best: 10, current: 11, marketShare: 1, lfBase: expect.any(Number), lfAt: expect.any(Number) }); // + leapfrog's stamps
    const again = ladderPay(c, 4, 10, true);
    expect([again.first, again.marketShare, again.crates, again.gold > 0]).toEqual([false, 0, 0, true]);
    const top = ladderPay(c, 4, 100, true);
    expect([top.marketShare, top.tickets]).toEqual([1, 1]);
    c = recordLadder(c, top);
    expect(c.rivalLadder?.tickets).toBe(1);
    expect(recordLadder(c, ladderPay(c, 4, 1000, true)).rivalLadder?.current).toBe(1000); // past the top: replay 1,000
    expect(recordLadder(c, ladderPay(c, 4, 20, false)).rivalLadder).toEqual(c.rivalLadder); // a short trip moves nothing
  });
  it('Market Share adds +1% all gold each, and nothing with the switch off', () => {
    const c = { ...siteCompany('ladder-gold'), rivalLadder: { best: 30, current: 31, marketShare: 3 } };
    expect(ladderGoldMult(c)).toBeCloseTo(1.03, 10);
    setFeature('rivalLadder', false);
    expect(ladderGoldMult(c)).toBe(1);
  });
  it('choosing a level: any up to the next unbeaten one', () => {
    const c = { ...siteCompany('ladder-pick'), rivalLadder: { best: 5, current: 6 } };
    expect(setLadderLevel(c, 3).rivalLadder?.current).toBe(3);
    expect(setLadderLevel(c, 6).rivalLadder?.current).toBe(6);
    expect(() => setLadderLevel(c, 7)).toThrow(/Level 7 opens once level 6 is cleared/);
  });
});

describe('rival ladder: Intel sinks', () => {
  const rich = (): CompanyState => { const c = siteCompany('ladder-intel'); return { ...c, siteVisits: { ...c.siteVisits!, intelPoints: 5000 } }; };
  it('Head Office bonuses cost more each level and raise gold or agent power', () => {
    let c = rich();
    expect(hqBonusCost(c, 'ledger')).toBe(HQ_BONUSES.ledger.base);
    c = buyHqBonus(c, 'ledger');
    expect(intelHeld(c)).toBe(5000 - HQ_BONUSES.ledger.base);
    expect(hqBonusCost(c, 'ledger')).toBe(2 * HQ_BONUSES.ledger.base);
    expect(ladderGoldMult(c)).toBeCloseTo(1.01, 10);
    // The ledger stops at 50 levels (+50%, apart from Market Share's +100%).
    const topped = { ...c, rivalLadder: { ...c.rivalLadder!, hq: { ledger: 50 } }, siteVisits: { ...c.siteVisits!, intelPoints: 1e9 } };
    expect(() => buyHqBonus(topped, 'ledger')).toThrow(/top level/);
    expect(buyHqBonus({ ...topped, rivalLadder: { ...topped.rivalLadder!, hq: { ledger: 49 } } }, 'ledger').rivalLadder?.hq?.ledger).toBe(50);
    expect(repairRivalLadder({ best: 1, current: 2, hq: { ledger: 99 } })?.hq?.ledger).toBe(50);
    const before = ladderPowerOf(c, 0);
    c = buyHqBonus(c, 'fieldwork');
    expect(ladderPowerOf(c, 0)).toBeCloseTo(before * 1.15, 6);
  });
  it('the legendary forge and the Intel recruit pay first, then hand over; short Intel or the switch off refuses', () => {
    let granted = 0;
    const out = forgeLegendary({ ...rich(), siteVisits: { ...rich().siteVisits!, intelPoints: 4000 } }, c => { granted++; return c; });
    expect(granted).toBe(1);
    expect(intelHeld(out)).toBe(4000 - INTEL_PRICES.legendaryForge);
    expect(intelHeld(intelRecruit(rich(), 'epic', c => c))).toBe(5000 - INTEL_PRICES.recruit.epic);
    expect(intelPrice(intelRecruit(rich(), 'rare', c => c), 'rare')).toBe(2 * INTEL_PRICES.recruit.rare);
    // Each legendary forge costs 400 more than the last.
    const flush = { ...rich(), siteVisits: { ...rich().siteVisits!, intelPoints: 20_000 } };
    const once = forgeLegendary(flush, c => c);
    expect(once.rivalLadder?.forged).toBe(1);
    expect(intelHeld(forgeLegendary(once, c => c))).toBe(20_000 - 3600 - 7200);
    expect(intelSinks(once).blacksmith).toBe(7200);
    // The lead's bound, sized for 160k Intel (Q2's 40 h measured 125–149k): ≤ 8 forges, ≤ 25 recruits, ≤ 15 ledger levels.
    const count = (c: CompanyState, buy: (c: CompanyState) => CompanyState) => { let n = 0; for (;;) { try { c = buy(c); n++; } catch { return n; } } };
    const fifty = { ...rich(), siteVisits: { ...rich().siteVisits!, intelPoints: 160_000 } };
    expect(count(fifty, c => forgeLegendary(c, x => x))).toBeLessThanOrEqual(8);
    expect(count(fifty, c => intelRecruit(c, 'rare', x => x))).toBeLessThanOrEqual(25);
    expect(count(fifty, c => buyHqBonus(c, 'ledger'))).toBeLessThanOrEqual(15);
    const poor = siteCompany('ladder-poor');
    expect(() => forgeLegendary(poor, c => c)).toThrow(/costs 3600 Intel/);
    setFeature('rivalLadder', false);
    expect(() => intelRecruit(rich(), 'rare', c => c)).toThrow(/not open/);
  });
  it('a legendary ticket is spent once', () => {
    const c = { ...siteCompany('ladder-ticket'), rivalLadder: { best: 100, current: 101, tickets: 1 } };
    const used = useLegendaryTicket(c, x => x);
    expect(used.rivalLadder?.tickets).toBe(0);
    expect(() => useLegendaryTicket(used, x => x)).toThrow(/No legendary/);
  });
});

describe('rival ladder: saves and Buyout', () => {
  it('repairs the ladder: whole, in range, current never past best + 1; absent stays absent', () => {
    expect(repairRivalLadder(undefined)).toBeUndefined();
    expect(repairRivalLadder({ best: 12.7, current: 99, marketShare: -1, hq: { ledger: 2, nope: 4 } })).toEqual({ best: 12, current: 13, hq: { ledger: 2 } });
    expect(repairRivalLadder({ best: 5000, current: 5000, tickets: 3 })).toEqual({ best: 1000, current: 1000, tickets: 3 });
    const c = { ...siteCompany('ladder-repair'), rivalLadder: { best: 7, current: 8, marketShare: 0 } };
    expect(decodeSave(encodeSave(c)).rivalLadder).toEqual({ best: 7, current: 8 });
  });
  it('the ladder survives selling the company', () => {
    const c = { ...decodeSave(readFileSync('tests/fixtures/saves/20h.json', 'utf8') as string), rivalLadder: { best: 40, current: 41, marketShare: 4 } };
    const sold = investorBuyout(c, 0);
    expect(sold.buyouts).toBe((c.buyouts ?? 0) + 1);
    expect(sold.rivalLadder).toEqual(c.rivalLadder);
  });
});

describe("rival ladder: Q2's guard contract", () => {
  it('aliases, the matched level and the sink prices', () => {
    const c = siteCompany('ladder-q2');
    const strong = { ...c, rank: 9, attributes: { might: 90, grit: 90, hustle: 90, luck: 90, sorcery: 90 } };
    expect(rivalPower(37)).toBe(ladderScale(37));
    expect(agentPower(c)).toBe(ladderPowerOf(c, 0));
    expect(classOf(250)).toBe(2);
    expect(matchedLevel(c)).toBeGreaterThanOrEqual(1);
    expect(matchedLevel(strong)).toBeGreaterThan(matchedLevel(c));
    expect(rivalPower(matchedLevel(strong))).toBeLessThanOrEqual(agentPower(strong) * 1.1);
    expect(marketSharePct({ rivalLadder: { best: 50, current: 51, marketShare: 5, hq: { ledger: 2 } } })).toBe(7);
    expect([milestonePct(9), milestonePct(10), milestonePct(1000)]).toEqual([0, 1, 1]);
    expect(intelSinks(c)).toEqual({ blacksmith: INTEL_PRICES.legendaryForge, mixer: INTEL_PRICES.recruit.rare, headOffice: 40 });
    expect(intelPrice(c, 'ledger')).toBe(HQ_BONUSES.ledger.base);
    expect(tripPay(c, 10)).toEqual({ gold: ladderGold(4, 10), intel: ladderIntel(10) });
  });
  it('playTrip is deterministic and files the trip', () => {
    const c = siteCompany('ladder-play');
    const a = playTrip(c, 1, 's1'), b = playTrip(c, 1, 's1');
    expect({ won: a.won, gold: a.gold, intel: a.intel }).toEqual({ won: b.won, gold: b.gold, intel: b.intel });
    expect(a.company.siteVisit).toBeUndefined();
    expect(a.company.rivalLadder?.best ?? 0).toBe(a.won ? 1 : 0);
    expect(a.gold).toBeGreaterThan(0);
  });
});

describe('rival ladder: Sell market intel (lead 2026-12-27)', () => {
  const held = (n: number, best = 0): CompanyState => { const c = siteCompany('ladder-sell'); return { ...c, rivalLadder: { best, current: best + 1 }, siteVisits: { ...c.siteVisits!, intelPoints: n } }; };
  it("a trip's whole Intel sells for at most 20% of that trip's gold, at every level the player can play", () => {
    for (const best of [0, 9, 50, 99, 149, 400, 999]) {
      const c = held(0, best);
      for (const l of [1, Math.max(1, best), Math.min(1000, best + 1)]) {
        const frontier = c.dungeons.filter(d => !d.cleared).at(-1)?.n ?? c.dungeons.at(-1)!.n;
        // A whole trip's Intel: the ladder's plus the Site Visit's (Q2's study: at most about 1,100 a trip).
        expect((ladderIntel(l) + INTEL_SALE.tripIntel) * intelSellRate(c)).toBeLessThanOrEqual(0.2 * ladderGold(frontier, l) + 1e-6);
        expect((ladderIntel(l) + 1100) * intelSellRate(c)).toBeLessThanOrEqual(0.15 * ladderGold(frontier, l) + 1e-6);
      }
    }
  });
  it('sells a whole amount up to all held (Max) for gold; refuses more than held or less than 1', () => {
    const c = held(1000, 30);
    const out = sellIntel(c, 400);
    expect(out.siteVisits!.intelPoints).toBe(600);
    expect(out.gold).toBe(c.gold + intelSaleGold(c, 400));
    expect(intelSaleGold(c, 400)).toBeGreaterThan(0);
    expect(sellIntel(c, 1000).siteVisits!.intelPoints).toBe(0);
    expect(() => sellIntel(c, 1001)).toThrow(/hold 1000/);
    expect(() => sellIntel(c, 0)).toThrow(/at least 1/);
  });
  it('the cheapest Head Office price skips a bonus at its top level (Q2)', () => {
    const c = held(0);
    const top = { ...c, rivalLadder: { ...c.rivalLadder!, hq: { fieldwork: HQ_BONUSES.fieldwork.max } } };
    expect(intelSinks(top).headOffice).toBe(hqBonusCost(top, 'ledger'));
    const both = { ...c, rivalLadder: { ...c.rivalLadder!, hq: { fieldwork: HQ_BONUSES.fieldwork.max, ledger: HQ_BONUSES.ledger.max } } };
    expect(intelSinks(both).headOffice).toBe(Infinity);
  });
});
