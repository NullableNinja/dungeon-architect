// @vitest-environment jsdom
// v1.0 polish (docs/43 W1, W3, W4, W5; change 20261224-claude-v1-polish-001): the shift report (R-026), "Since you left"
// headlines (R-047), Tips & memos and the New departments tray (R-057), the folded Dungeons header (JUN-12 / R-063) and
// the small fixes (rarity letters, heading order, the coach's Skip, incident art, the Remodel footer). Presentation only.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
// @ts-ignore -- Node built-ins for fixtures and stylesheets; the browser project has no Node types.
import { readFileSync } from 'node:fs';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { awaySummary, type AwaySummary } from '../src/v04/engine/away';
import { OFFLINE } from '../src/v04/engine/data05'; // v1.0 readiness #1
import { INCIDENT_IDS } from '../src/v04/engine/battleControls';
import type { CompanyState } from '../src/v04/engine/company';
import { localDateKey } from '../src/v04/engine/daily';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { decodeSave, V04_SAVE_KEY } from '../src/v04/engine/save';
import { RARITY_IDS } from '../src/v04/engine/types';
import { announceMark, BASELINE_MARK, featureUnlock, type FeatureId } from '../src/v04/engine/unlocks';
import { incidentCard, INCIDENT_ICON } from '../src/v04/ui/BattleControls';
import { RARITY_LETTER } from '../src/v04/ui/GearScreen';
import { AwaySheet } from '../src/v04/ui/AwayGoals';
import { HomeScreen } from '../src/v04/ui/HomeScreen';
import { HandbookDrawer } from '../src/v04/ui/help/Help';
import { FIRST_HOME_MARK } from '../src/v04/ui/guide/Cues';
import { endTour, startTour } from '../src/v04/ui/guide/Spotlight';
import { DEPARTMENT_TOURS, stepTour } from '../src/v04/ui/guide/tours';
import { resetGuide } from '../src/v04/ui/guide/queue';
import { DESK_FOLD_QUERY, resetDeskFold, tourWantsDesk } from '../src/v04/ui/polish/desk';
import { GUILT_WORDS, HEADLINES_MAX, shiftHours, sinceYouLeft } from '../src/v04/ui/polish/headlines';
import { archiveOf, markVisited, newDepartments, onReplay, visitMark, type ReplayRequest } from '../src/v04/ui/polish/memoLog';
import { NewDepartmentsTray } from '../src/v04/ui/polish/TipsArchive';
import {
  better, clockOut, countsOf, dueReport, emptyShiftStore, fileReport, hideShift, openShift, readShiftStore, reportOf, SHIFT_END_MS, SHIFT_KEY,
  shiftEnded, startShift, trackShift, worthReporting, writeShiftStore, type ShiftStore,
} from '../src/v04/ui/polish/shift';
import { ShiftReportCard } from '../src/v04/ui/polish/ShiftReport';
import { uxNextSteps } from '../src/v04/ui/ux2/nowSteps';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const fixture = (name: string) => readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8');
const load = (name: string): CompanyState => decodeSave(fixture(name));
const css = (path: string) => readFileSync(path, 'utf8') as string;
const MIN = 60_000;
const won = (c: CompanyState, n: number): CompanyState => ({ ...c, counters: { ...c.counters, raidsWon: c.counters.raidsWon + n, raids: c.counters.raids + n } });
const lost = (c: CompanyState, n: number): CompanyState => ({ ...c, counters: { ...c.counters, raidsLost: c.counters.raidsLost + n, raids: c.counters.raids + n } });

