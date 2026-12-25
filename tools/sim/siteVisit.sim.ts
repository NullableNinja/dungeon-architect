// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { expect, it } from 'vitest';
import { mainRaid, study } from './siteVisit';
import { SUDDEN } from '../../src/v04/engine/siteVisit';
import { RIVALS } from '../../src/v04/engine/siteVisitRivals';

/**
 * Competitor Analysis on the shipped engine (docs/54 §8, docs/58 §14). Skipped unless SITE_VISIT=1:
 *   SITE_VISIT=1 [SITE_VISIT_SEEDS=60] [SITE_VISIT_OUT=tools/sim/out/site-visit] \
 *     npx vitest run --config tools/sim/vitest.config.ts tools/sim/siteVisit.sim.ts
 * v2: the eight rivals at their expected meta (docs/58 §14.1: +7% a chapter as seniority, capped at 10), and chapter 1
 * with sudden death off, the "before" of Tommy's playtest change.
 */
const SEEDS = Number(env.SITE_VISIT_SEEDS ?? 60);
const OUT = env.SITE_VISIT_OUT ?? 'tools/sim/out/site-visit';
const metaSeniority = (chapter: number) => Math.min(10, Math.round(7 * (chapter - 1) / 3));
it.skipIf(!env.SITE_VISIT)('site visit study (shipped engine)', () => {
  mkdirSync(OUT, { recursive: true });
  const rows = [
    study('first visit (Auto, seniority 0, chapter 1)', SEEDS),
    study('seniority 10', SEEDS, { seniority: 10 }),
    ...RIVALS.slice(1).map(r => study(`chapter ${r.chapter} ${r.short} (seniority ${metaSeniority(r.chapter)})`, SEEDS, { chapter: r.chapter, seniority: metaSeniority(r.chapter) || undefined })),
  ];
  const rounds = SUDDEN.maxRounds;
  (SUDDEN as { maxRounds: number }).maxRounds = 0;
  const before = study('first visit, sudden death off (the stalemate is a loss)', SEEDS);
  (SUDDEN as { maxRounds: number }).maxRounds = rounds;
  const raid = mainRaid(10);
  writeFileSync(`${OUT}/study.json`, `${JSON.stringify({ seeds: SEEDS, rows: [...rows, before], mainRaid: raid }, null, 1)}\n`);
  for (const r of [...rows, before]) console.log(JSON.stringify(r));
  console.log('main raid', JSON.stringify(raid));
  for (const r of rows) for (const s of [1, 2, 4] as const) expect(r.rePerMin[s], `${r.label} ${s}x`).toBeLessThan(raid.rePerMin[s]);
  expect(rows[0]!.boss30).toBeGreaterThanOrEqual(15); expect(rows[0]!.boss30).toBeLessThanOrEqual(35);
}, 7_200_000);
