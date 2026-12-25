// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { expect, it } from 'vitest';
import { mainRaid, study } from './siteVisit';

/**
 * v1 Competitor Analysis (docs/54 §8) on the shipped engine. Skipped unless SITE_VISIT=1:
 *   SITE_VISIT=1 [SITE_VISIT_SEEDS=60] [SITE_VISIT_OUT=tools/sim/out/site-visit] \
 *     npx vitest run --config tools/sim/vitest.config.ts tools/sim/siteVisit.sim.ts
 */
const SEEDS = Number(env.SITE_VISIT_SEEDS ?? 60);
const OUT = env.SITE_VISIT_OUT ?? 'tools/sim/out/site-visit';
it.skipIf(!env.SITE_VISIT)('site visit study (shipped engine)', () => {
  mkdirSync(OUT, { recursive: true });
  const rows = [
    study('first visit (Auto, seniority 0, chapter 1)', SEEDS),
    study('seniority 5', SEEDS, { seniority: 5 }),
    study('seniority 10', SEEDS, { seniority: 10 }),
    study('seniority 10, chapter 2', SEEDS, { seniority: 10, chapter: 2 }),
    study('seniority 10, chapter 5 (a tier up)', SEEDS, { seniority: 10, chapter: 5 }),
  ];
  const raid = mainRaid(10);
  writeFileSync(`${OUT}/study.json`, `${JSON.stringify({ seeds: SEEDS, rows, mainRaid: raid }, null, 1)}\n`);
  for (const r of rows) console.log(JSON.stringify(r));
  console.log('main raid', JSON.stringify(raid));
  expect(rows[0]!.boss30).toBeGreaterThan(0);
}, 3_600_000);
