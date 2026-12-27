// v1.0 Q2: guards on Competitor Analysis's rival ladder (doc 43, Tommy 2026-12-27; E9 builds it behind `rivalLadder`).
// The lead's four guards (2026-12-27), with the lead's rulings:
//  1. a trip's gold per minute stays below a frontier raid's, at every frontier (doc 54 §8's raid: slot 4, 70% wins, at
//     4×; a trip is about 4 min of player time at 4×);
//  2. Market Share is at most +100% by level 1,000 (inclusive; only first clears of 10th levels pay), and a realistic
//     40 h player has +10–25% (re-ruled 2026-12-27);
//  3. ladder pace (re-ruled three times, 2026-12-27): one trip = one level; class 1 (Startups) cleared in 15–28 h of play,
//     classes 2–10 in 20–45 h each; the rival never more than ~10 levels past the company (attempted − matchedLevel);
//  3b. difficulty bites (lead, 2026-12-27): first-try wins 85–95% on ordinary levels, 45–70% on every 10th level (the CEO
//     trip), 35–60% on a new class's first level (the last two over 32 seeds);
//  3c. matched − best ≤ 15 at class boundaries only (lead, option (a));
//  4. Intel stays spendable and buys little (re-ruled): Intel earned in 40 h buys ≤ 8 legendary forges and ≤ 25 rare/epic
//     Mixer recruits; a flat "Sell market intel" sink (≤ 20% of a trip's gold for its Intel) drains the surplus; the
//     pile ≤ max(5 trips' Intel, the next capped price); a buy or a sale at least every 15 trips;
//  5. the Head Office ledger (lead, 2026-12-27): ≤ +50% all gold in total, ≤ +15% by 40 h; separate from Market Share's +100%.
// Gold cap (lead): trip gold = raid-1 pot × min(1 + L/100, 2.5), at most 0.8× a raid's gold per minute.
// E9's engine (src/v04/engine/rivalLadder.ts) and Q2's study (tools/sim/rivalLadderStudy.ts) are loaded optionally, so this
// file collects before they land in v1-build; until then the guards show as todos.
import { describe, expect, it } from 'vitest';
import { mainRaid } from '../tools/sim/siteVisit';
import { raidPot } from '../src/v04/engine/data05';
import { VISIT } from '../src/v04/engine/siteVisitData';
import { ECON_V2, resetEconV2Override } from '../src/v04/engine/econV2';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { setFeature } from '../src/v04/engine/features';

/** The names E9 published (20261227-claude-v1-e9-020). */
interface RivalLadder {
  LADDER: { classes: number; perClass: number; top: number };
  rivalPower(level: number): number;
  /** What a trip's foes use: the curve × bite × the one-trip spikes on 10th and class-first levels (E9, e9-024). */
  ladderFoeScale(level: number): number;
  milestonePct(level: number): number;
  classOf(level: number): number;
  ladderGold(n: number, level: number): number;
  HQ_BONUSES: { ledger: { pct: number } };
  buyHqBonus(c: CompanyState, id: 'ledger' | 'fieldwork'): CompanyState;
}
interface Study {
  TRIP_SECONDS: number;
  ladderStudy(seed: string, hours: number, everyMin?: number): {
    trips: { h: number; level: number; won: boolean; vsRaid: number; matched: number; sellPct: number | null }[];
    checkpoints: { h: number; best: number; matched: number; share: number; intel: number; intelEarned: number; cheapest: number; nextCapped: number }[];
    classH: (number | null)[]; maxAhead: number; maxBehind: number;
    maxQuietTrips: number; canSell: boolean; class1H: number | null; laterPerClassH: number | null; forges: number; recruits: number; ledgerPct: number;
  };
}
const engine = Object.values(import.meta.glob('../src/v04/engine/rivalLadder.ts', { eager: true }))[0] as Partial<RivalLadder> | undefined;
const L: RivalLadder | null = engine?.LADDER && engine.rivalPower && engine.ladderFoeScale && engine.milestonePct && engine.classOf && engine.ladderGold && engine.HQ_BONUSES && engine.buyHqBonus ? engine as RivalLadder : null;
// Lazy: the study imports E9's engine, so it is loaded only when the engine is here.
const simLoad = Object.values(import.meta.glob('../tools/sim/rivalLadderStudy.ts'))[0];
const sim = L && simLoad ? await simLoad() as Study : undefined;
const S: Study | null = L && sim?.ladderStudy ? sim : null;
const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
/** E9's switch id (cast: it is not in this branch's FeatureId union until E9's engine lands). */
const LADDER_ID = 'rivalLadder' as Parameters<typeof setFeature>[0];
const levels = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const TRIP_MIN = 4; // lead ruling 2026-12-27: about 4 min of player time a trip at 4×
/** A frontier raid's gold per minute at 4× (doc 54 §8), in gold. */
const raidPerMin = (n: number) => mainRaid(n, 70).rePerMin[4] * raidPot(n, 1, false);
const FRONTIERS = [1, 2, 3, 4, 5, 6, 8, 10, 13, 15, 20, 30, 50, 75, 100, 150, 200];