// ---------- R-026: the shift ----------
describe('R-026 the shift report: what a shift counts', () => {
  const c0 = newPlayerCompany('shift-a');
  it('counts raids won and lost, gold earned (rises only) and the best moment', () => {
    let s = startShift(c0, 0);
    let c = { ...won(c0, 3), gold: c0.gold + 500 };
    s = trackShift(s, c, MIN);
    c = { ...lost(c, 1), gold: c.gold - 200 }; // spending is not "earned"
    s = trackShift(s, c, 2 * MIN);
    c = { ...c, gold: c.gold + 100 };
    s = trackShift(s, c, 3 * MIN);
    const r = reportOf(s, c, 3 * MIN);
    expect(r).toMatchObject({ won: 3, lost: 1, gold: 600, startedAt: 0, endedAt: 3 * MIN });
    expect(worthReporting(r)).toBe(true);
    expect(worthReporting(reportOf(startShift(c0, 0), c0, MIN))).toBe(false); // nothing happened: no card
  });
  it('a promotion beats a clear beats a merger beats a win; the bigger win wins', () => {
    const win = (gold: number) => ({ kind: 'win' as const, text: `+${gold}`, gold });
    expect(better(win(10), win(50))).toEqual(win(50));
    expect(better(win(50), win(10))).toEqual(win(50));
    expect(better({ kind: 'merge', text: 'm' }, win(999))!.kind).toBe('merge');
    expect(better({ kind: 'clear', text: 'c' }, { kind: 'merge', text: 'm' })!.kind).toBe('clear');
    expect(better({ kind: 'clear', text: 'c' }, { kind: 'promotion', text: 'p' })!.kind).toBe('promotion');
    expect(better(null, win(1))).toEqual(win(1));
  });
  it('reads the moments from the company: a promotion, a clear (by name), mergers', () => {
    let s = startShift(c0, 0);
    const cleared = { ...c0, dungeons: c0.dungeons.map(d => ({ ...d, cleared: true })) };
    s = trackShift(s, cleared, MIN);
    expect(s.best).toMatchObject({ kind: 'clear' });
    expect(s.best!.text).toMatch(/^Cleared /);
    s = trackShift(s, { ...cleared, rank: c0.rank + 1 }, 2 * MIN);
    expect(s.best).toMatchObject({ kind: 'promotion' });
    expect(s.best!.text).toMatch(/^Promoted to /);
    const merged = trackShift(startShift(c0, 0), { ...c0, stats: { ...c0.stats, merges: c0.stats.merges + 2 } }, MIN);
    expect(merged.best).toEqual({ kind: 'merge', text: 'Signed 2 mergers' });
  });
  it('ends after two minutes hidden, or two minutes without a sign of life (a closed tab)', () => {
    const s = startShift(c0, 0);
    expect(shiftEnded(s, SHIFT_END_MS - 1)).toBe(false);
    expect(shiftEnded(s, SHIFT_END_MS)).toBe(true);
    const hidden = hideShift({ v: 1, current: { ...s, lastSeen: 10 * MIN }, report: null }, 10 * MIN).current!;
    expect(hidden.hiddenAt).toBe(10 * MIN);
    expect(shiftEnded(hidden, 10 * MIN + SHIFT_END_MS - 1)).toBe(false);
    expect(shiftEnded(hidden, 10 * MIN + SHIFT_END_MS)).toBe(true);
  });
  it('the next open files the ended shift as the report and starts a new one; a short break carries on', () => {
    let store: ShiftStore = openShift(emptyShiftStore(), c0, 0);
    const c = won(c0, 2);
    store = { ...store, current: trackShift(store.current!, c, MIN) };
    store = hideShift(store, MIN);
    const brief = openShift(store, c, MIN + 30_000); // back after 30 s: the same shift
    expect(brief.current!.startedAt).toBe(0);
    expect(brief.current!.hiddenAt).toBeNull();
    expect(dueReport(brief, c)).toBeNull();
    const later = openShift(store, c, MIN + SHIFT_END_MS + 1);
    expect(later.current!.startedAt).toBe(MIN + SHIFT_END_MS + 1);
    expect(dueReport(later, c)).toMatchObject({ won: 2, lost: 0, endedAt: MIN });
    expect(dueReport(fileReport(later), c)).toBeNull();
    // another company in this browser never sees it
    expect(dueReport(later, newPlayerCompany('shift-other'))).toBeNull();
    expect(openShift(later, newPlayerCompany('shift-other'), MIN + SHIFT_END_MS + 2).report).toBeNull();
  });
  it('Clock out ends the shift now and holds its report until the next open', () => {
    let store = openShift(emptyShiftStore(), c0, 0);
    const c = won(c0, 1);
    const r = clockOut(store, c, 5 * MIN);
    expect(r.reported).toBe(true);
    expect(dueReport(r.store, c)).toBeNull(); // held
    expect(r.store.current!.startedAt).toBe(5 * MIN);
    store = openShift(r.store, c, 5 * MIN + 1000); // the next open (back to the app, or a reload)
    expect(dueReport(store, c)).toMatchObject({ won: 1, endedAt: 5 * MIN });
    expect(clockOut(openShift(emptyShiftStore(), c0, 0), c0, MIN).reported).toBe(false); // nothing to report
  });
  it('lives in its own localStorage key and survives junk', () => {
    const mem = new Map<string, string>();
    const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
    expect(readShiftStore(storage)).toEqual(emptyShiftStore());
    mem.set(SHIFT_KEY, '{nope');
    expect(readShiftStore(storage)).toEqual(emptyShiftStore());
    mem.set(SHIFT_KEY, JSON.stringify({ v: 1, current: { company: 7 }, report: { company: 'x', won: 'lots' } }));
    expect(readShiftStore(storage)).toEqual(emptyShiftStore());
    const good = openShift(emptyShiftStore(), c0, 0);
    writeShiftStore(storage, good);
    expect(readShiftStore(storage)).toEqual(good);
    expect(countsOf(c0)).toMatchObject({ won: 0, lost: 0, rank: c0.rank });
  });
});

