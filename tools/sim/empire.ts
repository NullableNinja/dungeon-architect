/**
 * Package C (docs/proposals/pkg-C/PROPOSAL.md §2.3): the doc 44 guards, re-ruled for the idle empire, computed from
 * driver runs (tools/sim/marcus.ts `drive`). Pure: every number comes from the runs; nothing here changes a rule.
 *
 * Players (`POLICIES` in marcus.ts): "continuous" plays 40 h straight, "idle" 3 × 20 min a day (35 real days), each
 * with roaming crews (the realistic player) and dedicated crews (every open dungeon keeps a full crew). Sellers sell the
 * company when the offer at least doubles what they hold.
 */
import type { DriverResult } from './marcus';
import { longFromRuns, type LongResult } from './balance';

const r1 = (x: number) => Math.round(x * 10) / 10;
const median = (xs: number[]) => { const v = [...xs].filter(Number.isFinite).sort((a, b) => a - b); if (!v.length) return NaN; const m = Math.floor(v.length / 2); return v.length % 2 ? v[m]! : (v[m - 1]! + v[m]!) / 2; };

export interface SaleLine { h: number; at: number; offer: number; held: number }
export interface SaleBook { h: number; payback: number | null; back: number | null }
export interface PolicyGuards extends LongResult {
  /** Share of the idle layer's income (supervisor / branch takings) not spent back on it, 8–20 h, pooled over seeds (%). */
  export820: number;
  /** The idle layer's share of all gold earned, 8–20 h (%). */
  idleShare820: number;
  /** Sellers: first sale, worst income payback and back-to-depth before 75 h (hours), number of sales. */
  sales: { seed: string; first: SaleLine | null; worstPayback: number | null; worstBack: number | null; count: number }[];
  /** Median minutes between performance reviews in 8–40 h, per seed (NaN when the run files none). */
  reviewMinutes: number[];
}

const GOLD_IN = ['pot', 'consolation', 'tickets', 'memos', 'supervisor', 'sales', 'daily'] as const;
type Run = { seed: string; r: DriverResult };

export function policyGuards(policy: string, runs: Run[], hours = 40): PolicyGuards {
  const sorted = [...runs].sort((a, b) => a.seed.localeCompare(b.seed));
  const base = longFromRuns(policy, sorted.map(x => x.seed), sorted.map(x => x.r), hours);
  let takings = 0, back = 0, all = 0;
  for (const { r } of sorted) for (const h of r.hours.slice(8, 20)) {
    takings += h.gold.supervisor ?? 0; back += h.gold.supervisors ?? 0;
    for (const k of GOLD_IN) all += h.gold[k] ?? 0;
  }
  const sales = sorted.map(({ seed, r }) => {
    const books = ((r as DriverResult & { saleBooks?: SaleBook[] }).saleBooks ?? []).filter(s => s.h < 75);
    const worst = (k: 'payback' | 'back') => (books.length ? Math.max(...books.map(s => s[k] ?? Infinity)) : null);
    const b = r.buyouts[0];
    return { seed, first: b ? { h: r1(b.h), at: b.at, offer: b.shares, held: b.totalShares } : null, worstPayback: worst('payback'), worstBack: worst('back'), count: r.buyouts.length };
  });
  const reviewMinutes = sorted.map(({ r }) => {
    const at = r.timeline.filter(e => e.kind === 'review' && e.h >= 8 && e.h <= 40).map(e => e.h);
    const gaps = at.slice(1).map((h, i) => (h - at[i]!) * 60);
    return gaps.length ? r1(median(gaps)) : NaN;
  });
  return { ...base, export820: takings ? r1(100 * (1 - back / takings)) : NaN, idleShare820: all ? r1((100 * takings) / all) : NaN, sales, reviewMinutes };
}

export type GuardSet = Record<string, PolicyGuards>;
export function empireGuards(runs: Map<string, Run[]>, hours = 40): GuardSet {
  return Object.fromEntries([...runs].sort(([a], [b]) => a.localeCompare(b)).map(([p, rs]) => [p, policyGuards(p, rs, hours)]));
}

