// @vitest-environment jsdom
// S5 for R5 (doc 78; Lane 4 prototype `boardroom`): Directors and the Strategy Board in one room, a two-way switch;
// Directors: the next raid and the best pick with the engine's reason, two counts, a filter, polaroids, one primary.
// @ts-ignore -- Node built-ins for reading the fixtures
import { readFileSync } from 'node:fs';
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { assignDirector, directorName, directorsOf, recommendDirector, seatOf } from '../src/v04/engine/directors';
import { THEME_IDS } from '../src/v04/engine/types';
import { Boardroom, nextParty, pickReason, type BoardroomSection } from '../src/v04/ui/hq/Boardroom';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const load = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
async function render(c: CompanyState, section: BoardroomSection = 'directors') {
  const host = document.createElement('div'); document.body.appendChild(host);
  const root = createRoot(host);
  const calls: ((c: CompanyState) => CompanyState)[] = [], went: BoardroomSection[] = [];
  await rAct(async () => root.render(<Boardroom company={c} act={fn => { calls.push(fn); }} section={section} onSection={s => went.push(s)} />));
  return { host, calls, went, done: async () => { await rAct(async () => root.unmount()); host.remove(); } };
}

describe('the Boardroom', () => {
  it('one switch: "Directors J/13" and "Strategy Board N/40"; a tap switches section', async () => {
    const c = load('20h');
    const r = await render(c);
    const tabs = [...r.host.querySelectorAll('[role="tab"]')].map(t => t.textContent);
    expect(tabs.slice(0, 2)).toEqual([`Directors ${directorsOf(c).length}/${THEME_IDS.length}`, expect.stringMatching(/^Strategy Board \d+\/40$/)]);
    expect(tabs.slice(2).every(t => /^Board Meeting/.test(t))).toBe(true); // S5: the third tab once Board Meetings open
    await rAct(async () => (r.host.querySelectorAll<HTMLButtonElement>('[role="tab"]')[1]!).click());
    expect(r.went).toEqual(['strategy_board']);
    await r.done();
  });
  it('Directors: the next raid, the best pick and why, two counts in words, a polaroid per Lord', async () => {
    const c = load('20h');
    const next = nextParty(c), pick = recommendDirector(c, next.n, next.party)!;
    const r = await render(c);
    expect(r.host.querySelector('[data-next-raid]')!.getAttribute('data-next-raid')).toBe(String(next.n));
    expect(r.host.querySelector('[data-pick]')!.getAttribute('data-pick')).toBe(pick);
    expect(r.host.querySelector('[data-pick-why]')!.textContent).toBe(pickReason(c, pick, next.party));
    expect(r.host.querySelector('[data-count="board"]')!.textContent).toBe(`${directorsOf(c).length} of ${THEME_IDS.length}On the board`);
    expect(r.host.querySelector('[data-count="chairs"]')!.textContent).toBe(`${c.dungeons.filter(d => d.director).length} of ${c.dungeons.length}Dungeons with a Director`);
    expect(r.host.querySelectorAll('.br-polaroid')).toHaveLength(THEME_IDS.length);
    expect(r.host.querySelectorAll('.br-polaroid[data-locked]')).toHaveLength(THEME_IDS.length - directorsOf(c).length);
    await r.done();
  });
  it('the one primary seats the pick in the next raid’s dungeon; once seated it levels the pick up', async () => {
    const c = load('20h');
    const next = nextParty(c), pick = recommendDirector(c, next.n, next.party)!;
    const a = await render(c);
    const seat = a.host.querySelector<HTMLButtonElement>('[data-seat-pick]')!;
    expect(seat.textContent).toContain(`Seat ${directorName(pick)} in D${next.n}`);
    await rAct(async () => seat.click());
    const after = a.calls[0]!(c);
    expect(seatOf(after, pick)).toBe(next.n);
    await a.done();
    const b = await render(assignDirector(c, next.n, pick));
    expect(b.host.querySelector('[data-seat-pick]')).toBeNull();
    expect(b.host.querySelector('[data-level-pick]')!.textContent).toMatch(new RegExp(`^Level up ${directorName(pick)} · Lv \\d+`));
    await b.done();
  });
  it('the filter: Seated shows only Directors in a chair', async () => {
    const c = load('20h');
    const r = await render(c);
    await rAct(async () => [...r.host.querySelectorAll<HTMLButtonElement>('.k-chip')].find(b => b.textContent === 'Seated')!.click());
    const seated = THEME_IDS.filter(id => directorsOf(c).some(d => d.id === id) && seatOf(c, id) !== null).length;
    expect(r.host.querySelectorAll('.br-polaroid')).toHaveLength(seated);
    if (!seated) expect(r.host.querySelector('[data-empty-filter]')).not.toBeNull();
    await r.done();
  });
  it('before any Director joins, the Directors side says how they join and when it opens', async () => {
    const c = load('3h');
    const r = await render({ ...c, directors: [] });
    expect(r.host.querySelector('.br-shut')!.textContent).toMatch(/Opens after 5 wins in Dungeon 4/);
    await r.done();
  });
});

