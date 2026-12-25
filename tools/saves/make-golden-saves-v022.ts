// v0.22 save gate (doc 65 B4): golden saves that carry the save fields added since v0.10.8 — the Site Visit mid-visit
// and filed, the Intelligence Division, Field Agents (roster, Field Kit, Chaperones), Branch Offices (supervisors),
// board shapes, the 13 themes with their Lords, and raids on the new themes' loot pools. Like make-golden-saves.ts it
// never overwrites a file. Run: npx vitest run --config tools/saves/vitest.config.ts tools/saves/make-golden-saves-v022.ts
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import type { CompanyState } from '../../src/v04/engine/company';
import { assignDirector } from '../../src/v04/engine/directors';
import { chooseBuild, chooseMemo, choosePath, pickOffer, resolveRaidBattle, rollDie, startRaid } from '../../src/v04/engine/raid';
import { encodeSave } from '../../src/v04/engine/save';
import { arrange, simulatePacing } from '../../src/v04/engine/simulate';
import { autoStep, fileReport, startAgentVisit, startVisit } from '../../src/v04/engine/siteVisit';
import { autoEquip, rosterOf } from '../../src/v04/engine/siteVisitAgents';
import { BRANCH_IDS, buyBlock, buyNode, nextNode } from '../../src/v04/engine/siteVisitMeta';
import { STAGES } from '../../src/v04/engine/siteVisitCore';
import type { ThemeId } from '../../src/v04/engine/types';

const NEW_THEMES: readonly ThemeId[] = ['parking', 'callcentre', 'servers', 'hr', 'marketing', 'legal', 'executive'];

const DIRECTORY = resolve('tests/fixtures/saves');
const SEED = 'golden-v022';
const HOUR = 3_600_000;

function raidStep(c: CompanyState): CompanyState {
  const r = c.raid!;
  switch (r.stage) {
    case 'roll': return rollDie(c);
    case 'fork': return choosePath(c, r.fork!.options[0]!);
    case 'battle': return resolveRaidBattle(c);
    case 'pick': return pickOffer(c, r.offer![0]!);
    case 'build': return chooseBuild(c, 0);
    case 'memo': return chooseMemo(c, 0);
    default: throw new Error(`stage ${r.stage}`);
  }
}

it('writes the v0.22 golden saves (Site Visit, Intelligence Division, Field Agents, branches, shapes, Lords, loot pools)', () => {
  mkdirSync(DIRECTORY, { recursive: true });
  const wrote: string[] = [];
  const capture = (filename: string, company: CompanyState, provenance: string) => {
    const path = resolve(DIRECTORY, filename);
    if (existsSync(path)) { console.log(`PRESERVED ${filename}`); wrote.push(filename); return; }
    const text = encodeSave(company);
    writeFileSync(path, text, { flag: 'wx' });
    console.log(`WROTE ${filename} (${Buffer.byteLength(text)} B) — ${provenance}`);
    wrote.push(filename);
  };

  // 1. A 40-hour company: 28 dungeons on every theme and board shape, all 13 Lords on the board, supervisors (branches).
  const report = simulatePacing(SEED, 40);
  const base = report.company;
  let now = Math.max(0, ...base.dungeons.map(d => d.lastClaim ?? 0));
  expect(new Set(base.dungeons.map(d => d.theme)).size).toBe(13);
  expect(new Set(base.dungeons.map(d => d.shape)).size).toBeGreaterThan(4);
  expect(base.directors!.length).toBe(13);
  expect(base.dungeons.filter(d => d.manager).length).toBeGreaterThan(3);
  capture('v022-40h.json', base, `simulatePacing(${SEED}, 40)`);

  // 2. A raid on a new theme with its own Lord seated: the battle stage (the Lord's aura and loot pool are live).
  const n = base.dungeons.find(d => NEW_THEMES.includes(d.theme) && d.theme === 'legal')!.n;
  let raid = startRaid(assignDirector(arrange(base, n), n, 'legal'), n);
  for (let i = 0; i < 400 && raid.raid && raid.raid.stage !== 'battle'; i++) raid = raidStep(raid);
  expect(raid.raid?.stage).toBe('battle');
  capture('v022-raid-lord.json', raid, `40h, dungeon ${n} (legal) with Hexwrit seated, first battle stage`);
  for (let i = 0; i < 2000 && raid.raid; i++) raid = raidStep(raid);
  expect(raid.lastOutcome).toBeTruthy();
  capture('v022-raid-lord-outcome.json', raid, `the same raid played out with 0-choices; the statement (loot pool items) waiting`);

  // 3. The first Site Visit: one save per stage the first visit passes through, then over, then filed.
  let c = startVisit(base, 0, now);
  const seen = new Set<string>();
  for (let i = 0; i < 20_000 && c.siteVisit; i++) {
    const v = c.siteVisit;
    if (!seen.has(v.stage) && v.day > 1) { seen.add(v.stage); capture(`v022-visit-${v.stage}.json`, c, `40h + startVisit(0) under Auto, day ${v.day}, stage ${v.stage}`); }
    if (v.stage === 'over') break;
    c = autoStep(c);
  }
  expect(c.siteVisit?.stage).toBe('over');
  for (const s of STAGES.filter(s => s !== 'morning')) if (!seen.has(s)) console.log(`SKIPPED stage ${s} (not met on this visit)`);
  c = fileReport(c, now);
  expect(c.siteVisits!.filed).toBe(1);
  capture('v022-visit-filed.json', c, '40h + the first visit filed');

  // 4. More visits (a voucher every 8 h), each Intel spent on the Division, Field Agents equipped: the full meta.
  for (let visit = 0; visit < 8; visit++) {
    now += 8 * HOUR;
    const roster = rosterOf(c.siteVisits);
    c = visit % 2 && roster.length ? startAgentVisit(autoEquip(c, roster[0]!.card, now), roster[0]!.card, now) : startVisit(c, visit % 3, now);
    for (let i = 0; i < 20_000 && c.siteVisit && c.siteVisit.stage !== 'over'; i++) c = autoStep(c);
    c = fileReport(c, now);
    for (let k = 0; k < 24; k++) {
      const node = BRANCH_IDS.map(b => nextNode(c.siteVisits, b)).find(x => x && !buyBlock(c, x.id, now));
      if (!node) break;
      c = buyNode(c, node.id, now);
    }
  }
  console.log('dept', JSON.stringify({ filed: c.siteVisits!.filed, tree: c.siteVisits!.tree, intel: c.siteVisits!.intelPoints, roster: rosterOf(c.siteVisits).length, items: c.siteVisits!.items?.length, chaps: c.siteVisits!.chaps, chapters: c.siteVisits!.chapters }));
  expect(rosterOf(c.siteVisits).length).toBeGreaterThan(1);
  capture('v022-intel-agents.json', c, '40h + 9 visits filed, Intel spent on the Division, Field Agents with kit');

  // 5. Mid-visit with the meta in force (an agent from the roster, Division gifts): the first fight day.
  now += 8 * HOUR;
  const agent = rosterOf(c.siteVisits)[0]!.card;
  let m = startAgentVisit(c, agent, now);
  for (let i = 0; i < 20_000 && m.siteVisit && !(m.siteVisit.day >= 6 && m.siteVisit.stage === 'pick'); i++) m = autoStep(m);
  expect(m.siteVisit?.stage).toBe('pick');
  capture('v022-visit-agent-pick.json', m, `v022-intel-agents + startAgentVisit(${agent}) under Auto to the first pick from day 6`);
  expect(wrote.length).toBeGreaterThan(8);
}, 900_000);
