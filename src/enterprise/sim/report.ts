/**
 * Q2 (M3): the Dungeon Enterprise economy report, the tables the lead and H1 tune against. Pure and deterministic.
 * Runner: src/enterprise/sim/report.test.ts (`npm run sim:enterprise`, or ENTERPRISE_SIM=1 npx vitest run src/enterprise/sim).
 */
import { ENTERPRISE, autoRate, businessIds, businessName, cycleAt, def, formatRevenue, freshEnterprise, investorOffer, levelsPrice, settleAway, type EnterpriseState } from './economy';
/** Every Revenue amount in the report goes through the one formatter. */
const fmt = formatRevenue;
const supervised = (s: EnterpriseState) => businessIds().filter(id => s.ops[id]!.auto).length;
const autoRateOf = (s: EnterpriseState) => autoRate(s);
import { ACTIVE, play, playLoop, playLoops, restartPays, totalRate, type LoopResult, type PlayerStyle, type RestartRule } from './player';

const min = (s: number | null) => (s === null ? '—' : (s / 60).toFixed(s < 600 ? 1 : 0));
const table = (head: string[], rows: (string | number)[][]) =>
  [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map(r => `| ${r.join(' | ')} |`)].join('\n');

export function constantsLine(): string {
  const e = ENTERPRISE;
  return `openingCash ${e.openingCash}, growth ${e.growth}, milestones ×${e.milestoneMult} at ${e.milestones.slice(0, 6).join('/')}…, speed-ups at ${e.speedups.join('/')}, partner +${e.partnerBonus * 100}%, `
    + `offline ${e.offlineRate * 100}% up to ${e.offlineCapHours} h, investors: first at ${fmt(e.investorAt)} earned, ${e.investorScale}×(earned/(at×mult^${e.offerScale}))^${e.investorPower}, +${e.investorPct}% each`;
}

/** Loops in a row: when each restart is accepted, and what it brings. */
export function loopTable(loops: LoopResult[]): string {
  return table(['Run', 'Restart at (min)', 'First offer (min)', 'Investors gained', 'Profits before → after', 'Earned this run', 'Revenue/s at restart'],
    loops.map((l, i) => [i + 1, min(l.paysAt), min(l.firstOfferAt), l.investorsGained, `×${l.multBefore.toFixed(1)} → ×${l.multAfter.toFixed(1)}`, fmt(l.end.earned), fmt(totalRate(l.end, ACTIVE))]));
}
/** Revenue per second and Revenue earned at checkpoints in a run. */
export function curveTable(l: LoopResult): string {
  return table(['Minute', 'Revenue/s', 'Earned this run', 'Cash'], l.curve.map(c => [c.t / 60, fmt(c.rate), fmt(c.earned), fmt(c.cash)]));
}
/** When each business opened and its supervisor was hired. */
export function automationTable(runs: LoopResult[], labels = runs.map((_, i) => i + 1)): string {
  return table(['Business', ...runs.flatMap((_, i) => [`Run ${labels[i]}: opened (min)`, `Run ${labels[i]}: supervisor (min)`])],
    businessIds().map(id => [businessName(id), ...runs.flatMap(r => [min(r.events[`open:${id}`] ?? (id === businessIds()[0] ? 0 : null)), min(r.events[`supervisor:${id}`] ?? null)])]));
}
/** Level prices (the price of that one level) and the supervisor, per business. */
export function priceTable(levels = [1, 10, 25, 50, 100, 200]): string {
  return table(['Business', 'Batch (s)', ...levels.map(l => `Level ${l}`), 'Supervisor'],
    businessIds().map(id => [businessName(id), def(id).cycle, ...levels.map(l => fmt(levelsPrice(id, l - 1, l))), fmt(def(id).supervisor)]));
}
/** Offline earnings after time away: what it adds against the run so far, and against the same time played actively. */
export function offlineTable(s: EnterpriseState, p: PlayerStyle = ACTIVE): string {
  const away = [15 * 60, 3600, 4 * 3600, 8 * 3600, 24 * 3600];
  return table(['Away', 'Earned while away', 'Counted', '× this run so far', 'Same time played actively'],
    away.map(t => {
      const a = settleAway(s, t), played = play(s, Math.min(t, 3600), p).earned - s.earned;
      return [t >= 3600 ? `${t / 3600} h` : `${t / 60} min`, fmt(a.earned), `${(a.countedSeconds / 3600).toFixed(2)} h${a.capped ? ' (cap)' : ''}`,
        `×${(a.earned / Math.max(1, s.earned)).toFixed(2)}`, t <= 3600 ? fmt(played) : '(over an hour: not simulated)'];
    }));
}
/** Player styles × restart rules: when run 1's restart is accepted and how run 2 compares. */
export function styleTable(styles: Record<string, PlayerStyle>, rules: RestartRule[] = ['double', 'pays']): string {
  const rows: (string | number)[][] = [];
  for (const [name, p] of Object.entries(styles)) for (const rule of rules) {
    const loops = playLoops(3, p, { checkEvery: 60, maxSeconds: 4 * 3600, rule });
    rows.push([name, `${p.attention} s`, rule, ...[0, 1, 2].map(i => min(loops[i]?.paysAt ?? null))]);
  }
  return table(['Player', 'Looks every', 'Accepts when', 'Run 1 (min)', 'Run 2 (min)', 'Run 3 (min)'], rows);
}

export interface EnterpriseReport { loops: LoopResult[]; text: string }
export function enterpriseReport(opts: { loops?: number } = {}): EnterpriseReport {
  const loops = playLoops(opts.loops ?? 8, ACTIVE, { checkEvery: 60, maxSeconds: 4 * 3600, rule: 'double' });
  const run1 = loops[0]!;
  // The company at 30 minutes into run 1, for the offline table (supervisors hired, still building).
  const at30 = play(freshEnterprise(), 1800, ACTIVE);
  const pays1 = playLoop(freshEnterprise(), ACTIVE, { checkEvery: 60, maxSeconds: 4 * 3600, rule: 'pays' });
  const text = [
    `Dungeon Enterprise economy (M3) · business names are PROVISIONAL (PoC names) · active player looks every ${ACTIVE.attention} s · restart when the offer doubles profits`,
    constantsLine(),
    '', '**Runs in a row**', loopTable(loops),
    '', `**Run 1 revenue curve** (restart pays by the 30-minute comparison at ${min(pays1.paysAt)} min)`, curveTable(run1),
    '', '**Opening and automation** (runs 1, 4 and 8)', automationTable([loops[0]!, loops[3] ?? loops[0]!, loops.at(-1)!], [1, loops[3] ? 4 : 1, loops.length]),
    '', '**Prices**', priceTable(),
    '', `**Offline, 30 min into run 1** (${supervised(at30)} supervisors, ${fmt(totalRate(at30, ACTIVE))}/s active, ${fmt(autoRateOf(at30))}/s supervised)`, offlineTable(at30),
    '', `**Offline, at run 1's restart** (${supervised(run1.end)} supervisors, ${fmt(totalRate(run1.end, ACTIVE))}/s active, ${fmt(autoRateOf(run1.end))}/s supervised)`, offlineTable(run1.end),
    '', '**Player styles**', styleTable({ attentive: { ...ACTIVE, attention: 2 }, active: ACTIVE, casual: { ...ACTIVE, attention: 6 }, idle: { ...ACTIVE, attention: 15 } }),
  ].join('\n');
  return { loops, text };
}

/** Sanity helpers the tests read. */
export const firstCycle = (id: string) => cycleAt(id, 1);
export const offerNow = (s: EnterpriseState) => investorOffer(s);
export { restartPays };
