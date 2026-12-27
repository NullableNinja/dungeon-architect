// @vitest-environment jsdom
// K1, the navigation case study's Phase 1 bar (‹ Back · GO · Town), behind the `goBar` switch (off in the live game,
// on in the preview build). The bar: three buttons in a Main landmark, drawn over sheets (a portal to <body>), Town
// marked when it is the page; GO names one next task. The app with the switch on: it opens to the Town even mid-raid,
// GO resumes the raid, Town closes the Menu sheet, and Back leaves the raid view.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FEATURES } from '../src/v04/engine/features';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { V04_SAVE_KEY } from '../src/v04/engine/save';
import { defendState } from '../src/v04/ui/defend';
import { GO_MORE, GoBar, goList, goTaskOf, runGoTask } from '../src/v04/ui/shell/GoBar';
import { pushToast, resetToasts, ToastHost } from '../src/v04/ui/shell/Toast';
import { announcer } from '../src/v04/ui/a11y/announce';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const TODAY = '2026-12-27';
const fixture = (name: string) => readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8');

describe('the GO bar', () => {
  let host: HTMLDivElement; let root: Root;
  beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; });

  it('is the only bar: the switch is gone (lead, 2026-12-27, after v0.34 shipped it to everyone)', () => {
    expect('goBar' in FEATURES).toBe(false);
  });

  it('three buttons in a Main landmark over the sheets: Back, GO with its task, Town (marked when it is the page)', () => {
    const onBack = vi.fn(), onGo = vi.fn(), onTown = vi.fn();
    const render = (canBack: boolean, atTown: boolean) => reactAct(() => root.render(<GoBar task={{ id: 'resume-raid', text: 'Resume raid · D5' }} onGo={onGo} canBack={canBack} onBack={onBack} onTown={onTown} atTown={atTown} townDot="a free hire" />));
    render(false, true);
    const nav = document.querySelector('body > nav.k-gobar[aria-label="Main"]')!; // a portal: above every scrim
    expect(nav).toBeTruthy();
    expect(host.contains(nav)).toBe(false);
    expect(document.documentElement.dataset.gobar).toBe('on'); // sheets and full screens stop above it
    const [back, go, town] = [...nav.querySelectorAll('button')];
    expect([back!.textContent, town!.textContent]).toEqual(['Back', 'Town']);
    expect(go!.getAttribute('data-go')).toBe('resume-raid');
    expect(go!.textContent).toContain('GO');
    expect(document.getElementById(go!.getAttribute('aria-describedby')!)!.textContent).toBe('Resume raid · D5');
    expect(town!.getAttribute('aria-current')).toBe('page');
    expect(town!.getAttribute('aria-label')).toBe('Town, a free hire');
    // At the Town with nothing open, Back has nowhere to go.
    expect(back!.getAttribute('aria-disabled')).toBe('true');
    reactAct(() => { (back as HTMLElement).click(); (go as HTMLElement).click(); (town as HTMLElement).click(); });
    expect(onBack).not.toHaveBeenCalled();
    expect(onGo).toHaveBeenCalledOnce();
    expect(onTown).toHaveBeenCalledOnce();
    render(true, false);
    const back2 = document.querySelector<HTMLButtonElement>('.k-gobar-back')!;
    expect(back2.getAttribute('aria-disabled')).toBeNull();
    expect(document.querySelector('.k-gobar-town')!.getAttribute('aria-current')).toBeNull();
    reactAct(() => { back2.click(); });
    expect(onBack).toHaveBeenCalledOnce();
    reactAct(() => root.render(<></>));
    expect(document.documentElement.dataset.gobar).toBeUndefined();
  });

  it('GO names one task: a paused raid first, nothing to start while the raid is on screen, else the next step or Defend', () => {
    const c = newCompany('k1-gobar');
    const d = defendState(c);
    const raiding = { ...c, raid: { ...(c.raid ?? {}), dungeon: 5 } } as unknown as CompanyState;
    expect(goTaskOf(raiding, d, Date.now(), TODAY).task).toEqual({ id: 'resume-raid', text: 'Resume raid · D5' });
    expect(goTaskOf(raiding, d, Date.now(), TODAY, { raidOnScreen: true }).task).toEqual({ id: 'in-raid', text: 'Raid in progress · D5', disabled: true });
    const t = goTaskOf(c, d, Date.now(), TODAY);
    expect(t.task.text.length).toBeGreaterThan(0);
    expect(t.task.id === 'defend' || t.step?.id === t.task.id).toBe(true);
    const blocked = goTaskOf(c, { ...d, mode: 'blocked', label: 'Defend', status: 'Staff a room first' }, Date.now(), TODAY);
    if (blocked.task.id === 'defend') expect(blocked.task.disabled).toBe(true);
  });
});

