/**
 * v1 Competitor Analysis (docs/54 §8): the study on the SHIPPED engine (src/v04/engine/siteVisit.ts), played under Auto
 * exactly as the screen plays it, with the screen's own pacing (siteVisitData.ts PACE) for the minutes. Replaces the
 * proposal model's numbers (tools/sim/proposals/siteVisit.ts) as the guard. Deterministic.
 */
import { newCompany, type CompanyState } from '../../src/v04/engine/company';
import { newDungeon } from '../../src/v04/engine/dungeon';
import { RAID, raidPot } from '../../src/v04/engine/data05';
import { groupBeats } from '../../src/v04/ui/beats';
import type { SiteVisitDept } from '../../src/v04/engine/siteVisitCore';
import { VISIT, beginVisit, chooseOffer, dayBattle, fixedKind, paceSeconds, playOut, reportOf, autoStep, rerollOffer, type SiteVisitState } from '../../src/v04/engine/siteVisit';
import { MERGERS, visitCard } from '../../src/v04/engine/siteVisitData';
import { recruitHero } from '../../src/v04/engine/siteVisitAgents';
import { createRng } from '../../src/engine/rng';
import { autoScore } from '../../src/v04/engine/siteVisit';
import { pickAppearance } from '../../src/v04/engine/appearances';
import { CLASS_IDS, type ClassId } from '../../src/v04/engine/types';

export interface VisitRun { cls: ClassId; day: number; bosses: number; fixedElites: number; level: number; fights: number; picks: number; re: number; secs: Record<1 | 2 | 4, number>;
  /** v2 P7: the build on day 30 (or when the visit ended, if earlier), and whether it filed a Merger by then. */
  cards: string[]; merger: boolean;
  /** v2 P9 (docs/58 §9.1): the Intel the visit pays (with new stars, as a fresh department files them) and without the stars. */
  intel: number; intelNoStars: number }