describe('the raid yardstick for guard 1 (doc 54 §8: a frontier raid, slot 4, 70% wins)', () => {
  it('a raid pays a finite, positive amount per minute at every speed, and faster play pays more per minute', () => {
    const r = mainRaid(10, 70).rePerMin;
    for (const s of [1, 2, 4] as const) expect(Number.isFinite(r[s]) && r[s] > 0).toBe(true);
    expect(r[4]).toBeGreaterThan(r[2]);
    expect(r[2]).toBeGreaterThan(r[1]);
  });
});

describe.runIf(L)('the rival ladder: formula guards (fast)', () => {
  const lad = L!;
  it('has 10 classifications of 100 levels', () => {
    expect(lad.LADDER.top).toBe(1000);
    expect(new Set(levels(1000).map(lad.classOf)).size).toBe(10);
    expect([lad.classOf(1), lad.classOf(100), lad.classOf(101), lad.classOf(1000)]).toEqual([0, 0, 1, 9]);
  });
  // Lead ruling 2026-12-27: the bound is inclusive; +1% at every 10th level (exactly +100% at 1,000) is accepted.
  it('guard 2: Market Share totals at most +100% (inclusive) by level 1,000, paid only on every 10th level', () => {
    const total = levels(1000).reduce((s, l) => s + lad.milestonePct(l), 0);
    expect(total).toBeLessThanOrEqual(100);
    for (const l of levels(1000)) if (l % 10 !== 0) expect(lad.milestonePct(l)).toBe(0);
  });
  // Lead, 2026-12-27: keep the spec's shape (tiny steps, a real jump every 10th level, a jump at each new class) with
  // refitted sizes. The jumps are read where a trip meets them: E9's ladderFoeScale (in class 1 the 10th-level jump is
  // the one-trip CEO spike; rivalPower, the driver's curve, is smooth there).
  it('rival power is finite and climbs at every level to 1,000', () => {
    let prev = 0;
    for (const l of levels(1000)) {
      const p = lad.rivalPower(l);
      expect(Number.isFinite(p)).toBe(true);
      expect(p).toBeGreaterThan(prev);
      prev = p;
    }
  });
  it('a trip’s foes take a real jump at every 10th level and at each new class’s first level', () => {
    const step = (l: number) => lad.ladderFoeScale(l) / lad.ladderFoeScale(l - 1);
    for (const l of levels(1000).filter(l => l > 10)) {
      if (l % 10 === 0) expect(step(l), `L${l}`).toBeGreaterThan(step(l - 1));
      // a class's first level follows a 10th level's spike, so compare two-level growth: L101 over L99 against L99 over L97
      if (l % 100 === 1) expect(lad.ladderFoeScale(l) / lad.ladderFoeScale(l - 2), `L${l}`).toBeGreaterThan(lad.ladderFoeScale(l - 2) / lad.ladderFoeScale(l - 4));
    }
  });
  it('the gold cap (lead 2026-12-27): a trip pays at most 2.5 raid-1 pots, at every frontier and level', () => {
    for (const n of FRONTIERS) for (const l of levels(1000)) expect(lad.ladderGold(n, l)).toBeLessThanOrEqual(Math.round(2.5 * raidPot(n, 1, false)) + 1);
  });
  it('guard 5: the Head Office ledger stops at +50% all gold, with unlimited Intel', () => {
    setFeature(LADDER_ID, true);
    try {
      let c: CompanyState = { ...newCompany('q2-ledger', 0), siteVisits: { vouchers: 0, nextAt: null, started: 0, filed: 0, chapters: 1, best: {}, agents: {}, intel: 0, intelPoints: 1e12 } } as CompanyState;
      for (let k = 0; k < 1000; k++) { try { c = lad.buyHqBonus(c, 'ledger'); } catch { break; } }
      expect(lad.HQ_BONUSES.ledger.pct * ((c as { rivalLadder?: { hq?: { ledger?: number } } }).rivalLadder?.hq?.ledger ?? 0)).toBeLessThanOrEqual(50);
    } finally { setFeature(LADDER_ID, null); }
  });
  describe.each([['today', false], ['economy v2', true]] as const)('guard 1 on %s’s curve', (_name, v2) => {
    it('a completed trip’s gold per minute is below a frontier raid’s at every frontier D1–D200 and every level 1–1,000', () => {
      ECON_V2.enabled = v2;
      try {
        const over: string[] = [];
        for (const n of FRONTIERS) {
          const raid = raidPerMin(n);
          for (const l of levels(1000)) if (lad.ladderGold(n, l) / TRIP_MIN >= raid) over.push(`D${n} L${l}: ${(lad.ladderGold(n, l) / TRIP_MIN / raid).toFixed(2)}×`);
        }
        expect(over.slice(0, 5), `${over.length} cells at or above a raid's gold per minute`).toEqual([]);
      } finally { resetEconV2Override(); }
    });
    it('the expense claim (capped at VISIT.reCap raid-1 pots) is below a frontier raid’s gold per minute too', () => {
      ECON_V2.enabled = v2;
      try {
        for (const n of FRONTIERS) expect(VISIT.reCap * raidPot(n, 1, false) / TRIP_MIN).toBeLessThan(raidPerMin(n));
      } finally { resetEconV2Override(); }
    });
  });
});

