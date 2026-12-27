// @vitest-environment jsdom
// v0.10 navigation (docs/42_NAVIGATION.md): the Defend button's states and targets, Back and Escape, focus, and every
// v0.9 destination reachable from the new information architecture.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { awaySummary } from '../src/v04/engine/away';
import { stationedIn } from '../src/v04/engine/dungeon';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { startRaid } from '../src/v04/engine/raid';
import { decodeSave, V04_SAVE_KEY } from '../src/v04/engine/save';
import { breakRoom } from '../src/v04/engine/staffing';
import { FEATURE_UNLOCKS, setShowAllFeatures } from '../src/v04/engine/unlocks';
import { canDefend, defendState, frontierOf, previewRaid, runDefend, runFix, emptyBossGate, GATE_ROOM, STATUS_FIT } from '../src/v04/ui/defend';
import { backStack } from '../src/v04/ui/nav';
import { setFeature } from '../src/v04/engine/features';
import { goBack, goButton, goTo, goTown, type GoRoom } from './goNav';
import {
  BAR, barOf, EVERYTHING, isTabRoot, hqGroups, LEGACY_TAB, PARENT, quickActions, ROOM, ROOMS, targetOfTab, targetOfWhere, trail,
  type CompanySection, type GearSection, type NavTarget, type Room, type ShellSheet,
} from '../src/v04/ui/rooms';

const fixture = (name: string) => readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8');
const load = (name: string) => decodeSave(fixture(name));
const TODAY = '2026-12-24';
const empty = () => ({ mini: [], mid: [], final: [] });
/** Nobody posted in dungeon n (bosses and rooms). */
const unstaff = (c: CompanyState, n: number): CompanyState => ({ ...c, dungeons: c.dungeons.map(d => (d.n === n ? { ...d, bosses: empty(), rooms: {} } : d)) });

