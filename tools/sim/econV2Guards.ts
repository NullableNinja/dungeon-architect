/**
 * Q2 (docs/78): the economy v2 (option C) wave 2 guard metrics, reduced from E1b's per-dungeon measuring runs
 * (tools/sim/proposals/economy-v2/econv2.ts `measure`). One reducer serves the report (econV2Guards.sim.ts) and the
 * LONG_GUARDS tests (tests/econv2-guard.test.ts), so a guard and its report can never disagree.
 *
 * Targets (Tommy's asks 2026-12-26; doc 70 §3.3 and §4; the economy designer's and the lead's rulings the same day):
 *   smoke  frontier win at 8–12 h, roaming and dedicated, pooled: 75–92%
 *   wall   never-seller frontier win at 30–40 h: 45–70%; the 2× seller at 30–40 h: ≤ 80%
 *   pace   clears per hour at 30–40 h ≤ 1.2× the 8–12 h rate (median of seeds)
 *   G1     gold a raid in Dn pays (its own raids' takings ÷ raids) sits in Dn's band, D1–D13 (median of seeds); the
 *          lead anchored a dungeon's magnitude on its raid pot (2026-12-26)
 *   G5     every booking and balance finite, every run
 *   G6     idle depth at 40 h is 0.8–1.5× continuous; idle peak gold, in magnitudes of the dungeon it reached, is at
 *          most 4 decades over the continuous player's (each dungeon is ×10–×1,000 under option C, so a raw ratio
 *          mostly measures depth); the raw ratio is reported too
 *   G7     the 2× seller's first sale by 12 h, worth ≥ +100%, every seed
 */
import type { Measure } from './proposals/economy-v2/econv2';
import { decades } from '../../src/v04/engine/progression';

/** Tommy's bands as decades [lo, hi): D1 hundreds–thousands, D2 10K–100K, D3 millions, D4 billions, D5 trillions, … */
export const BANDS: Record<number, [number, number]> = { 1: [2, 4], 2: [4, 5], 3: [6, 9], 4: [9, 12], 5: [12, 15] };
for (let n = 6; n <= 13; n++) BANDS[n] = [3 * n - 3, 3 * n];

