// @vitest-environment jsdom
// E3 live events (doc 72) · the hub, the track, The Shredder and the raid strip render from the slice and act on it.
import { backStack } from '../src/v04/ui/nav';
import { act as reactAct, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { useAnyDrawerOpen } from '../src/v04/ui/paper';
import { PreviewHub } from '../src/v04/ui/preview/PreviewHub';
import { BinIcon } from '../src/v04/ui/liveEvents/binIcon';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { setFeature } from '../src/v04/engine/features';
import { startRaid } from '../src/v04/engine/raid';
import * as LE from '../src/v04/engine/liveEvents';
import { LiveEventsHost } from '../src/v04/ui/liveEvents/LiveEventsHost';
import { EventsScreen, registerGameScreen, registerHubTab } from '../src/v04/ui/liveEvents';
import previewEntry from '../src/v04/ui/liveEvents/previewEntry';
import { TodaysJobMemoEntry } from '../src/v04/ui/liveEvents/TodaysJob';
import { EVENT_ART_E1, eventArt } from '../src/v04/ui/liveEvents/art';
import { eventSfx, eventSfxReady, warmEventSfx } from '../src/v04/ui/liveEvents/sound';
// @ts-ignore -- Node built-in, to read the art spec
import { readFileSync } from 'node:fs';
import { EventRaidStrip, armForAuto, eventRaidOn } from '../src/v04/ui/liveEvents/RaidLayer';
import { BINS, memoPath } from '../src/v04/ui/liveEvents/Shredder';
import { closeEvents, openEvents } from '../src/v04/ui/liveEvents/store';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const day = '2026-12-28';
function opened(): CompanyState {
  const base = newCompany('e3-ui', 0); const c = { ...base, counters: { ...base.counters, raids: 10 } };
  return LE.liveEventsTick(c, startRaid(c, 1), { day, hour: 10 }, 0);
}
/** Lazy chunks the events UI renders through React.lazy (bundle budget); loaded before the first assertion. */
const LAZY = () => Promise.all([import('../src/v04/ui/liveEvents/lazyCore') /* K1 bundle pass: HostImpl, RaidStrip and TodaysJobImpl load through it */, import('../src/v04/ui/liveEvents/HostImpl'), import('../src/v04/ui/liveEvents/RaidStrip'), import('../src/v04/ui/liveEvents/TodaysJobImpl'), import('../src/v04/ui/liveEvents/EventsHub')]);
async function mount(start: CompanyState, view: (c: CompanyState, act: (fn: (c: CompanyState) => CompanyState) => void) => ReactElement) {
  let state = start; const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
  const act = (fn: (c: CompanyState) => CompanyState) => { state = fn(state); render(); };
  const render = () => reactAct(() => root.render(view(state, act)));
  render();
  await reactAct(async () => { await LAZY(); await new Promise(r => setTimeout(r, 0)); });
  return { host, get: () => state, unmount: () => reactAct(() => root.unmount()) };
}
const click = (el: Element | null | undefined) => reactAct(() => { (el as HTMLElement).click(); });
/** K1 Phase 3 (one back pattern): under the GO bar a title bar's back is the back stack (the bar's ‹ Back, Escape). */
const pressBack = () => reactAct(() => { backStack.pop(); }); // the GO bar's ‹ Back runs the back stack once

// Switch-off rule for the currency merge (E9): these tests check the events' own Red Tape tray (`liveEvents.redTape`,
// capped at 60). With `currencyMerge` on, the wallet holds Red Tape instead; tests/red-tape-tray.test.ts covers that.
beforeEach(() => { setFeature('currencyMerge', false); setFeature('liveEvents', true); LE.setRewardUnit({ gold: () => 1000, souls: () => 10 }); });
afterEach(() => { setFeature('currencyMerge', null); closeEvents(); setFeature('liveEvents', null); LE.setRewardUnit(null); document.body.innerHTML = ''; });

describe('the Events hub', () => {
  it('claims a reached step and runs Claim all', async () => {
    const c0 = opened(); const c = { ...c0, liveEvents: { ...c0.liveEvents!, bp: LE.stepThreshold(3) } };
    const m = await mount(c, (s, act) => <LiveEventsHost company={s} act={act} />);
    await reactAct(async () => { openEvents('week'); await new Promise(r => setTimeout(r, 0)); });
    expect(m.host.querySelector('.le-hub .k-display')?.textContent).toBe('Events');
    expect(m.host.textContent).toContain('Shred Week');
    expect(m.host.textContent).toContain("Today's Job");
    click([...m.host.querySelectorAll('button')].find(b => b.textContent?.startsWith('Claim all')));
    expect(m.get().liveEvents!.claimed).toBe(3);
    m.unmount();
  });
  it('The Shredder spends a ticket per drop and prints the table', async () => {
    const c0 = opened(); const c = { ...c0, liveEvents: { ...c0.liveEvents!, tickets: 2 } };
    const m = await mount(c, (s, act) => <LiveEventsHost company={s} act={act} />);
    await reactAct(async () => { openEvents('shredder'); await new Promise(r => setTimeout(r, 0)); });
    expect(m.host.querySelectorAll('.le-prizes tbody tr').length).toBe(4);
    click([...m.host.querySelectorAll('button')].find(b => b.textContent === 'Drop'));
    expect(m.get().liveEvents!.tickets).toBe(1);
    expect(m.get().liveEvents!.plays).toBe(1);
    m.unmount();
  });
  it('EventsScreen stands alone with onBack, and says "Coming Monday" before the first event', async () => {
    let back = 0;
    const fresh = newCompany('e3-fresh', 0);
    const m = await mount(fresh, (s, act) => <EventsScreen company={s} act={act} onBack={() => { back += 1; }} />);
    expect(m.host.textContent).toContain('Coming Monday');
    expect(m.host.textContent).toContain('after 10 raids');
    expect(m.host.querySelector('.k-titlebar[data-back]')).not.toBeNull(); pressBack();
    expect(back).toBe(1);
    m.unmount();
  });
  it('a registered Season tab and game screen appear in the hub', async () => {
    registerHubTab({ id: 'season', label: 'Season', render: () => <p>season room</p> });
    registerGameScreen({ label: () => 'The Party Floor', render: () => <p>party floor</p> });
    const m = await mount(opened(), (s, act) => <EventsScreen company={s} act={act} onBack={() => {}} />);
    click([...m.host.querySelectorAll('[role=tab]')].find(b => b.textContent === 'Season'));
    expect(m.host.textContent).toContain('season room');
    click([...m.host.querySelectorAll('[role=tab]')].find(b => b.textContent === 'The Party Floor'));
    expect(m.host.textContent).toContain('party floor');
    registerGameScreen(null);
    m.unmount();
  });
  it('Q1-023: the back button names its destination; Red Tape is named, so it never reads as tickets', async () => {
    const m = await mount(opened(), (s, act) => <LiveEventsHost company={s} act={act} />);
    await reactAct(async () => { openEvents('week', 'Raid'); await new Promise(r => setTimeout(r, 0)); });
    expect(m.host.querySelector('.k-titlebar[data-back="Raid"]')).not.toBeNull(); // names where Back goes (the GO bar's ‹ Back)
    expect(m.host.querySelector('.k-titlebar[data-back="Back"]')).toBeNull();
    expect(m.host.querySelector('.le-tape')?.textContent).toMatch(/^\d+ Red Tape$/);
    m.unmount();
    const p = await mount(opened(), (s, act) => <>{previewEntry.render({ company: s, act, onClose: () => {} })}</>);
    expect(p.host.querySelector('.le-hub--embedded .k-titlebar')).toBeNull(); // audit P-01: in the preview menu, its own "‹ New in preview" is the one back
    p.unmount();
  });
  it('Q1-021: while the walkthrough runs, every event surface hides and the tick pauses', async () => {
    LE.registerHiddenCheck(() => true);
    try {
      const c = opened();
      expect(eventRaidOn(c)).toBe(false);
      expect(LE.eventsSummary(c).open).toBe(false);
      expect(LE.todaysJobLine(c)).toBeNull();
      const m = await mount(c, (s, act) => <><LiveEventsHost company={s} act={act} launcher /><EventRaidStrip company={s} act={act} /></>);
      expect(m.host.innerHTML).toBe('');
      m.unmount();
      const fresh = { ...newCompany('e3-intro', 0), counters: { ...newCompany('e3-intro', 0).counters, raids: 10 } };
      expect(LE.liveEventsTick(fresh, fresh, { day, hour: 10 }, 0)).toBe(fresh); // no slice opens mid-walkthrough
    } finally { LE.resetPlugins(); }
  });
  it('the preview hub entry opens the Events screen and closes with onClose', async () => {
    expect([previewEntry.id, previewEntry.label]).toEqual(['liveEvents', 'Live events']);
    let closed = 0;
    const m = await mount(opened(), (s, act) => <>{previewEntry.render({ company: s, act, onClose: () => { closed += 1; } })}</>);
    expect(m.host.textContent).toContain('Shred Week');
    expect(m.host.querySelector('.le-hub--embedded')).not.toBeNull(); pressBack(); // the shared Back (GO bar / Escape)
    expect(closed).toBe(1);
    m.unmount();
  });
  it('Escape closes the hub exactly once (the shared back, nav.ts)', async () => {
    let back = 0;
    const m = await mount(opened(), (s, act) => <EventsScreen company={s} act={act} onBack={() => { back += 1; }} />);
    reactAct(() => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); });
    expect(back).toBe(1);
    m.unmount();
  });
  it('audit P-01: the open hub is a drawer (the GO bar\'s Back is live), Back closes it once, and Town (popAll) closes it', async () => {
    let drawer = false;
    function Probe() { drawer = useAnyDrawerOpen(); return null; }
    const m = await mount(opened(), (s, act) => <><LiveEventsHost company={s} act={act} /><Probe /></>);
    await reactAct(async () => { openEvents('week', 'Town'); await new Promise(r => setTimeout(r, 0)); });
    expect(m.host.querySelector('.le-hub')).not.toBeNull();
    expect(drawer).toBe(true);
    reactAct(() => { backStack.pop(); });
    expect(m.host.querySelector('.le-hub')).toBeNull();
    expect(drawer).toBe(false);
    await reactAct(async () => { openEvents('week', 'Town'); await new Promise(r => setTimeout(r, 0)); });
    expect(m.host.querySelector('.le-hub')).not.toBeNull();
    reactAct(() => { backStack.popAll(); }); // what the GO bar's Town runs first
    expect(m.host.querySelector('.le-hub')).toBeNull();
    m.unmount();
  });
  it('audit P-01: in the preview menu the screen is inline (the menu\'s back stays visible) and Back, Back, Town exit', async () => {
    const m = await mount(opened(), (s, act) => <PreviewHub company={s} act={act} />);
    click(m.host.querySelector('.pv-fab'));
    click([...m.host.querySelectorAll('.pv-row')].find(b => b.textContent?.includes('Live events')));
    await reactAct(async () => { await new Promise(r => setTimeout(r, 0)); });
    expect(m.host.querySelector('.le-hub--embedded')).not.toBeNull();
    expect(m.host.querySelector('.le-hub--embedded [aria-label^="Back to"]')).toBeNull(); // one back: the menu's own
    expect(m.host.querySelector('.pv-back')?.textContent).toContain('New in preview');
    reactAct(() => { backStack.pop(); }); // Back: to the list
    expect(m.host.querySelector('.le-hub')).toBeNull();
    expect(m.host.querySelector('.pv-list')).not.toBeNull();
    reactAct(() => { backStack.pop(); }); // Back: the menu closes
    expect(m.host.querySelector('.pv-sheet')).toBeNull();
    click(m.host.querySelector('.pv-fab'));
    click([...m.host.querySelectorAll('.pv-row')].find(b => b.textContent?.includes('Live events')));
    await reactAct(async () => { await new Promise(r => setTimeout(r, 0)); });
    reactAct(() => { backStack.popAll(); }); // Town: everything closes
    expect(m.host.querySelector('.pv-sheet')).toBeNull();
    m.unmount();
  });
  it('no floating launcher: S7\'s Events place is the way in (lead, 2026-12-26)', async () => {
    const m = await mount(opened(), (s, act) => <LiveEventsHost company={s} act={act} launcher />);
    expect(m.host.querySelector('.le-launcher')).toBeNull();
    m.unmount();
  });
  it('renders nothing while the switch is off', async () => {
    setFeature('liveEvents', false);
    const m = await mount(opened(), (s, act) => <LiveEventsHost company={s} act={act} launcher />);
    await reactAct(async () => { openEvents('week'); await new Promise(r => setTimeout(r, 0)); });
    expect(m.host.innerHTML).toBe('');
    m.unmount();
  });
});

