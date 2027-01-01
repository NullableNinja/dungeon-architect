/**
 * H1 fh-h1-015 (M3, for Q2): the Dungeon Enterprise curve. A model player plays on 1-second ticks: taps every idle
 * business it owns (attention `tapShare` of the time: taps are real work), then spends on the best payback (Revenue
 * per second gained per Revenue spent) among one more level of any business and any supervisor, until nothing pays
 * back within `paybackCapSec`. Reports the curve by minute, when the first supervisor and the first investor offers
 * land, what an 8-hour absence pays, and a second run after restarting with investors (does a familiar business reach
 * its milestones sooner?). Pure and deterministic. Runner: report.test.ts (`npm run sim:enterprise`).
 */
import { BUSINESSES, BUSINESS_ORDER } from '../engine/content';
import { buy, costOf, cycleMs, hire, investorOffer, newEnterprise, perCycle, profitMult, restart, revenuePerSec, settle, tap } from '../engine/enterprise';
import type { EnterpriseState } from '../engine/types';

export const PLAYER = { tickMs: 1000, tapShare: 0.5, paybackCapSec: 3600, buysPerTick: 40 };

/** What a business earns per second for this player: full speed with a supervisor, else as fast as taps allow. */
export function rateOf(s: EnterpriseState, id: string, supervised = s.businesses[id]!.supervisor): number {
  if (s.businesses[id]!.level < 1) return 0;
  const c = cycleMs(s, id), pay = perCycle(s, id);
  return supervised ? pay / (c / 1000) : (PLAYER.tapShare * pay) / (Math.max(c, PLAYER.tickMs) / 1000);
}
const totalRate = (s: EnterpriseState) => BUSINESS_ORDER.reduce((t, id) => t + rateOf(s, id), 0);

/** The purchase with the best payback now, if any is affordable and pays back in time. */
function bestBuy(s: EnterpriseState): { id: string; kind: 'level' | 'supervisor'; cost: number } | null {
  let best: { id: string; kind: 'level' | 'supervisor'; cost: number; score: number } | null = null;
  const base = totalRate(s);
  for (const id of BUSINESS_ORDER) {
    const b = s.businesses[id]!;
    const lv = costOf(id, b.level);
    const up = { ...s, businesses: { ...s.businesses, [id]: { ...b, level: b.level + 1 } } };
    const gainL = totalRate(up) - base;
    const options: { kind: 'level' | 'supervisor'; cost: number; gain: number }[] = [{ kind: 'level', cost: lv, gain: gainL }];
    if (!b.supervisor && b.level > 0) options.push({ kind: 'supervisor', cost: BUSINESSES[id]!.supervisor, gain: rateOf(s, id, true) - rateOf(s, id, false) });
    for (const o of options) {
      if (o.cost > s.revenue || o.gain <= 0) continue;
      const payback = o.cost / o.gain;
      if (payback > PLAYER.paybackCapSec && base > 0) continue;
      const score = -payback;
      if (!best || score > best.score) best = { id, kind: o.kind, cost: o.cost, score };
    }
  }
  return best;
}

/** One tick of the model player at `now`. */
export function playerTick(s: EnterpriseState, now: number): EnterpriseState {
  let t = settle(s, now).state;
  for (const id of BUSINESS_ORDER) t = tap(t, id, now);
  for (let k = 0; k < PLAYER.buysPerTick; k++) {
    const b = bestBuy(t);
    if (!b) break;
    const n = b.kind === 'level' ? buy(t, b.id, 1, now) : hire(t, b.id, now);
    if (n === t) break;
    t = n;
  }
  return t;
}

export interface Mark { min: number; perSec: number; earned: number; owned: number; supervisors: number; levels: number; offer: number; offerMult: number }
const mark = (s: EnterpriseState, min: number): Mark => ({
  min, perSec: totalRate(s), earned: s.earnedRun, owned: BUSINESS_ORDER.filter(id => s.businesses[id]!.level > 0).length,
  supervisors: BUSINESS_ORDER.filter(id => s.businesses[id]!.supervisor).length, levels: BUSINESS_ORDER.reduce((t, id) => t + s.businesses[id]!.level, 0),
  offer: investorOffer(s), offerMult: profitMult({ investors: s.investors + investorOffer(s) }) / profitMult(s),
});

export interface RunReport { marks: Mark[]; firstSupervisorMin: number; offerMin: { first: number; x1_5: number; x2: number }; final: EnterpriseState;
  /** Minute each business was first bought (NaN if never). */
  openedMin: Record<string, number> }