describe('the Strategy Board section (Lane 4: board + Fine-Tuning)', () => {
  it('the price rule as a ladder, four branch tabs, each node written out, and Approve the next node', async () => {
    const { talentCost, talentsOwned, BRANCHES } = await import('../src/v04/engine/talents');
    const { recommendNode } = await import('../src/v04/ui/StrategyBoard');
    const c = load('20h');
    const r = await render(c, 'strategy_board');
    const n = talentsOwned(c);
    expect(r.host.querySelector('[data-price-ladder]')!.textContent).toContain([0, 1, 2, 3].map(k => talentCost(n + k).toLocaleString('en-US')).join('→'));
    expect(r.host.querySelectorAll('.br-branch')).toHaveLength(4);
    const pick = recommendNode(c)!;
    expect(r.host.querySelector('.br-branch[aria-selected="true"]')!.getAttribute('data-branch')).toBe(pick.branch);
    const owned = c.talents![pick.branch];
    expect(r.host.querySelectorAll('.br-node[data-state="owned"]')).toHaveLength(owned);
    expect(r.host.querySelector('.br-node[data-state="next"]')!.textContent).toContain(`After: ${BRANCHES.find(b => b.id === pick.branch)!.nodes[owned]!.text}`);
    const approve = r.host.querySelector<HTMLButtonElement>('[data-approve]')!;
    expect(approve.getAttribute('data-approve')).toBe(`${pick.branch}:${owned + 1}`);
    await rAct(async () => approve.click());
    if (c.souls >= talentCost(n)) expect(r.calls[0]!(c).talents![pick.branch]).toBe(owned + 1);
    else expect(r.calls).toHaveLength(0);
    await r.done();
  });
  it('short of souls: Approve is disabled with the reason and says where souls come from', async () => {
    const c = { ...load('20h'), souls: 0 };
    const r = await render(c, 'strategy_board');
    expect(r.host.querySelector('[data-approve]')!.getAttribute('aria-disabled')).toBe('true');
    expect(r.host.querySelector('[data-short]')!.textContent).toMatch(/^Need \d[\d,]* more souls? · raids and supervisors pay souls$/);
    await r.done();
  });
  it('Fine-Tuning: every stat with what it adds and its own price, and one primary for the cheapest level', async () => {
    const { SUBS } = await import('../src/v04/engine/types');
    const c = load('20h');
    const r = await render(c, 'strategy_board');
    await rAct(async () => [...r.host.querySelectorAll<HTMLButtonElement>('.br-strategy [role="tab"]')].find(t => t.textContent === 'Fine-Tuning')!.click());
    expect(r.host.querySelectorAll('.br-tune')).toHaveLength(SUBS.length);
    expect(r.host.querySelector('[data-compare]')!.textContent).toMatch(/A Fine-Tuning level costs from/);
    expect(r.host.querySelector('[data-tune-cheapest]')).not.toBeNull();
    await r.done();
  });
});

describe('Board Meeting on the Boardroom page (S5, case study Phase 1)', () => {
  it('a third tab once Board Meetings open, showing the Board Meeting itself; no tab before', async () => {
    const { isUnlocked } = await import('../src/v04/engine/unlocks');
    const saves = ['8h', '20h', 'v022-40h'].map(n => [n, load(n)] as const);
    const open = saves.find(([, c]) => isUnlocked(c, 'board_meetings')), shut = saves.find(([, c]) => !isUnlocked(c, 'board_meetings'));
    expect(open, 'a save with Board Meetings open').toBeTruthy();
    const r = await render(open![1], 'board_meeting');
    const tab = r.host.querySelector<HTMLButtonElement>('[data-tab="board_meeting"]')!;
    expect(tab.textContent).toMatch(/^Board Meeting/);
    expect(tab.getAttribute('aria-selected')).toBe('true');
    expect(r.host.querySelector('[data-board-desk]')).toBeTruthy();
    await r.done();
    if (shut) {
      const s = await render(shut[1]);
      expect(s.host.querySelector('[data-tab="board_meeting"]')).toBeNull();
      await s.done();
    }
  });
});

describe('a Board Meeting link lands on the Boardroom tab (S7: the Town and the Notice Board)', () => {
  it('{ room: company, company: board_meeting } opens the Boardroom drawer on its Board Meeting tab', async () => {
    const { isUnlocked } = await import('../src/v04/engine/unlocks');
    const { CompanyScreen } = await import('../src/v04/ui/CompanyScreen');
    const c = ['8h', '20h', 'v022-40h'].map(load).find(x => isUnlocked(x, 'board_meetings'))!;
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    await rAct(async () => root.render(<CompanyScreen company={c} act={() => {}} section="board_meeting" />));
    const room = document.querySelector('[data-boardroom="board_meeting"]');
    expect(room).toBeTruthy();
    expect(document.querySelector('[data-tab="board_meeting"]')?.getAttribute('aria-selected')).toBe('true');
    await rAct(async () => root.unmount()); host.remove();
  });
});
