// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { expect, it } from 'vitest';
import { mainRaid, mergerPick, randomPick, study, type StudyRow } from './siteVisit';
import { RIVALS } from '../../src/v04/engine/siteVisitRivals';

/**
 * Competitor Analysis v2 P7 (docs/58 §14.3–14.4): the build v2 on the shipped engine, Auto, with the guards. Skipped
 * unless SITE_VISIT_BUILD=1:
 *   SITE_VISIT_BUILD=1 [SITE_VISIT_SEEDS=60] [SITE_VISIT_OUT=tools/sim/out/site-visit] \
 *     npx vitest run --config tools/sim/vitest.config.ts tools/sim/siteVisitBuild.sim.ts
 * Rows: every chapter at its expected meta (+7% a chapter as seniority, docs/58 §14.1), seniority 10, and chapter 1
 * under a random build and a Merger build (docs/58 §14.3 #3).
 */
const SEEDS = Number(env.SITE_VISIT_SEEDS ?? 60);
const OUT = env.SITE_VISIT_OUT ?? 'tools/sim/out/site-visit';
const metaSeniority = (chapter: number) => Math.min(10, Math.round(7 * (chapter - 1) / 3));
const spread = (r: StudyRow) => Math.round((Math.max(...Object.values(r.byClass)) - Math.min(...Object.values(r.byClass))) * 100) / 100;
it.skipIf(!env.SITE_VISIT_BUILD)('site visit build v2 study (shipped engine)', () => {
  mkdirSync(OUT, { recursive: true });
  const rows = [
    study('chapter 1 Brimstone, first visit (Auto, seniority 0)', SEEDS),
    ...RIVALS.slice(1).map(r => study(`chapter ${r.chapter} ${r.short} (seniority ${metaSeniority(r.chapter)})`, SEEDS, { chapter: r.chapter, seniority: metaSeniority(r.chapter) || undefined })),
    study('seniority 10', SEEDS, { seniority: 10 }),
  ];
  const random = study('chapter 1, a random build (each pick one of three at random)', SEEDS, { pick: randomPick });
  const merger = study('chapter 1, a Merger build (Auto plus a Merger plan)', SEEDS, { pick: mergerPick });
  const raid = mainRaid(10);
  const first = rows[0]!;
  const guards = {
    mergerOverRandom: Math.round((merger.boss30 - random.boss30) * 100) / 100,
    topCardShare: Math.max(...Object.values(first.cardShare)), topCard: Object.entries(first.cardShare).sort((a, b) => b[1] - a[1])[0],
    classSpread: spread(first), firstVisitCeo: first.boss30,
    rePerMinBelowRaid: rows.every(r => ([1, 2, 4] as const).every(s => r.rePerMin[s] < raid.rePerMin[s])),
    perRivalSpread: rows.slice(0, 8).map(spread),
  };
  writeFileSync(`${OUT}/build-study.json`, `${JSON.stringify({ seeds: SEEDS, rows, random, merger, mainRaid: raid, guards }, null, 1)}\n`);
  for (const r of [...rows, random, merger]) console.log(JSON.stringify({ label: r.label, boss30: r.boss30, pass20: r.pass20, rePerMin: r.rePerMin, meanReCapped: r.meanReCapped, spread: spread(r), byClass: r.byClass, mergerBuilds: r.mergerBuilds, mergerWin: r.mergerWin, cardShare: r.cardShare }));
  console.log('guards', JSON.stringify(guards));
  // The guards (docs/58 §14.4, the lead's list for P7).
  expect(guards.firstVisitCeo).toBeGreaterThanOrEqual(15); expect(guards.firstVisitCeo).toBeLessThanOrEqual(35);
  expect(guards.mergerOverRandom).toBeGreaterThanOrEqual(8);
  expect(guards.classSpread).toBeLessThanOrEqual(20);
  for (const r of rows) for (const s of [1, 2, 4] as const) expect(r.rePerMin[s], `${r.label} ${s}x`).toBeLessThan(raid.rePerMin[s]);
  for (const r of rows) expect(r.meanReCapped).toBeLessThanOrEqual(1.25);
}, 7_200_000);
