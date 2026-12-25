/**
 * PROPOSAL MODEL ONLY (docs/58_COMPETITOR_ANALYSIS_V2.md §14): the v2 campaign, meta and pay guards for Competitor
 * Analysis. Nothing here is shipped or imported by the game. It wraps the v1 model (`siteVisit.ts`, which drives the REAL
 * battle engine) and adds only the v2 knobs: eight rival chapters with their own small stat leanings, the Intelligence
 * Division's stat share, the expense-claim cap and Intel income. Deterministic: every visit comes from its seed.
 *
 * What it does NOT model (docs/58 §14.4): the 77-card pool, Mergers, sets, banish, the 80-event library, Field Kit gear
 * beyond its stat share, agent perks and the Chaperone. Those are the P7-P9 simulator work in the phase plan.
 */
import { mainRaid, playVisit, VISIT, type Policy, type VisitResult } from './siteVisit';
import { CLASS_IDS, type ClassId } from '../../../src/v04/engine/types';

// ---------------------------------------------------------------- the v2 tuning (docs/58)
export const V2 = {
  /** Campaign difficulty per chapter (replaces v1's x1.4 and +1 monster tier per chapter, docs/58 §3.3). */
  chapterStep: 1.08,
  /** The monster tier rises one step every this many chapters (v1: every chapter). */
  tierEvery: 4,
  /**
   * The share of stats a player is expected to carry into chapter k (seniority + Intelligence Division + Field Kit),
   * in % of base stats: metaAt(k) = min(metaCap, metaPerChapter x (k - 1)). The cap is the whole tree, seniority 10 and
   * a full Field Kit (docs/58 §9.4): +30% seniority, +15% Intelligence Division, +15% Field Kit.
   */
  metaPerChapter: 7, metaCap: 60,
  /** The expense claim (gold) is capped per visit (docs/58 §10.2); Overtime days past the cap pay Intel instead. */
  reCap: 1.25,
  /** Intel per visit: per day survived, per elite, per CEO beaten, per Overtime milestone (every 10 days past 30). */
  intelPerDay: 1, intelElite: 6, intelBoss: 25, intelMilestone: 10,
  /** The Intelligence Division tree's total price (docs/58 §9.2): 24 nodes. */
  treeCost: 2400,
};

/** The eight rivals (docs/58 §2). Each leans one way so a chapter feels different; the leanings are small on purpose. */
export const RIVALS = [
  { id: 'brimstone', chapter: 1, tune: {} },
  { id: 'undertow', chapter: 2, tune: { enemyHp: 1.05, enemyHit: 1.55 * 0.96 } },
  { id: 'ossuary', chapter: 3, tune: { elite: { hp: 2.6, hit: 1.15 } } },
  { id: 'gildmaw', chapter: 4, tune: { boss: { hp: 6.4, hit: 1.4 } } },
  { id: 'slagworks', chapter: 5, tune: { enemyHit: 1.55 * 1.05, enemyHp: 0.95 } },
  { id: 'spire', chapter: 6, tune: { ambush: { hp: 2.4, hit: 1.2 } } },
  { id: 'pandemonium', chapter: 7, tune: { dayGrowth: 1.054 } },
  { id: 'holdings', chapter: 8, tune: { boss: { hp: 6.6, hit: 1.5 }, elite: { hp: 2.6, hit: 1.25 } } },
] as const;

const BASE = JSON.parse(JSON.stringify(VISIT)) as typeof VISIT;
function withTune<T>(tune: Record<string, unknown>, endlessTo: number, f: () => T): T {
  Object.assign(VISIT, JSON.parse(JSON.stringify(BASE)), tune, { endlessTo });
  try { return f(); } finally { Object.assign(VISIT, JSON.parse(JSON.stringify(BASE))); }
}

export const metaAt = (chapter: number) => Math.min(V2.metaCap, V2.metaPerChapter * (chapter - 1));
/** The v2 campaign policy for a chapter: v2 scale and tier, and the meta share expressed as v1 seniority (3% a level). */
export function campaignPolicy(chapter: number, metaPct: number): Policy {
  return { pick: 'greedy', seniority: metaPct / VISIT.seniorityPct, chapter, chapterScale: V2.chapterStep ** (chapter - 1), tierOffset: Math.floor((chapter - 1) / V2.tierEvery) };
}
export function intelOf(r: VisitResult): number {
  const milestones = Math.max(0, Math.floor((r.day - 30) / 10));
  return Math.min(r.day, 30) * V2.intelPerDay + Math.max(0, r.day - 30) * V2.intelPerDay + r.elitesBeaten * V2.intelElite + r.bosses * V2.intelBoss + milestones * V2.intelMilestone;
}

const r2 = (x: number) => Math.round(x * 100) / 100;
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const pctl = (xs: number[], p: number) => { const v = [...xs].sort((a, b) => a - b); return v[Math.min(v.length - 1, Math.floor(p * v.length))]!; };
export interface V2Row {
  label: string; rival: string; chapter: number; metaPct: number; runs: number; median: number; p90: number; pass10: number; pass20: number; beatCeo: number; reach45: number; reach60: number; reach90: number;
  reRaw: number; reCapped: number; min1x: number; min4x: number; rePerMin1x: number; rePerMin4x: number; intel: number; byClass: Record<string, number>; classSpread: number;
}
export function v2Study(label: string, rivalIdx: number, metaPct: number, seeds: number, endlessTo = 60, classes: readonly ClassId[] = CLASS_IDS): V2Row {
  const rival = RIVALS[rivalIdx]!;
  const pol = campaignPolicy(rival.chapter, metaPct);
  const runs = withTune(rival.tune, endlessTo, () => classes.flatMap(cls => Array.from({ length: seeds }, (_, i) => playVisit(`v2-${rival.id}-${i}`, cls, pol))));
  const days = runs.map(r => r.day);
  const share = (f: (r: VisitResult) => boolean) => r2(100 * runs.filter(f).length / runs.length);
  const reRaw = mean(runs.map(r => r.re)), reCapped = mean(runs.map(r => Math.min(V2.reCap, r.re)));
  const min1 = mean(runs.map(r => r.secs1x)) / 60, min4 = mean(runs.map(r => r.secs4x)) / 60;
  const byClass: Record<string, number> = {};
  for (const cls of classes) { const rs = runs.filter(r => r.cls === cls); byClass[cls] = r2(100 * rs.filter(r => r.bosses >= 1).length / rs.length); }
  const cv = Object.values(byClass);
  return { label, rival: rival.id, chapter: rival.chapter, metaPct, runs: runs.length, median: pctl(days, 0.5), p90: pctl(days, 0.9),
    pass10: share(r => r.day > 10), pass20: share(r => r.day > 20), beatCeo: share(r => r.bosses >= 1), reach45: share(r => r.day >= 45), reach60: share(r => r.bosses >= 2), reach90: share(r => r.bosses >= 3),
    reRaw: r2(reRaw), reCapped: r2(reCapped), min1x: r2(min1), min4x: r2(min4), rePerMin1x: r2(reCapped / min1), rePerMin4x: r2(reCapped / min4), intel: r2(mean(runs.map(intelOf))), byClass, classSpread: r2(Math.max(...cv) - Math.min(...cv)) };
}
export { mainRaid };