describe('Defend: states and targets', () => {
  it('a fresh company defends its frontier: the next party and its threat read on the button', () => {
    const c = newPlayerCompany('nav-fresh');
    const p = previewRaid(c, frontierOf(c).n)!;
    expect(p.party).toBe(startRaid(c, 1).raid!.info.name);
    const s = defendState(c, { party: p.party, threat: p.threat });
    expect(s).toMatchObject({ mode: 'start', label: 'Defend', target: 1 });
    // v1.0 UX pass 2 (C3): an empty boss room says only that (the line fits); otherwise the party is named
    if (p.threat === 'unstaffed') expect(s.status).toBe(`${GATE_ROOM[emptyBossGate(c, 1)!]} room empty`); else expect(s.status).toContain(p.party); // Q1-003: the room is named
    expect(s.status.length).toBeLessThanOrEqual(STATUS_FIT);
    const next = runDefend(c, s, 0);
    expect(next.raid?.dungeon).toBe(1);
    expect(next.raid?.turn).toBe(0); // turn 0: the Incident Report opens first
  });

  it('a raid in progress: Resume, with the turn; the tap changes nothing in the company', () => {
    const c = startRaid(newPlayerCompany('nav-resume'), 1);
    const raid = { ...c, raid: { ...c.raid!, turn: 9 } };
    const s = defendState(raid);
    expect(s).toMatchObject({ mode: 'resume', label: 'Resume', status: 'Raid in progress · turn 9', target: 1 });
    expect(runDefend(raid, s, 0)).toBe(raid);
  });

  it('the away haul pending: "Collect first", and one tap collects and opens the raid', () => {
    const c = load('0.5h');
    const now = Date.now();
    expect(awaySummary(c, now).meaningful).toBe(true);
    const s = defendState(c, { awayPending: true });
    expect(s).toMatchObject({ mode: 'collect', status: 'Collect first' });
    const next = runDefend(c, s, now);
    expect(next.gold).toBeGreaterThan(c.gold);
    expect(next.raid?.dungeon).toBe(frontierOf(c).n);
  });

  it('a statement on screen does not block: Defend files it and opens the frontier', () => {
    const c = load('state-outcome');
    expect(c.lastOutcome).toBeTruthy();
    const s = defendState(c);
    expect(s.mode).toBe('start');
    const next = runDefend(c, s, Date.now());
    expect(next.lastOutcome).toBeNull();
    expect(next.raid?.dungeon).toBe(frontierOf(c).n);
  });

  it('disabled with a one-tap fix: relocate the previous team to a fresh frontier', () => {
    const base = load('0.5h');
    const d2 = base.dungeons.find(d => d.n === 2)!;
    // Dungeon 1 holds the team; dungeon 2 (the frontier) is empty.
    const c: CompanyState = { ...base, lastOutcome: null, dungeons: base.dungeons.map(d => (d.n === 1 ? { ...d, bosses: d2.bosses, rooms: {} } : { ...d, bosses: empty(), rooms: {} })) };
    const s = defendState(c);
    expect(s.mode).toBe('blocked');
    expect(s.status).toMatch(/^Staff .+ first$/);
    expect(s.fix).toMatchObject({ kind: 'relocate', from: 1, to: 2 });
    expect(runDefend(c, s, 0)).toBe(c); // the disabled button itself does nothing
    const fixed = runFix(c, s.fix!, Date.now());
    expect(canDefend(fixed, 2)).toBe(true);
    expect(defendState(fixed).mode).toBe('start');
  });

  it('disabled with idle monsters: the fix posts them at the frontier', () => {
    let c = load('0.5h');
    c = unstaff(unstaff({ ...c, lastOutcome: null }, 1), 2);
    expect(breakRoom(c).length).toBeGreaterThan(0);
    const s = defendState(c);
    expect(s.fix).toMatchObject({ kind: 'fill', n: 2 });
    const fixed = runFix(c, s.fix!, 0);
    expect(stationedIn(fixed.dungeons.find(d => d.n === 2)!).length).toBeGreaterThan(0);
    expect(defendState(fixed).mode).toBe('start');
  });

  it('disabled with nobody to post: the fix is the Hire room', () => {
    const c0 = newPlayerCompany('nav-empty');
    const c = { ...unstaff(c0, 1), monsters: [] };
    const s = defendState(c);
    expect(s).toMatchObject({ mode: 'blocked', fix: { kind: 'hire' } });
    expect(runFix(c, s.fix!, 0)).toBe(c);
  });

  it('every dungeon cleared: Defend replays the deepest one', () => {
    const c0 = newPlayerCompany('nav-replay');
    const c = { ...c0, dungeons: c0.dungeons.map(d => ({ ...d, cleared: true })) };
    const s = defendState(c, { party: 'Somebody', threat: 'even' });
    expect(s.status).toBe('Even · Replay · Somebody');
    expect(s.target).toBe(c.dungeons.at(-1)!.n);
  });
});

