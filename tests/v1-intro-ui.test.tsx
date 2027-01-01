// @vitest-environment jsdom
// v1.0 E6 (docs/74): the walkthrough layer — premise card, one coach mark on a room's marked control, Skip tour.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { newCompany } from '../src/v04/engine/company';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { FEATURES, setFeature } from '../src/v04/engine/features';
import { startRaid } from '../src/v04/engine/raid';
import { BEAT_CARDS, introSync, markIntro, skipIntro } from '../src/v04/engine/intro';
import { IntroLayer } from '../src/v04/ui/intro/IntroLayer';
import { introRaidChrome, introTarget } from '../src/v04/ui/intro/api';
import { resetGuide } from '../src/v04/ui/guide/queue';
import { renderToStaticMarkup } from 'react-dom/server';
import { HelpHub } from '../src/v04/ui/help/HubSheet';
import { INTRO_SKIP_EVENT } from '../src/v04/engine/intro/layerCopy';
import '../src/v04/engine/intro/postClear'; // E6: the post-clear marks (lazy in the app, with IntroLayer)

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement, root: Root;
let company: CompanyState;
const act = vi.fn((fn: (c: CompanyState) => CompanyState) => { company = fn(company); });
const onDefend = vi.fn();
const draw = (extra?: React.ReactNode) => reactAct(() => { root.render(<>{extra}<IntroLayer company={company} act={act} onDefend={onDefend} /></>); });

beforeEach(() => {
  FEATURES.intro = true;
  resetGuide();
  act.mockClear(); onDefend.mockClear();
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    return (this as HTMLElement).dataset?.intro ? ({ left: 100, top: 600, width: 120, height: 48, right: 220, bottom: 648, x: 100, y: 600, toJSON() {} } as DOMRect) : ({ left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0, x: 0, y: 0, toJSON() {} } as DOMRect);
  });
});
afterEach(() => {
  reactAct(() => root.unmount()); host.remove();
  FEATURES.intro = false;
  vi.restoreAllMocks();
});

// v0.36.2: the walkthrough on its own; the three acts (live) are pinned off here. tests/v1-acts*.ts cover the two together
// (the Tavern then waits for Act 2, and the premise carries Act 1's cards).
beforeEach(() => { setFeature('acts', false); });
afterEach(() => { setFeature('acts', null); });

describe('IntroLayer', () => {
  it('draws nothing for a company outside the walkthrough', async () => {
    company = newCompany('plain', 0, { firstSession: true });
    await draw();
    expect(document.querySelector('.ix-layer')).toBeNull();
  });

  it('b0: the premise card; Continue records it (docs/95: Pip\'s b0.pip pop-up then defends)', async () => {
    company = newPlayerCompany('ui-premise');
    await draw();
    expect(document.querySelector('.ix-premise h1')?.textContent).toBe('Welcome to middle management');
    expect(document.querySelector('.ix-tourchip')).toBeNull(); // the card carries its own skip
    const go = document.querySelector<HTMLButtonElement>('.ix-premise .ix-go')!;
    expect(go.textContent).toBe('Continue');
    await reactAct(async () => { go.click(); });
    expect(onDefend).not.toHaveBeenCalled();
    expect(company.intro?.marks).toContain(BEAT_CARDS.premise);
  });

  it('b1: one coach mark rings the room’s marked control; tapping it closes the mark', async () => {
    vi.useFakeTimers();
    company = introSync(startRaid(markIntro(newPlayerCompany('ui-roll'), BEAT_CARDS.premise), 1));
    await draw(<button type="button" {...introTarget('roll')}>Roll</button>);
    await reactAct(async () => { vi.advanceTimersByTime(250); });
    expect(document.querySelector('.ix-coach')?.textContent).toBe('Heroes move by dice. Tap Roll and watch where they land.');
    expect(document.querySelectorAll('.ix-coach').length).toBe(1);
    expect(document.querySelector('.ix-tourchip')).toBeNull(); // the lead's audit A05: no pill over the HUD; Skip is in the menus
    const roll = document.querySelector<HTMLButtonElement>('[data-intro="roll"]')!;
    expect(roll.getAttribute('data-coached')).toBe('true');
    await reactAct(async () => { roll.click(); vi.advanceTimersByTime(100); });
    expect(company.intro?.marks).toContain('b1.roll');
    vi.useRealTimers();
  });

  it('Skip tour asks once, then opens everything', async () => {
    company = introSync(startRaid(markIntro(newPlayerCompany('ui-skip'), BEAT_CARDS.premise), 1));
    await draw();
    // the lead's audit A05: the Menu's row (and the raid menu's item) fire the event; the layer asks once
    const html = renderToStaticMarkup(<HelpHub company={company} act={() => {}} go={() => {}} quick={{ textSize: 'normal', sound: true, motion: 'full' }} onQuick={() => {}}
      onSettings={() => {}} onHandbook={() => {}} onAtoZ={() => {}} onClose={() => {}} onMoved={() => {}} showNext={false} />);
    expect(html).toContain('data-intro-skip');
    expect(html).toContain('Tour 2 of 12');
    await reactAct(async () => { window.dispatchEvent(new Event(INTRO_SKIP_EVENT)); });
    expect(document.querySelector('.ix-sheet-line')?.textContent).toBe('Skip the tour? Everything it would show opens now.');
    await reactAct(async () => { document.querySelector<HTMLButtonElement>('.ix-sheet .ix-go')!.click(); });
    expect(company.intro?.skipped).toBe(true);
    await draw();
    expect(document.querySelector('.ix-layer')).toBeNull();
  });
});

