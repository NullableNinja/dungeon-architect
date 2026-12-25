// @ts-ignore -- The browser tsconfig deliberately excludes Node types.
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore -- The browser tsconfig deliberately excludes Node types.
import { env } from 'node:process';
import { expect, it } from 'vitest';
import { mainRaid, randomPick, study, type PickPolicy, type StudyRow } from '../siteVisit';
import { RIVALS } from '../../../src/v04/engine/siteVisitRivals';
import { TREE_COST } from '../../../src/v04/engine/siteVisitMeta';
import { visitCard } from '../../../src/v04/engine/siteVisitData';
import { SKILLS } from '../../../src/v04/engine/skills';
import { greedyPick, leanPick, parseLean, planActivePick, planPick, softmaxPick } from './siteVisitV2AutoPick';

/**
 * ChatGPT queue item 25 (docs/63 §2), taken over by Claude: the Auto-pick policies on the shipped engine. Report:
 * docs/proposals/competitor-autopick/AUTOPICK_STUDY.md.
 *   AUTOPICK_STUDY=1 AUTOPICK_POLICIES=ship,greedy,sm8,set10-sm10,k:l15_t10_a30,random [AUTOPICK_FULL=1] [SITE_VISIT_SEEDS=240] \
 *     npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/siteVisitV2AutoPick.sim.ts
 * A policy name: `ship` (the engine's own autoPick, no override), `greedy` (the P7–P11 rule re-implemented),
 * `random` (each pick one of three), `smT` (softmax at temperature T), `setB-smT` (set lean B per owned member, then
 * softmax T; `setB` alone is greedy on the leaned scores), `planS-D…` / `paS-A…` (a per-visit plan), and the general
 * `k:` form (siteVisitV2AutoPick.ts `parseLean`: s plan set, a plan active, d plan department, l set lean, t softmax
 * temperature, o off-plan active penalty, j per-visit taste, e deeper-not-wider; e.g. `k:l15_t10_a30`). The screen row
 * is chapter 1's first visit (the guard's row); AUTOPICK_FULL adds every chapter at its expected meta, Seniority 10 and
 * the full meta (the P9 rows).
 * Study-only nerfs (in-process, nothing ships): AUTOPICK_EVERY='{"chain_lightning":4}' (a skill's cadence, set after the
 * raid reference is measured) and AUTOPICK_NERF='{"blood_donation":[6]}' (a card's passive values, line by line).
 * AUTOPICK_DIAG=1: per card, its share of all builds and of CEO wins, and the CEO rate with and without it.
 */
const SEEDS = Number(env.SITE_VISIT_SEEDS ?? 60);
// AUTOPICK_EVERY='{"chain_lightning":4}': a study-only cadence for an active (the nerf candidate), set on the shared
// skill table after the raid reference is measured (in-process only; nothing ships).
const RAID = mainRaid(10);
for (const [id, every] of Object.entries(JSON.parse(env.AUTOPICK_EVERY ?? '{}') as Record<string, number>)) (SKILLS as Record<string, { every: number }>)[id]!.every = every;
// AUTOPICK_NERF='{"blood_donation":[6]}': a study-only nerf, per card, of each passive line's value or pct (in-process only).
for (const [id, vals] of Object.entries(JSON.parse(env.AUTOPICK_NERF ?? '{}') as Record<string, (number | null)[]>)) {
  const c = visitCard(id) as { passive?: Record<string, unknown>[] } | undefined;
  vals.forEach((x, i) => { const p = c?.passive?.[i]; if (p && x !== null) { if ('value' in p) p.value = x; else p.pct = x; } });
}
const OUT = env.SITE_VISIT_OUT ?? 'tools/sim/out/site-visit';
const FULL = { fo: 6, an: 6, lo: 6, li: 6 } as const;
const metaSeniority = (chapter: number) => Math.min(10, Math.round(7 * (chapter - 1) / 3));
const spread = (r: StudyRow) => Math.round((Math.max(...Object.values(r.byClass)) - Math.min(...Object.values(r.byClass))) * 100) / 100;
export function policyOf(name: string): PickPolicy | undefined {
  if (name === 'ship') return undefined;
  if (name === 'greedy') return greedyPick;
  if (name === 'random') return randomPick;
  const lean = parseLean(name);
  if (lean) return leanPick(lean);
  const p = /^plan(\d+)-(\d+)(?:-l(\d+))?(?:-sm(\d+))?$/.exec(name); // planS-D[-lL][-smT]
  const pa = /^pa(\d+)-(\d+)(?:-l(\d+))?(?:-d(\d+))?$/.exec(name); // paS-A[-lL][-dD]: plan by set and active
  if (pa) return planActivePick(Number(pa[1]), Number(pa[2]), Number(pa[3] ?? 0), Number(pa[4] ?? 0));
  if (p) return planPick(Number(p[1]), Number(p[2]), Number(p[3] ?? 0), Number(p[4] ?? 0));
  const m = /^(?:set(\d+(?:\.\d+)?))?-?(?:sm(\d+(?:\.\d+)?))?$/.exec(name);
  if (!m) throw new Error(`unknown policy ${name}`);
  return softmaxPick(Number(m[2] ?? 0), Number(m[1] ?? 0));
}
const top = (r: StudyRow) => Object.entries(r.cardShare).sort((a, b) => b[1] - a[1]).slice(0, 4);