/** Play `minutes` from `start` (a fresh company, or one just restarted). */
export function playRun(minutes: number, start: EnterpriseState = newEnterprise(0), marks = [1, 2, 5, 10, 15, 20, 30, 45, 60, 90, 120, 180, 240]): RunReport {
  let s = start; const t0 = start.lastSettled;
  const out: Mark[] = [];
  let firstSup = NaN, first = NaN, x15 = NaN, x2 = NaN;
  const opened: Record<string, number> = Object.fromEntries(BUSINESS_ORDER.map(id => [id, s.businesses[id]!.level > 0 ? 0 : NaN]));
  for (let sec = 1; sec <= minutes * 60; sec++) {
    s = playerTick(s, t0 + sec * PLAYER.tickMs);
    const min = sec / 60;
    if (Number.isNaN(firstSup) && BUSINESS_ORDER.some(id => s.businesses[id]!.supervisor)) firstSup = min;
    for (const id of BUSINESS_ORDER) if (Number.isNaN(opened[id]!) && s.businesses[id]!.level > 0) opened[id] = min;
    const o = investorOffer(s), m = profitMult({ investors: s.investors + o }) / profitMult(s);
    if (Number.isNaN(first) && o > 0) first = min;
    if (Number.isNaN(x15) && m >= 1.5) x15 = min;
    if (Number.isNaN(x2) && m >= 2) x2 = min;
    if (sec % 60 === 0 && marks.includes(sec / 60)) out.push(mark(s, sec / 60));
  }
  return { marks: out, firstSupervisorMin: firstSup, offerMin: { first, x1_5: x15, x2 }, final: s, openedMin: opened };
}

const fmt = (n: number) => (!Number.isFinite(n) ? '–' : n >= 1e6 ? n.toExponential(2) : n >= 100 ? Math.round(n).toLocaleString('en-US') : n.toFixed(1));
const mins = (n: number) => (Number.isNaN(n) ? 'not reached' : `${n.toFixed(1)} min`);

/** The report: a first run, an 8-hour absence, and a second run after restarting when the offer reaches ×1.5. */
export function enterpriseReport(minutes = 120): string {
  const run = playRun(minutes);
  const table = (r: RunReport) => ['| minute | Revenue/s | earned this run | businesses | supervisors | levels | investor offer (profit ×) |', '|---|---|---|---|---|---|---|',
    ...r.marks.map(m => `| ${m.min} | ${fmt(m.perSec)} | ${fmt(m.earned)} | ${m.owned} | ${m.supervisors} | ${m.levels} | ${m.offer} (×${m.offerMult.toFixed(2)}) |`)].join('\n');
  // Away: from the run's end, 8 hours (capped) at the supervised rate.
  const away = settle(run.final, run.final.lastSettled + 8 * 3600 * 1000);
  // Restart when the offer first reaches ×1.5 (or at the end), then play the same minutes again.
  const restartAt = Number.isNaN(run.offerMin.x1_5) ? minutes : Math.ceil(run.offerMin.x1_5);
  const before = playRun(restartAt, newEnterprise(0), []).final;
  const again = playRun(minutes, restart(before, before.lastSettled));
  const opened = (r: RunReport) => BUSINESS_ORDER.map(id => `${BUSINESSES[id]!.name} ${Number.isNaN(r.openedMin[id]!) ? '–' : r.openedMin[id]!.toFixed(1)}`).join(' · ');
  return [
    `First run (${minutes} min of active play): first supervisor at ${mins(run.firstSupervisorMin)}; first investor offer at ${mins(run.offerMin.first)}; an offer worth ×1.5 at ${mins(run.offerMin.x1_5)}, ×2 at ${mins(run.offerMin.x2)}.`,
    `Businesses opened (minute): ${opened(run)}`,
    '', table(run), '',
    `Away 8 hours after the first run: +${fmt(away.earned)} Revenue (${fmt(revenuePerSec(run.final))}/s supervised${away.capped ? ', capped' : ''}).`,
    '',
    `Second run after restarting at minute ${restartAt} with ${again.final.investors} investors (profit ×${profitMult(again.final).toFixed(2)}): first supervisor at ${mins(again.firstSupervisorMin)}.`,
    `Businesses opened (minute): ${opened(again)}`,
    '', table(again),
  ].join('\n');
}