describe('long-press GO and the Defend fix', () => {
  let host: HTMLDivElement; let root: Root;
  beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; vi.useRealTimers(); });

  it('a press held on GO lists the next three tasks; the release is not a tap; a row runs that task; a tap outside closes it', () => {
    vi.useFakeTimers();
    const onGo = vi.fn(), onPick = vi.fn();
    const list = [{ id: 'a', text: 'Post 9 idle monsters' }, { id: 'b', text: 'Merger ready · 429 gold' }, { id: 'c', text: 'Claim the Briefing' }];
    reactAct(() => root.render(<GoBar task={list[0]!} onGo={onGo} list={list} onPick={onPick} canBack={false} onBack={() => {}} onTown={() => {}} atTown />));
    const go = document.querySelector<HTMLButtonElement>('.k-gobar-go')!;
    expect(go.getAttribute('aria-haspopup')).toBe('menu');
    expect(go.getAttribute('aria-expanded')).toBe('false');
    reactAct(() => { go.dispatchEvent(new Event('pointerdown', { bubbles: true })); });
    reactAct(() => { vi.advanceTimersByTime(600); });
    const menu = document.querySelector('[role="menu"][aria-label="Next tasks"]')!;
    expect(menu).toBeTruthy();
    expect(go.getAttribute('aria-expanded')).toBe('true');
    expect([...menu.querySelectorAll('[role="menuitem"]')].map(b => b.textContent)).toEqual(['1Post 9 idle monsters', '2Merger ready · 429 gold', '3Claim the Briefing']);
    reactAct(() => { go.dispatchEvent(new Event('pointerup', { bubbles: true })); go.click(); });
    expect(onGo).not.toHaveBeenCalled(); // the hold opened the list; its release does not run GO
    reactAct(() => { menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')[1]!.click(); });
    expect(onPick).toHaveBeenCalledWith(1);
    expect(document.querySelector('[role="menu"]')).toBeNull();
    // The keyboard's menu key (contextmenu) opens it too; a tap outside the bar closes it.
    reactAct(() => { go.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); });
    expect(document.querySelector('[role="menu"]')).not.toBeNull();
    reactAct(() => { document.body.dispatchEvent(new Event('pointerdown', { bubbles: true })); });
    expect(document.querySelector('[role="menu"]')).toBeNull();
    // A short tap is GO.
    reactAct(() => { go.dispatchEvent(new Event('pointerdown', { bubbles: true })); vi.advanceTimersByTime(100); go.dispatchEvent(new Event('pointerup', { bubbles: true })); go.click(); });
    expect(onGo).toHaveBeenCalledOnce();
  });

  it(`goList: GO's task first, then the engine's next rows, at most ${GO_MORE}`, () => {
    const c = newCompany('k1-gobar-more');
    const pick = goTaskOf(c, defendState(c), Date.now(), TODAY);
    const rows = goList(pick);
    expect(rows[0]!.task).toEqual(pick.task);
    expect(rows.length).toBeLessThanOrEqual(GO_MORE);
    expect(new Set(rows.map(r => r.task.id)).size).toBe(rows.length);
  });

  it('GO is Defend on the Dungeons page; elsewhere Defend is the long-press list\'s last row whenever GO names something else', () => {
    const c = newCompany('k1-gobar-dungeons');
    const d = { ...defendState(c), mode: 'start' as const, label: 'Defend', status: 'Even odds' };
    const there = goTaskOf(c, d, Date.now(), TODAY, { room: 'dungeons' });
    expect(there.task).toMatchObject({ id: 'defend', text: 'Defend · Even odds', disabled: false });
    expect(goList(there)[0]!.task.id).toBe('defend');
    const town = goTaskOf(c, d, Date.now(), TODAY, { room: 'town' });
    const rows = goList(town);
    expect(rows.at(-1)!.task.id).toBe('defend');
    expect(rows.filter(r => r.task.id === 'defend')).toHaveLength(1);
    expect(rows.length).toBeLessThanOrEqual(GO_MORE);
  });

  it('GO carries Defend\'s one-tap fix while Defend is blocked (the Defend docks retire under the GO bar)', () => {
    const onFix = vi.fn(), onDefend = vi.fn();
    const c = newCompany('k1-gobar-fix');
    runGoTask(c, { id: 'defend-fix', text: 'Relocate the D1 team' }, undefined, { act: vi.fn(), go: vi.fn(), onDefend, onFix });
    expect(onFix).toHaveBeenCalledOnce();
    expect(onDefend).not.toHaveBeenCalled();
  });
});