describe('R-026 the shift report card', () => {
  let host: HTMLDivElement, root: Root;
  beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; });
  it('shows raids won and lost, gold earned, the best moment and the next step', () => {
    const c = load('3h');
    const report = { company: c.seed, startedAt: 0, endedAt: 42 * MIN, won: 6, lost: 2, gold: 18_450, downed: 23, best: { kind: 'clear' as const, text: 'Cleared Crypt Annex' } };
    reactAct(() => root.render(<ShiftReportCard report={report} company={c} open onClose={() => {}} />));
    const d = document.querySelector('[role="dialog"][aria-label="Shift report"]')!;
    expect(d).toBeTruthy();
    expect(d.textContent).toContain('42 min');
    expect(d.textContent).toMatch(/Raids won\s*6/);
    expect(d.textContent).toMatch(/Raids lost\s*2/);
    expect(d.textContent).toContain('+18.4K');
    expect(d.querySelector('[data-moment="clear"]')!.textContent).toContain('Cleared Crypt Annex');
    const next = uxNextSteps(c, Date.now(), localDateKey(new Date()), 1)[0]!; // v1.0 UX pass 2: the batched wording
    expect(d.querySelector('[data-next]')!.textContent).toContain(next.text);
    expect(d.contains(document.activeElement)).toBe(true); // the shared Drawer takes focus
  });
});

