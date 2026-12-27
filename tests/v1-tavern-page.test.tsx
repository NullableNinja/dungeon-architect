// @vitest-environment jsdom
// S5 (the six buildings, Tommy-approved 2026-12-26): the Tavern, adventurers only. One page: Competitor Analysis (the
// visit's status and its one red primary), Adventurers (signed Field Agents with Seniority), Case Files (the binder).
// @ts-ignore -- Node built-ins for reading the fixtures
import { readFileSync } from 'node:fs';
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { isUnlocked } from '../src/v04/engine/unlocks';
import { adventurers, TavernPage } from '../src/v04/ui/hq/TavernPage';
import { EVERYTHING, PARENT, ROOM, ROOMS } from '../src/v04/ui/rooms';

import { FEATURES } from '../src/v04/engine/features';
const LADDER_DEFAULT = FEATURES.rivalLadder; // v0.36.1: on
const load = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
async function mount(c: CompanyState) {
  const host = document.createElement('div'); document.body.appendChild(host);
  const root = createRoot(host);
  await rAct(async () => root.render(<TavernPage company={c} act={() => {}} />));
  return { host, done: async () => { await rAct(async () => root.unmount()); host.remove(); } };
}

describe('the Tavern page', () => {
  it('is a room off the Town with its own A to Z entry', () => {
    expect(ROOMS).toContain('tavern');
    expect(ROOM.tavern.name).toBe('Tavern');
    expect(ROOM.tavern.line.length).toBeLessThanOrEqual(32);
    expect(PARENT.tavern).toBe('town');
    expect(EVERYTHING.some(e => e.target.room === 'tavern')).toBe(true);
  });
  it('ladder off: three sections with jump chips; Competitor Analysis has its one red primary; adventurers listed with Seniority', async () => {
    // the ladder-off layout (v0.36.1 ships the ladder on: Heroes lead, covered by the hero-side tests below)
    const { setFeature } = await import('../src/v04/engine/features');
    setFeature('rivalLadder', false);
    try {
    for (const name of ['v022-40h', 'v022-visit-roll']) {
      const c = load(name);
      const r = await mount(c);
      expect([...r.host.querySelectorAll('[data-ho-jump]')].map(b => b.textContent)).toEqual(['Competitor Analysis', 'Adventurers', 'Case Files']);
      expect(r.host.querySelectorAll('#tv-rivals .k-btn--primary')).toHaveLength(1);
      const team = adventurers(c, Date.now());
      const rows = [...r.host.querySelectorAll('[data-adventurer]')];
      expect(rows.map(e => e.getAttribute('data-adventurer'))).toEqual(team.map(a => a.card));
      for (const [i, a] of team.entries()) expect(rows[i]!.textContent).toContain(`Seniority ${a.seniority}`);
      if (c.siteVisit) expect(rows[0]?.getAttribute('data-away')).toBe('true'); // the agent on the visit leads
      if (!team.length) expect(r.host.querySelector('[data-no-adventurers]')).toBeTruthy();
      expect(!!r.host.querySelector('#tv-files .k-lockchip'), name).toBe(!isUnlocked(c, 'case_files'));
      await r.done();
    }
    } finally { setFeature('rivalLadder', LADDER_DEFAULT); }
  });
  it('before Competitor Analysis opens, each section says when, and there is no primary', async () => {
    const r = await mount(load('fresh'));
    expect(r.host.querySelector('#tv-rivals .k-btn--primary')).toBeNull();
    expect(r.host.querySelector('#tv-team')!.textContent).toContain('Opens after 3 wins in Dungeon 4');
    await r.done();
  });
});

