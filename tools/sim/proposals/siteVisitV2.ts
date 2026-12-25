/** Doc 58 §14 proposal study and reporting. No game code imports this module. */
import { CLASS_IDS, type ClassId } from '../../../src/v04/engine/types';
import { mainRaid, VISIT, type Policy } from './siteVisit';
import { playV2Visit, type V2Options, type V2Result } from './siteVisitV2Run';
import { CONTRACT_TERMS, termIntelMultiplier, type ContractTerm } from './siteVisitV2Agents';
import { choiceValue, V2_EVENTS } from './siteVisitV2Events';
import type { PickPolicy } from './siteVisitV2Cards';
import { TREE_COST } from '../../../src/v04/engine/siteVisitMeta';

export { playV2Visit };
export type { V2Options, V2Result };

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
  /** The Intelligence Division tree's total price as shipped (siteVisitMeta.ts TREE_COST: doc 58's 24 nodes × 0.785, 2,935). */
  treeCost: TREE_COST,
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

export const metaAt = (chapter: number) => Math.min(V2.metaCap, V2.metaPerChapter * (chapter - 1));
/** The v2 campaign policy for a chapter: v2 scale and tier, and the meta share expressed as v1 seniority (3% a level). */
export function campaignPolicy(chapter: number, metaPct: number): Policy {
  return { pick: 'greedy', seniority: metaPct / VISIT.seniorityPct, chapter, chapterScale: V2.chapterStep ** (chapter - 1), tierOffset: Math.floor((chapter - 1) / V2.tierEvery) };
}
export function intelOf(result: V2Result): number { return result.intel; }

const r2 = (x: number) => Math.round(x * 100) / 100;
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const pctl = (xs: number[], p: number) => { const v = [...xs].sort((a, b) => a - b); return v[Math.min(v.length - 1, Math.floor(p * v.length))]!; };
export interface V2Row {
  label: string; rival: string; chapter: number; metaPct: number; runs: number; median: number; p90: number; pass10: number; pass20: number; beatCeo: number; reach45: number; reach60: number; reach90: number;
  reRaw: number; reCapped: number; min1x: number; min4x: number; rePerMin1x: number; rePerMin4x: number; intel: number; byClass: Record<string, number>; classSpread: number; mergerVisits: number; winnerCardShare: Record<string, number>;
}
export function v2Study(label: string, rivalIdx: number, metaPct: number, seeds: number, endlessTo = 60, classes: readonly ClassId[] = CLASS_IDS): V2Row {
  const rival = RIVALS[rivalIdx]!;
  const runs = sampleVisits(rivalIdx, metaPct, seeds, { maxDay: endlessTo }, classes);
  const days = runs.map(r => r.day);
  const share = (f: (r: V2Result) => boolean) => r2(100 * runs.filter(f).length / runs.length);
  const reRaw = mean(runs.map(r => r.reRaw)), reCapped = mean(runs.map(r => r.re));
  const min1 = mean(runs.map(r => r.secs1x)) / 60, min4 = mean(runs.map(r => r.secs4x)) / 60;
  const byClass: Record<string, number> = {};
  for (const cls of classes) { const rs = runs.filter(r => r.cls === cls); byClass[cls] = r2(100 * rs.filter(r => r.bosses >= 1).length / rs.length); }
  const cv = Object.values(byClass);
  return { label, rival: rival.id, chapter: rival.chapter, metaPct, runs: runs.length, median: pctl(days, 0.5), p90: pctl(days, 0.9),
    pass10: share(r => r.day > 10), pass20: share(r => r.day > 20), beatCeo: share(r => r.bosses >= 1), reach45: share(r => r.day >= 45), reach60: share(r => r.bosses >= 2), reach90: share(r => r.bosses >= 3),
    reRaw: r2(reRaw), reCapped: r2(reCapped), min1x: r2(min1), min4x: r2(min4), rePerMin1x: r2(reCapped / min1), rePerMin4x: r2(reCapped / min4), intel: r2(mean(runs.map(intelOf))), byClass, classSpread: r2(Math.max(...cv) - Math.min(...cv)), mergerVisits: share(run => run.mergers > 0),
    winnerCardShare: winnerCardShare(runs) };
}
export function sampleVisits(rivalIdx: number, metaPct: number, seeds: number, options: Partial<V2Options> = {}, classes: readonly ClassId[] = CLASS_IDS): V2Result[] {
  const rival = RIVALS[rivalIdx]!;
  return classes.flatMap(cls => Array.from({ length: seeds }, (_, index) => playV2Visit(`v2-${rival.id}-${index}`, cls, {
    rival, metaPct, chapterStep: V2.chapterStep, tierEvery: V2.tierEvery, rewards: V2, ...options,
  })));
}