describe('the information architecture', () => {
  it('four bar rooms around Defend (Town · Dungeons · DEFEND · Crew · HQ); the Town is home; drill-ins sit under their opener', () => {
    expect(BAR.map(b => b.id)).toEqual(['town', 'dungeons', 'crew', 'hq']);
    expect(barOf('gear')).toBe('town'); // the Forge is in the Town
    expect(barOf('gear', 'hq')).toBe('hq'); // opened from Company HQ, it sits under HQ
    expect(barOf('hire', 'crew')).toBe('crew'); // Crew's Hire button
    expect(barOf('company')).toBe('hq');
    for (const r of ROOMS) expect(trail(r)[0]).toBe('town');
    expect(trail('gear')).toEqual(['town', 'gear']);
    expect(trail('company')).toEqual(['town', 'hq', 'company']);
    expect(PARENT.town).toBeNull();
    expect(ROOMS.filter(isTabRoot)).toEqual(['town', 'dungeons', 'crew', 'hq']);
    for (const r of ROOMS) expect(ROOM[r].line.length).toBeLessThanOrEqual(32); // one short line each
  });

  it('every v0.9 tab and every rollout "Show me" has a home', () => {
    for (const tab of ['home', 'crew', 'gear', 'hire', 'company'] as const) expect(ROOMS).toContain(targetOfTab(tab).room);
    expect(LEGACY_TAB.home).toBe('dungeons');
    for (const f of FEATURE_UNLOCKS) expect(ROOMS).toContain(targetOfWhere(f.where).room);
    expect(targetOfWhere('gear:forge')).toEqual({ room: 'gear', gear: 'forge' });
    expect(targetOfWhere('gear:treasury')).toEqual({ room: 'gear', gear: 'treasury' });
  });

  it('the Everything index maps every old screen, drawer and section, A to Z', () => {
    const names = EVERYTHING.map(e => e.name);
    expect([...names].sort((a, b) => a.localeCompare(b))).toEqual(names);
    const targets: NavTarget[] = EVERYTHING.map(e => e.target);
    for (const room of ROOMS.filter(r => r !== 'hq' && r !== 'hire')) expect(targets.some(t => t.room === room), room).toBe(true); // v1.0 S3: 'hire' is only a redirect to the Mixer's Recruit now
    for (const id of ['case_files'] as CompanySection[]) expect(targets.some(t => t.company === id), id).toBe(true);
    // the six buildings: Rank, the Boardroom and the Investors are Head Office sections (NavTarget.section), not Company drawers
    for (const id of ['rank', 'boardroom', 'investors']) expect(targets.some(t => t.room === 'hq' && t.section === id), id).toBe(true);
    for (const id of ['inventory', 'forge', 'treasury'] as GearSection[]) expect(targets.some(t => t.gear === id), id).toBe(true);
    for (const id of ['settings', 'handbook'] as ShellSheet[]) expect(targets.some(t => t.sheet === id), id).toBe(true);
    // S6 (six buildings): the Briefing and Board Meetings live on the Notice Board page, not a sheet or a Company drawer.
    expect(EVERYTHING.filter(e => /Briefing|Board Meeting/.test(e.name)).every(e => e.target.room === 'notices')).toBe(true);
    // v0.9 drawers that live inside a room are named, so a player can find them.
    // K1 Phase 3: one name each (nav/places.ts); an older name is a search word (`also`), so it still finds the place.
    const findable = EVERYTHING.flatMap(e => [e.name, ...(e.also ?? [])]);
    for (const name of ['Staffing plan', 'Dungeon portfolio', 'Supervisors', 'Remodel', 'Temp Agency', 'Personnel files', 'Backups', 'Orientation replay', 'Exit Interview', 'Item Audits', 'Careers', 'Mergers'])
      expect(findable.some(n => n.startsWith(name)), name).toBe(true);
  });

  it('Company HQ lists every department; closed ones say when they open; red badges mean free', () => {
    const c = newPlayerCompany('nav-hq');
    const rows = hqGroups(c, 0, TODAY).flatMap(g => g.rows);
    for (const id of ['dungeons', 'crew', 'tavern', 'gear', 'forge', 'treasury', 'company', 'briefing', 'strategy_board', 'directors', 'case_files', 'buyout', 'handbook', 'everything', 'settings'])
      expect(rows.some(r => r.id === id), id).toBe(true);
    expect(rows.find(r => r.id === 'forge')!.locked).toBe('Opens after Dungeon 1');
    expect(rows.find(r => r.id === 'case_files')!.locked).toBe('Opens after Dungeon 2') // v0.10 balance R-011: Case Files at the D2 clear;
    expect(rows.find(r => r.id === 'briefing')!.locked).toBe('Opens after 10 raids');
    expect(rows.find(r => r.id === 'crew')!.free).toBe('Free hire'); // the first hire is free (v1.0 S3: hiring is the Monster Mixer's)
    const all = hqGroups(setShowAllFeatures(c, true), 0, TODAY).flatMap(g => g.rows);
    expect(all.filter(r => r.locked)).toEqual([]);
  });

  it('quick actions: collect, post idle staff, a free hire, the Briefing', () => {
    expect(quickActions(newPlayerCompany('nav-q'), 0, TODAY).map(q => q.id)).toEqual(['hire']);
    const c = load('0.5h');
    expect(quickActions(c, Date.now(), TODAY).map(q => q.id)).toContain('collect');
    const idle = unstaff({ ...c, lastOutcome: null }, 2);
    expect(quickActions(idle, Date.now(), TODAY).map(q => q.id)).toContain('staff');
  });
});