const SEEDS = Array.from({ length: 8 }, (_, i) => `q2-ladder-${i + 1}`);
const SEEDS32 = Array.from({ length: 32 }, (_, i) => `q2-ladder-${i + 1}`);
describe.runIf(S && env.LONG_GUARDS)('the rival ladder in play (LONG_GUARDS: the realistic player, 8 seeds, 40 h)', () => {
  // The lead's driver (2026-12-27): a trip whenever an agent is free, at the best cleared level or best + 1 when
  // rivalPower ≤ agent power × 1.1, Auto on, ~4 min a trip at 4×. "Free" is one trip every 10 min of active play here
  // (40% of play on trips; a trip every 30 min is reported by the study too).
  // One study per seed, cached: the first 8 seeds feed every guard; the 10th-level and class-first win rates pool 32
  // (lead, 2026-12-27: so those bands are not noise).
  const cache = new Map<string, ReturnType<Study['ladderStudy']>>();
  const study = (seed: string) => { let r = cache.get(seed); if (!r) { r = S!.ladderStudy(seed, 40, 10); cache.set(seed, r); } return r; };
  const runs = () => SEEDS.map(study);
  const runs32 = () => SEEDS32.map(study);
  it('guard 1: no trip the player plays pays a raid’s gold per minute', () => {
    for (const r of runs()) expect(Math.max(...r.trips.map(t => t.vsRaid))).toBeLessThan(1);
  }, 1_800_000);
  it('guard 2: Market Share at 40 h is +10–25% (median of 8 seeds; re-ruled 2026-12-27)', () => {
    const shares = runs().map(r => r.checkpoints.at(-1)!.share).sort((a, b) => a - b);
    const med = (shares[3]! + shares[4]!) / 2;
    expect(med).toBeGreaterThanOrEqual(10);
    expect(med).toBeLessThanOrEqual(25);
  }, 1_800_000);
  it('guard 3 (re-ruled): class 1 cleared in 15–28 h of play (median), classes 2+ at 20–45 h a class, no trip more than 10 levels past the matched level', () => {
    const med = (xs: number[]) => { const v = [...xs].sort((a, b) => a - b); return (v[(v.length - 1) >> 1]! + v[v.length >> 1]!) / 2; };
    for (const r of runs()) expect(r.maxAhead).toBeLessThanOrEqual(10);
    // A run that never clears level 100 in 40 h counts as 40 h (over the band). One trip is one level (Tommy).
    const c1 = med(runs().map(r => r.class1H ?? 40));
    expect(c1).toBeGreaterThanOrEqual(15);
    expect(c1).toBeLessThanOrEqual(28); // lead, 2026-12-27: option (a)
    // Classes 2+: hours per 100 levels past level 100 when 10+ were cleared, else the whole run's pace.
    const later = med(runs().map(r => r.laterPerClassH ?? (40 - r.trips[0]!.h) / Math.max(1, r.checkpoints.at(-1)!.best) * 100));
    expect(later).toBeGreaterThanOrEqual(20);
    expect(later).toBeLessThanOrEqual(45);
  }, 1_800_000);
  /** First tries only (a level's first trip), pooled by kind: [wins, tries]. */
  const firstTries = (rs: ReturnType<Study['ladderStudy']>[]) => {
    const pools: Record<'ordinary' | 'tenth' | 'classFirst', [number, number]> = { ordinary: [0, 0], tenth: [0, 0], classFirst: [0, 0] };
    for (const r of rs) {
      const seen = new Set<number>();
      for (const t of r.trips) {
        if (seen.has(t.level)) continue;
        seen.add(t.level);
        const p = t.level > 1 && t.level % 100 === 1 ? pools.classFirst : t.level % 10 === 0 ? pools.tenth : pools.ordinary;
        p[0] += t.won ? 1 : 0; p[1] += 1;
      }
    }
    return pools;
  };
  const pct = ([w, n]: [number, number]) => 100 * w / Math.max(1, n);
  it('guard 3b (lead): difficulty bites on ordinary levels: 85–95% first-try wins (8 seeds)', () => {
    const p = firstTries(runs());
    expect(pct(p.ordinary)).toBeGreaterThanOrEqual(85);
    expect(pct(p.ordinary)).toBeLessThanOrEqual(95);
  }, 1_800_000);
  it('guard 3b (lead): a real jump: 45–70% first-try wins on every 10th level, 35–60% on a class’s first level (32 seeds)', () => {
    const p = firstTries(runs32());
    expect(pct(p.tenth)).toBeGreaterThanOrEqual(45);
    expect(pct(p.tenth)).toBeLessThanOrEqual(70);
    expect(p.classFirst[1]).toBeGreaterThanOrEqual(16);
    expect(pct(p.classFirst)).toBeGreaterThanOrEqual(35);
    expect(pct(p.classFirst)).toBeLessThanOrEqual(60);
  }, 3_600_000);
  // Lead, 2026-12-27 (option (a)): matched − best ≤ 15 is checked at class boundaries only, on the first trip of each new
  // class (L101, 201, …): each new class must meet the company. The win-rate bands are the "difficulty bites" guard.
  it('guard 3c (lead): at every class boundary, the company is at most 15 levels past the ladder (matched − best ≤ 15)', () => {
    let checked = 0;
    for (const r of runs()) {
      let best = 0;
      const seen = new Set<number>();
      for (const t of r.trips) {
        if (t.level > 1 && t.level % 100 === 1 && !seen.has(t.level)) {
          seen.add(t.level); checked += 1;
          expect(t.matched - best, `h${t.h.toFixed(1)} L${t.level}`).toBeLessThanOrEqual(15);
        }
        if (t.won) best = Math.max(best, t.level);
      }
    }
    expect(checked).toBeGreaterThan(0);
  }, 1_800_000);
  // Lead, 2026-12-27 (option (b)): a flat open-ended sink, "Sell market intel" at Head Office. The player saves toward the
  // cheapest capped buy and sells only the surplus. Supersedes the "cheapest buy ≤ 2 trips' Intel" check.
  it('guard 4 (lead): Intel stays spendable: the pile ≤ max(5 trips’ Intel, the next capped price), and, once a capped buy is affordable, a buy or a sale within 15 trips (lead, option (a))', () => {
    for (const r of runs()) {
      const perTrip = r.checkpoints.at(-1)!.intelEarned / Math.max(1, r.trips.length);
      for (const k of r.checkpoints) expect(k.intel, `h${k.h}`).toBeLessThanOrEqual(Math.max(5 * perTrip, k.nextCapped));
      expect(r.maxQuietTrips).toBeLessThanOrEqual(15);
    }
  }, 1_800_000);
  it('guard 4 (lead): "Sell market intel" exists, and a trip’s whole Intel sells for at most 20% of that trip’s gold', () => {
    for (const r of runs()) {
      expect(r.canSell).toBe(true);
      for (const t of r.trips) expect(t.sellPct!, `h${t.h.toFixed(1)} L${t.level}`).toBeLessThanOrEqual(20);
    }
  }, 1_800_000);
  it('guard 4 (lead): the Intel earned in 40 h buys at most 8 legendary forges, or at most 25 rare Mixer recruits', () => {
    for (const r of runs()) {
      expect(r.forges).toBeLessThanOrEqual(8);
      expect(r.recruits).toBeLessThanOrEqual(25);
    }
  }, 1_800_000);
  it('guard 5 (lead): the Head Office ledger is at most +15% all gold at 40 h, even with every Intel spent at Head Office', () => {
    for (const r of runs()) expect(r.ledgerPct).toBeLessThanOrEqual(15);
  }, 1_800_000);
});