export interface GuardRow { guard: string; players: string; value: string; pass: boolean }
const fmt = (x: number | null | undefined, d = 1) => (x === null || x === undefined || !Number.isFinite(x) ? '–' : String(Math.round(x * 10 ** d) / 10 ** d));
/** Policy names: real[-idle][-dedicated][-<variant>]; one continuous / idle pair per tail. Sellers are reported apart. */
export function pairsOf(g: GuardSet): [string, string, string][] {
  const tails = new Set<string>();
  for (const name of Object.keys(g)) if (!name.includes('sell')) tails.add(name.replace(/^real(-idle)?/, ''));
  return [...tails].sort().map(tail => [`real${tail}`, `real-idle${tail}`, tail.replace(/^-/, '') || 'roaming']);
}
export function guardRows(g: GuardSet): GuardRow[] {
  const rows: GuardRow[] = [];
  for (const [cont, idle, label] of pairsOf(g)) {
    const c = g[cont], i = g[idle];
    if (c) {
      rows.push({ guard: 'frontier win at 30–40 h ≤ 80% (continuous)', players: label, value: `${fmt(c.frontierWin3040)}%`, pass: c.frontierWin3040 <= 80 });
      rows.push({ guard: 'clears/h 30–40 h ≤ 1.2× the 8–12 h rate', players: label, value: `${fmt(c.ratio, 2)}×`, pass: c.ratio <= 1.2 });
      rows.push({ guard: 'doc 41 metric: frontier win at 10–12 h in 55–70%', players: label, value: `${fmt(c.frontierWin1012)}%`, pass: c.frontierWin1012 >= 55 && c.frontierWin1012 <= 70 });
      rows.push({ guard: 'added: idle layer reaches the crew at 8–20 h ≥ 50% (continuous)', players: label, value: `${fmt(c.export820)}% (idle layer ${fmt(c.idleShare820)}% of gold)`, pass: c.export820 >= 50 });
    }
    if (i) {
      rows.push({ guard: 'idle frontier win at 30–40 h ≤ 80%', players: label, value: `${fmt(i.frontierWin3040)}%`, pass: i.frontierWin3040 <= 80 });
      if (c) rows.push({ guard: 'idle depth at 40 h ≤ 1.5× continuous', players: label, value: `D${fmt(i.bestMedian.h40)} ÷ D${fmt(c.bestMedian.h40)} = ${fmt(i.bestMedian.h40 / c.bestMedian.h40, 2)}×`, pass: i.bestMedian.h40 <= 1.5 * c.bestMedian.h40 });
      rows.push({ guard: 'idle gold < 10¹² by day 35, ≥ 30 real days', players: label, value: `peak ${Math.max(...i.peakGoldDay35).toExponential(1)}; ${Math.min(...i.realDays)} days`, pass: i.peakGoldDay35.every(x => x < 1e12) && Math.min(...i.realDays) >= 30 });
      rows.push({ guard: 'added: idle layer reaches the crew at 8–20 h ≥ 50% (idle)', players: label, value: `${fmt(i.export820)}% (idle layer ${fmt(i.idleShare820)}% of gold)`, pass: i.export820 >= 50 });
    }
    for (const p of [c, i]) if (p && p.reviewMinutes.some(Number.isFinite)) rows.push({ guard: 'added: median minutes between reviews at 8–40 h in 20–40', players: `${label}, ${p === c ? 'continuous' : 'idle'}`, value: p.reviewMinutes.map(x => fmt(x)).join(' / '), pass: p.reviewMinutes.every(x => !Number.isFinite(x) || (x >= 20 && x <= 40)) });
  }
  for (const [name, p] of Object.entries(g)) if (name.includes('sell')) {
    const first = p.sales.map(s => s.first);
    rows.push({ guard: 'added: first-sale value ≥ 50 partners', players: name, value: first.map(f => (f ? `+${f.offer} at D${f.at} (${f.h} h)` : '–')).join(' / '), pass: first.every(f => !!f && f.offer >= 50) });
    rows.push({ guard: 'added: worst seller payback before 75 h ≤ 1.0 h', players: name, value: p.sales.map(s => fmt(s.worstPayback, 2)).join(' / '), pass: p.sales.every(s => s.worstPayback !== null && s.worstPayback <= 1) });
    rows.push({ guard: 'added: seller frontier win at 30–40 h ≤ 90%', players: name, value: `${fmt(p.frontierWin3040)}%`, pass: p.frontierWin3040 <= 90 });
  }
  return rows;
}

export function empireTable(g: GuardSet): string {
  const lines = ['| Guard | Players | Value | Pass |', '|---|---|---|---|'];
  for (const r of guardRows(g)) lines.push(`| ${r.guard} | ${r.players} | ${r.value} | ${r.pass ? 'yes' : '**no**'} |`);
  lines.push('', '| Policy | Best depth 10 / 20 / 30 / 40 h | Frontier win 8–12 / 30–40 h | Clears/h 8–12 → 30–40 | Peak gold by day 35 |', '|---|---|---|---|---|');
  for (const [name, p] of Object.entries(g)) lines.push(`| ${name} | D${p.bestMedian.h10} / D${p.bestMedian.h20} / D${p.bestMedian.h30} / D${p.bestMedian.h40} | ${p.frontierWin812}% / ${p.frontierWin3040}% | ${p.rate812} → ${p.rate3040} (${p.ratio}×) | ${Math.max(...p.peakGoldDay35).toExponential(1)} |`);
  return lines.join('\n');
}
