// @vitest-environment jsdom
// v1.0 "make it special" (docs/50, change 20261225-claude-v1-special-001): the Board Meeting desk, the envelope and the
// minutes, the Nemesis intro (a champion-card variant that files itself under Auto-continue), the Nemesis wall and the
// "Nemesis defeated" statement. axe (structure, names, roles) on each; 44 px targets and 12 px text in the stylesheet.
import { act as reactAct, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
// @ts-ignore -- Node built-ins; the browser project has no Node types.
import { readFileSync } from 'node:fs';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon } from '../src/v04/engine/dungeon';
import { finishRaid, startRaid, type RaidOutcome } from '../src/v04/engine/raid';
import { arrange } from '../src/v04/engine/simulate';
import { DIRECTIVES, boardTick } from '../src/v04/engine/boardMeeting';
import { counterText, nemesisIdentity, nemesisLines } from '../src/v04/engine/nemesis';
import { BoardMeetingPanel, NemesisStatement, NemesisWall, RivalryFile } from '../src/v04/ui/special/Special';
import { ChampionIntroCard as ChampionIntro, championIntroDue } from '../src/v04/ui/juice/RaidJuice'; // the card itself; ChampionIntro defers it a frame (tested in v1-juice)
import { CompanyScreen } from '../src/v04/ui/CompanyScreen';
import { autoBeatMs } from '../src/v04/ui/juice/motion';
import { handbookPage } from '../src/v04/ui/help/handbook';
import type { Act } from '../src/v04/ui/act';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const AXE_RULES = ['aria-allowed-attr', 'aria-allowed-role', 'aria-prohibited-attr', 'aria-required-children', 'aria-required-parent', 'aria-valid-attr-value',
  'button-name', 'label', 'list', 'listitem', 'nested-interactive', 'duplicate-id-aria', 'aria-dialog-name', 'image-alt', 'role-img-alt', 'link-name'];