describe.runIf(!L)('the rival ladder (waiting on E9’s rivalLadder engine in v1-build)', () => {
  it.todo('guard 1: a trip’s gold per minute < a frontier raid’s at every frontier D1–D200, every level 1–1,000');
  it.todo('guard 2: Market Share ≤ +100% inclusive by level 1,000; only 10th levels pay; a realistic 40 h player has +10–25% (LONG, 8 seeds)');
  it.todo('guard 3: class 1 in 15–28 h of play, classes 2+ in 20–45 h each; attempted level − matched level ≤ 10 (LONG, 8 seeds)');
  it.todo('guard 3b: first-try wins 85–95% ordinary, 45–70% every 10th level, 35–60% a class’s first level; matched − best ≤ 15 (LONG, 8 seeds)');
  it.todo('guard 4: the pile ≤ max(5 trips’ Intel, the next capped price); a buy or sale every ≤ 15 trips; selling a trip’s Intel ≤ 20% of its gold (LONG, 8 seeds)');
  it.todo('guard 4: Intel earned in 40 h buys ≤ 8 legendary forges and ≤ 25 rare/epic recruits (LONG, 8 seeds)');
  it.todo('guard 5: the Head Office ledger ≤ +50% all gold in total, ≤ +15% by 40 h (fast + LONG)');
  it.todo('gold cap: a trip pays at most 2.5 raid-1 pots (min(1 + L/100, 2.5))');
  it.todo('rival power finite and climbing to level 1,000; ×1.15 at every 10th level, ×1.6 at each classification');
});
