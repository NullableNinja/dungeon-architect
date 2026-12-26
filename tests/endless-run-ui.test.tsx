// @vitest-environment jsdom
// v1.0 E2b: the Overtime run on screen. The card (tickets, Clock in), the run screen on the live diorama board
// (BoardStage, docs/78 §3.6), playing a floor banks its pay, the card-shrine pick, Clock out and the results summary,
// and the 12 px font floor.
import { act as reactAct, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { setFeature } from '../src/v04/engine/features';
import { withEndless } from './endlessSetup';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { autoPick, clockIn, playFloor, runOf } from '../src/v04/engine/endless/run';
import { farmOf } from '../src/v04/engine/endless/runSource';
import { EndlessRunCard, EndlessRunScreen, RunResults } from '../src/v04/ui/endless/runScreen';
import { setMotionChoice } from '../src/v04/ui/system/feel';
import { MUSIC_ROUTES, onCue, wantedMusic } from '../src/v04/ui/music';
import { runMusicFor } from '../src/v04/ui/endless/runMusic';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const T0 = 1_800_000_000_000;
beforeAll(() => setFeature('endless', true));
afterAll(() => setFeature('endless', null));
const noop = () => {};
// E2 landed: Overtime walks the Endless board, so each save opens it with its deepest staffed dungeon's crew posted there.
const load = (name: string): CompanyState => withEndless({ ...decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8')), raid: null, lastOutcome: null });
function mount(node: ReactNode) {
  const host = document.createElement('div'); document.body.append(host);
  const root = createRoot(host);
  reactAct(() => { root.render(node); });
  return { root, done: () => { reactAct(() => root.unmount()); host.remove(); } };
}

describe('the Overtime card', () => {
  it('shows tickets and best floor, and Clock in spends a ticket', () => {
    let now = load('8h');
    const act = (fn: (x: CompanyState) => CompanyState) => { now = fn(now); };
    let opened = 0;
    const m = mount(<EndlessRunCard company={now} act={act} now={T0} onOpen={() => { opened++; }} />);
    const card = document.querySelector('[data-endless-run-card]')!;
    expect(card.textContent).toMatch(/Best floor/);
    expect(card.querySelectorAll('.er-tickets i.full').length).toBe(1);
    reactAct(() => { card.querySelector<HTMLButtonElement>('[data-endless-clock-in]')!.click(); });
    expect(runOf(now)?.floor).toBe(1);
    expect(opened).toBe(1);
    m.done();
  });
});

describe('the run screen', () => {
  it('draws the live diorama board, plays a floor, picks a card, clocks out and shows the results', { timeout: 30_000 }, () => {
    setMotionChoice('reduced'); // no playback timers in jsdom: each floor shows its result at once
    let now = clockIn(load('20h'), T0);
    const act = (fn: (x: CompanyState) => CompanyState) => { now = fn(now); };
    let m = mount(<EndlessRunScreen company={now} act={act} onClose={noop} />);
    const screen = () => document.querySelector('[data-endless-run]')!;
    expect(screen()).toBeTruthy();
    expect(screen().querySelector('[data-endless-board] .bs-stage, [data-endless-board] [class*="bs-"], [data-endless-board] [class*="fp-"]')).toBeTruthy();
    expect(screen().textContent).toMatch(/floor 1/i);
    reactAct(() => { screen().querySelector<HTMLButtonElement>('[data-endless-play]')!.click(); });
    expect(runOf(now)!.last!.floor).toBe(1);
    m.done();
    // re-render with the new state: the bank shows floor 1's gold
    m = mount(<EndlessRunScreen company={now} act={act} onClose={noop} />);
    expect(screen().querySelector('[data-endless-line]')!.textContent).toMatch(/Floor 1/);
    m.done();
    // play on until a card shrine deals, then pick through the screen
    for (let f = 0; f < 15 && runOf(now) && !runOf(now)!.done && !runOf(now)!.offer; f++) now = playFloor(now);
    if (runOf(now)?.offer) {
      m = mount(<EndlessRunScreen company={now} act={act} onClose={noop} />);
      const pick = screen().querySelector<HTMLButtonElement>('[data-endless-cards] button[data-card]')!;
      const id = pick.dataset.card!;
      reactAct(() => { pick.click(); });
      expect(runOf(now)!.cards).toContain(id);
      m.done();
    }
    if (runOf(now) && !runOf(now)!.done) {
      now = autoPick(now);
      m = mount(<EndlessRunScreen company={now} act={act} onClose={noop} />);
      reactAct(() => { screen().querySelector<HTMLButtonElement>('[data-endless-clock-out]')!.click(); });
      m.done();
    }
    expect(runOf(now)!.done).toBeTruthy();
    m = mount(<EndlessRunScreen company={now} act={act} onClose={noop} />);
    const results = screen().querySelector('[data-endless-results]')!;
    expect(results.textContent).toMatch(/Floors held/);
    expect(results.textContent).toMatch(/whole bank/);
    reactAct(() => { results.querySelector<HTMLButtonElement>('[data-endless-file]')!.click(); });
    expect(runOf(now)).toBeUndefined();
    expect(farmOf(now)!.summary).toBeTruthy();
    m.done();
    setMotionChoice(null);
  });
});

describe('music (doc 77, through runMusic.ts)', () => {
  it('the run claims the Endless bed while it is on and releases it when paid; held floors, boss-downs and the bank cue', { timeout: 30_000 }, () => {
    setMotionChoice('reduced');
    const heard: string[] = [];
    const off = onCue(id => heard.push(id));
    let now = clockIn(load('8h'), T0);
    const act = (fn: (x: CompanyState) => CompanyState) => { now = fn(now); };
    // one mounted screen, re-rendered with each new company (as the app does)
    const m = mount(<EndlessRunScreen company={now} act={act} onClose={noop} />);
    const rerender = () => reactAct(() => { m.root.render(<EndlessRunScreen company={now} act={act} onClose={noop} />); });
    expect(wantedMusic()?.state).toBe(MUSIC_ROUTES['endless.run'].state);
    reactAct(() => { document.querySelector<HTMLButtonElement>('[data-endless-play]')!.click(); });
    rerender();
    if (runOf(now)!.last!.held) expect(heard).toContain('endless_floor_held');
    now = autoPick(now);
    if (runOf(now) && !runOf(now)!.done) {
      // a raider floor: the warning cue as it starts
      now = { ...now, endless: { ...now.endless!, farm: { ...now.endless!.farm!, run: { ...now.endless!.farm!.run!, floor: 10 } } } };
      rerender();
      reactAct(() => { document.querySelector<HTMLButtonElement>('[data-endless-play]')!.click(); });
      rerender();
      expect(heard).toContain('endless_warning');
      now = autoPick(now);
    }
    rerender();
    const out = document.querySelector<HTMLButtonElement>('[data-endless-clock-out]');
    if (out) reactAct(() => { out.click(); });
    rerender();
    m.done();
    expect(heard).toContain('endless_bank');
    expect(wantedMusic()).toBeNull(); // nothing claims music after the screens unmount
    // E7's routes: depth raises the run bed; raider and Nemesis floors and boss-room beats play the boss bed
    expect(runMusicFor(true, 1, 'party', false)).toEqual({ route: 'endless.run', intensity: 0.35 });
    expect(runMusicFor(true, 30, 'party', false)!.intensity).toBeGreaterThan(0.35);
    expect(runMusicFor(true, 10, 'raider', false)).toEqual({ route: 'endless.boss', intensity: 0.9 });
    expect(runMusicFor(true, 25, 'nemesis', false)).toEqual({ route: 'endless.boss', intensity: 1 });
    expect(runMusicFor(true, 3, 'party', true)).toEqual({ route: 'endless.boss', intensity: 0.9 });
    expect(runMusicFor(false, 3, 'party', false)).toBeNull();
    off();
    setMotionChoice(null);
  });
});

describe('the consolation (DEMO-2)', () => {
  it('a run that held nothing says it banked a consolation; a run that held floors does not', () => {
    const base = { run: 1, tier: 12, end: 'fell' as const, reached: 1, bestBefore: 0, items: [], log: [{ floor: 1, kind: 'party' as const, held: false, gold: 0 }] };
    const m = mount(<RunResults company={load('8h')} summary={{ ...base, held: 0, paid: { gold: 600, souls: 9, xp: 0, crates: 0, rare: 0 } }} onDone={noop} />);
    expect(document.querySelector('[data-endless-consolation]')!.textContent).toMatch(/consolation.*\+600 gold/);
    m.done();
    const n = mount(<RunResults company={load('8h')} summary={{ ...base, held: 3, reached: 4, paid: { gold: 6000, souls: 30, xp: 90, crates: 0, rare: 0 } }} onDone={noop} />);
    expect(document.querySelector('[data-endless-consolation]')).toBeNull();
    expect(document.querySelector('[data-endless-results]')!.textContent).toMatch(/Nothing is lost/);
    n.done();
  });
});

describe('size floors', () => {
  it('run.css sizes every font on the type scale (its smallest step is 12 px), with no raw colour', () => {
    const css = (readFileSync('src/v04/ui/endless/run.css', 'utf8') as string).replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of css.matchAll(/\bfont(?:-size)?:\s*([^;}]+)/g)) expect(m[1], m[0]).toMatch(/var\(--t-[\w-]+\)/);
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\brgba?\(/);
  });
});
