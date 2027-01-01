// @vitest-environment jsdom
// H1 h1-059 (redesign C step 1, docs/98; Tommy approved prototype C, 2026-12-28): GO is the single advisor. Held, it shows
// why, the next raid's odds before → after and two alternatives (never one that lowers your defence); the Town's Today
// list reads the same pick; the Menu's "What should I do next?" and Head Office's "Next up" give way to it. Behind
// `redesignC` (P).
// @ts-ignore -- Node built-in test fixtures
import { readFileSync } from 'node:fs';
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { setFeature } from '../src/v04/engine/features';
import { changeText, gainText, lowersDefence, oddsChange, oddsText } from '../src/v04/engine/advisor';
import { nextRaidOdds } from '../src/v04/engine/odds';
import { frontierOf } from '../src/v04/engine/nextStep';
import { uxNextTask } from '../src/v04/ui/ux2/nowSteps';
import { defendState } from '../src/v04/ui/defend';
import { GoBar, goTaskOf } from '../src/v04/ui/shell/GoBar';
import { goCard, todayList } from '../src/v04/ui/shell/goAdvice';
import { openGoCard } from '../src/v04/ui/shell/goCardStore';
import { HelpHub } from '../src/v04/ui/help/HubSheet';
import { HqDesk } from '../src/v04/ui/hq/HqDesk';
import { hqGroups } from '../src/v04/ui/rooms';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const load = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const NOW = Date.UTC(2026, 11, 28, 12), TODAY = '2026-12-28';
const noop = () => {};

describe('the one odds selector for advice (engine/advisor)', () => {
  const c = load('8h');
  const tasks = uxNextTask(c, NOW, TODAY, 8);
  const applied = tasks.find(t => t.apply && 'apply' in t.go);
  it('a task that changes the company: the frontier\'s next-raid odds before and after, from nextRaidOdds', () => {
    expect(applied, tasks.map(t => t.id).join(', ')).toBeDefined();
    const ch = oddsChange(c, applied!)!;
    expect(ch.n).toBe(frontierOf(c).n);
    expect(ch.before).toEqual(nextRaidOdds(c, ch.n));
    // The after-state is built once per (company, task): the second read is the same object, so a deferred read can finish.
    expect(oddsChange(c, applied!)!.after).toBe(ch.after);
  });
  it('a task that only goes somewhere has no odds change', () => {
    const nav = tasks.find(t => !('apply' in t.go));
    if (nav) expect(oddsChange(c, nav)).toBeNull();
  });
  it('the words are the canonical bands with the share of scratch raids won', () => {
    expect(oddsText({ win: 0.5, worn: 0 })).toBe('Even odds 50%');
    expect(oddsText({ win: 0.25, worn: 0 })).toBe('Long odds 25%');
    expect(oddsText({ win: 1, worn: 0 })).toBe('Likely win 100%');
    const ch = { n: 1, before: { win: 0.25, worn: 0 }, after: { win: 0.75, worn: 0 } };
    expect(changeText(ch)).toBe('next party Long odds 25% → Likely win 75%');
    expect(gainText(ch)).toBe('+50% odds');
    expect(gainText({ ...ch, after: ch.before })).toBe(''); // no change says nothing
    expect(changeText({ ...ch, before: null })).toBe('next party Likely win 75%');
    expect(changeText(null)).toBe('');
    expect(lowersDefence(ch)).toBe(false);
    expect(lowersDefence({ ...ch, after: { win: 0, worn: 0 } })).toBe(true);
    expect(lowersDefence({ ...ch, before: null })).toBe(false);
  });
});

describe('GO\'s hold card and the Today feed read GO\'s own pick', () => {
  const c = load('8h');
  const defend = defendState(c);
  it('the card: GO\'s task and why, two alternatives at most, none lowering the defence, all of them under "See all"', () => {
    const pick = goTaskOf(c, defend, NOW, TODAY, { room: 'town' });
    const card = goCard(c, defend, NOW, TODAY, pick);
    expect(card.title.length).toBeGreaterThan(0);
    expect(card.why.length).toBeGreaterThan(0);
    expect(card.instead.length).toBeLessThanOrEqual(2);
    expect(card.instead.every(r => !lowersDefence(r.odds))).toBe(true);
    expect(card.all.every(r => !lowersDefence(r.odds))).toBe(true);
    for (const r of card.instead) expect(card.all.map(a => a.id)).toContain(r.id);
    expect(card.all.some(r => r.id === pick.task.id)).toBe(false); // GO's own task is the card's title, not a row
  });
  it('Today: GO\'s task first (the only GO row), then the rest, at most `max`, with how many more', () => {
    const pick = goTaskOf(c, defend, NOW, TODAY, { room: 'town' });
    const { items, more } = todayList(c, defend, NOW, TODAY, 3);
    expect(items[0]!.go).toBe(true);
    expect(items[0]!.id).toBe(pick.task.id);
    expect(items.filter(i => i.go)).toHaveLength(1);
    expect(items.length).toBeLessThanOrEqual(3);
    // A non-GO row's tap goes somewhere, or (a row done in place) opens GO's card, where it has its own "Do this".
    const card = goCard(c, defend, NOW, TODAY, pick);
    for (const i of items.slice(1)) if (!i.target) expect(card.all.find(r => r.id === i.id)?.step?.apply, i.id).toBeDefined();
    const all = todayList(c, defend, NOW, TODAY, 20);
    expect(more).toBe(Math.max(0, all.items.length - 3));
  });
  it('with GO naming a task, Defend is the second line (the next raid is always on the list)', () => {
    const pick = goTaskOf(c, defend, NOW, TODAY, { room: 'town' });
    const { items } = todayList(c, defend, NOW, TODAY, 3);
    if (pick.defend && pick.task.id !== pick.defend.id) expect(items[1]!.id).toBe(pick.defend.id);
  });
});