describe('R-026 in the app: the next open shows the report once the app is calm', () => {
  let host: HTMLDivElement, root: Root;
  beforeEach(() => { localStorage.clear(); resetGuide(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); localStorage.clear(); document.body.innerHTML = ''; });
  const settle = async (ms = 0) => { for (let i = 0; i < 4; i++) await reactAct(async () => { await new Promise(r => setTimeout(r, ms)); }); };
  const click = async (el: Element | null | undefined) => { expect(el).toBeTruthy(); reactAct(() => { (el as HTMLElement).click(); }); await settle(); };
  const shiftCard = () => document.querySelector('[role="dialog"][aria-label="Shift report"]');
  const calm = async () => {
    for (let i = 0; i < 8; i++) {
      const b = [...document.querySelectorAll<HTMLButtonElement>('[role="dialog"]:not([aria-label="Shift report"]) button, .v5-outcome-actions button')].find(x => /^(Got it|Close|No thanks|Back to the dungeon)$/.test(x.textContent?.trim() ?? '') || x.getAttribute('aria-label') === 'Close');
      if (!b) break;
      await click(b);
    }
  };
  const mount = async (save: string) => {
    localStorage.setItem(V04_SAVE_KEY, save);
    const { V04App } = await import('../src/v04/ui/V04App');
    reactAct(() => root.render(<V04App />));
    await settle(10);
  };

  it('waits for the away sheet, then shows the last shift; Back to work files it', async () => {
    const c = load('3h');
    const now = Date.now();
    const s = { ...startShift(c, now - 50 * MIN), lastSeen: now - 10 * MIN, hiddenAt: now - 10 * MIN };
    writeShiftStore(localStorage, { v: 1, current: { ...s, start: { ...s.start, won: s.start.won - 4, lost: s.start.lost - 1 } }, report: null });
    await mount(fixture('3h'));
    expect(document.querySelector('[role="dialog"][aria-label="While you were away"]')).toBeTruthy();
    expect(shiftCard()).toBeNull(); // never over the away sheet
    await calm();
    await settle(950);
    const card = shiftCard()!;
    expect(card).toBeTruthy();
    expect(card.textContent).toMatch(/Raids won\s*4/);
    await click([...card.querySelectorAll('button')].find(b => b.textContent === 'Back to work'));
    expect(shiftCard()).toBeNull();
    expect(readShiftStore(localStorage).report).toBeNull();
  }, 30_000);

  it('Clock out (Settings) holds the report; the next return to the app shows it', async () => {
    await mount(fixture('3h'));
    await calm();
    const c = load('3h');
    // a shift with a raid in it (as if one was played this session); the unmount writes the shift first
    reactAct(() => { root.unmount(); }); root = createRoot(host);
    const store = readShiftStore(localStorage);
    writeShiftStore(localStorage, { ...store, current: { ...store.current!, start: { ...store.current!.start, won: countsOf(c).won - 1 } } });
    await mount(fixture('3h')); // reload inside the 2 minutes: the same shift carries on
    await calm();
    await click(document.querySelector('button[aria-label="Menu"]')); // Package D: Settings is in the HUD's Menu
    await click(document.querySelector('[role="menu"] [role="menuitem"][data-menu="settings"]'));
    await click(document.querySelector('[role="dialog"][aria-label="Settings"] [data-clock-out]'));
    expect(document.querySelector('.v4-toast')?.textContent).toMatch(/^Clocked out\. Your shift report/);
    await settle(950);
    expect(shiftCard()).toBeNull(); // held until the next open
    reactAct(() => { document.dispatchEvent(new Event('visibilitychange')); });
    await settle(950);
    expect(shiftCard()).toBeTruthy();
    expect(shiftCard()!.textContent).toMatch(/Raids won\s*1/);
  }, 30_000);

  it('HQ has a Clock out too', async () => {
    await mount(fixture('3h'));
    await calm();
    await click(document.querySelector('nav[aria-label="Main"] [data-bar="hq"]'));
    await calm();
    await click(document.querySelector('.v10-hq [data-clock-out]'));
    expect(document.querySelector('.v4-toast')?.textContent).toMatch(/^Clocked out\./);
  }, 30_000);
});