export function winnerCardShare(runs: readonly V2Result[]): Record<string, number> {
  const winners = runs.filter(result => result.bosses > 0);
  const counts = new Map<string, number>();
  for (const winner of winners) for (const card of winner.ceoBuild) counts.set(card, (counts.get(card) ?? 0) + 1);
  return Object.fromEntries([...counts].map(([card, count]) => [card, r2(count * 100 / winners.length)] as const)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])));
}

export const ceoRate = (runs: readonly V2Result[]) => r2(100 * runs.filter(run => run.bosses > 0).length / runs.length);

export function evaluateBuilds(seeds: number) {
  const policyVisit = (policy: PickPolicy) => RIVALS.flatMap((_, index) => sampleVisits(index, metaAt(index + 1), seeds,
    { policy, maxDay: 30, mergerClearance: true }));
  const random = policyVisit('random');
  const merger = policyVisit('merger');
  const matched = merger.flatMap((run, index) => run.firstMergerDay && run.firstMergerDay < 30 ? [[run, random[index]!] as const] : []);
  const mergerRate = matched.length ? ceoRate(matched.map(([run]) => run)) : 0;
  const randomRate = matched.length ? ceoRate(matched.map(([, run]) => run)) : 0;
  return { runsEach: random.length, random: randomRate, merger: mergerRate, delta: r2(mergerRate - randomRate),
    actualMergerVisits: matched.length, actualRandomMergerVisits: random.filter(run => run.firstMergerDay !== null && run.firstMergerDay < 30).length,
    strategy: { merger: ceoRate(merger), random: ceoRate(random), delta: r2(ceoRate(merger) - ceoRate(random)) },
    concentration: winnerCardShare(merger) };
}

export function evaluateTerms(seeds: number, idx = 3) {
  const options = { maxDay: 30, termsUnlocked: true } as const;
  const meta = metaAt(idx + 1);
  const reference = sampleVisits(idx, meta, seeds, options);
  const baseline = ceoRate(reference);
  const summarize = (terms: readonly ContractTerm[]) => {
    const runs = sampleVisits(idx, meta, seeds, { ...options, terms });
    const rate = ceoRate(runs);
    return { terms, baseline, rate, delta: r2(rate - baseline), intelMultiplier: termIntelMultiplier(terms),
      realizedIntel: r2(mean(runs.map(run => run.intel))), referenceIntel: r2(mean(reference.map(run => run.intel))) };
  };
  return CONTRACT_TERMS.map(term => summarize([term]));
}

export function evaluateEvents() {
  const options = V2_EVENTS.flatMap(event => event.choices.filter(choice => !choice.pact).map(choice => {
    // Sample full/partial HP, retail/discounted supplies and supported odds boosts. Walk past is 0 in all cases.
    const points = [0, 25, 50, 75, 100].flatMap(missing => [0.5, 1].flatMap(price => [0, 10, 20].map(odds => choiceValue(choice, missing, price, odds))));
    return { event: event.id, choice: choice.id, min: Math.min(...points), max: Math.max(...points) };
  }));
  const maxDeviation = Math.max(...options.map(point => Math.max(-point.min, point.max)));
  return { choices: options.length, maxDeviation, outside: options.filter(point => point.min < -0.03 || point.max > 0.03) };
}

export function evaluateMeta(chapters: readonly V2Row[]) {
  const averageIntel = mean(chapters.map(row => row.intel));
  const intelPerChapter = averageIntel * 4;
  const fieldOpsNodes = intelPerChapter / 150;
  return { averageIntel: r2(averageIntel), intelPerChapter: r2(intelPerChapter), fieldOpsNodes: r2(fieldOpsNodes),
    fieldOpsPct: r2(fieldOpsNodes * 3), expectedSeniorityPct: 3, estimatedPct: r2(fieldOpsNodes * 3 + 3), visitsToTree: Math.round(V2.treeCost / averageIntel) };
}

export { mainRaid };
