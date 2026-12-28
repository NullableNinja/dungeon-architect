// @vitest-environment jsdom
// S6 (lead-routed, 2026-12-27; Tommy couldn't find Replay): a cleared dungeon's page leads with one big Replay button,
// always there: no crew posted → "post a crew first" (opens staffing); a raid on elsewhere → Resume it, or Leave it and
// replay. The chip row never holds the main action and wraps instead of hiding chips off-screen.
// @ts-ignore -- Node built-in test fixtures
import { readFileSync } from 'node:fs';
import { act as reactAct } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { stationedIn } from '../src/v04/engine/dungeon';
import { decodeSave } from '../src/v04/engine/save';
import { startRaid } from '../src/v04/engine/raid';
import { DungeonChips } from '../src/v04/ui/dungeons/DungeonChips';
import { leaveAndReplay, replayMode, replayPot, ReplayAction, ReplayChoice } from '../src/v04/ui/dungeons/ReplayAction';
import { frontierOf } from '../src/v04/ui/defend';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const fixture = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const noop = () => {};
/** 8h with no raid or report on screen, and its cleared, staffed Dungeon 5 (below the frontier, Dungeon 6). */
function base() {
  const c = { ...fixture('8h'), raid: null, lastOutcome: null };
  const d = c.dungeons.find(x => x.cleared && x.n !== frontierOf(c).n && stationedIn(x).length > 0)!;
  return { c, d };
}
function mount(node: React.ReactElement) {
  const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
  reactAct(() => root.render(node));
  return { host, done: () => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; } };
}

describe('Replay on a cleared dungeon (the lead\'s rulings)', () => {
  it('with a crew posted and no raid on: one tap replays it, and the button says about what it pays', () => {
    const { c, d } = base();
    expect(stationedIn(d).length).toBeGreaterThan(0);
    expect(replayMode(c, d)).toBe('go');
    const pot = replayPot(c, d.n);
    expect(pot).toBeGreaterThan(0);
    let next: CompanyState | null = null;
    const m = mount(<ReplayAction company={c} act={f => { next = f(c); }} d={d} onStaff={noop} onResume={noop} />);
    const btn = m.host.querySelector<HTMLButtonElement>('[data-replay="go"]')!;
    expect(btn.textContent).toMatch(/^Replay .+~\S+ gold a raid$/);
    reactAct(() => btn.click());
    expect(next!.raid?.dungeon).toBe(d.n);
    m.done();
  });

  it('with nobody posted it is still there: "Replay · post a crew first" opens that dungeon\'s staffing', () => {
    // 20h: every cleared dungeon below the frontier is empty (the crew moved up), the case Tommy hit.
    const c = { ...fixture('20h'), raid: null, lastOutcome: null }, d = c.dungeons.find(x => x.n === 1)!;
    expect(stationedIn(d)).toHaveLength(0);
    expect(replayMode(c, d)).toBe('crew');
    let staffed = 0;
    const m = mount(<ReplayAction company={c} act={noop} d={d} onStaff={() => { staffed++; }} onResume={noop} />);
    const btn = m.host.querySelector<HTMLButtonElement>('[data-replay="crew"]')!;
    expect(btn.textContent).toContain('Replay · post a crew first');
    reactAct(() => btn.click());
    expect(staffed).toBe(1);
    m.done();
  });

  it('with a raid on elsewhere: a choice to resume it, or to leave it and replay; both work', () => {
    const { c: c0, d } = base();
    const c = startRaid(c0, frontierOf(c0).n);
    expect(c.raid!.dungeon).not.toBe(d.n);
    expect(replayMode(c, d)).toBe('elsewhere');
    let resumed = 0; let next: CompanyState | null = null;
    const m = mount(<ReplayAction company={c} act={f => { next = f(c); }} d={d} onStaff={noop} onResume={() => { resumed++; }} />);
    reactAct(() => m.host.querySelector<HTMLButtonElement>('[data-replay="elsewhere"]')!.click());
    const resume = document.querySelector<HTMLButtonElement>('[data-replay-resume]')!;
    expect(resume.textContent).toBe(`Resume the D${c.raid!.dungeon} raid`);
    expect(document.querySelector('[data-replay-leave]')!.textContent).toMatch(new RegExp(`^Leave the D${c.raid!.dungeon} raid and replay `));
    expect(document.querySelector('[data-replay-cost]')!.textContent).toMatch(/^Leaving counts as a loss\. The party leaves with .+, and there is no consolation pay\.$/);
    reactAct(() => resume.click());
    expect(resumed).toBe(1);
    m.done();
    // Leave: the raid in progress ends as a Leave and the replay starts on this dungeon.
    next = leaveAndReplay(d.n)(c);
    expect(next.raid?.dungeon).toBe(d.n);
    expect(next.lastOutcome).toBeNull();
  });

  it('mid-fight, Leave is refused with its reason (the engine never leaves a battle)', () => {
    const { c: c0, d } = base();
    const r = startRaid(c0, frontierOf(c0).n);
    const c = { ...r, raid: { ...r.raid!, stage: 'battle' as const } };
    let left = 0;
    const m = mount(<ReplayChoice company={c} n={d.n} onResume={noop} onLeave={() => { left++; }} onClose={noop} />);
    const leave = document.querySelector<HTMLButtonElement>('[data-replay-leave]')!;
    expect(leave.getAttribute('aria-disabled')).toBe('true');
    expect(document.body.textContent).toContain('You cannot leave in the middle of a fight.');
    reactAct(() => leave.click());
    expect(left).toBe(0);
    m.done();
  });

  it('the main action is never a chip; the row is Supervisor, Staffing, Remodel and More · N (the lead\'s ruling b)', () => {
    const { c, d } = base();
    const m = mount(<DungeonChips company={c} act={noop} d={d} raidNo={1} total={1} isFrontier={false} now={Date.now()} onSupervisor={noop} onRemodel={noop} onHome={noop} />);
    expect(document.querySelector('[data-dchip="replay"]')).toBeNull();
    // the lead's ruling (b): one line of the most-used chips, then More · N; the rest open in a small sheet
    const row = document.querySelector('[data-dungeon-chips]')!;
    expect([...row.querySelectorAll('[data-dchip]')].map(e => e.getAttribute('data-dchip'))).toEqual(['supervisor', 'staffing', 'remodel', 'more']);
    const more = row.querySelector<HTMLButtonElement>('[data-dchip="more"]')!;
    const n = Number(/(\d+) tools/.exec(more.textContent!)![1]);
    const panel = document.querySelector<HTMLElement>('[data-more-tools]')!;
    expect(panel.hidden).toBe(true); // shut until More opens (its chips stay mounted, so their own screens open on top)
    expect(more.getAttribute('aria-expanded')).toBe('false');
    reactAct(() => more.click());
    expect(panel.hidden).toBe(false);
    expect(more.getAttribute('aria-expanded')).toBe('true');
    expect(panel.children.length).toBe(n);
    expect(panel.querySelector('[data-dchip="goals"]')).toBeTruthy();
    m.done();
  });
});