/** v2 P7: a pick policy for the study (Auto's own when absent): the index to keep, or a reroll. */
export type PickPolicy = (v: SiteVisitState) => number | 'reroll';
/** A company at the unlock point (3 wins in Dungeon 4), with a chosen seniority and chapter for the contractor. */
export function siteCompany(seed: string, opts: { seniority?: number; chapter?: number; tree?: SiteVisitDept['tree'] } = {}): CompanyState {
  const c = newCompany(seed);
  const done = [1, 2, 3].map(n => ({ ...(n === 1 ? c.dungeons[0]! : newDungeon(c.seed, n, 0)), cleared: true }));
  const days = opts.seniority ? 15 * (opts.seniority * (opts.seniority + 1)) / 2 : 0;
  return { ...c, dungeons: [...done, { ...newDungeon(c.seed, 4, 0), raidsWon: 3 }],
    siteVisits: { vouchers: 3, nextAt: null, started: 0, filed: 0, chapters: opts.chapter ?? 1, best: {}, agents: days ? { card: { days, best: 0 } } : {}, intel: 0, ...(opts.tree ? { tree: opts.tree } : {}) } };
}
/** One visit under Auto; the screen's time at 1×, 2× and 4× from the events it played. */
export function runVisit(seed: string, cls: ClassId, opts: { seniority?: number; chapter?: number; pick?: PickPolicy; field?: boolean; tree?: SiteVisitDept['tree'] } = {}): VisitRun {
  // v2 P8 (docs/58 §16 risk 3): as a Field Agent (perk from their personality, the Slime Intern as Chaperone), unless field is false.
  const hero = { card: opts.seniority ? 'card' : `card-${cls}`, cls, name: 'Agent', look: pickAppearance(cls, seed) };
  const base = siteCompany(seed, opts);
  let c = beginVisit(opts.field === false ? base : recruitHero(base, { ...hero, card: hero.card }, 0).company, hero, 0, { chapter: opts.chapter });
  const ev = { days: 0, fixedIntros: 0, beats: 0, fights: 0, picks: 0, choices: 0, events: 0 };
  let guard = 0;
  let at30: string[] | null = null;
  while (c.siteVisit && c.siteVisit.stage !== 'over' && guard++ < 20_000) {
    const before: SiteVisitState = c.siteVisit;
    if (before.day >= VISIT.days && !at30) at30 = Object.keys(before.owned);
    if (opts.pick && before.stage === 'pick') { const a = opts.pick(before); c = a === 'reroll' ? rerollOffer(c) : chooseOffer(c, a, true); }
    else c = autoStep(c);
    const v = c.siteVisit!;
    if (before.stage === 'morning') { ev.days += 1; const k = fixedKind(before.day); if (k === 'elite' || k === 'boss') ev.fixedIntros += 1; }
    if (before.stage === 'roll') {
      const b = dayBattle(v);
      if (b) { ev.fights += 1; ev.beats += groupBeats(b.events).length; } else if (v.last?.kind !== 'start') ev.events += 1;
    }
    if (before.stage === 'pick' && v.tally.picks > before.tally.picks) ev.picks += 1;
    if (before.stage === 'event' || before.stage === 'door') ev.choices += 1;
  }
  const v = c.siteVisit!;
  const r = reportOf(c, 0);
  const cards = (at30 ?? Object.keys(v.owned)).filter(id => !visitCard(id)?.hidden || visitCard(id)?.merger || visitCard(id)?.group === 'pact');
  return { cls, day: r.day, bosses: v.tally.bosses, fixedElites: v.tally.fixedElites, level: v.level, fights: v.tally.fights, picks: v.tally.picks, re: v.tally.re,
    secs: { 1: paceSeconds(ev, 1), 2: paceSeconds(ev, 2), 4: paceSeconds(ev, 4) }, cards, merger: cards.some(id => !!visitCard(id)?.merger),
    intel: r.intelPoints ?? 0, intelNoStars: Math.round((r.intelPoints ?? 0) - (r.intelFrom?.stars ?? 0) * (1 + (r.intelFrom?.bonusPct ?? 0) / 100)) };
}
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const pctl = (xs: number[], p: number) => { const v = [...xs].sort((a, b) => a - b); return v[Math.min(v.length - 1, Math.floor(p * v.length))] ?? NaN; };
const r2 = (x: number) => Math.round(x * 100) / 100;
export interface StudyRow {
  label: string; runs: number; p10: number; median: number; p90: number; pass10: number; pass20: number; boss30: number; boss60: number; reach45: number;
  meanLevel: number; meanFights: number; meanPicks: number; meanRe: number; /** The paid claim (C2: capped at VISIT.reCap a visit). */ meanReCapped: number; capHit: number; minutes: Record<1 | 2 | 4, number>; rePerMin: Record<1 | 2 | 4, number>;
  byClass: Record<string, number>;
  /** v2 P7 (docs/58 §14.3): the share of CEO wins whose build held each card (the top ones), and Merger builds' CEO rate. */
  cardShare: Record<string, number>; mergerBuilds: number; mergerWin: number;
  /** v2 P9: mean Intel a visit, with and without first-time dossier stars. */
  meanIntel: number; meanIntelNoStars: number;
}
export function study(label: string, seeds: number, opts: { seniority?: number; chapter?: number; pick?: PickPolicy; field?: boolean; tree?: SiteVisitDept['tree'] } = {}): StudyRow {
  const runs: VisitRun[] = [];
  for (const cls of CLASS_IDS) for (let i = 0; i < seeds; i++) runs.push(runVisit(`sv-${i}`, cls, opts));
  const share = (f: (r: VisitRun) => boolean) => r2(100 * runs.filter(f).length / runs.length);
  const minutes = { 1: r2(mean(runs.map(r => r.secs[1])) / 60), 2: r2(mean(runs.map(r => r.secs[2])) / 60), 4: r2(mean(runs.map(r => r.secs[4])) / 60) };
  const reRaw = mean(runs.map(r => r.re)), re = mean(runs.map(r => Math.min(VISIT.reCap, r.re)));
  return {
    label, runs: runs.length, p10: pctl(runs.map(r => r.day), 0.1), median: pctl(runs.map(r => r.day), 0.5), p90: pctl(runs.map(r => r.day), 0.9),
    pass10: share(r => r.fixedElites >= 1), pass20: share(r => r.fixedElites >= 2), boss30: share(r => r.bosses >= 1), boss60: share(r => r.bosses >= 2), reach45: share(r => r.day >= 45),
    meanLevel: r2(mean(runs.map(r => r.level))), meanFights: r2(mean(runs.map(r => r.fights))), meanPicks: r2(mean(runs.map(r => r.picks))), meanRe: r2(reRaw), meanReCapped: r2(re), capHit: share(r => r.re > VISIT.reCap),
    minutes, rePerMin: { 1: r2(re / minutes[1]), 2: r2(re / minutes[2]), 4: r2(re / minutes[4]) },
    byClass: Object.fromEntries(CLASS_IDS.map(cls => [cls, share(r => r.cls === cls && r.bosses >= 1) * CLASS_IDS.length])),
    meanIntel: r2(mean(runs.map(r => r.intel))), meanIntelNoStars: r2(mean(runs.map(r => r.intelNoStars))),
    ...cardStats(runs),
  };
}
function cardStats(runs: VisitRun[]): Pick<StudyRow, 'cardShare' | 'mergerBuilds' | 'mergerWin'> {
  const wins = runs.filter(r => r.bosses >= 1);
  const count = new Map<string, number>();
  for (const r of wins) for (const id of new Set(r.cards)) count.set(id, (count.get(id) ?? 0) + 1);
  const top = [...count.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 12);
  const merged = runs.filter(r => r.merger);
  return { cardShare: Object.fromEntries(top.map(([id, n]) => [id, r2(100 * n / Math.max(1, wins.length))])), mergerBuilds: r2(100 * merged.length / runs.length),
    mergerWin: r2(100 * merged.filter(r => r.bosses >= 1).length / Math.max(1, merged.length)) };
}
/** v2 P7 (docs/58 §14.3): a random build: every pick uniformly one of the three cards on the table, never a reroll. */
export const randomPick: PickPolicy = v => Math.floor(createRng(v.seed, `sim-random:${v.day}:${v.offerN}:${v.picks.length}`).nextFloat() * Math.max(1, v.offer?.length ?? 1));
/**
 * v2 P7: a Merger build: Auto's own scores, plus a plan: file a Merger the moment it is offered, push the first active
 * that has a Merger towards evolution, and take its catalyst.
 */