export const TARGETS = {
  // Lead ruling 2026-12-28: under the adopted best-forward design (Q2_BEST_FORWARD=1 or =engine in the sim) the smoke floor is 70%
  // (best forward's frontier win, today's economy, 8 seeds × 40 h: 73% median). Today's rules keep 75%.
  smoke: [(globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.Q2_BEST_FORWARD ? 70 : 75, 92] as const, wall: [45, 70] as const, sellerWallMax: 80, paceMax: 1.2,
  idleDepth: [0.8, 1.5] as const, idlePeakTimes: 1e4, firstSaleH: 12, firstSaleGainPct: 100,
};

const median = (xs: number[]) => { const v = xs.filter(Number.isFinite).sort((a, b) => a - b); if (!v.length) return NaN; const m = v.length >> 1; return v.length % 2 ? v[m]! : (v[m - 1]! + v[m]!) / 2; };
const r1 = (x: number) => Math.round(x * 10) / 10;
export function windowWin(runs: Measure[], from: number, to: number): number {
  let w = 0, n = 0;
  for (const r of runs) for (const h of r.hourly.slice(from, to)) { w += h.fw; n += h.fr; }
  return n ? r1((100 * w) / n) : NaN;
}
const clearsIn = (r: Measure, a: number, b: number) => Object.values(r.firstClear).filter(h => h >= a && h < b).length;
const bestAt = (r: Measure, h: number) => r.bestByHour[h - 1] ?? r.bestByHour.at(-1) ?? 0;

export interface IncomeRow { n: number; seeds: number; minutes: number; perMin: number; perRaid: number; log10: number; band: [number, number] | null; inBand: boolean | null; win: number }
/** Per frontier dungeon: median minutes there, median income per minute while there, and its decade against the band. */
export function incomeRows(runs: Measure[], maxN = 13): IncomeRow[] {
  const out: IncomeRow[] = [];
  for (let n = 1; n <= maxN; n++) {
    const rows = runs.map(r => r.rows.find(x => x.n === n)).filter(x => x && x.clear !== null && Number.isFinite(x.enter)) as Measure['rows'];
    if (rows.length < Math.ceil(runs.length / 2)) break;
    const minutes = median(rows.map(x => (x.clear! - x.enter) * 60));
    const perMin = median(rows.map(x => (x.raidIn + x.supIn + x.otherIn) / Math.max(1, (x.clear! - x.enter) * 60)));
    let w = 0, t = 0; for (const x of rows) { w += x.frontierWins; t += x.frontierRaids; }
    const perRaid = median(rows.filter(x => x.ownRaids > 0).map(x => x.ownRaidGold / x.ownRaids));
    const band = BANDS[n] ?? null, log10 = Math.log10(perRaid);
    out.push({ n, seeds: rows.length, minutes: Math.round(minutes), perMin, perRaid, log10: Math.round(log10 * 100) / 100, band, inBand: band ? log10 >= band[0] && log10 < band[1] : null, win: t ? r1((100 * w) / t) : NaN });
  }
  return out;
}

export interface GuardReport {
  variant: string;
  smoke: { roaming: number; dedicated: number; pooled: number; pass: boolean };
  wall: { roaming: number; dedicated: number; seller: number; pass: boolean };
  pace: { rate812: number; rate3040: number; ratio: number; pass: boolean };
  income: { rows: IncomeRow[]; pass: boolean };
  finite: { runs: number; pass: boolean };
  idle: { depthIdle: number; depthCont: number; ratio: number; peakIdle: number; peakCont: number; rawTimes: number; overMagIdle: number; overMagCont: number; pass: boolean } | null;
  firstSale: { perSeed: { seed: string; h: number | null; at: number | null; gainPct: number | null }[]; pass: boolean } | null;
  bestDepth: Record<'h10' | 'h20' | 'h30' | 'h40', number>;
  pass: boolean;
}

/** Reduce one variant's runs (any players; picked by `player`). `sharePct` is the partner bonus in force for G7. */
export function guardReport(variant: string, all: Measure[], sharePct: number): GuardReport {
  const of = (p: string) => all.filter(r => r.variant === variant && r.player === p);
  const roam = of('roaming'), ded = of('dedicated'), sell = of('roaming-seller2x'), idle = of('roaming-idle');
  const T = TARGETS;
  const smokeR = windowWin(roam, 8, 12), smokeD = windowWin(ded, 8, 12), pooled = windowWin([...roam, ...ded], 8, 12);
  const smoke = { roaming: smokeR, dedicated: smokeD, pooled, pass: [smokeR, smokeD].every(x => x >= T.smoke[0] && x <= T.smoke[1]) };
  const wallR = windowWin(roam, 30, 40), wallD = windowWin(ded, 30, 40), wallS = windowWin(sell, 30, 40);
  const wall = { roaming: wallR, dedicated: wallD, seller: wallS, pass: [wallR, wallD].every(x => x >= T.wall[0] && x <= T.wall[1]) && !(wallS > T.sellerWallMax) };
  const rate812 = median(roam.map(r => clearsIn(r, 8, 12) / 4)), rate3040 = median(roam.map(r => clearsIn(r, 30, 40) / 10));
  const ratio = rate812 ? Math.round((rate3040 / rate812) * 100) / 100 : NaN;
  const pace = { rate812, rate3040, ratio, pass: ratio <= T.paceMax };
  const rows = incomeRows(roam);
  const income = { rows, pass: rows.length >= 5 && rows.every(x => x.inBand !== false) };
  const finiteRuns = of('roaming').concat(ded, sell, idle);
  const finite = { runs: finiteRuns.length, pass: finiteRuns.every(r => r.allFinite) };
  let idleR: GuardReport['idle'] = null;
  if (idle.length) {
    const seeds = new Set(idle.map(r => r.seed)), cont = roam.filter(r => seeds.has(r.seed));
    const depthIdle = median(idle.map(r => bestAt(r, 40))), depthCont = median(cont.map(r => bestAt(r, 40)));
    const peakIdle = Math.max(...idle.map(r => r.peakGoldDay35)), peakCont = Math.max(...cont.map(r => r.peakGold));
    const ratioI = Math.round((100 * depthIdle) / depthCont) / 100;
    // Peak gold over the magnitude of the dungeon reached, in decades (idle: day 35's peak; continuous: the run's).
    const overMagIdle = Math.round((Math.log10(peakIdle) - decades(Math.floor(depthIdle))) * 100) / 100;
    const overMagCont = Math.round((Math.log10(peakCont) - decades(Math.floor(depthCont))) * 100) / 100;
    idleR = { depthIdle, depthCont, ratio: ratioI, peakIdle, peakCont, rawTimes: Number((peakIdle / peakCont).toPrecision(2)), overMagIdle, overMagCont,
      pass: ratioI >= T.idleDepth[0] && ratioI <= T.idleDepth[1] && overMagIdle - overMagCont <= Math.log10(T.idlePeakTimes) };
  }
  let firstSale: GuardReport['firstSale'] = null;
  if (sell.length) {
    const perSeed = sell.map(r => { const s = r.buyout.sales[0]; return { seed: r.seed, h: s ? r1(s.h) : null, at: s?.at ?? null, gainPct: s ? Math.round(s.shares * sharePct) : null }; });
    firstSale = { perSeed, pass: perSeed.every(s => s.h !== null && s.h <= T.firstSaleH && (s.gainPct ?? 0) >= T.firstSaleGainPct) };
  }
  const bestDepth = { h10: median(roam.map(r => bestAt(r, 10))), h20: median(roam.map(r => bestAt(r, 20))), h30: median(roam.map(r => bestAt(r, 30))), h40: median(roam.map(r => bestAt(r, 40))) };
  const pass = smoke.pass && wall.pass && pace.pass && income.pass && finite.pass && (idleR?.pass ?? true) && (firstSale?.pass ?? true);
  return { variant, smoke, wall, pace, income, finite, idle: idleR, firstSale, bestDepth, pass };
}
