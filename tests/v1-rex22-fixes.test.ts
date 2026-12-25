/**
 * Rex's v0.22 stress pass (docs/audits/2026-12-25-v022-qa-rex.md, branch claude/v1-qa-rex): regression tests for the
 * Medium save findings fixed on claude/v1-qa-fixes. Each block names its finding.
 */
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { decodeSave, encodeSave, loadSave, V04_SAVE_KEY } from '../src/v04/engine/save';

const fixture = (name: string) => readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8') as string;
const memory = (text: string) => { const m = new Map([[V04_SAVE_KEY, text]]); return { getItem: (k: string) => m.get(k) ?? null, m }; };

// ---------- REX22-02: a save from a newer version in storage ----------
describe('REX22-02: a stored save from a newer version says so and is kept untouched', () => {
  const env = JSON.parse(fixture('3h'));
  for (const version of [3, '3', 99, 2.5]) {
    it(`version ${JSON.stringify(version)}: "newer version", not "Not a Dungeon Architect save"`, () => {
      const text = JSON.stringify({ ...env, version });
      const store = memory(text);
      const r = loadSave(store);
      expect(r.status).toBe('error');
      if (r.status === 'error') {
        expect(r.message).toMatch(/newer version of the game/);
        expect(r.message).not.toMatch(/Not a Dungeon Architect save/);
      }
      expect(store.m.get(V04_SAVE_KEY)).toBe(text); // reading never writes
    });
  }
  it('a version written as text that this build reads ("2") loads like version 2', () => {
    const c = decodeSave(JSON.stringify({ ...env, version: '2' }));
    expect(encodeSave(c)).toBe(encodeSave(decodeSave(JSON.stringify(env))));
  });
  for (const [label, version] of [['missing', undefined], ['zero', 0], ['negative', -1], ['words', 'two'], ['an object', {}]] as const) {
    it(`a version that is ${label} is still not a save`, () => {
      expect(() => decodeSave(JSON.stringify({ ...env, version }))).toThrow(/Not a Dungeon Architect save/);
    });
  }
  it('a foreign format with a high version is not a save, not "newer"', () => {
    expect(() => decodeSave(JSON.stringify({ ...env, format: 'someone-else', version: 3 }))).toThrow(/Not a Dungeon Architect save/);
  });
});

// ---------- REX22-07: one bad Site Visit agent field ----------
describe('REX22-07: one bad agent field is repaired and the visit in progress is kept', async () => {
  const { newCompany } = await import('../src/v04/engine/company');
  const { newDungeon } = await import('../src/v04/engine/dungeon');
  const { pickAppearance, appearanceClass } = await import('../src/v04/engine/appearances');
  const { agentName, autoStep, repairSiteVisit, startVisit } = await import('../src/v04/engine/siteVisit');
  type ClassId = Parameters<typeof pickAppearance>[0];
  // A company at Dungeon 4 with three wins (Competitor Analysis open) and Case Files cards; a visit started, then stepped
  // under Auto to a mid-visit stop.
  const base = newCompany('rex22-07');
  const done = [1, 2, 3].map(n => ({ ...(n === 1 ? base.dungeons[0]! : newDungeon(base.seed, n, 0)), cleared: true }));
  const album = Object.fromEntries((['knight', 'mage', 'rogue'] as ClassId[]).map((cls, i) => [pickAppearance(cls, `rex22:card:${cls}`), i + 1]));
  let c: typeof base = { ...base, dungeons: [...done, { ...newDungeon(base.seed, 4, 0), raidsWon: 3 }], album, seen: ['unlocks:baseline'] };
  c = startVisit(c, 0, 0);
  for (let i = 0; i < 12 && c.siteVisit && c.siteVisit.stage !== 'over'; i++) c = autoStep(c);
  const good = c.siteVisit!;
  const text = encodeSave(c);
  const withAgent = (field: string, value: unknown) => {
    const env = JSON.parse(text);
    if (value === undefined) delete env.company.siteVisit.agent[field]; else env.company.siteVisit.agent[field] = value;
    return env;
  };

  it('the unmutated visit loads with its agent exactly as stored', () => {
    expect(good.stage).not.toBe('over');
    expect(decodeSave(text).siteVisit).toEqual(good);
  });
  for (const field of ['name', 'look', 'cls', 'card']) {
    for (const value of [7, null, [], {}, undefined]) {
      it(`agent.${field} = ${JSON.stringify(value) ?? 'missing'}: the visit is kept, the field repaired`, () => {
        const v = decodeSave(JSON.stringify(withAgent(field, value))).siteVisit;
        expect(v, 'the visit in progress').toBeDefined();
        const { agent, ...rest } = v!; const { agent: was, ...restWas } = good;
        expect(rest, 'everything but the agent is as stored').toEqual(restWas);
        for (const k of ['name', 'look', 'cls', 'card'] as const) {
          expect(typeof agent[k], k).toBe('string');
          if (k !== field) expect(agent[k], `${k} kept`).toBe(was[k]);
        }
        if (field === 'cls') expect(agent.cls).toBe(appearanceClass(was.card)); // the class read from the card
        if (field === 'name') expect(agent.name).toBe(agentName(was.card, was.cls)); // the card's own name
        if (field === 'look') expect(agent.look).toBe(was.card); // the card is the look
        if (field === 'card') expect(agent.card).toBe(was.look);
        expect(decodeSave(encodeSave({ ...c, siteVisit: v })).siteVisit, 'stable on re-load').toEqual(v);
      });
    }
  }
  it('the visit goes on after a repair', () => {
    let r: typeof c = { ...c, siteVisit: decodeSave(JSON.stringify(withAgent('look', null))).siteVisit };
    for (let i = 0; i < 4 && r.siteVisit && r.siteVisit.stage !== 'over'; i++) r = autoStep(r);
    expect(r.siteVisit!.day).toBeGreaterThanOrEqual(good.day);
  });
  it('the visit is dropped only when no class can be read: the class and the card (and the look) are all unreadable', () => {
    const env = withAgent('cls', 'wizard'); env.company.siteVisit.agent.card = 'not-a-card'; env.company.siteVisit.agent.look = 42;
    expect(repairSiteVisit(env.company.siteVisit)).toBeUndefined();
    env.company.siteVisit.agent.look = good.agent.look; // a readable look still names the class
    expect(repairSiteVisit(env.company.siteVisit)?.agent.cls).toBe(appearanceClass(good.agent.look));
  });
});