// ---------- R-047: "Since you left" ----------
describe('R-047 Since you left headlines', () => {
  const today = '2026-12-24';
  const line = (n: number, gold: number) => ({ n, hours: 8, gold, souls: 1, xp: 1, items: 0 });
  const summary = (over: Partial<AwaySummary>): AwaySummary => ({ awayHours: 3, hours: 3, capHours: 8, capped: false, dungeons: [], gold: 0, souls: 0, gems: 0, items: 0, meaningful: true, ...over });
  const c3 = load('3h');

  it('names the supervisors and the best haul, at most three lines, none of them guilt or a sale', () => {
    const s = summary({ dungeons: [line(1, 400), line(2, 900)], gold: 1300 });
    const news = sinceYouLeft(c3, s, today);
    expect(news.length).toBeLessThanOrEqual(HEADLINES_MAX);
    // Package C C-12: past full pay (the taper) the time away is not the time paid for, so the line names the gold banked.
    expect(news[0]).toEqual({ id: 'supervisors', text: '2 supervisors banked 1.3K gold.' });
    expect(sinceYouLeft(c3, summary({ hours: 0.4, awayHours: 0.4, dungeons: [line(1, 400), line(2, 900)], gold: 1300 }), today)[0]).toEqual({ id: 'supervisors', text: '2 supervisors kept the doors open for 24 min.' });
    expect(news[1]!.id).toBe('haul');
    expect(news[1]!.text).toMatch(/^Best haul: .+, 900 gold\.$/);
    for (const h of news) expect(h.text).not.toMatch(GUILT_WORDS);
  });
  it('a capped shift is stated as a fact; one supervisor is named; gear is counted', () => {
    const capped = sinceYouLeft(c3, summary({ capped: true, hours: 8, awayHours: 30, dungeons: [line(1, 400), line(2, 100)] }), today);
    expect(capped[0]!.text).toBe('2 supervisors worked a short shift, then took a long lunch.');
    const d1 = c3.dungeons[0]!;
    const one = sinceYouLeft(c3, summary({ hours: 0.45, dungeons: [line(d1.n, 50)], items: 3 }), today);
    expect(one[0]!.text).toMatch(/ kept .+ open for 27 min\.$/);
    expect(sinceYouLeft(c3, summary({ hours: 0.75, dungeons: [line(d1.n, 50)], gold: 50 }), today)[0]!.text).toMatch(/ banked 50 gold at .+\.$/); // C-12
    expect(one[1]).toEqual({ id: 'gear', text: '3 pieces of gear came in with the haul.' });
    expect([shiftHours(0.25), shiftHours(6), shiftHours(6.5)]).toEqual(['15 min', '6 h', '6 h 30 min']);
  });
  it('one thing ready: a free hire, then today’s Briefing, then an empty Director’s Chair', () => {
    const fresh = newPlayerCompany('news-fresh');
    expect(sinceYouLeft(fresh, summary({}), today).at(-1)).toEqual({ id: 'hire', text: 'A free hire is waiting at the Tavern.' });
    const noHire = { ...c3, tavern: { ...c3.tavern, candidates: [] } };
    const brief = sinceYouLeft(noHire, summary({}), today).at(-1);
    expect(brief?.id === 'briefing' || brief === undefined).toBe(true);
    for (const h of [...sinceYouLeft(fresh, summary({}), today), ...sinceYouLeft(load('20h'), awaySummary(load('20h'), Date.now()), today)]) expect(h.text).not.toMatch(GUILT_WORDS);
  });
  it('the away sheet shows them above the tally, and the cap line is a fact', () => {
    const c = load('3h');
    const now = Date.now();
    const html = renderToStaticMarkup(<AwaySheet company={c} act={() => {}} open onClose={() => {}} now={now} />);
    expect(html).toContain('Since you left');
    expect(html.indexOf('Since you left')).toBeLessThan(html.indexOf('v8-away-tally'));
    expect(html).not.toContain('Collect before then');
    // v1.0 readiness #1 (docs/44 §6): the line now states the taper as well as the cap.
    if (awaySummary(c, now).awayHours > OFFLINE.fullHours) expect(html).toContain('full pay while you play');
  });
});

// ---------- R-057: Tips & memos, New departments ----------
describe('R-057 Tips & memos and the New departments tray', () => {
  const base = load('3h');
  const withSeen = (seen: string[]): CompanyState => ({ ...base, seen });
  const seen = ['unlock:forge', BASELINE_MARK, FIRST_HOME_MARK, 'orientation', 'forks', announceMark('traps'), announceMark('treasury'), 'managers', announceMark('red_tape'), visitMark('traps')];

  it('lists what was shown, in order: memos after the rollout baseline, explainers and tours', () => {
    const list = archiveOf(withSeen(seen));
    expect(list.map(e => `${e.kind}:${e.key}`)).toEqual([
      `tour:${FIRST_HOME_MARK}`, 'tour:orientation', 'explainer:forks', 'memo:unlock:traps', 'memo:unlock:treasury', 'explainer:managers', 'memo:unlock:red_tape',
    ]); // unlock:forge was filed silently by the baseline (never shown), so it is not listed
    expect(list.find(e => e.key === 'unlock:traps')).toMatchObject({ title: featureUnlock('traps').name, tour: true });
  });
  it('the tray: opened, not visited, newest first; Show me (or the HQ row) marks them visited', () => {
    const c = withSeen(seen);
    expect(newDepartments(c)).toEqual(['red_tape', 'treasury']);
    expect(newDepartments(markVisited(c, ['red_tape']))).toEqual(['treasury']);
    expect(markVisited(markVisited(c, ['red_tape']), ['red_tape'])).toEqual(markVisited(c, ['red_tape'])); // idempotent
    expect(newDepartments(withSeen([announceMark('traps')]))).toEqual([]); // no baseline yet: nothing is "new"
  });
  it('the HQ tray lists them; a row opens the department and Mark all seen clears it', () => {
    const c = withSeen(seen);
    const opened: FeatureId[] = [], cleared: FeatureId[][] = [];
    const html = renderToStaticMarkup(<NewDepartmentsTray company={c} onOpen={id => opened.push(id)} onClear={ids => cleared.push(ids)} />);
    expect(html).toContain('New departments');
    expect(html).toContain('data-new-department="red_tape"');
    expect(renderToStaticMarkup(<NewDepartmentsTray company={markVisited(c, ['red_tape', 'treasury'])} onOpen={() => {}} onClear={() => {}} />)).toBe('');
  });

  describe('in the Handbook', () => {
    let host: HTMLDivElement, root: Root;
    beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
    afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; });
    it('Tips & memos re-opens an explainer, and Show me again asks the app to replay a memo’s tour', () => {
      const replays: ReplayRequest[] = [];
      const off = onReplay(r => replays.push(r));
      let closed = 0;
      reactAct(() => root.render(<HandbookDrawer open onClose={() => { closed++; }} company={withSeen(seen)} />));
      const open = document.querySelector<HTMLButtonElement>('[data-tips-open]')!;
      expect(open.textContent).toContain('7 filed');
      reactAct(() => open.click());
      const forks = document.querySelector('[data-tip="forks"]')!;
      const read = [...forks.querySelectorAll('button')].find(b => b.textContent === 'Read again')!;
      reactAct(() => read.click());
      expect(read.getAttribute('aria-expanded')).toBe('true');
      expect(forks.querySelector('.v1p-tip-line')).toBeTruthy();
      const again = document.querySelector<HTMLButtonElement>('[data-tip="unlock:red_tape"] button')!;
      expect(again.getAttribute('aria-label')).toBe('Show me again: Red Tape');
      reactAct(() => again.click());
      expect(closed).toBe(1);
      expect(replays).toEqual([{ kind: 'memo', id: 'red_tape' }]);
      off();
    });
  });
});