it.skipIf(!env.AUTOPICK_STUDY)('Competitor Analysis Auto-pick policies (shipped engine)', () => {
  mkdirSync(OUT, { recursive: true });
  const raid = RAID;
  const out: Record<string, unknown> = {};
  for (const name of (env.AUTOPICK_POLICIES ?? 'ship').split(',')) {
    const pick = policyOf(name);
    const t0 = Date.now();
    const first = study(`${name}: chapter 1 first visit`, SEEDS, { pick });
    const rows = [first];
    if (env.AUTOPICK_FULL) {
      rows.push(...RIVALS.slice(1).map(r => study(`${name}: chapter ${r.chapter} (seniority ${metaSeniority(r.chapter)})`, SEEDS, { pick, chapter: r.chapter, seniority: metaSeniority(r.chapter) || undefined })));
      rows.push(study(`${name}: seniority 10`, SEEDS, { pick, seniority: 10 }));
      rows.push(study(`${name}: chapter 1 full meta`, SEEDS, { pick, seniority: 10, tree: FULL }));
      rows.push(study(`${name}: chapter 8 full meta`, SEEDS, { pick, chapter: 8, seniority: 10, tree: FULL }));
    }
    const campaign = rows.slice(0, env.AUTOPICK_FULL ? 8 : 1);
    const intel = Math.round(campaign.reduce((t, r) => t + r.meanIntel, 0) / campaign.length * 10) / 10;
    const g = {
      topCardShare: Math.max(...Object.values(first.cardShare)), top: top(first), firstVisitCeo: first.boss30, classSpread: spread(first), byClass: first.byClass,
      chapterCeo: campaign.map(r => r.boss30), perRivalSpread: campaign.map(spread),
      rePerMin: rows.map(r => r.rePerMin), raidRePerMin: raid.rePerMin, rePerMinBelowRaid: rows.every(r => ([1, 2, 4] as const).every(s => r.rePerMin[s] < raid.rePerMin[s])),
      maxClaim: Math.max(...rows.map(r => r.meanReCapped)), intelPerVisit: intel, visitsForTree: Math.round(TREE_COST / intel * 10) / 10,
      fullMetaCh1: rows.find(r => r.label.includes('chapter 1 full'))?.boss30, fullMetaCh8: rows.find(r => r.label.includes('chapter 8 full'))?.boss30,
      chapterTopShare: campaign.map(r => Math.max(...Object.values(r.cardShare))), minutes: first.minutes, mins: ((Date.now() - t0) / 60000).toFixed(1),
    };
    out[name] = { guards: g, rows };
    console.log(name, JSON.stringify(g));
  }
  writeFileSync(`${OUT}/autopick-${(env.AUTOPICK_POLICIES ?? 'ship').replace(/[^a-z0-9.,-]/gi, '')}${env.AUTOPICK_FULL ? '-full' : ''}.json`, `${JSON.stringify({ seeds: SEEDS, out }, null, 1)}\n`);
  expect(true).toBe(true);
}, 14_400_000);

// AUTOPICK_DIAG=1: per card, its share of all builds and of CEO-winning builds, and the build's size (distinct cards).
it.skipIf(!env.AUTOPICK_DIAG)('Competitor Analysis Auto-pick diagnostics', async () => {
  const { runVisit } = await import('../siteVisit');
  const { CLASS_IDS } = await import('../../../src/v04/engine/types');
  for (const name of (env.AUTOPICK_POLICIES ?? 'ship').split(',')) {
    const pick = policyOf(name);
    const runs = CLASS_IDS.flatMap(cls => Array.from({ length: SEEDS }, (_, i) => runVisit(`sv-${i}`, cls, { pick })));
    const wins = runs.filter(r => r.bosses >= 1);
    const count = (rs: typeof runs) => { const m = new Map<string, number>(); for (const r of rs) for (const id of new Set(r.cards)) m.set(id, (m.get(id) ?? 0) + 1); return m; };
    const all = count(runs), won = count(wins);
    const rows = [...all.keys()].map(id => ({ id, all: Math.round(100 * all.get(id)! / runs.length), won: Math.round(100 * (won.get(id) ?? 0) / Math.max(1, wins.length)),
      winWith: Math.round(100 * (won.get(id) ?? 0) / all.get(id)!), winWithout: Math.round(100 * (wins.length - (won.get(id) ?? 0)) / Math.max(1, runs.length - all.get(id)!)) })).sort((a, b) => b.won - a.won).slice(0, 15);
    const size = runs.reduce((t, r) => t + new Set(r.cards).size, 0) / runs.length;
    console.log(name, JSON.stringify({ runs: runs.length, wins: wins.length, distinct: Math.round(size * 10) / 10, picks: Math.round(runs.reduce((t, r) => t + r.picks, 0) / runs.length * 10) / 10, rows }));
  }
  expect(true).toBe(true);
}, 14_400_000);