const axeRun = async (el: Element) => (await axe.run(el, { runOnly: { type: 'rule', values: AXE_RULES }, resultTypes: ['violations'] })).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(' | ')}`);

function at(seed: string, cleared: number, wins = 0): CompanyState {
  const c = newCompany(seed);
  const done = Array.from({ length: cleared }, (_, i) => ({ ...(i === 0 ? c.dungeons[0]! : newDungeon(c.seed, i + 1, 0)), cleared: true, firstSession: undefined }));
  return arrange({ ...c, dungeons: [...done, { ...newDungeon(c.seed, cleared + 1, 0), raidsWon: wins }], seen: ['orientation', 'forks', 'cards', 'unlocks:baseline', 'unlock:board_meetings'] }, cleared + 1);
}

let host: HTMLDivElement, root: Root;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; vi.useRealTimers(); });
/** A tiny app: `act` applies to the company and re-renders. */
function harness(start: CompanyState, view: (c: CompanyState, act: Act) => ReactElement) {
  let c = start;
  const act: Act = fn => { c = fn(c); render(); };
  const render = () => reactAct(() => root.render(view(c, act)));
  render();
  return { get: () => c };
}

describe('the Board Meeting desk', () => {
  it('a sealed envelope: one named button; breaking the seal deals the minutes; adopting stamps a directive', async () => {
    const h = harness(boardTick(at('ui-bm', 3), Date.now()), (c, act) => <BoardMeetingPanel company={c} act={act} />);
    const env = document.querySelector<HTMLButtonElement>('[data-envelope]')!;
    expect(env.getAttribute('aria-label')).toBeNull(); // S5: the name is the envelope's own words, then the action (WCAG 2.5.3)
    expect(env.textContent).toMatch(/^Minutes of the Infernal Board For Management Seal intact\. Break the seal$/);
    expect(await axeRun(host)).toEqual([]);
    reactAct(() => { env.click(); });
    expect(document.querySelector('.sp-envelope.breaking')).toBeTruthy();
    expect(document.querySelector('.sp-envelope')!.getAttribute('data-phase')).toBe('glint'); // Package D: acknowledge first
    await reactAct(async () => { await new Promise(r => setTimeout(r, 560)); });
    expect(document.querySelector('.sp-envelope')!.getAttribute('data-phase')).toBe('crack');
    expect(document.querySelector('.sp-seal-fx')).toBeTruthy(); // the seal_break fx
    await reactAct(async () => { await new Promise(r => setTimeout(r, 500)); });
    expect(document.querySelector('.sp-envelope')!.getAttribute('data-phase')).toBe('letter'); // the minutes rise out
    await reactAct(async () => { await new Promise(r => setTimeout(r, 400)); });
    const letter = document.querySelector('[data-board-letter]')!;
    expect(letter).toBeTruthy();
    const cards = [...letter.querySelectorAll('[data-directive]')];
    expect(cards).toHaveLength(3);
    expect(await axeRun(host)).toEqual([]);
    const first = cards[0]!.getAttribute('data-directive')!;
    reactAct(() => { cards[0]!.querySelector<HTMLButtonElement>('button')!.click(); });
    expect(h.get().boardMeeting!.active).toEqual({ id: first, raidsLeft: 3 });
    expect(document.querySelector(`[data-active-directive="${first}"]`)!.textContent).toContain('3 raids left');
  });
  it('while a directive is in force the envelope waits (a reason, never a countdown to a loss)', async () => {
    const c = { ...at('ui-bm-wait', 3), boardMeeting: { held: 2, nextAt: null, opened: 1, offer: null, active: { id: 'lean_quarter' as const, raidsLeft: 2 } } };
    harness(c, (x, act) => <BoardMeetingPanel company={x} act={act} />);
    expect(document.querySelector<HTMLButtonElement>('[data-envelope]')!.disabled).toBe(true);
    expect(document.querySelector('[data-envelope-wait]')!.textContent).toMatch(/The envelope waits for you/);
    expect(host.textContent).toMatch(/stay until opened/); // doc 55 copy
    expect(await axeRun(host)).toEqual([]);
  });
  it('HQ › Company shows the desk (badged with the envelopes) and, once met, the Nemesis wall', async () => {
    const c = { ...boardTick(at('ui-hq', 4), Date.now()), nemesis: { met: 2, at: 5, beaten: 1, escaped: 1, counter: { kind: 'trap' as const, trap: 'spikes' as const } } };
    harness(c, (x, act) => <CompanyScreen company={x} act={act} />);
    const row = document.querySelector('[data-spot="board-meeting"]')!;
    expect(row.getAttribute('data-envelopes')).toBe('1');
    expect(row.textContent).toMatch(/1 sealed envelope on your desk/);
    const wall = document.querySelector('[data-nemesis-wall]')!;
    expect(wall.textContent).toContain(nemesisIdentity(c.seed).name);
    expect(wall.textContent).toContain('steel-toed boots');
    expect(document.querySelector('[data-nemesis-trophy]')).toBeTruthy();
    expect(await axeRun(host)).toEqual([]);
  });
});

describe('the Nemesis moments', () => {
  const nemesisRaid = () => startRaid({ ...at('ui-nem', 4, 2), nemesis: { met: 1, at: 4, beaten: 1, escaped: 0, last: { dungeon: 4, won: true, by: { kind: 'trap', trap: 'spikes' } }, counter: { kind: 'trap', trap: 'spikes' } } }, 5);
  it('the intro is the champion card\'s variant: its memory, the counter, a dialog that takes focus', async () => {
    const c = nemesisRaid();
    expect(championIntroDue(c.raid!)).toBe(true);
    harness(c, x => <ChampionIntro company={x} r={x.raid!} auto={false} speed={1} onDone={() => {}} />);
    const dlg = document.querySelector('[role="dialog"]')!;
    expect(dlg.getAttribute('aria-label')).toBe(`Nemesis raid: ${nemesisIdentity(c.seed).name}`);
    expect(dlg.getAttribute('data-nemesis-intro')).toBe('2');
    expect(dlg.textContent).toMatch(/Your Nemesis returns/);
    expect(dlg.textContent).toContain('steel-toed boots');
    expect(document.querySelector('[data-nemesis-counter]')!.textContent).toBe(`They brought ${counterText({ kind: 'trap', trap: 'spikes' }).item}. ${counterText({ kind: 'trap', trap: 'spikes' }).effect}`);
    expect(dlg.contains(document.activeElement)).toBe(true);
    expect(await axeRun(document.body)).toEqual([]);
  });
  it('under Auto-continue it files itself after a beat, like the champion card (autopilot never stalls)', () => {
    vi.useFakeTimers();
    let done = 0;
    harness(nemesisRaid(), x => <ChampionIntro company={x} r={x.raid!} auto speed={4} onDone={() => { done++; }} />);
    expect(document.body.textContent).toMatch(/Auto-continue opens the doors in a moment/);
    reactAct(() => { vi.advanceTimersByTime(autoBeatMs(4) + 10); });
    expect(done).toBe(1);
  });
  it('the statement: a "Nemesis defeated" stamp and what did it, or the note that they got away', async () => {
    const c = nemesisRaid();
    const won = finishRaid({ ...c, raid: { ...c.raid!, heroes: c.raid!.heroes.map(h => ({ ...h, hp: 0 })), nemesis: { ...c.raid!.nemesis!, trapHp: { fire_jet: 1e9 } } } }, true);
    harness(won, x => <><NemesisStatement company={x} o={x.lastOutcome!} /><RivalryFile company={x} /></>);
    expect(document.querySelector('[role="img"][aria-label="Nemesis defeated"]')).toBeTruthy();
    expect(host.textContent).toMatch(/defeated 2 times\. Their last defeat came from the Emergency Fire Jet/);
    expect(document.querySelector('[data-rivalry-file]')).toBeTruthy();
    expect(await axeRun(host)).toEqual([]);
    const lost = finishRaid(c, false);
    harness(lost, x => <NemesisStatement company={x} o={x.lastOutcome!} />);
    expect(document.querySelector('[data-nemesis-statement="escaped"]')!.textContent).toMatch(/escaped/);
    const plain: RaidOutcome = { ...lost.lastOutcome!, nemesis: undefined };
    harness(lost, x => <NemesisStatement company={x} o={plain} />);
    expect(document.querySelector('[data-nemesis-statement]')).toBeNull();
  });
  it('the Nemesis wall stays hidden until you meet it', () => {
    harness(at('ui-none', 4), x => <NemesisWall company={x} />);
    expect(document.querySelector('[data-nemesis-wall]')).toBeNull();
  });
});

describe('copy and targets', () => {
  it('no emoji in any new line; directive lines fit a phone card', () => {
    const lines = [
      ...Object.values(DIRECTIVES).flatMap(d => [d.name, d.up, d.down]),
      ...Object.values(nemesisLines({ seed: 'copy' }, false)), handbookPage('board_meetings').body, handbookPage('nemesis').body,
    ];
    for (const l of lines) expect(/\p{Extended_Pictographic}/u.test(l), l).toBe(false);
    for (const d of Object.values(DIRECTIVES)) expect(`${d.up} ${d.down}`.length).toBeLessThanOrEqual(60);
  });
  it('every control is at least 44 px, and no text is under 12 px', () => {
    const css = readFileSync('src/v04/ui/special/special.css', 'utf8') as string;
    for (const sel of ['.sp-desk-row', '.sp-adopt', '.sp-table', '.sp-envelope']) expect(css).toMatch(new RegExp(`\\${sel} \\{[^}]*min-height: 44px`));
    for (const m of css.matchAll(/font-size:\s*([0-9.]+)rem/g)) expect(Number(m[1])).toBeGreaterThanOrEqual(0.75);
    expect(css).toMatch(/prefers-reduced-motion: reduce/);
  });
});