describe('GO held (the bar, with a card)', () => {
  let host: HTMLDivElement, root: Root;
  beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); vi.useFakeTimers(); });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); vi.useRealTimers(); });
  const mount = (onGo: () => void) => reactAct(() => root.render(<GoBar task={{ id: 'equip', text: 'Equip best gear' }} onGo={onGo} canBack={false} onBack={noop} onTown={noop} atTown inline
    card={(mode, close) => <div data-test-card={mode}><button type="button" data-test-close onClick={close}>x</button></div>} />));
  const goBtn = () => host.querySelector('.k-gobar-go') as HTMLButtonElement;
  const hold = () => { reactAct(() => { goBtn().dispatchEvent(new Event('pointerdown', { bubbles: true })); }); reactAct(() => { vi.advanceTimersByTime(600); }); };
  it('a long press opens the card (not the list) and GO reads "Release to do it"; releasing on GO does the task', () => {
    const onGo = vi.fn();
    mount(onGo);
    hold();
    expect(host.querySelector('[data-test-card="why"]')).toBeTruthy();
    expect(goBtn().getAttribute('aria-haspopup')).toBe('dialog');
    expect(goBtn().textContent).toContain('Release to do it');
    reactAct(() => { goBtn().dispatchEvent(new Event('pointerup', { bubbles: true })); goBtn().click(); }); // jsdom: the release lands on GO's box
    expect(onGo).toHaveBeenCalledTimes(1);
    expect(host.querySelector('[data-test-card]')).toBeNull();
  });
  it('released off GO: nothing is done and the card stays open for an alternative', () => {
    const onGo = vi.fn();
    mount(onGo);
    hold();
    reactAct(() => { goBtn().dispatchEvent(new Event('pointerup', { bubbles: true })); goBtn().dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 500, clientY: 500 })); });
    expect(onGo).not.toHaveBeenCalled();
    expect(host.querySelector('[data-test-card="why"]')).toBeTruthy();
    expect(goBtn().textContent).toContain('Equip best gear');
  });
  it('a plain tap still just does GO; "See all" from the Today list opens the card on every row', () => {
    const onGo = vi.fn();
    mount(onGo);
    reactAct(() => { goBtn().click(); });
    expect(onGo).toHaveBeenCalledTimes(1);
    expect(host.querySelector('[data-test-card]')).toBeNull();
    reactAct(() => openGoCard('all'));
    expect(host.querySelector('[data-test-card="all"]')).toBeTruthy();
  });
});

describe('the Menu and Head Office give way to GO (redesignC)', () => {
  afterEach(() => setFeature('redesignC', null));
  const hub = (c: CompanyState) => renderToStaticMarkup(<HelpHub company={c} act={noop} go={noop} quick={{ textSize: 'normal', sound: true, motion: 'full' }} onQuick={noop}
    onSettings={noop} onHandbook={noop} onAtoZ={noop} onClose={noop} onMoved={noop} now={NOW} today={TODAY} />);
  it('the Menu: no second answer, one row that opens GO\'s card; with the switch off, the old answer', () => {
    const c = load('3h');
    setFeature('redesignC', true);
    const on = hub(c);
    expect(on).toContain('data-next-go-card');
    expect(on).not.toContain('data-next-answer');
    setFeature('redesignC', false);
    expect(hub(c)).toContain('data-next-answer');
  });
  it('Head Office: no "Next up" tray with the switch on; with it off, the tray', async () => {
    const c = load('8h'), now = Date.now();
    const draw = async () => {
      const host = document.createElement('div'); document.body.appendChild(host);
      const root = createRoot(host);
      await reactAct(async () => root.render(<HqDesk company={c} act={noop} now={now} today={TODAY} groups={hqGroups(c, now, TODAY)} onGo={noop} onAtoZ={noop} />));
      const up = !!host.querySelector('[data-next-up]');
      await reactAct(async () => root.unmount()); host.remove();
      return up;
    };
    setFeature('redesignC', true);
    expect(await draw()).toBe(false);
    setFeature('redesignC', false);
    expect(await draw()).toBe(true);
  });
});