describe('the rival ladder in Competitor Analysis (E9 engine, behind `rivalLadder`)', () => {
  it('off: no ladder; on: class and level, the next milestone, ten classification cells, and "Run Level N" with its pay', async () => {
    const { setFeature } = await import('../src/v04/engine/features');
    const { ladderName } = await import('../src/v04/engine/rivalLadder');
    const c = load('v022-40h');
    setFeature('rivalLadder', false);
    try {
      let r = await mount(c);
      expect(r.host.querySelector('[data-ladder-milestone]')).toBeNull();
      await r.done();
      setFeature('rivalLadder', true);
      r = await mount(c);
      expect(r.host.querySelector('[data-ladder-kicker]')!.textContent).toMatch(/^Startups · Level 1/);
      expect(r.host.querySelector('[data-ca-title]')!.textContent).toBe(ladderName(1));
      expect(r.host.querySelector('[data-ladder-milestone]')!.textContent).toBe('Next milestone · Level 10: CEO trip · +1% Market Share');
      expect(r.host.querySelectorAll('.ca-strip li')).toHaveLength(10);
      const btn = r.host.querySelector('[data-ca-primary]')!;
      expect(btn.querySelector('.k-btn-label')!.textContent).toBe('Run Level 1');
      expect(btn.querySelector('.k-btn-sub')!.textContent).toMatch(/gold · \+\d+ Intel · Auto on$/);
      await r.done();
    } finally { setFeature('rivalLadder', LADDER_DEFAULT); }
  });
  it('"Run Level N" with a signed agent starts that ladder level at once, with the most senior free agent', async () => {
    const { setFeature } = await import('../src/v04/engine/features');
    const { ladderAgent } = await import('../src/v04/ui/hq/competitor');
    const base = load('v022-visit-roll');
    const c = { ...base, siteVisit: undefined } as CompanyState; // the agent is home: free to go
    setFeature('rivalLadder', true);
    try {
      const card = ladderAgent(c, Date.now());
      expect(card).toBeTruthy();
      const calls: ((x: CompanyState) => CompanyState)[] = [];
      const host = document.createElement('div'); document.body.appendChild(host);
      const root = createRoot(host);
      await rAct(async () => root.render(<TavernPage company={c} act={fn => { calls.push(fn); }} />));
      // "Open the map" (Field Agents, Field Kit, the Album) opens the screen and sends nobody
      const map = host.querySelector<HTMLButtonElement>('[data-ca-open]')!;
      expect(map.textContent).toContain('Open the map');
      expect(map.classList.contains('k-btn--primary')).toBe(false);
      await rAct(async () => { map.click(); });
      expect(calls).toHaveLength(0);
      await rAct(async () => (host.querySelector('[data-ca-primary]') as HTMLButtonElement).click());
      await vi.waitFor(() => expect(calls.length).toBe(1));
      const after = calls[0]!(c);
      expect(after.siteVisit?.agent.card).toBe(card);
      expect(after.siteVisit?.ladder).toBe(1);
      await rAct(async () => root.unmount()); host.remove();
    } finally { setFeature('rivalLadder', LADDER_DEFAULT); }
  });
});

describe('"Run it again" on the Field Report (rival ladder)', () => {
  it('a ladder trip\'s report offers Run it again on the next level (a miss: the same level); a chapter trip\'s does not', async () => {
    const { reportOf } = await import('../src/v04/engine/siteVisit');
    const { FieldReportV2 } = await import('../src/v04/ui/siteVisit/FieldReport');
    const c = load('v022-visit-over');
    const r0 = reportOf(c, Date.now());
    const pay = { level: 7, completed: true, gold: 1, intel: 1, first: true, marketShare: 0, crates: 0, tickets: 0 };
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    const filed: string[] = [];
    for (const [ladder, label] of [[pay, 'Level 8'], [{ ...pay, completed: false }, 'Level 7'], [undefined, null]] as const) {
      await rAct(async () => root.render(<FieldReportV2 r={{ ...r0, ladder }} company={c} reduced onFile={t => filed.push(t)} />));
      const btn = document.querySelector<HTMLButtonElement>('[data-run-again]');
      if (label) { expect(btn?.textContent).toContain(label); expect(btn?.textContent).toMatch(/^Run it again/); }
      else expect(btn).toBeNull();
    }
    await rAct(async () => root.render(<FieldReportV2 r={{ ...r0, ladder: pay }} company={c} reduced onFile={t => filed.push(t)} />));
    await rAct(async () => document.querySelector<HTMLButtonElement>('[data-run-again]')!.click());
    expect(filed.at(-1)).toBe('again');
    await rAct(async () => root.unmount()); host.remove(); document.body.innerHTML = '';
  });
});

