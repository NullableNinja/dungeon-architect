// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { expect, it } from 'vitest';
import { eventStudy } from './siteVisitEvents';

/**
 * Competitor Analysis v2, P6: every event choice's expected value on the shipped engine. Skipped unless SITE_VISIT_EVENTS=1:
 *   SITE_VISIT_EVENTS=1 [SITE_VISIT_SEEDS=4] [SITE_VISIT_OUT=tools/sim/out/site-visit] \
 *     npx vitest run --config tools/sim/vitest.config.ts tools/sim/siteVisitEvents.sim.ts
 * The guard (docs/58 §14.3 #3): every choice within ±0.03 RE of walking past, except pacts and the Petty Cash games.
 */
const SEEDS = Number(env.SITE_VISIT_SEEDS ?? 4);
const OUT = env.SITE_VISIT_OUT ?? 'tools/sim/out/site-visit';
it.skipIf(!env.SITE_VISIT_EVENTS)('event expected values (shipped engine)', () => {
  mkdirSync(OUT, { recursive: true });
  const rows = eventStudy(SEEDS, [5, 12, 23], env.SITE_VISIT_IDS ? env.SITE_VISIT_IDS.split(',') : undefined);
  writeFileSync(`${OUT}/events.json`, `${JSON.stringify({ seeds: SEEDS, rows }, null, 1)}\n`);
  for (const r of [...rows].sort((a, b) => Math.abs(b.ev) - Math.abs(a.ev))) console.log(`${r.id}#${r.choice} ${r.ev >= 0 ? '+' : ''}${r.ev.toFixed(3)} ±${r.se.toFixed(3)} n${r.n}${r.pact ? ' pact' : ''}${r.prize ? ' prize' : ''} ${r.label}`);
  const over = rows.filter(r => !r.pact && !r.prize && Math.abs(r.ev) > 0.03);
  console.log('over the band:', over.length);
  expect(over.map(r => `${r.id}#${r.choice} ${r.ev}`)).toEqual([]);
}, 7_200_000);
