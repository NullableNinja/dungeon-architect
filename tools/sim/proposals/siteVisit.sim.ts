// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { expect, it } from 'vitest';
import { mainRaid, playVisit, study, VISIT, type Policy } from './siteVisit';

/**
 * PROPOSAL (docs/54_ADVENTURER_MODE.md): the Competitor Analysis balance model on the real battle engine. Skipped unless
 * SITE_VISIT=1:
 *   SITE_VISIT=1 [SITE_VISIT_SEEDS=60] [SITE_VISIT_OUT=tools/sim/out/site-visit] \
 *     npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/siteVisit.sim.ts
 */
const SEEDS = Number(env.SITE_VISIT_SEEDS ?? 60);
const OUT = env.SITE_VISIT_OUT ?? 'tools/sim/out/site-visit';

it('a Site Visit replays byte for byte from its seed', () => {
  const pol: Policy = { pick: 'greedy', seniority: 0, chapter: 1 };
  expect(JSON.stringify(playVisit('det', 'knight', pol))).toBe(JSON.stringify(playVisit('det', 'knight', pol)));
});

it.skipIf(!env.SITE_VISIT)('site visit study', () => {
  mkdirSync(OUT, { recursive: true });
  // SITE_VISIT_TUNE='{"dayGrowth":1.05}' merges into VISIT (for tuning passes; the doc's numbers use the defaults).
  if (env.SITE_VISIT_TUNE) Object.assign(VISIT, JSON.parse(env.SITE_VISIT_TUNE));
  const rows = [
    study('ch1 greedy seniority 0 (a first visit, Auto-pick)', { pick: 'greedy', seniority: 0, chapter: 1 }, SEEDS),
    study('ch1 random picks seniority 0 (no build)', { pick: 'random', seniority: 0, chapter: 1 }, SEEDS),
    ...(env.SITE_VISIT_POLICIES ? [study('ch1 passives-only', { pick: 'passives', seniority: 0, chapter: 1 }, SEEDS), study('ch1 actives-first', { pick: 'actives', seniority: 0, chapter: 1 }, SEEDS)] : []),
    study('ch1 greedy seniority 5', { pick: 'greedy', seniority: 5, chapter: 1 }, SEEDS),
    study('ch1 greedy seniority 10 (cap)', { pick: 'greedy', seniority: 10, chapter: 1 }, SEEDS),
    study('ch2 greedy seniority 10', { pick: 'greedy', seniority: 10, chapter: 2 }, SEEDS),
  ];
  const raid = mainRaid(10);
  const out = { visit: VISIT, seeds: SEEDS, rows, mainRaid: raid };
  writeFileSync(`${OUT}/study.json`, `${JSON.stringify(out, null, 1)}\n`);
  for (const r of rows) console.log(env.SITE_VISIT_BRIEF ? `${r.label}: med ${r.median} p10-p90 ${r.p10}-${r.p90} d10 ${r.reach10}% d20 ${r.reach20}% boss30 ${r.reach30}% boss60 ${r.reach60}% lvl ${r.meanLevel} picks ${r.meanPicks} RE ${r.meanRe} min ${r.meanMin1x}/${r.meanMin4x} | ${Object.entries(r.byClass).map(([k, v]) => `${k.slice(0, 4)} ${v.median}/${v.reach30}`).join(' ')}` : JSON.stringify(r));
  console.log('main raid', JSON.stringify(raid));
  expect(rows.length).toBeGreaterThanOrEqual(5);
}, 3_600_000);
