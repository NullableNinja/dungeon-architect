/**
 * Q2 (the lead, for Tommy's early-gold squeeze, 2026-12-28): how long a GO-following player waits for the next training
 * level in the first hour. GO's top pick in the first hour is training (Might/Grit) 30 of 52 reads, so the replay buys
 * the cheapest next core level the moment it is affordable, from the realistic player's own first-hour gold income
 * (every gold-in booking, in play order). Hires are free under the adopted rule, so nothing else competes; the waits are
 * the shortest a GO-follower sees. Trial dents: TUNING.attributeBase / attributeGrowth for the first ranks.
 *
 *   Q2_TRAIN=1 [Q2_BEST_FORWARD=1] [Q2_DEMO=1] [Q2_SEEDS=...] [Q2_TRAIN_MIN=60] \
 *     [Q2_DENTS="36/1.1 24/1.1 36/1.07 24/1.07"] npx vitest run --config tools/sim/vitest.config.ts tools/sim/trainSqueeze.sim.ts
 */
import { describe, it } from 'vitest';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { drive, POLICIES } from './marcus';
import { GOLD_IN } from '../../src/v04/engine/simulate';
import { TUNING } from '../../src/v04/engine/data';
import { CORES } from '../../src/v04/engine/types';

const IN = new Set<string>(GOLD_IN);
const median = (xs: number[]) => { const v = [...xs].sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)]! : NaN; };
const r1 = (x: number) => Math.round(x * 10) / 10;

/** Today's training price (economy.ts attributeCost, economy v2 off) with a dent's base and growth. */
const price = (level: number, rank: number, base: number, growth: number) => (level <= 1 ? 0 : base * growth ** (level - 2) * TUNING.rankCostStep ** (rank - 1));

/** Replay: buy the cheapest next core level whenever the purse covers it; promote when every core is at 10 × rank. */
function replay(income: { m: number; g: number }[], minutes: number, base: number, growth: number) {
  const lv: number[] = CORES.map(() => 1); let rank = 1, purse = 0, longest = 0, bought = 0;
  let last = income[0]?.m ?? 0; // waits count from the first gold (the first raid's), not from minute 0
  const waits: number[] = [];
  for (const e of income) {
    if (e.m > minutes) break;
    purse += e.g;
    for (;;) {
      if (lv.every(l => l >= 10 * rank)) { rank += 1; continue; } // promotion (its own fee, if any, not modelled)
      const i = lv.reduce((b, l, k) => (l < 10 * rank && (b < 0 || price(l + 1, rank, base, growth) < price(lv[b]! + 1, rank, base, growth)) ? k : b), -1);
      const cost = price(lv[i]! + 1, rank, base, growth);
      if (purse < cost) break;
      purse -= cost; lv[i]! += 1; bought += 1;
      const wait = e.m - last; waits.push(wait); longest = Math.max(longest, wait); last = e.m;
    }
  }
  longest = Math.max(longest, minutes - last); // still waiting at the end counts
  return { longest, medianWait: median(waits), bought, rank };
}

describe.skipIf(!env.Q2_TRAIN)('Q2 early training squeeze (GO-follower replay)', () => {
  it('measures', () => {
    const seeds: string[] = (env.Q2_SEEDS ?? 'pace-a pace-b pace-c pace-d pace-e pace-f pace-g pace-h').split(/\s+/);
    const minutes = Number(env.Q2_TRAIN_MIN ?? 60);
    const dents: [number, number][] = String(env.Q2_DENTS ?? '36/1.1 24/1.1 36/1.07 24/1.07').split(/\s+/).map((s: string) => s.split('/').map(Number) as [number, number]);
    const incomes: { m: number; g: number }[][] = seeds.map((seed: string) => {
      const income: { m: number; g: number }[] = [];
      drive(seed, { ...POLICIES.real!.o, activeHours: minutes / 60 + 0.05, onBook: (kind, amount, at) => { if (IN.has(kind) && amount > 0) income.push({ m: at.h * 60, g: amount }); } });
      return income;
    });
    const perMin = incomes.map(inc => [10, 20, 30, 45, 60].map(t => r1(inc.filter(e => e.m >= t - 10 && e.m < t).reduce((s, e) => s + e.g, 0) / 10)));
    console.log(`gold income per minute (10-min windows ending at 10/20/30/45/60 min), median over ${seeds.length} seeds:`,
      [0, 1, 2, 3, 4].map(k => median(perMin.map(p => p[k]!))));
    const rows = dents.map(([base, growth]) => {
      const rs = incomes.map(inc => replay(inc, minutes, base, growth));
      return { dent: `${base}/${growth}`, rank1FullGold: Math.round(CORES.length * Array.from({ length: 9 }, (_, k) => price(k + 2, 1, base, growth)).reduce((a, b) => a + b, 0)),
        longestWaitMin: r1(median(rs.map(r => r.longest))), longestWaitMaxMin: r1(Math.max(...rs.map(r => r.longest))), medianWaitMin: r1(median(rs.map(r => r.medianWait))),
        levelsIn1h: median(rs.map(r => r.bought)), rankAt1h: median(rs.map(r => r.rank)) };
    });
    console.table(rows);
    console.log(JSON.stringify(rows));
  }, 3_600_000);
});
