import { describe, it } from 'vitest';
import { drive, type DriverResult } from '../../tools/sim/marcus';
import { REAL_PLAYER, simulatePacing } from '../../src/v04/engine/simulate';
import { midFrontier, trial, crewX2, frontierOf } from '../../tools/sim/balance';
import type { CompanyState } from '../../src/v04/engine/company';

/**
 * docs/audits/2026-12-25-v1-readiness-experience.md (v1.0 readiness: Dana, Marcus, Priya on v0.10.6). Report-only.
 * Skipped in the normal suite. Parts (comma list in V1R_PARTS, default all):
 *   buyout  - the realistic player (REAL_PLAYER, rollout respected, Directors seated) with Investor Buyouts at D5/D8/D12/D20
 *             and a ladder, against never selling, to 40 h (R-073 / C5 "a buyout plan beats never selling by 40 h").
 *   late    - frontier win rate, clears per hour and the crew x2 move at the 20 h and 40 h realistic companies (C5).
 *   idle    - the realistic player on 3 x 20 min sessions a day to 40 h of play (the commuter's late game).
 *   idlebook - gold by source in 4 h blocks, continuous against 3 x 20 min a day (first seed, 16 h): what drives the idle runaway.
 *   V1R_PROBES=1 [V1R_PARTS=buyout,late,idle,idlebook] [V1R_SEEDS=pace-a,...] [V1R_HOURS=40] \
 *     npx vitest run tests/audit-probes/v1-readiness-probes.test.ts --silent=false
 * Gameplay code is not changed by this audit.
 */
declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.V1R_PROBES;
const PARTS = (process.env.V1R_PARTS ?? 'buyout,late,idle,idlebook').split(',');
const SEEDS = (process.env.V1R_SEEDS ?? 'pace-a,pace-b,pace-c,pace-d').split(',');
const HOURS = Number(process.env.V1R_HOURS ?? 40);
const RAIDS = Number(process.env.V1R_RAIDS ?? 24);
const log = (label: string, data: unknown) => console.log(`${label}: ${JSON.stringify(data)}`);
const median = (xs: number[]) => { const v = xs.filter(Number.isFinite).sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)]! : NaN; };

function summary(name: string, runs: DriverResult[]) {
  const at = (h: number) => runs.map(r => r.bestByHour[h - 1] ?? r.bestByHour.at(-1) ?? 0);
  const cur = (h: number) => runs.map(r => r.deepestByHour[h - 1] ?? r.deepestByHour.at(-1) ?? 0);
  const fr = (h0: number, h1: number) => {
    let raids = 0, wins = 0;
    for (const r of runs) for (const b of r.hours.slice(h0, h1)) { raids += b.frontierRaids; wins += b.frontierWins; }
    return raids ? Math.round((1000 * wins) / raids) / 10 : NaN;
  };
  return {
    policy: name,
    best10: at(10), best20: at(20), best30: at(30), best40: at(HOURS),
    current40: cur(HOURS),
    medianBest: { h10: median(at(10)), h20: median(at(20)), h30: median(at(30)), h40: median(at(HOURS)) },
    buyouts: runs.map(r => r.buyouts.map(b => `${b.h.toFixed(1)}h@D${b.at}+${b.shares}`)),
    frontierWin: { h8_12: fr(8, 12), h18_20: fr(18, 20), h30_40: fr(30, 40) },
    rank: runs.map(r => r.final.rank), shares: runs.map(r => r.final.shares),
    gold: runs.map(r => Number(r.final.gold.toPrecision(3))), souls: runs.map(r => Math.round(r.final.souls)), bones: runs.map(r => Math.round(r.final.bones)),
  };
}

describe.skipIf(!ON)('v1 readiness probes', () => {
  it.skipIf(!PARTS.includes('buyout'))('buyout plans against never selling (realistic player)', () => {
    const plans: [string, { buyoutAt?: number; buyoutPlan?: number[] }][] = [
      ['never', {}], ['buyout@5', { buyoutAt: 5 }], ['buyout@8', { buyoutAt: 8 }], ['buyout@12', { buyoutAt: 12 }],
      ['buyout@20', { buyoutAt: 20 }], ['ladder 8/15/25', { buyoutPlan: [8, 15, 25, 40] }],
    ];
    for (const [name, o] of plans) {
      const t = Date.now();
      const runs = SEEDS.map(seed => drive(seed, { sim: { ...REAL_PLAYER }, activeHours: HOURS, ...o }));
      log(`V1R-B ${name} (${((Date.now() - t) / 1000).toFixed(0)} s)`, summary(name, runs));
    }
  }, 14_400_000);

  it.skipIf(!PARTS.includes('idle'))('realistic idle player (3 x 20 min a day)', () => {
    const runs = SEEDS.map(seed => drive(seed, { sim: { ...REAL_PLAYER }, activeHours: HOURS, schedule: { sessionMin: 20, perDay: 3 } }));
    log('V1R-I real-idle', { ...summary('real-idle', runs), realDays: runs.map(r => Math.round(r.realDays)) });
  }, 14_400_000);

  it.skipIf(!PARTS.includes('idlebook'))('where the idle player gold comes from (per 4 h block, first seed)', () => {
    for (const [name, schedule] of [['continuous', undefined], ['idle 3x20', { sessionMin: 20, perDay: 3 }]] as const) {
      const r = drive(SEEDS[0]!, { sim: { ...REAL_PLAYER }, activeHours: Math.min(HOURS, 16), schedule });
      const blocks: Record<string, Record<string, number>> = {};
      r.hours.forEach((h, i) => { const k = `h${Math.floor(i / 4) * 4}-${Math.floor(i / 4) * 4 + 4}`; blocks[k] ??= {}; for (const [kind, v] of Object.entries(h.gold)) if (v > 0) blocks[k]![kind] = Number(((blocks[k]![kind] ?? 0) + v).toPrecision(3)); });
      log(`V1R-G ${name}`, { blocks, frontierByHour: r.hours.map(h => h.frontier), realDays: Math.round(r.realDays) });
    }
  }, 14_400_000);

  it.skipIf(!PARTS.includes('late'))('late game: frontier win rate and crew x2 at 20 h and 40 h', () => {
    for (const h of [20, HOURS]) {
      const rows = SEEDS.map(seed => {
        const c: CompanyState = simulatePacing(seed, h, { ...REAL_PLAYER }).company;
        const n = frontierOf(c);
        const base = trial(c, RAIDS, n);
        const x2 = trial(c, RAIDS, n, crewX2);
        return { seed, frontier: n, rank: c.rank, base, x2, move: Math.round((x2 - base) * 10) / 10 };
      });
      log(`V1R-L ${h}h`, { rows, medianMove: median(rows.map(r => r.move)), medianBase: median(rows.map(r => r.base)) });
    }
    // The D8 and D20 mid-frontier companies (doc 43 C5 names D8 and D20).
    for (const n of [8, 20]) {
      const rows = SEEDS.map(seed => {
        const c = midFrontier(seed, n);
        if (!c) return { seed, n, missing: true };
        const base = trial(c, RAIDS, n);
        const x2 = trial(c, RAIDS, n, crewX2);
        return { seed, n, base, x2, move: Math.round((x2 - base) * 10) / 10 };
      });
      log(`V1R-L D${n} mid-frontier`, rows);
    }
  }, 14_400_000);
});