describe("Today's Job in the Memo, and the Town line", () => {
  it('shows the job, claims it when done, and renders nothing with the switch off', async () => {
    const c0 = opened(); const j = c0.liveEvents!.jobs[0]!;
    expect(LE.todaysJobLine(c0)).toMatchObject({ target: j.target, done: false });
    expect(LE.eventsSummary(c0)).toMatchObject({ open: true, name: 'Shred Week', status: 'Shred Week · step 0 of 30', ready: 0 });
    const done = { ...c0, stats: { ...c0.stats, upgrades: 999 }, liveEvents: { ...c0.liveEvents!, counts: { stickers: 99, jackpots: 0, repels: 99, multipliers: 99, games: 99, rolls: 0 } } };
    expect(LE.eventsSummary(done).ready).toBe(1);
    const m = await mount(done, (s, act) => <TodaysJobMemoEntry company={s} act={act} />);
    expect(m.host.textContent).toContain("Today's Job");
    click([...m.host.querySelectorAll('button')].find(b => b.textContent === 'Claim'));
    expect(m.get().liveEvents!.bp - done.liveEvents!.bp).toBe(400);
    expect(m.host.innerHTML).toBe(''); // the job is filed
    m.unmount();
    setFeature('liveEvents', false);
    expect(LE.todaysJobLine(c0)).toBeNull();
    expect(LE.eventsSummary(c0).open).toBe(false);
  });
});