describe('the hero side (Tommy\'s "two sides"; E9 heroRoster and Farm, behind `rivalLadder`)', () => {
  const withLadder = async <T,>(fn: () => Promise<T>) => {
    const { setFeature } = await import('../src/v04/engine/features');
    setFeature('rivalLadder', true);
    try { return await fn(); } finally { setFeature('rivalLadder', LADDER_DEFAULT); }
  };
  const home = () => ({ ...load('v022-visit-roll'), siteVisit: undefined, gold: 1e12 }) as CompanyState; // one hero, at home, a rich wallet

  it('Heroes lead the page; a row shows level and power, and Train buys Max affordable', () => withLadder(async () => {
    const { heroLevel, heroOf } = await import('../src/v04/engine/heroRoster');
    const c = home();
    const calls: ((x: CompanyState) => CompanyState)[] = [];
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    await rAct(async () => root.render(<TavernPage company={c} act={fn => { calls.push(fn); }} />));
    expect([...host.querySelectorAll('[data-ho-jump]')].map(b => b.textContent)).toEqual(['Heroes', 'Competitor Analysis', 'Case Files']);
    const row = host.querySelector<HTMLElement>('[data-hero]')!;
    const card = row.getAttribute('data-hero')!;
    expect(row.textContent).toContain(`Lv ${heroLevel(c, card)}`);
    expect(row.textContent).toMatch(/power ×\d\.\d\d/);
    const train = row.querySelector<HTMLButtonElement>('[data-hero-train]')!;
    expect(train.textContent).toMatch(/^Train \+\d+/);
    await rAct(async () => train.click());
    const after = calls.at(-1)!(c);
    expect(heroOf(after, card).trained ?? 0).toBeGreaterThan(heroOf(c, card).trained ?? 0);
    await rAct(async () => root.unmount()); host.remove();
  }));
  it('one sheet per hero: three gear slots, and Equip puts a forged hero item on', () => withLadder(async () => {
    const { forgeHeroGear, heroOf } = await import('../src/v04/engine/heroRoster');
    const { gearDef } = await import('../src/v04/engine/content');
    const { CONTENT } = await import('../src/v04/engine/content');
    const weapon = CONTENT.gear.find(g => g.slot === 'weapon')!.id;
    const c = forgeHeroGear(home(), weapon, 'rare');
    const calls: ((x: CompanyState) => CompanyState)[] = [];
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    await rAct(async () => root.render(<TavernPage company={c} act={fn => { calls.push(fn); }} />));
    const card = host.querySelector('[data-hero]')!.getAttribute('data-hero')!;
    await rAct(async () => host.querySelector<HTMLButtonElement>('[data-hero] .tv-hero-open')!.click());
    const sheet = document.querySelector(`[data-hero-sheet="${card}"]`)!;
    expect(sheet.querySelectorAll('.tv-slot')).toHaveLength(3);
    const equip = sheet.querySelector<HTMLButtonElement>('[data-slot="weapon"] [data-equip]')!;
    expect(equip.textContent).toContain(gearDef(weapon).name);
    await rAct(async () => equip.click());
    expect(heroOf(calls.at(-1)!(c), card).gear?.weapon).toBe(equip.getAttribute('data-equip'));
    await rAct(async () => root.unmount()); host.remove(); document.body.innerHTML = '';
  }));
  it('Farm: "Farm Level M · auto" on the best cleared level; while it runs it says so and Stop ends it', () => withLadder(async () => {
    const c = { ...home(), rivalLadder: { best: 5, current: 6 } } as CompanyState;
    let calls: ((x: CompanyState) => CompanyState)[] = [];
    let r = await mount(c);
    const start = r.host.querySelector<HTMLButtonElement>('[data-farm-start]')!;
    expect(start.textContent).toMatch(/^Farm Level 5 · auto/);
    await r.done();
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    await rAct(async () => root.render(<TavernPage company={c} act={fn => { calls.push(fn); }} />));
    await rAct(async () => host.querySelector<HTMLButtonElement>('[data-farm-start]')!.click());
    const farming = calls.at(-1)!(c);
    expect(farming.rivalLadder?.farm?.level).toBe(5);
    await rAct(async () => root.render(<TavernPage company={farming} act={fn => { calls.push(fn); }} />));
    expect(host.querySelector('[data-farming]')!.textContent).toMatch(/^Farming Level 5/);
    await rAct(async () => host.querySelector<HTMLButtonElement>('[data-farm-stop]')!.click());
    expect(calls.at(-1)!(farming).rivalLadder?.farm).toBeUndefined();
    await rAct(async () => root.unmount()); host.remove();
    calls = []; r = undefined as never;
  }));
});