export const mergerPick: PickPolicy = v => {
  const hand = v.offer ?? [];
  const m = hand.findIndex(id => !!visitCard(id)?.merger);
  if (m >= 0) return m;
  const bases = MERGERS.map(k => k.merger!).filter(k => v.owned[k.active] !== undefined).sort((a, b) => (v.owned[b.active] ?? 0) - (v.owned[a.active] ?? 0));
  const plan = bases[0];
  const score = (id: string) => autoScore(v, id) + (plan ? (id === plan.active ? 40 : id === plan.catalyst && !v.owned[id] ? 35 : 0) : MERGERS.some(k => k.merger!.active === id) ? 15 : 0);
  let best = 0;
  hand.forEach((id, i) => { if (score(id) > score(hand[best]!)) best = i; });
  if (hand.length && score(hand[best]!) < 40 && v.rerolls > 0) return 'reroll';
  return best;
};
/** A main-game raid at the frontier in the same unit (doc 54 §8): raid slot 4, 70% wins, 5 min at 1×, 2.5 at 2×, 1.25 at 4×. */
export function mainRaid(n = 10, winPct = 70) {
  const pot = raidPot(n, 4, false) / raidPot(n, 1, false);
  const per = winPct / 100 * pot * (1 + RAID.heroGoldPct / 100) + (1 - winPct / 100) * pot * RAID.consolationPct / 100;
  return { rePerRaid: r2(per), rePerMin: { 1: r2(per / RAID.raidMinutesTarget), 2: r2(per / (RAID.raidMinutesTarget / 2)), 4: r2(per / 1.25) } };
}
export { playOut };
