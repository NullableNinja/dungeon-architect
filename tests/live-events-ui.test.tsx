// @vitest-environment jsdom
// E3 live events (doc 72) · the hub, the track, The Shredder and the raid strip render from the slice and act on it.
import { act as reactAct, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { setFeature } from '../src/v04/engine/features';
import { startRaid } from '../src/v04/engine/raid';
import * as LE from '../src/v04/engine/liveEvents';
import { LiveEventsHost } from '../src/v04/ui/liveEvents/LiveEventsHost';
import { EventsScreen, registerGameScreen, registerHubTab } from '../src/v04/ui/liveEvents';
import previewEntry from '../src/v04/ui/liveEvents/previewEntry';
import { EventRaidStrip, armForAuto, eventRaidOn } from '../src/v04/ui/liveEvents/RaidLayer';
import { BINS, memoPath } from '../src/v04/ui/liveEvents/Shredder';
import { closeEvents, openEvents } from '../src/v04/ui/liveEvents/store';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const day = '2026-12-28';
function opened(): CompanyState {
  const base = newCompany('e3-ui', 0); const c = { ...base, counters: { ...base.counters, raids: 10 } };
  return LE.liveEventsTick(c, startRaid(c, 1), { day, hour: 10 }, 0);
}
function mount(start: CompanyState, view: (c: CompanyState, act: (fn: (c: CompanyState) => CompanyState) => void) => ReactElement) {
  let state = start; const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
  const act = (fn: (c: CompanyState) => CompanyState) => { state = fn(state); render(); };
  const render = () => reactAct(() => root.render(view(state, act)));
  render();
  return { host, get: () => state, unmount: () => reactAct(() => root.unmount()) };
}
const click = (el: Element | null | undefined) => reactAct(() => { (el as HTMLElement).click(); });

beforeEach(() => { setFeature('liveEvents', true); LE.setRewardUnit({ gold: () => 1000, souls: () => 10 }); });
afterEach(() => { closeEvents(); setFeature('liveEvents', null); LE.setRewardUnit(null); document.body.innerHTML = ''; });

describe('the Events hub', () => {
  it('claims a reached step and runs Claim all', () => {
    const c0 = opened(); const c = { ...c0, liveEvents: { ...c0.liveEvents!, bp: LE.stepThreshold(3) } };
    const m = mount(c, (s, act) => <LiveEventsHost company={s} act={act} />);
    reactAct(() => openEvents('week'));
    expect(m.host.querySelector('.le-hub h2')?.textContent).toBe('Events');
    expect(m.host.textContent).toContain('Shred Week');
    expect(m.host.textContent).toContain("Today's Job");
    click([...m.host.querySelectorAll('button')].find(b => b.textContent?.startsWith('Claim all')));
    expect(m.get().liveEvents!.claimed).toBe(3);
    m.unmount();
  });
  it('The Shredder spends a ticket per drop and prints the table', () => {
    const c0 = opened(); const c = { ...c0, liveEvents: { ...c0.liveEvents!, tickets: 2 } };
    const m = mount(c, (s, act) => <LiveEventsHost company={s} act={act} />);
    reactAct(() => openEvents('shredder'));
    expect(m.host.querySelectorAll('.le-prizes tbody tr').length).toBe(4);
    click([...m.host.querySelectorAll('button')].find(b => b.textContent === 'Drop'));
    expect(m.get().liveEvents!.tickets).toBe(1);
    expect(m.get().liveEvents!.plays).toBe(1);
    m.unmount();
  });
  it('EventsScreen stands alone with onBack, and says "Coming Monday" before the first event', () => {
    let back = 0;
    const fresh = newCompany('e3-fresh', 0);
    const m = mount(fresh, (s, act) => <EventsScreen company={s} act={act} onBack={() => { back += 1; }} />);
    expect(m.host.textContent).toContain('Coming Monday');
    expect(m.host.textContent).toContain('after 10 raids');
    click([...m.host.querySelectorAll('button')].find(b => b.textContent?.includes('Back')));
    expect(back).toBe(1);
    m.unmount();
  });
  it('a registered Season tab and game screen appear in the hub', () => {
    registerHubTab({ id: 'season', label: 'Season', render: () => <p>season room</p> });
    registerGameScreen({ label: () => 'The Party Floor', render: () => <p>party floor</p> });
    const m = mount(opened(), (s, act) => <EventsScreen company={s} act={act} onBack={() => {}} />);
    click([...m.host.querySelectorAll('[role=tab]')].find(b => b.textContent === 'Season'));
    expect(m.host.textContent).toContain('season room');
    click([...m.host.querySelectorAll('[role=tab]')].find(b => b.textContent === 'The Party Floor'));
    expect(m.host.textContent).toContain('party floor');
    registerGameScreen(null);
    m.unmount();
  });
  it('the preview hub entry opens the Events screen and closes with onClose', () => {
    expect([previewEntry.id, previewEntry.label]).toEqual(['liveEvents', 'Live events']);
    let closed = 0;
    const m = mount(opened(), (s, act) => <>{previewEntry.render({ company: s, act, onClose: () => { closed += 1; } })}</>);
    expect(m.host.textContent).toContain('Shred Week');
    click([...m.host.querySelectorAll('button')].find(b => b.textContent?.includes('Back')));
    expect(closed).toBe(1);
    m.unmount();
  });
  it('renders nothing while the switch is off', () => {
    setFeature('liveEvents', false);
    const m = mount(opened(), (s, act) => <LiveEventsHost company={s} act={act} launcher />);
    reactAct(() => openEvents('week'));
    expect(m.host.innerHTML).toBe('');
    m.unmount();
  });
});

describe('the raid strip', () => {
  it('shows six faces and arms the Multiplier', () => {
    const c = opened();
    expect(eventRaidOn(c)).toBe(true);
    const m = mount(c, (s, act) => <EventRaidStrip company={s} act={act} />);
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