describe('the app with the GO bar', () => {
  let host: HTMLDivElement; let root: Root;
  beforeEach(() => { localStorage.clear(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); localStorage.clear(); document.body.innerHTML = ''; });
  const settle = async (ms = 0) => { for (let i = 0; i < 4; i++) await reactAct(async () => { await new Promise(r => setTimeout(r, ms)); }); };
  const click = async (el: Element | null | undefined) => { expect(el).toBeTruthy(); reactAct(() => { (el as HTMLElement).click(); }); await settle(); };
  const title = () => document.querySelector('.v10-room h1')?.textContent;
  const goBtn = () => document.querySelector<HTMLButtonElement>('.k-gobar-go')!;

  it('opens to the Town mid-raid; GO resumes the raid; Back leaves it; Town closes the Menu', async () => {
    localStorage.setItem(V04_SAVE_KEY, fixture('raid-battle'));
    const { V04App } = await import('../src/v04/ui/V04App');
    reactAct(() => root.render(<V04App />));
    await settle(10);
    expect(document.querySelector('.v6-raid-mode')).toBeNull(); // rule 1: the game opens to the Town, always
    expect(title()).toBe('Town');
    expect(document.querySelectorAll('nav[aria-label="Main"]')).toHaveLength(1); // the tab bar is gone, not doubled
    expect(document.querySelector('.ds-bar5')).toBeNull();
    expect(document.querySelector('[data-dock]')).toBeNull(); // the Defend docks retire: GO carries the fix
    // H1 h1-034 (the lead's ruling): this save opens with "While you were away" up, and the open sheet's action comes
    // first, above the raid in progress; GO's first tap banks the haul and closes the sheet, then GO resumes the raid.
    await vi.waitFor(() => expect(goBtn().getAttribute('data-go')).toMatch(/^(away-collect|away-close|resume-raid)$/));
    if (goBtn().getAttribute('data-go') !== 'resume-raid') {
      expect(document.querySelector('[role="dialog"][aria-label="While you were away"]')).not.toBeNull();
      await click(goBtn());
      await vi.waitFor(() => expect(document.querySelector('[role="dialog"][aria-label="While you were away"]')).toBeNull());
    }
    await vi.waitFor(() => expect(goBtn().getAttribute('data-go')).toBe('resume-raid'));
    expect(goBtn().textContent).toMatch(/Resume raid · D\d/);
    await click(goBtn());
    expect(document.querySelector('.v6-raid-mode')).not.toBeNull();
    await vi.waitFor(() => expect(goBtn().getAttribute('data-go')).toBe('in-raid'));
    expect(goBtn().getAttribute('aria-disabled')).toBe('true');
    await click(document.querySelector('.k-gobar-back'));
    expect(document.querySelector('.v6-raid-mode')).toBeNull();
    // Town from a sheet, one tap: the Menu closes and the Town is the page.
    await click(document.querySelector('[data-help-menu]'));
    await vi.waitFor(() => expect(document.querySelector('[role="dialog"][aria-label="Menu"]')).not.toBeNull());
    await click(document.querySelector('.k-gobar-town'));
    expect(document.querySelector('[role="dialog"][aria-label="Menu"]')).toBeNull();
    expect(title()).toBe('Town');
    // The welcome-back sheet is the game's own popup (it waits its turn): a player reads and closes it.
    for (let i = 0; i < 6; i++) {
      const x = [...document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')].find(e => /^(Got it|Close|No thanks)$/.test(e.textContent?.trim() ?? '') || e.getAttribute('aria-label') === 'Close');
      if (!x) break;
      await click(x);
    }
    expect(document.querySelector('.k-gobar-town')!.getAttribute('aria-current')).toBe('page');
  }, 30_000);
});

describe('a toast is said once, app-wide (the raid view mounts its own ToastHost)', () => {
  afterEach(() => { resetToasts(); announcer.reset(); document.body.innerHTML = ''; });
  it('a toast said on the Town is not said again when GO opens the raid, so the raid keeps its own line', async () => {
    resetToasts(); // H1 h1-034: no toast left from the app test above (GO's Collect all there queues one)
    let now = 0;
    announcer.reset(() => now); // the announcer's own clock: past its gap, a second line is said at once
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    reactAct(() => root.render(<ToastHost />));
    reactAct(() => pushToast('Percival reached level 4'));
    await reactAct(async () => { await new Promise(r => setTimeout(r, 0)); });
    // GO opens the raid: the app swaps its tree and the raid's own ToastHost mounts with the same toast showing.
    now = 10_000;
    reactAct(() => root.render(<div><ToastHost /></div>));
    await reactAct(async () => { await new Promise(r => setTimeout(r, 0)); });
    expect(announcer.said().filter(t => t === 'Percival reached level 4')).toHaveLength(1);
    reactAct(() => root.unmount());
  });
});