describe('the art intake (queue item 33)', () => {
  it('the E1 ids match art-source/events-library/spec.json; a missing file falls back to the stand-in SVG', async () => {
    const spec = JSON.parse(readFileSync('art-source/events-library/spec.json', 'utf8')) as { runtime: string; batches: { E1: { id: string }[] } };
    expect(spec.runtime).toBe('src/v04/art/v05/events');
    expect([...EVENT_ART_E1]).toEqual(spec.batches.E1.map(a => a.id));
    // A missing file draws the stand-in SVG (checked on the icon itself: the Town launcher hides once S7's Events place is in).
    if (!eventArt('jackpot-big_bin')) expect(renderToStaticMarkup(<BinIcon size={22} jackpot art="jackpot-big_bin" />)).toContain('<svg');
  });
});

describe("E7's sound pack 3", () => {
  it('stays silent and never throws while the pack is not on this branch', () => {
    expect(typeof eventSfxReady()).toBe('boolean');
    expect(() => { eventSfx('peg_tick', { pitch: 1 }); eventSfx('tray_slip'); warmEventSfx(['peg_tick']); }).not.toThrow();
  });
});

describe('the raid strip', () => {
  it('shows six faces and arms the Multiplier', async () => {
    const c = opened();
    expect(eventRaidOn(c)).toBe(true);
    const m = await mount(c, (s, act) => <EventRaidStrip company={s} act={act} />);
    expect(m.host.querySelectorAll('.le-face').length).toBe(6);
    click(m.host.querySelector('.le-mult'));
    click([...m.host.querySelectorAll('.le-pop-row button')].find(b => b.textContent?.startsWith('×2')));
    expect(m.get().liveEvents!.mult).toBe(2);
    m.unmount();
  });
  it("Auto's arm reads only the six faces (Smart's thresholds), not the die", () => {
    for (const redTape of [0, 1, 4, 60]) {
      const c0 = opened(); const c = { ...c0, liveEvents: { ...c0.liveEvents!, redTape } };
      const s = LE.raidStickers(c, c.liveEvents!)!;
      const want = LE.autoPick('smart', LE.expectedBp(LE.hotFaces(c, s), c.liveEvents!), redTape);
      expect(armForAuto(c).liveEvents!.mult).toBe(want);
    }
  });
});

describe('The Shredder path', () => {
  it('lands in a bin of the drawn tier with 8 bounces', () => {
    for (const tier of ['small', 'medium', 'large', 'jackpot'] as const) for (let i = 0; i < 20; i++) {
      const p = memoPath(tier, 's', i);
      expect(BINS[p.bin]).toBe(tier);
      expect(p.rights.length).toBe(8);
      expect(p.rights.filter(Boolean).length).toBe(p.bin);
    }
  });
});
