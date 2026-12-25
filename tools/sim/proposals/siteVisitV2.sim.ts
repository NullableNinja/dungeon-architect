// @ts-ignore -- The browser tsconfig deliberately excludes Node types.
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore -- The browser tsconfig deliberately excludes Node types.
import { env } from 'node:process';
import { expect, it } from 'vitest';
import { createRng } from '../../../src/engine/rng';
import { CLASS_IDS } from '../../../src/v04/engine/types';
import { evaluateBuilds, evaluateEvents, evaluateMeta, evaluateTerms, mainRaid, metaAt, playV2Visit, RIVALS, sampleVisits, V2, v2Study, type V2Row } from './siteVisitV2';
import { dealCards, fileCard, MERGERS, shredCard, V2_CARDS, type Deck } from './siteVisitV2Cards';
import { V2_EVENTS } from './siteVisitV2Events';
import { CONTRACT_TERMS, expectedAgent, mergeKit, metaBonus, termIntelMultiplier } from './siteVisitV2Agents';
import { MODEL_TUNING, V2_CLASS_KIT } from './siteVisitV2Run';

/** SITE_VISIT_V2=1 SITE_VISIT_SEEDS=60 SITE_VISIT_STRICT=1 npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/siteVisitV2.sim.ts */
const SEEDS = Number(env.SITE_VISIT_SEEDS ?? 60);
const OUT = env.SITE_VISIT_OUT ?? 'tools/sim/out/site-visit-v2';

it('declares the exact 77-card pool, six sets and 91 events without duplicate stable ids', () => {
  expect(new Set(V2_CARDS.map(card => card.id)).size).toBe(77);
  expect(Object.fromEntries(['active', 'passive', 'signature', 'pact', 'merger'].map(kind => [kind, V2_CARDS.filter(card => card.group === kind).length])))
    .toEqual({ active: 12, passive: 37, signature: 16, pact: 4, merger: 8 });
  for (const dept of ['paperwork', 'facilities', 'compliance']) expect(V2_CARDS.filter(card => card.group === 'active' && card.dept === dept)).toHaveLength(4);
  expect(new Set(V2_EVENTS.map(event => event.id)).size).toBe(91);
  expect(V2_EVENTS.filter(event => event.rival)).toHaveLength(40);
  expect(V2_EVENTS.filter(event => event.rare)).toHaveLength(6);
  expect(V2_EVENTS.filter(event => event.kind === 'secret')).toHaveLength(5);
  expect(V2_EVENTS.every(event => event.choices.some(choice => choice.id === 'walk_past')
    && event.choices.every(choice => choice.outcomes.reduce((sum, outcome) => sum + outcome.weight, 0) === 100))).toBe(true);
});

it('offers a completed Merger, retains the catalyst, and honors Shred, pins and Executive deals', () => {
  const deck: Deck = { owned: new Map([['fireball', 5], ['espresso_policy', 1]]), shredded: new Set(), picks: 0, dryPicks: 0,
    epicOffers: 0, mergers: 0, rerolls: 2, shred: 1, reviseBonus: false, shredBonus: false, revive: false, reviveConsumed: false };
  const rules = { cls: 'mage' as const, seniority: 5, day: 1, clearance: false, lockedPassives: false, pins: ['meteor'], size: 3 };
  const rng = createRng('merger-guards', 'draft');
  const hand = dealCards(deck, rules, rng);
  expect(hand.map(card => card.id).slice(0, 2)).toEqual(['burnout', 'meteor']);
  expect(shredCard(deck, hand[0]!)).toBe(false);
  expect(shredCard(deck, hand[1]!)).toBe(true);
  fileCard(deck, MERGERS[0]!);
  expect([...deck.owned.keys()]).toEqual(['espresso_policy', 'burnout']);
  expect(deck.mergers).toBe(1);
  const next = dealCards(deck, { ...rules, executive: true }, rng);
  expect(next.every(card => card.rarity !== 'common' && !['meteor', 'fireball'].includes(card.id))).toBe(true);
});

it('replays from seed plus choices, holds the meta cap and tracks optional challenge separately from gold', () => {
  const options = { rival: RIVALS[4], metaPct: 25, choices: { redTape: { 3: -1 as const, 4: 1 as const }, reroll: [2] },
    maxDay: 40, personality: 'hearty' as const, chaperone: 'slime' as const };
  const result = playV2Visit('det-v2', 'cleric', options);
  expect(JSON.stringify(result)).toBe(JSON.stringify(playV2Visit('det-v2', 'cleric', options)));
  expect(result.chaperoneActions).toBeGreaterThan(0);
  expect(metaBonus(expectedAgent(60))).toBe(60);
  expect(metaBonus(expectedAgent(100))).toBe(60);
  expect(termIntelMultiplier(CONTRACT_TERMS)).toBe(1.5);
  const unapproved = playV2Visit('det-v2', 'cleric', { ...options, terms: ['stronger_foes'] });
  expect(unapproved).toEqual(result);
  const item = { ...expectedAgent(60).kit.weapon!, rarity: 0, stats: 0.75 };
  expect(mergeKit([item, item, item])).toHaveLength(1);
});

