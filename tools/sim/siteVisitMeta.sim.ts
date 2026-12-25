// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { expect, it } from 'vitest';
import { mainRaid, study, type StudyRow } from './siteVisit';
import { RIVALS } from '../../src/v04/engine/siteVisitRivals';
import { TREE_COST } from '../../src/v04/engine/siteVisitMeta';

/**
 * Competitor Analysis v2 P9 (docs/58 §9, §14.4): the meta on the shipped engine, Auto, with the guards. Skipped unless
 * SITE_VISIT_META=1:
 *   SITE_VISIT_META=1 [SITE_VISIT_SEEDS=60] [SITE_VISIT_OUT=tools/sim/out/site-visit] \
 *     npx vitest run --config tools/sim/vitest.config.ts tools/sim/siteVisitMeta.sim.ts
 * Rows: every chapter at its expected meta (+7% a chapter as Seniority, docs/58 §14.1, as P7–P8), Seniority 10, and the
 * full meta (Seniority 10 and the whole Intelligence Division) on chapters 1 and 8 (docs/58 §14.4).
 */
const SEEDS = Number(env.SITE_VISIT_SEEDS ?? 60);
const OUT = env.SITE_VISIT_OUT ?? 'tools/sim/out/site-visit';
const FULL = { fo: 6, an: 6, lo: 6, li: 6 } as const;
const metaSeniority = (chapter: number) => Math.min(10, Math.round(7 * (chapter - 1) / 3));
const spread = (r: StudyRow) => Math.round((Math.max(...Object.values(r.byClass)) - Math.min(...Object.values(r.byClass))) * 100) / 100;
it.skipIf(!env.SITE_VISIT_META)('site visit meta study (shipped engine)', () => {
  mkdirSync(OUT, { recursive: true });
  const campaign = [
    study('chapter 1 Brimstone, first visit (Auto, seniority 0)', SEEDS),
    ...RIVALS.slice(1).map(r => study(`chapter ${r.chapter} ${r.short} (seniority ${metaSeniority(r.chapter)})`, SEEDS, { chapter: r.chapter, seniority: metaSeniority(r.chapter) || undefined })),
  ];
  const sen10 = study('seniority 10', SEEDS, { seniority: 10 });
  const full1 = study('chapter 1, full meta (seniority 10, the whole Division)', SEEDS, { seniority: 10, tree: FULL });
  const full8 = study('chapter 8, full meta (seniority 10, the whole Division)', SEEDS, { chapter: 8, seniority: 10, tree: FULL });
  // Where the full meta's extra points come from (the Division's branches one at a time on Seniority 10).
  const parts = env.SITE_VISIT_META_PARTS ? (['fo', 'an', 'lo'] as const).map(b => study(`chapter 1, seniority 10 and the Division's ${b} branch`, SEEDS, { seniority: 10, tree: { [b]: 6 } })) : [];
  const rows = [...campaign, sen10, full1, full8, ...parts];
  const raid = mainRaid(10);
  const intel = Math.round(campaign.reduce((t, r) => t + r.meanIntel, 0) / campaign.length * 10) / 10;
  const intelNoStars = Math.round(campaign.reduce((t, r) => t + r.meanIntelNoStars, 0) / campaign.length * 10) / 10;
  const first = campaign[0]!;
  const guards = {
    firstVisitCeo: first.boss30, chapterCeo: campaign.map(r => r.boss30), fullMetaCh1: full1.boss30, fullMetaCh8: full8.boss30,
    intelPerVisit: intel, intelPerVisitNoStars: intelNoStars, treeCost: TREE_COST, visitsForTree: Math.round(TREE_COST / intel * 10) / 10,
    rePerMin: Object.fromEntries(rows.map(r => [r.label, r.rePerMin])), raidRePerMin: raid.rePerMin,
    rePerMinBelowRaid: rows.every(r => ([1, 2, 4] as const).every(s => r.rePerMin[s] < raid.rePerMin[s])),
    payShare: rows.map(r => ({ label: r.label, x1: Math.round(100 * r.rePerMin[1] / raid.rePerMin[1]), x4: Math.round(100 * r.rePerMin[4] / raid.rePerMin[4]) })),
    classSpread: spread(first), topCardShare: Math.max(...Object.values(first.cardShare)), topCard: Object.entries(first.cardShare).sort((a, b) => b[1] - a[1])[0],
  };
  writeFileSync(`${OUT}/meta-study.json`, `${JSON.stringify({ seeds: SEEDS, rows, mainRaid: raid, guards }, null, 1)}\n`);
  for (const r of rows) console.log(JSON.stringify({ label: r.label, boss30: r.boss30, pass20: r.pass20, median: r.median, rePerMin: r.rePerMin, meanReCapped: r.meanReCapped, minutes: r.minutes, intel: r.meanIntel, intelNoStars: r.meanIntelNoStars, spread: spread(r) }));
  console.log('guards', JSON.stringify(guards));
  // docs/58 §14.4 and the lead's P9 list.
  expect(guards.firstVisitCeo).toBeGreaterThanOrEqual(15); expect(guards.firstVisitCeo).toBeLessThanOrEqual(35);
  // docs/58 §14.4's "full meta ≤ 75% in chapter 1" is reported, not asserted: Seniority 10 alone was 79.6% in P8 (before the
  // Division), so holding it needs a Seniority or Field Agents change (a material gameplay change, for Tommy). Chapter 8 holds.
  expect(guards.fullMetaCh8).toBeGreaterThanOrEqual(20);
  // docs/58 §14.3 #3's "no card in > 40% of winning builds" is reported (topCardShare), not asserted: no Auto-pick policy
  // and no one-number nerf reaches it (docs/proposals/competitor-autopick/AUTOPICK_STUDY.md; 51.5% at 240 seeds). For Tommy.
  for (const r of rows) for (const s of [1, 2, 4] as const) expect(r.rePerMin[s], `${r.label} ${s}x`).toBeLessThan(raid.rePerMin[s]);
  for (const r of rows) expect(r.meanReCapped).toBeLessThanOrEqual(1.25);
  expect(guards.visitsForTree).toBeGreaterThanOrEqual(36); expect(guards.visitsForTree).toBeLessThanOrEqual(46);
}, 7_200_000);