// ---------- JUN-12 / R-063: the folded Dungeons header ----------
describe('JUN-12 / R-063 the Dungeons header folds into one desk row on a short screen', () => {
  let host: HTMLDivElement, root: Root;
  const realMatch = window.matchMedia;
  const shortScreen = (on: boolean) => { window.matchMedia = ((q: string) => ({ matches: on && q === DESK_FOLD_QUERY, media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia; };
  beforeEach(() => { resetDeskFold(); resetGuide(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
  afterEach(() => { endTour(); reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; window.matchMedia = realMatch; });
  const render = (c: CompanyState) => reactAct(() => root.render(<HomeScreen company={c} act={() => {}} />));

  it('a tall screen keeps every card as before (no desk row)', () => {
    shortScreen(false);
    render(load('3h'));
    expect(document.querySelector('.v1p-desk')).toBeNull();
    expect(document.querySelector('[data-staffing-chip]')).toBeTruthy();
    expect(document.querySelectorAll('.v8-goal').length).toBeGreaterThanOrEqual(2);
  });
  it('a short screen shows Now and More; More opens next party, supervisor, goals, the to-do list and staffing', () => {
    shortScreen(true);
    const c = load('3h');
    render(c);
    const toggle = document.querySelector<HTMLButtonElement>('.v1p-desk-toggle')!;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.textContent).toMatch(/^More/);
    expect(toggle.getAttribute('aria-label')).toMatch(/^More: next party, supervisor, goals and staffing/);
    expect(document.querySelectorAll('.v1p-desk-row .v8-goal')).toHaveLength(1); // Now, one tap away
    expect(document.querySelector('[data-staffing-chip]')).toBeNull();
    reactAct(() => toggle.click());
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    const panel = document.getElementById(toggle.getAttribute('aria-controls')!)!;
    expect(panel).toBeTruthy();
    for (const sel of ['.v6-home-chips', '[data-staffing-chip]', '[data-next-steps]', '.v1p-desk-goals']) expect(panel.querySelector(sel), sel).toBeTruthy();
    // the choice holds for the session (another mount opens the same way)
    reactAct(() => root.unmount()); root = createRoot(host);
    render(c);
    expect(document.querySelector('.v1p-desk-toggle')!.getAttribute('aria-expanded')).toBe('true');
  });
  it('a tour that points into the panel opens it (memo Show me, next-step tours); the boss-room tour does not', () => {
    for (const [id, steps] of Object.entries(DEPARTMENT_TOURS)) if (['daily_briefing', 'temp_agency', 'remodel'].includes(id)) expect(tourWantsDesk(steps[0]!.target), id).toBe(true);
    expect(tourWantsDesk(stepTour({ id: 'post-idle', text: '', why: '', cost: 'Free', free: true, go: { staffing: true } })[0]!.target)).toBe(true);
    expect(tourWantsDesk('[data-boss-room="mini"]')).toBe(false);
    shortScreen(true);
    render(load('3h'));
    expect(document.querySelector('[data-staffing-chip]')).toBeNull();
    reactAct(() => startTour({ id: 't', steps: [{ target: '[data-staffing-chip]', line: 'Staffing plan' }] }));
    expect(document.querySelector('[data-staffing-chip]')).toBeTruthy();
    reactAct(() => endTour());
    expect(document.querySelector('[data-staffing-chip]')).toBeTruthy(); // stays open once a tour opened it
  });
  it('axe finds no structural problem in the folded or the open desk', async () => {
    shortScreen(true);
    render(load('20h'));
    const rules = ['aria-allowed-attr', 'aria-valid-attr-value', 'button-name', 'nested-interactive', 'duplicate-id-aria', 'list', 'listitem'];
    const run = async () => (await axe.run(host, { runOnly: { type: 'rule', values: rules }, resultTypes: ['violations'] })).violations.map(v => v.id);
    expect(await run()).toEqual([]);
    reactAct(() => document.querySelector<HTMLButtonElement>('.v1p-desk-toggle')!.click());
    expect(await run()).toEqual([]);
  });
});

// ---------- small fixes ----------
describe('small fixes', () => {
  it('JUN-25: every gear rarity has a one-letter tag (C U R E L M, and A for absurd)', () => {
    expect(RARITY_IDS.map(r => RARITY_LETTER[r])).toEqual(['C', 'U', 'R', 'E', 'L', 'M', 'A']);
    expect(css('src/v04/ui/GearScreen.tsx')).toMatch(/className="g6-rarity-tag"[^>]*aria-hidden="true"/);
  });
  it('incident cards use the closest existing art, never the memo tile (until the docs/48 emblems arrive)', () => {
    for (const id of INCIDENT_IDS) {
      expect(INCIDENT_ICON[id], id).toBeTruthy();
      const card = incidentCard({ kind: 'incident', incident: id, phase: 'fire', i: 1, text: '' } as never)!;
      expect(card.icon, id).not.toEqual({ type: 'tile', id: 'memo' });
      expect(card.icon).toEqual(INCIDENT_ICON[id]);
    }
    expect(new Set(INCIDENT_IDS.map(id => JSON.stringify(INCIDENT_ICON[id]))).size).toBe(INCIDENT_IDS.length); // one each
  });
  it('the coach’s Skip is a 44 px target; the Remodel footer wraps instead of overflowing', () => {
    const polish = css('src/v04/ui/v1-polish.css');
    expect(polish).toMatch(/\.v8-coach-skip \{ min-height: 44px; min-width: 44px;/);
    expect(polish).toMatch(/\.v9-footer \{ display: grid;[^}]*grid-template-areas: 'sum sum' 'back go'/);
    expect(polish).toMatch(/\.v9-footer > \.v4-primary \{[^}]*min-width: 0; white-space: normal;/);
  });
  it('heading order: Crew’s Personnel and the raid overlays are h2 under the page h1; sheets can be h2', () => {
    expect(css('src/v04/ui/CrewScreen.tsx')).toContain('<h2 className="v4-section-title">Personnel');
    const raid = css('src/v04/ui/RaidView.tsx');
    expect(raid).toMatch(/<h2 className="v1p-overlay-title" id=\{`pick-/);
    expect(raid).toMatch(/<h2 className="v1p-overlay-title" id=\{`memo-/);
    expect(raid).toContain('title="Incident Report" level={2}');
    expect(css('src/v04/ui/AwayGoals.tsx')).toContain('<Drawer open onClose={onClose} title="While you were away"'); // Package D 07: the family sheet's h2
    expect(css('src/v04/ui/Threat08.tsx')).toContain('<h3>Threat read');
  });
});
