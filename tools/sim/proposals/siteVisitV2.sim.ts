// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { expect, it } from 'vitest';
import { playVisit } from './siteVisit';
import { campaignPolicy, mainRaid, metaAt, RIVALS, V2, v2Study, type V2Row } from './siteVisitV2';

/**
 * PROPOSAL (docs/58_COMPETITOR_ANALYSIS_V2.md §14): the v2 campaign curve, meta ceiling and pay guards on the real battle
 * engine. Skipped unless SITE_VISIT_V2=1:
 *   SITE_VISIT_V2=1 [SITE_VISIT_SEEDS=40] [SITE_VISIT_OUT=docs/proposals/adventurer-mode-v2/sim] \
 *     npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/siteVisitV2.sim.ts
 * SITE_VISIT_V2_TUNE='{"chapterStep":1.15}' merges into V2 for tuning passes.
 */
const SEEDS = Number(env.SITE_VISIT_SEEDS ?? 40);
const OUT = env.SITE_VISIT_OUT ?? 'tools/sim/out/site-visit-v2';

it('a v2 campaign visit replays byte for byte from its seed', () => {
  const pol = campaignPolicy(5, metaAt(5));
  expect(JSON.stringify(playVisit('det-v2', 'mage', pol))).toBe(JSON.stringify(playVisit('det-v2', 'mage', pol)));
});

it.skipIf(!env.SITE_VISIT_V2)('site visit v2 study', () => {
  mkdirSync(OUT, { recursive: true });
  if (env.SITE_VISIT_V2_TUNE) Object.assign(V2, JSON.parse(env.SITE_VISIT_V2_TUNE));
  const rows: V2Row[] = [];
  // 1. The campaign curve: each rival at the meta a player is expected to carry in (first tries).
  for (let i = 0; i < RIVALS.length; i++) rows.push(v2Study(`ch${i + 1} ${RIVALS[i]!.id}, expected meta`, i, metaAt(i + 1), SEEDS));
  // 2. The ceiling: the whole meta (tree, seniority 10, Field Kit) on the first and the last rival.
  rows.push(v2Study('ch1 brimstone, full meta', 0, V2.metaCap, SEEDS));
  rows.push(v2Study('ch8 holdings, full meta', 7, V2.metaCap, SEEDS));
  // 3. Overtime and the personal-best board: chapter 1 with the full meta, endless to day 90.
  rows.push(v2Study('ch1 brimstone, full meta, Overtime to day 90', 0, V2.metaCap, SEEDS, 90));
  const raid = mainRaid(10);
  const intel = rows.slice(0, RIVALS.length).map(r => r.intel);
  const visitsToTree = Math.round(V2.treeCost / (intel.reduce((a, b) => a + b, 0) / intel.length));
  const out = { v2: V2, rivals: RIVALS, seeds: SEEDS, rows, mainRaid: raid, visitsToTree };
  writeFileSync(`${OUT}/study.json`, `${JSON.stringify(out, null, 1)}\n`);
  for (const r of rows) console.log(`${r.label}: meta ${r.metaPct}% med ${r.median} p90 ${r.p90} d10 ${r.pass10}% d20 ${r.pass20}% CEO ${r.beatCeo}% d45 ${r.reach45}% d60 ${r.reach60}% d90 ${r.reach90}% RE ${r.reRaw}->${r.reCapped} min ${r.min1x}/${r.min4x} RE/min ${r.rePerMin1x}/${r.rePerMin4x} intel ${r.intel} spread ${r.classSpread}`);
  console.log('main raid', JSON.stringify(raid), 'visits to finish the tree', visitsToTree);
  // The guards the v2 proposal must meet (docs/58 §14.2).
  for (const r of rows) { expect(r.rePerMin1x).toBeLessThanOrEqual(raid.rePerMin1x); expect(r.rePerMin4x).toBeLessThanOrEqual(raid.rePerMin4x); }
}, 3_600_000);