it('fixes Lost Property on day 15 and keeps Auto away from pacts, Red Tape and secret doors', () => {
  for (const agent of CLASS_IDS) {
    const runs = sampleVisits(0, 60, 5, { maxDay: 30 }, [agent]);
    for (const run of runs) {
      if (run.day >= 15) expect(run.events.some(([day, id]) => day === 15 && id === 'L4')).toBe(true);
      expect([run.pacts, run.redTapeSpent, run.secretRooms]).toEqual([0, 0, 0]);
      expect(run.re).toBeLessThanOrEqual(1.25);
    }
  }
});

it.skipIf(!env.SITE_VISIT_V2)('measures Doc 58 §14 balance and writes all receipts', () => {
  mkdirSync(OUT, { recursive: true });
  const override = env.SITE_VISIT_V2_TUNE ? JSON.parse(env.SITE_VISIT_V2_TUNE) : {};
  Object.assign(V2, override.v2 ?? {});
  Object.assign(MODEL_TUNING, override.model ?? {});
  Object.assign(V2_CLASS_KIT, override.classes ?? {});
  const rows: V2Row[] = [];
  for (let i = 0; i < RIVALS.length; i++) rows.push(v2Study(`ch${i + 1} ${RIVALS[i]!.id}, expected meta`, i, metaAt(i + 1), SEEDS));
  const campaign = rows.slice();
  if (env.SITE_VISIT_CAMPAIGN_ONLY) {
    writeFileSync(`${OUT}/study.json`, `${JSON.stringify({ seeds: SEEDS, rows }, null, 2)}\n`);
    for (const row of rows) console.log(row.rival, row.beatCeo, row.classSpread, JSON.stringify(row.byClass));
    return;
  }
  const fullFirst = v2Study('ch1 brimstone, full meta', 0, V2.metaCap, SEEDS);
  const fullLast = v2Study('ch8 holdings, full meta', 7, V2.metaCap, SEEDS);
  rows.push(fullFirst, fullLast, v2Study('ch1 brimstone, full meta, Overtime to day 90', 0, V2.metaCap, SEEDS, 90));
  const raid = mainRaid(10);
  const builds = evaluateBuilds(SEEDS);
  const terms = evaluateTerms(SEEDS);
  const eventEconomics = evaluateEvents();
  const meta = evaluateMeta(campaign);
  const guard = (id: string, pass: boolean, observed: unknown) => ({ id, pass, observed });
  const guards = [
    ...campaign.map(row => guard(`campaign_${row.rival}`, row.beatCeo >= 18 && row.beatCeo <= 35, row.beatCeo)),
    ...rows.map(row => guard(`class_spread_${row.label}`, row.classSpread <= 20, { points: row.classSpread, byClass: row.byClass })),
    ...rows.map(row => guard(`pay_${row.label}`, row.rePerMin1x <= raid.rePerMin1x * 0.9 && row.rePerMin4x <= raid.rePerMin4x * 0.6,
      [row.rePerMin1x, row.rePerMin4x])),
    guard('full_meta_first_last', fullFirst.beatCeo <= 75 && fullLast.beatCeo >= 20, [fullFirst.beatCeo, fullLast.beatCeo]),
    guard('merger_vs_random', builds.delta >= 8 && builds.actualMergerVisits > 0, builds.delta),
    guard('winning_card_concentration', Object.values(builds.concentration).every(value => value <= 40), Object.entries(builds.concentration).slice(0, 5)),
    guard('event_choice_economics', eventEconomics.maxDeviation <= 0.03, eventEconomics.maxDeviation),
    ...terms.map(term => guard(`term_${term.terms[0]}`, term.delta >= -6 && term.delta <= -3 && term.intelMultiplier === 1.1, term.delta)),
    guard('meta_schedule', Math.abs(meta.estimatedPct - V2.metaPerChapter) <= 1.5, meta.estimatedPct),
  ];
  const report = { v2: V2, model: MODEL_TUNING, classKit: V2_CLASS_KIT, seeds: SEEDS, rows,
    mainRaid: raid, builds, terms, eventEconomics, meta, guards };
  writeFileSync(`${OUT}/study.json`, `${JSON.stringify(report, null, 2)}\n`);
  for (const row of rows) console.log(`${row.label}: CEO ${row.beatCeo}% class spread ${row.classSpread} points, RE/min ${row.rePerMin1x}/${row.rePerMin4x}, ${row.intel} Intel`);
  console.log('merger vs random', builds.merger, builds.random, 'observed merger visits', builds.actualMergerVisits, 'clauses', JSON.stringify(terms));
  const failures = guards.filter(check => !check.pass);
  console.log(`Doc 58 guards: ${guards.length - failures.length}/${guards.length} passed`, JSON.stringify(failures));
  if (env.SITE_VISIT_STRICT) expect(failures).toEqual([]);
}, 3_600_000);