describe('S2 coach ids', () => {
  it('a coach mark also finds S2’s data-coach control', async () => {
    vi.useFakeTimers();
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      return (this as HTMLElement).dataset?.coach ? ({ left: 100, top: 600, width: 120, height: 48, right: 220, bottom: 648, x: 100, y: 600, toJSON() {} } as DOMRect) : ({ left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0, x: 0, y: 0, toJSON() {} } as DOMRect);
    });
    company = introSync(startRaid(markIntro(newPlayerCompany('ui-s2'), BEAT_CARDS.premise), 1));
    await draw(<button type="button" data-coach="raid.roll">Roll</button>);
    await reactAct(async () => { vi.advanceTimersByTime(250); });
    expect(document.querySelector('.ix-coach')?.textContent).toBe('Heroes move by dice. Tap Roll and watch where they land.');
    vi.useRealTimers();
  });
  it('introRaidChrome hides Speed until b1b and Autopilot until b6, and nothing outside the walkthrough', () => {
    const c = introSync(startRaid(markIntro(newPlayerCompany('ui-chrome'), BEAT_CARDS.premise), 1));
    expect(introRaidChrome(c)).toEqual({ autopilot: true, speed: true });
    expect(introRaidChrome(newCompany('plain'))).toEqual({ autopilot: false, speed: false });
  });
});

describe('S2 raid chrome rule', () => {
  it('hides chips, flags New · Auto at b6 and the one-line party card in D1; nothing outside the walkthrough', async () => {
    const { introRaidRule, raidHookRegistered } = await import('../src/v04/ui/intro/raidHooks');
    const hooks = import.meta.glob('../src/v04/ui/raid/hooks.tsx');
    expect(raidHookRegistered).toBe(Object.keys(hooks).length > 0); // registered exactly when S2's hooks are on the branch
    const c = introSync(startRaid(markIntro(newPlayerCompany('ui-rule'), BEAT_CARDS.premise), 1));
    expect(introRaidRule(c)).toEqual({ autopilot: true, speed: true, autoNew: false, partyLine: true });
    expect(introRaidRule(newCompany('plain'))).toEqual({ autopilot: false, speed: false, autoNew: false, partyLine: false });
  });
});

describe('one guide voice in D1 (Q1-021)', () => {
  it('the v0.8 coach chips stand down for a walkthrough company, and stay for others', async () => {
    const { coachStep } = await import('../src/v04/ui/help/seen');
    const c = introSync(startRaid(markIntro(newPlayerCompany('ui-voice'), BEAT_CARDS.premise), 1));
    expect(coachStep(c)).toBeNull();
    FEATURES.intro = false;
    expect(coachStep(startRaid(newPlayerCompany('ui-voice'), 1))).toBe('roll');
  });
});

describe('one coach mark at a time, first on screen', () => {
  it('while raid 1’s brief (Open the doors) is up no coach mark shows; once it closes, Roll is coached (DEMO-2)', async () => {
    vi.useFakeTimers();
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      return (this as HTMLElement).dataset?.coach ? ({ left: 100, top: 600, width: 120, height: 48, right: 220, bottom: 648, x: 100, y: 600, toJSON() {} } as DOMRect) : ({ left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0, x: 0, y: 0, toJSON() {} } as DOMRect);
    });
    company = introSync(startRaid(markIntro(newPlayerCompany('ui-doors'), BEAT_CARDS.premise), 1));
    await draw(<><button type="button" data-coach="raid.open-doors">Open the doors</button><button type="button" data-coach="raid.roll">Roll</button></>);
    await reactAct(async () => { vi.advanceTimersByTime(250); });
    expect(document.querySelectorAll('.ix-coach').length).toBe(0);
    await draw(<button type="button" data-coach="raid.roll">Roll</button>);
    await reactAct(async () => { vi.advanceTimersByTime(250); });
    expect(document.querySelectorAll('.ix-coach').length).toBe(1);
    expect(document.querySelector('.ix-coach')?.textContent).toBe('Heroes move by dice. Tap Roll and watch where they land.');
    vi.useRealTimers();
  });
});

describe('skipping silences every tour tip (DEMO-2)', () => {
  it('a walkthrough company never gets the first-Home Spotlight, during the tour or after a skip', async () => {
    const { firstHomeDue } = await import('../src/v04/ui/guide/Cues');
    const c = newPlayerCompany('ui-firsthome');
    expect(firstHomeDue(c)).toBe(false);
    expect(firstHomeDue(skipIntro(c))).toBe(false);
    FEATURES.intro = false;
    expect(firstHomeDue(newPlayerCompany('ui-firsthome'))).toBe(true);
  }, 60_000);
});

describe('hiring moved to the Monster Mixer (2026-12-27)', () => {
  it('b4 rings the Mixer card, and the old Tavern anchor still answers', async () => {
    const { introSelectors } = await import('../src/v04/ui/intro/api');
    const sel = introSelectors('town-mixer');
    expect(sel).toContain('[data-intro="town-mixer"]');
    expect(sel).toContain('[data-intro="town-tavern"]');
    expect(introSelectors('mixer-recruit')).toContain('[data-mixer] #mx-recruit [data-candidate]');
  });
});
