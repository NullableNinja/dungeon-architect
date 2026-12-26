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
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { autoPick, clockIn, playFloor, runOf } from '../src/v04/engine/endless/run';
import { endlessDungeon, openEndless, postBlock, postToEndless } from '../src/v04/engine/endless';
import { postsOf, stationedIn, type Post } from '../src/v04/engine/dungeon';
import { BOSS_GATES } from '../src/v04/engine/types';
import { EndlessRunCard, EndlessRunScreen } from '../src/v04/ui/endless/runScreen';
import { setMotionChoice } from '../src/v04/ui/system/feel';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const T0 = 1_800_000_000_000;
beforeAll(() => setFeature('endless', true));
afterAll(() => setFeature('endless', null));
const noop = () => {};
const raw = (name: string): CompanyState => ({ ...decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8')), raid: null, lastOutcome: null });
/** Open the Endless Dungeon and move the deepest staffed main dungeon's crew into it. */
function load(name: string): CompanyState {
  let c = openEndless(raw(name), T0);
  const from = [...c.dungeons].reverse().find(d => BOSS_GATES.some(g => d.bosses[g].length))!;
  const posts: Post[] = [...BOSS_GATES.map(gate => ({ kind: 'boss' as const, gate })).reverse(), ...postsOf(endlessDungeon(c)!).filter(p => p.kind === 'room')];
  for (const uid of [...from.bosses.final, ...from.bosses.mid, ...from.bosses.mini, ...stationedIn(from)]) { const post = posts.find(p => !postBlock(c, uid, p)); if (post) c = postToEndless(c, uid, post); }
  return c;
}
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
    expect(screen().textContent).toMatch(/Floor 1/);
    reactAct(() => { screen().querySelector<HTMLButtonElement>('[data-endless-play]')!.click(); });
    expect(runOf(now)!.report!.floor).toBe(1);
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
    expect(now.endless!.best).toBeGreaterThanOrEqual(0);
    m.done();
    setMotionChoice(null);
  });
});

describe('size floors', () => {
  it('run.css sizes every font on the type scale (its smallest step is 12 px), with no raw colour', () => {
    const css = (readFileSync('src/v04/ui/endless/run.css', 'utf8') as string).replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of css.matchAll(/\bfont(?:-size)?:\s*([^;}]+)/g)) expect(m[1], m[0]).toMatch(/var\(--t-[\w-]+\)/);
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\brgba?\(/);
  });
});