// ---------- the app ----------
describe('V04App navigation', () => {
  // The Handbook and the reward reveal are lazy chunks (v1.0 W8, docs/46 §6), prefetched on idle in the app. Load them
  // before the first mount so a first open never races the chunk (it failed on a cold module cache).
  beforeAll(async () => { await import('../src/v04/ui/reward/RewardReveal'); await import('../src/v04/ui/help/HandbookDrawer'); await new Promise(r => setTimeout(r, 0)); }, 120_000); // a cold import under load can take longer than the default 10 s hook timeout
  let host: HTMLDivElement, root: Root;
  beforeEach(() => { localStorage.clear(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); localStorage.clear(); document.body.innerHTML = ''; setFeature('goBar', null); });
  const settle = async (ms = 0) => { for (let i = 0; i < 4; i++) await reactAct(async () => { await new Promise(r => setTimeout(r, ms)); }); };
  /** v0.34: the legacy tab bar is the fallback behind the `goBar` switch; its own tests pin the switch off. */
  const legacyBar = () => setFeature('goBar', false);
  const go = (r: GoRoom) => goTo(r, click);
  const nav = () => document.querySelector<HTMLElement>('nav[aria-label="Main"]')!;
  const bar = (id: string) => nav().querySelector<HTMLButtonElement>(`[data-bar="${id}"]`)!;
  const title = () => document.querySelector('.v10-room h1')?.textContent;
  const click = async (el: Element | null | undefined) => { expect(el).toBeTruthy(); reactAct(() => { (el as HTMLElement).click(); }); await settle(); };
  const escape = async () => { reactAct(() => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); }); await settle(); };
  const dialog = (name: string) => document.querySelector(`[role="dialog"][aria-label="${name}"]`);
  /** Close the away sheet and any first-time explainers, as a player would. */
  const calm = async () => {
    for (let i = 0; i < 8; i++) {
      const b = [...document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')].find(x => /^(Got it|Close|No thanks)$/.test(x.textContent?.trim() ?? '') || x.getAttribute('aria-label') === 'Close');
      if (!b) break;
      await click(b);
    }
  };
  const mount = async (save?: string) => {
    if (save) localStorage.setItem(V04_SAVE_KEY, save);
    const { V04App } = await import('../src/v04/ui/V04App');
    reactAct(() => root.render(<V04App />));
    await settle(10);
    await calm();
  };

  it('the GO bar (v0.34): a Main landmark, ‹ Back · GO · Town; Home is the Town; the room header names the room', async () => {
    await mount();
    expect([...nav().querySelectorAll('button')].map(b => b.querySelector('span, b')?.textContent)).toEqual(['Back', 'GO', 'Town']);
    expect(goTown()!.getAttribute('aria-current')).toBe('page');
    expect(goBack()!.getAttribute('aria-disabled')).toBe('true'); // the Town with nothing open: nowhere to go back to
    expect(title()).toBe('Town');
    expect(document.querySelectorAll('h1')).toHaveLength(1);
    expect(nav().querySelectorAll('.k-gobar-go')).toHaveLength(1); // one red button
    await go('dungeons');
    expect(title()).toBe('Dungeons');
    expect(goTown()!.getAttribute('aria-current')).toBeNull();
    expect(goButton()!.getAttribute('data-go')).toMatch(/^defend/); // GO is Defend on the Dungeons page
    await go('crew');
    expect(title()).toBe('Monster Mixer');
    expect(goBack()!.getAttribute('aria-disabled')).toBeNull();
    expect(document.querySelectorAll('nav[aria-label="Main"]')).toHaveLength(1); // the tab bar is gone, not doubled
  }, 30_000);

  it('the legacy tab bar (goBar off, the fallback): exactly five slots with Defend in the middle; Home is the Town', async () => {
    legacyBar();
    await mount();
    const items = [...nav().querySelectorAll('button')].map(b => b.textContent);
    expect(items).toHaveLength(5);
    expect(items[2]).toMatch(/^Defend/);
    expect(items.filter(t => !/^Defend/.test(t ?? ''))).toEqual(['Town', 'Dungeons', 'Crew', 'HQ']);
    expect(bar('town').getAttribute('aria-current')).toBe('page');
    expect(title()).toBe('Town');
    expect(document.querySelectorAll('h1')).toHaveLength(1);
    expect(nav().querySelectorAll('.ds-defend')).toHaveLength(1); // one tomato button
    await click(bar('dungeons'));
    expect(title()).toBe('Dungeons');
    await click(bar('crew'));
    expect(title()).toBe('Monster Mixer');
    expect(bar('crew').getAttribute('aria-current')).toBe('page');
    expect(bar('dungeons').getAttribute('aria-current')).toBeNull();
    expect(nav().querySelector('.v10-defend')).toBeTruthy(); // Defend on every screen
  }, 30_000);

  it('Escape and Back close the top sheet first, then go up one level', async () => {
    await mount();
    await go('hq');
    // the HQ desk is a lazy room (bundle budget, K1 k1-017): wait for its chunk like the Crew and Gear rooms
    await vi.waitFor(() => expect(document.querySelector('[data-hq="gear"]')).not.toBeNull(), { timeout: 5000 });
    await click(document.querySelector('[data-hq="gear"]'));
    await calm();
    expect(title()).toBe('Blacksmith');
    // Opened from Head Office: under the GO bar (one back pattern) the bar's ‹ Back goes there; no second back in the title bar.
    expect(document.querySelector('.v10-room')!.getAttribute('data-up')).toBe('hq');
    expect(document.querySelector('.v10-room-back')).toBeNull();
    // A sheet over Gear: Escape closes it and the room stays.
    await click(document.querySelector('.v10-room-help'));
    expect(dialog('Employee Handbook')).toBeTruthy();
    await escape();
    expect(dialog('Employee Handbook')).toBeNull();
    expect(title()).toBe('Blacksmith');
    // Then one level at a time: the phone's Back (the same stack) and Escape.
    reactAct(() => { backStack.pop(); });
    await settle();
    expect(title()).toBe('Head Office');
    await escape();
    expect(title()).toBe('Town'); // a tab root goes back to the Town
    await escape(); // the root: nothing left to close, nothing changes
    expect(title()).toBe('Town');
    // v1.0 S3 (the six-buildings plan): monster hiring is the Monster Mixer's Recruit section, so Crew's "Hire" stays on
    // the page (it scrolls to the candidates) instead of drilling into the Tavern.
    await go('crew');
    await click(document.querySelector('[data-crew-hire]'));
    expect(title()).toBe('Monster Mixer'); // still on the room itself
    expect(document.querySelector('[data-mixer] #mx-recruit [data-candidate]')).toBeTruthy();
    // The GO bar's ‹ Back is the same stack: the Mixer goes back to the Town.
    await click(goBack());
    expect(title()).toBe('Town');
  }, 30_000);

  it('drawers take focus, keep Tab inside (and the GO bar a Tab away), give it back on close, and never stack two deep', async () => {
    await mount();
    await go('hq');
    const opener = document.querySelector<HTMLButtonElement>('[data-hq="everything"]')!;
    opener.focus();
    await click(opener);
    const sheet = dialog('Everything, A to Z')!;
    expect(sheet).toBeTruthy();
    expect(sheet.contains(document.activeElement)).toBe(true);
    expect(document.activeElement?.tagName).toBe('H2');
    // Tab from the sheet's last control reaches the GO bar (drawn above every sheet, focus.tsx [data-focus-keep]); Tab
    // from the bar's last control (Town) wraps to the sheet's first.
    const buttons = [...sheet.querySelectorAll<HTMLButtonElement>('button')];
    const tab = () => reactAct(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true })); });
    buttons.at(-1)!.focus();
    tab();
    expect(document.activeElement).toBe(goBack());
    goTown()!.focus();
    tab();
    expect(document.activeElement).toBe(buttons[0]);
    await escape();
    expect(dialog('Everything, A to Z')).toBeNull();
    expect(document.activeElement).toBe(opener);
  }, 30_000);

  it('a drawer opened from a drawer replaces it on screen (never two deep), with a way back to the first', async () => {
    await mount(fixture('state-buyout'));
    // Head Office shows the buyout inline (six buildings); the Investor Buyout drawer is still on the Rank room (the HUD ring)
    await click([...document.querySelectorAll<HTMLButtonElement>('button')].find(b => /Open Company$/.test(b.getAttribute('aria-label') ?? '')));
    await vi.waitFor(() => expect(document.querySelector('[data-spot="buyout"]')).not.toBeNull(), { timeout: 5000 });
    await click(document.querySelector('[data-spot="buyout"]'));
    await settle(20);
    const buyout = dialog('Investor Buyout')!;
    await click(buyout.querySelector('.v6h-help'));
    expect(document.querySelectorAll('.v6-drawer-scrim')).toHaveLength(2);
    expect(document.querySelectorAll('.v6-drawer-scrim:not(.v10-under)')).toHaveLength(1);
    expect(buyout.closest('.v6-drawer-scrim')!.classList.contains('v10-under')).toBe(true);
    expect(buyout.closest('.v6-drawer-scrim')!.hasAttribute('inert')).toBe(true);
    // K1 Phase 3 (one back pattern): under the GO bar the sheet has no crumb of its own; the bar's ‹ Back pops the top sheet.
    expect(document.querySelector('.v10-drawer-back')).toBeNull();
    await click(goBack());
    expect(document.querySelectorAll('.v6-drawer-scrim')).toHaveLength(1);
    expect(buyout.closest('.v6-drawer-scrim')!.classList.contains('v10-under')).toBe(false);
  }, 30_000);

  it('GO opens the Incident Report from the Dungeons page; the bar stays over the raid; leaving it, GO says Resume raid', async () => {
    await mount();
    await go('dungeons');
    const defend = goButton()!;
    expect(defend.getAttribute('data-go')).toBe('defend');
    expect(defend.getAttribute('aria-disabled')).toBeNull();
    expect(document.getElementById(defend.getAttribute('aria-describedby')!)?.textContent).toBeTruthy();
    await click(defend);
    expect(document.querySelector('.v5-intro[role="dialog"]')).toBeTruthy();
    expect(goButton()!.getAttribute('data-go')).toBe('in-raid'); // the bar stays over the raid (rule 2); GO is idle there
    expect(goButton()!.getAttribute('aria-disabled')).toBe('true');
    await click(goTown()); // Town is one tap from the raid
    expect(title()).toBe('Town');
    expect(goButton()!.getAttribute('data-go')).toBe('resume-raid');
    expect(goButton()!.textContent).toMatch(/Resume raid · D\d/);
    await click(goButton());
    expect(document.querySelector('.v5-raid')).toBeTruthy();
  }, 30_000);

  it('the legacy tab bar (goBar off): Defend opens the Incident Report from any room; leaving the raid shows Resume', async () => {
    legacyBar();
    await mount();
    await click(bar('crew'));
    const defend = nav().querySelector<HTMLButtonElement>('.v10-defend')!;
    expect(defend.getAttribute('aria-disabled')).toBeNull();
    expect(document.getElementById(defend.getAttribute('aria-describedby')!)?.textContent).toBeTruthy();
    await click(defend);
    expect(document.querySelector('.v5-intro[role="dialog"]')).toBeTruthy();
    expect(document.querySelector('nav[aria-label="Main"]')).toBeNull(); // raid mode: the board has the screen
    await click([...document.querySelectorAll('button')].find(b => /Dungeons/.test(b.textContent ?? '')));
    expect(title()).toBe('Dungeons');
    const resume = nav().querySelector<HTMLButtonElement>('.v10-defend')!;
    expect(resume.textContent).toMatch(/^Resume.*Raid in progress · turn 0/);
    await click(resume);
    expect(document.querySelector('.v5-raid')).toBeTruthy();
  }, 30_000);

  it('a blocked Defend: on the Dungeons page GO carries the one-tap fix, and the raid is open after it', async () => {
    const raw = JSON.parse(fixture('0.5h'));
    const d2 = raw.company.dungeons.find((d: { n: number }) => d.n === 2);
    raw.company.lastOutcome = null;
    raw.company.dungeons = raw.company.dungeons.map((d: { n: number }) => (d.n === 1 ? { ...d, bosses: d2.bosses, rooms: {} } : { ...d, bosses: empty(), rooms: {} }));
    await mount(JSON.stringify(raw));
    await go('dungeons');
    expect(goButton()!.getAttribute('data-go')).toBe('defend-fix');
    expect(goButton()!.textContent).toMatch(/Relocate the D\d team/);
    expect(document.querySelector('[data-dock]')).toBeNull(); // the Defend docks retire under the GO bar
    await click(goButton());
    await vi.waitFor(() => expect(goButton()!.getAttribute('data-go')).toBe('defend'));
    expect(goButton()!.getAttribute('aria-disabled')).toBeNull();
  }, 30_000);

  it('the legacy tab bar (goBar off): a blocked Defend is aria-disabled, says why, and the fix chip fixes it in one tap', async () => {
    legacyBar();
    const raw = JSON.parse(fixture('0.5h'));
    const d2 = raw.company.dungeons.find((d: { n: number }) => d.n === 2);
    raw.company.lastOutcome = null;
    raw.company.dungeons = raw.company.dungeons.map((d: { n: number }) => (d.n === 1 ? { ...d, bosses: d2.bosses, rooms: {} } : { ...d, bosses: empty(), rooms: {} }));
    await mount(JSON.stringify(raw));
    const defend = () => nav().querySelector<HTMLButtonElement>('.v10-defend')!;
    expect(defend().getAttribute('aria-disabled')).toBe('true');
    expect(defend().textContent).toMatch(/Staff .+ first/);
    await click(defend()); // nothing happens
    expect(document.querySelector('.v5-intro')).toBeNull();
    await click(document.querySelector('[data-fix="relocate"]'));
    expect(defend().getAttribute('aria-disabled')).toBeNull();
  }, 30_000);

  it('every v0.9 destination is reachable: each room, each Gear section, each Company drawer, each HQ sheet', async () => {
    await mount(fixture('state-buyout')); // after a buyout every department is open
    // S5 (I1 note 2): the HQ quick-link chips are retired; each place is reached the way a player now would: Dungeons and
    // Crew from the bar, the Tavern from Crew's Hire, the Forge from Gear's tabs, the Handbook and Settings from the Menu.
    const via = async (open: () => Promise<void>, check: () => boolean, label: string) => {
      await open();
      await settle(20);
      expect(check(), label).toBe(true);
      await calm();
    };
    const fromHq = (hq: string) => async () => { await go('hq'); await calm(); await click(document.querySelector(`[data-hq="${hq}"]`)); };
    const fromMenu = (row: string) => async () => { await click(document.querySelector('[data-help-menu]')); await click(document.querySelector(`[data-menu="${row}"]`)); };
    const reach = (hq: string, check: () => boolean, label: string) => via(fromHq(hq), check, label);
    const room = (r: Room) => () => title() === ROOM[r].name;
    await via(() => go('dungeons'), room('dungeons'), 'Dungeons');
    await via(() => go('crew'), () => room('crew')() && !!document.querySelector('.v4-crew'), 'Crew');
    await via(async () => { await go('crew'); await calm(); await click(document.querySelector('[data-crew-hire]')); }, () => room('crew')() && !!document.querySelector('[data-mixer] #mx-recruit [data-candidate]'), 'Hire'); // v1.0 S3: hiring is the Mixer's Recruit section
    await reach('gear', () => room('gear')() && !!document.querySelector('.g6-screen'), 'Blacksmith');
    // v1.0 S4 (the Blacksmith page): the Forge is a section of the one page, not a tab.
    await via(async () => { await fromHq('gear')(); await calm(); }, () => room('gear')() && !!document.querySelector('#bs-forge'), 'Forge');
    await reach('treasury', () => !!document.querySelector('section[aria-label="Treasury"], [role="region"][aria-label="Treasury"]'), 'Treasury');
    // Head Office (six buildings): rank, Boardroom and Investors are sections of the page, not drawers
    await reach('company', () => room('hq')() && !!document.querySelector('#ho-rank [data-career-sheet]'), 'Company');
    await reach('strategy_board', () => room('hq')() && !!document.querySelector('#ho-board [data-boardroom="strategy_board"]'), 'Strategy Board');
    await reach('directors', () => !!document.querySelector('#ho-board [data-boardroom="directors"]'), 'Directors');
    await reach('case_files', () => !!dialog('Case Files'), 'Case Files');
    await reach('buyout', () => room('hq')() && !!document.querySelector('#ho-investors [data-partners-card]'), 'Buyout');
    await reach('briefing', () => room('notices')() && !!document.querySelector('[data-room="notices"]'), 'Briefing'); // S6: the Notice Board page
    await via(fromMenu('handbook'), () => !!dialog('Employee Handbook'), 'Handbook');
    await reach('everything', () => !!dialog('Everything, A to Z'), 'Everything');
    await via(fromMenu('settings'), () => !!dialog('Settings'), 'Settings');
  }, 60_000);

  it('NavTarget.section: the A to Z\'s Investor Buyout lands on Head Office and scrolls to its Investors section', async () => {
    const scrolled: Element[] = [];
    const was = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (this: Element) { scrolled.push(this); } as typeof was;
    try {
      await mount(fixture('state-buyout'));
      await go('hq'); // I1: under the GO bar (on from v0.34) there is no HQ tab
      await vi.waitFor(() => expect(document.querySelector('[data-hq="everything"]')).not.toBeNull(), { timeout: 5000 });
      await click(document.querySelector('[data-hq="everything"]'));
      await click([...dialog('Everything, A to Z')!.querySelectorAll('button')].find(b => /^Investor Buyout/.test(b.textContent ?? '')));
      await settle(20);
      expect(title()).toBe('Head Office');
      await vi.waitFor(() => expect(scrolled.some(e => e.getAttribute('data-section') === 'investors')).toBe(true), { timeout: 4000 });
    } finally { Element.prototype.scrollIntoView = was; }
  }, 30_000);

  it('Head Office opens the Strategy Board on its own page: no drawer, no new room (the six buildings, 2026-12-26)', async () => {
    await mount(fixture('state-buyout'));
    await go('hq');
    await vi.waitFor(() => expect(document.querySelector('[data-hq="strategy_board"]')).not.toBeNull(), { timeout: 5000 });
    await click(document.querySelector('[data-hq="strategy_board"]'));
    await settle(20);
    expect(dialog('Strategy Board')).toBeNull();
    expect(title()).toBe('Head Office');
    expect(document.querySelector('#ho-board [data-boardroom="strategy_board"]')).toBeTruthy();
  }, 30_000);
});

describe('Q1-003: Defend names the empty boss room, from the board\'s read', () => {
  it('a company with only the mini-boss room empty says "Mini-boss room empty"; posted rooms never read as empty', () => {
    const c0 = newPlayerCompany('q1-003');
    const n = frontierOf(c0).n;
    const c = { ...c0, dungeons: c0.dungeons.map(d => (d.n === n ? { ...d, bosses: { ...d.bosses, mini: [] } } : d)) };
    expect(emptyBossGate(c, n)).toBe('mini');
    expect(defendState(c, { threat: 'unstaffed' }).status).toBe('Mini-boss room empty');
    const full = c0.dungeons.find(d => d.n === n)!;
    if (full.bosses.mini.length && full.bosses.mid.length && full.bosses.final.length) expect(previewRaid(c0, n)?.threat).not.toBe('unstaffed');
    for (const g of ['Mini-boss', 'Mid-boss', 'Final boss']) expect(`${g} room empty`.length).toBeLessThanOrEqual(STATUS_FIT);
  });
});
