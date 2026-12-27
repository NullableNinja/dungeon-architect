// @vitest-environment jsdom
// Package D §10 (prototype 08) + Package C §6 (prototype 04): Company HQ as the calm desk. One in-tray of every free
// claim (each with its own claim, plus Claim all), nine tiles with one number each, search over the existing index,
// every HQ destination still reachable by its data-hq id, and an empty tray that says it is a good place to stop.
// @ts-ignore -- Node built-ins for reading the fixtures
import { readFileSync } from 'node:fs';
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { awaySummary } from '../src/v04/engine/away';
import { HqDesk, deskTiles, hubTiles, searchHq, trackText } from '../src/v04/ui/hq/HqDesk';
import { partnerPct, partnersEstimate } from '../src/v04/ui/hq/partners';
import { rankCapInfo } from '../src/v04/ui/hq/caps';
import { BUYOUT } from '../src/v04/engine/buyout';
import { careerView } from '../src/v04/engine/promotion';
import { MAX_RANK } from '../src/v04/engine/data';
import { claimable, claimAll, inTray } from '../src/v04/ui/hq/inTray';
import { hqGroups } from '../src/v04/ui/rooms';
import { uxNextTask } from '../src/v04/ui/ux2/nowSteps';
import { V2_ACTIVE } from './econGate';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const fixture = (name: string) => readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8');
const load = (name: string): CompanyState => decodeSave(fixture(name));
const TODAY = '2026-12-25';
const rowsOf = (c: CompanyState, now: number) => Object.fromEntries(hqGroups(c, now, TODAY).flatMap(g => g.rows).map(r => [r.id, r]));

async function render(c: CompanyState, now: number, act = (_fn: (c: CompanyState) => CompanyState) => {}) {
  const host = document.createElement('div'); document.body.appendChild(host);
  const root = createRoot(host);
  const went: unknown[] = [];
  await rAct(async () => root.render(<HqDesk company={c} act={act} now={now} today={TODAY} groups={hqGroups(c, now, TODAY)} onGo={t => went.push(t)} onAtoZ={() => went.push('a-z')} />));
  return { host, went, done: () => rAct(async () => root.unmount()) };
}

describe('the in-tray', () => {
  it('holds the supervisors’ takings with their own Collect, and Claim all claims every direct claim', () => {
    const c = load('8h'), now = Date.now();
    const items = inTray(c, now, TODAY);
    const collect = items.find(i => i.kind === 'collect')!;
    expect(collect.verb).toBe('Collect');
    expect(collect.gold).toBe(awaySummary(c, now).gold);
    const after = claimAll(c, items, now);
    expect(after.gold).toBeGreaterThan(c.gold);
    expect(inTray(after, now, TODAY).some(i => i.kind === 'collect')).toBe(false);
  });
  it('rows that need a choice or lead somewhere are not in Claim all; a stale claim is skipped, never thrown', () => {
    const c = load('state-buyout'), now = Date.now();
    const items = inTray(c, now, TODAY);
    for (const i of items) expect(!!i.claim || !!i.go || !!i.run).toBe(true);
    expect(claimable(items)).toBe(items.filter(i => i.claim).length);
    const boom = [{ id: 'x', kind: 'briefing' as const, verb: 'Claim' as const, label: 'x', detail: '', claim: () => { throw new Error('Already claimed.'); } }];
    expect(claimAll(c, boom, now)).toBe(c);
  });
});

describe('the desk', () => {
  it('four department tiles (merge map); the nine departments stay one tap away; every HQ destination keeps its data-hq id', async () => {
    const c = load('state-buyout'), now = Date.now();
    const tiles = deskTiles(c, rowsOf(c, now), now);
    expect(tiles).toHaveLength(9);
    for (const t of tiles) expect(t.value).toBeTruthy();
    const hub = hubTiles(c, rowsOf(c, now), now, inTray(c, now, TODAY));
    expect(hub.map(t => t.id)).toEqual(['boardroom', 'partners', 'memo']); // Branch Offices is its own card and room (Tommy)
    for (const t of hub) { expect(t.why).toBeTruthy(); expect(t.locked ?? t.status).toBeTruthy(); }
    const { host, done } = await render(c, now);
    for (const id of ['gear', 'treasury', 'company', 'briefing', 'strategy_board', 'directors', 'case_files', 'board_meeting', 'site_visit', 'buyout', 'everything'])
      expect(host.querySelector(`[data-hq="${id}"]`), id).not.toBeNull();
    // Head Office (six buildings, 2026-12-26): one page of four sections with jump chips; no tile grid, no 13-block stack
    for (const id of ['ho-rank', 'ho-branches', 'ho-board', 'ho-investors']) expect(host.querySelector(`#${id}`), id).not.toBeNull();
    expect([...host.querySelectorAll('[data-ho-jump]')].map(b => b.textContent)).toEqual(['Rank', 'Branch Offices', 'Boardroom', 'Investors']);
    expect(host.querySelector('.hq-tiles--hub')).toBeNull();
    expect(host.querySelector('#ho-board [data-boardroom]')).not.toBeNull();
    expect(host.querySelector('#ho-rank [data-career-sheet]')).not.toBeNull();
    // no data-hq id appears twice (the e2e taps them by id)
    const ids = [...host.querySelectorAll('[data-hq]')].map(e => e.getAttribute('data-hq'));
    expect(ids.length).toBe(new Set(ids).size);
    expect(host.querySelector('[data-clock-out]')).toBeNull(); // Clock out is retired
    // the quick-link chips are retired (I1 note 2): Dungeons and Crew are in the bar, the Tavern and Forge in the Town,
    // the Handbook and Settings in the Menu (S6); Gear keeps its HQ row (help hub: "Gear tab → HQ › Gear")
    for (const id of ['dungeons', 'crew', 'hire', 'forge', 'handbook', 'settings']) expect(host.querySelector(`[data-hq="${id}"]`), id).toBeNull();
    await done();
  });
  it('a fresh company: locked tiles say why, the tray tells you it is a good place to stop when it is empty', async () => {
    const c = load('fresh'), now = Date.now();
    const empty = { ...c, monsters: c.monsters, tavern: { ...c.tavern, candidates: [] } };
    const { host, done } = await render(empty, now);
    // Q1-010: no wall of padlocks; nothing locked is drawn as a tile, and one line names the next department to open
    expect(host.querySelectorAll('.hq-tile.is-locked')).toHaveLength(0);
    expect(host.querySelector('.hq-tiles--hub')).toBeNull();
    // Head Office: a section not open yet says when, in one lock line (never a greyed department)
    expect(host.querySelector('#ho-board .k-lockchip')?.textContent).toMatch(/^Opens /);
    expect(host.querySelector('#ho-investors')?.textContent).toContain('First offer when you clear Dungeon');
    if (!uxNextTask(empty, now, TODAY, 3).length) expect(host.querySelector('[data-stop-cue="desk"]')?.textContent).toMatch(/good place to stop/);
    await done();
  });
  it('K1 Phase 3.3: under the GO bar, Head Office shows GO\'s own three rows (uxNextTask), not the in-tray\'s ranking', async () => {
    const c = load('8h'), now = Date.now();
    const rows = uxNextTask(c, now, TODAY, 3);
    expect(rows.length).toBeGreaterThan(0);
    const { host, done } = await render(c, now);
    expect(host.querySelector('[data-next-up]')).toBeTruthy();
    expect(host.querySelector('[data-claim-all]')).toBeNull();
    expect([...host.querySelectorAll('[data-next-row]')].map(e => e.getAttribute('data-next-row'))).toEqual(rows.map(r => r.id));
    expect(host.querySelector('[data-next-row]')!.textContent).toContain(rows[0]!.title);
    await done();
  });
  it('a Next up row runs its step the way GO does (act or go)', async () => {
    const c = load('8h'), now = Date.now();
    const calls: ((c: CompanyState) => CompanyState)[] = [];
    const { host, went, done } = await render(c, now, fn => calls.push(fn));
    await rAct(async () => host.querySelector<HTMLButtonElement>('[data-next-row] button')!.click());
    expect(calls.length + went.length).toBeGreaterThan(0);
    await done();
  });
  it('GO bar off: Claim all is the one primary when there are two or more claims; a row’s button claims just that row', async () => {
    const { setFeature } = await import('../src/v04/engine/features');
    setFeature('goBar', false);
    try {
      const c = load('8h'), now = Date.now();
      const calls: ((c: CompanyState) => CompanyState)[] = [];
      const items = inTray(c, now, TODAY);
      const { host, done } = await render(c, now, fn => calls.push(fn));
      const all = host.querySelector<HTMLButtonElement>('[data-claim-all]');
      expect(!!all).toBe(claimable(items) > 1);
      expect(host.querySelectorAll('[data-tray-item]')).toHaveLength(items.length);
      await done();
    } finally { setFeature('goBar', true); }
  });
});

describe('search replaces Everything A to Z (and A to Z stays one tap away)', () => {
  it('finds departments and places by words, open ones only, at most six', () => {
    const c = load('state-buyout'), now = Date.now();
    const rows = hqGroups(c, now, TODAY).flatMap(g => g.rows);
    const forge = searchHq('forg', rows, c);
    expect(forge.map(h => h.name)).toEqual(expect.arrayContaining(['Forge']));
    expect(searchHq('', rows, c)).toEqual([]);
    expect(searchHq('board', rows, c).length).toBeLessThanOrEqual(6);
    const fresh = load('fresh');
    expect(searchHq('buyout', hqGroups(fresh, now, TODAY).flatMap(g => g.rows), fresh)).toEqual([]); // closed: not offered
  });
  it('the index still finds a place; Head Office keeps A to Z one tap away (its search box retired with the 13-block HQ)', async () => {
    const c = load('state-buyout'), now = Date.now();
    expect(searchHq('strategy', hqGroups(c, now, TODAY).flatMap(g => g.rows), c)[0]?.target).toEqual({ room: 'hq', section: 'boardroom' }); // a Head Office section
    const { host, went, done } = await render(c, now);
    expect(host.querySelector('input[type="search"]')).toBeNull();
    await rAct(async () => host.querySelector<HTMLButtonElement>('[data-hq="everything"]')!.click());
    expect(went).toContain('a-z');
    await done();
  });
});

describe('Package C career review track on the desk (Package D rest)', () => {
  it('the rank card names its counters as two labelled meters from careerView, with the rank cap lock', async () => {
    const c = load('8h'), now = Date.now();
    const v = careerView(c);
    const text = trackText(c);
    expect(text).toContain(`Rank ${c.rank}/${MAX_RANK}`);
    if (!v.atTop && !v.ready) expect(text).toBe(`Rank ${c.rank}/${MAX_RANK} · training ${v.done}/${v.needed} · review ${Math.min(v.raids, v.review)}/${v.review}`);
    const r = await render(c, now);
    const card = r.host.querySelector('[data-rank-card]')!;
    expect(card.getAttribute('data-hq')).toBe('company');
    expect(card.getAttribute('data-intro')).toBe('hq-career'); // E6 walkthrough: ring 1 (then hq-might in the Career sheet)
    expect(r.host.querySelectorAll('[data-intro="hq-career"]')).toHaveLength(1);
    expect(card.textContent).toContain(`Rank ${c.rank} of ${MAX_RANK}`);
    expect(card.querySelector('[data-meter="upgrades"]')!.textContent).toContain(`${v.done} of ${v.needed}`);
    expect(card.querySelector('[data-meter="review"]')!.textContent).toContain(`${Math.min(v.raids, v.review)} of ${v.review}`);
    expect(card.querySelector('[data-rank-cap]')!.textContent).toContain(rankCapInfo(c).chip);
    expect(card.textContent).toContain(text); // the old track stays for screen readers
    await r.done(); r.host.remove();
  });
  it('says when the review is ready and at the top of the ladder', () => {
    const c = load('8h');
    expect(trackText({ ...c, rank: MAX_RANK })).toBe(`Rank ${MAX_RANK}/${MAX_RANK} · the top of the ladder`);
  });
});

describe('Silent Partners, front and centre (Tommy: "mad hidden"; LANGUAGE L5)', () => {
  it('before the first offer: the card is there, says when the investors come and what a partner does', async () => {
    const c = load('fresh'), now = Date.now();
    const p = partnersEstimate(c);
    expect(p.unlocked).toBe(false);
    const r = await render(c, now);
    const card = r.host.querySelector('[data-partners-card]')!;
    expect(card).not.toBeNull();
    expect(card.textContent).toContain(`Dungeon ${BUYOUT.unlockDungeon}`);
    expect(card.textContent).toMatch(new RegExp(`each partner adds \\+${partnerPct()}% to all gold, XP and monster stats`)); // the live rule (v2: +3%)
    expect(card.querySelector('[data-sell-now]')).toBeNull();
    await r.done(); r.host.remove();
  });
  it.skipIf(V2_ACTIVE).each(['20h', '8h', 'state-buyout'])('%s: the count, the live "Sell now: +N partners" estimate and when it is worth selling', async name => {
    const c = load(name), now = Date.now();
    const p = partnersEstimate(c);
    if (name === '20h') expect(p).toMatchObject({ offer: 52, worthIt: true });
    if (name === '8h') { expect(p.worthIt).toBe(false); expect(p.worthItAt).toBeGreaterThan(5); } // E1b's doubling rule names the dungeon
    if (name === 'state-buyout') expect(p.held).toBe(52); // after a sale: the count, before the next offer
    const r = await render(c, now);
    const card = r.host.querySelector('[data-partners-card]')!;
    expect(card.querySelector('[data-hq="buyout"]')).not.toBeNull();
    expect(card.getAttribute('data-held')).toBe(String(p.held));
    if (p.unlocked) expect(card.querySelector('[data-sell-now]')!.textContent).toContain(`Sell now: +${p.offer} partners`);
    else expect(card.textContent).toContain(`Dungeon ${p.unlockDungeon}`);
    expect(card.querySelector('[data-partners-chip]')!.textContent).toBe(p.chip);
    if (name === '20h') expect(card.querySelector('[data-advice]')!.textContent).toBe('Good time to sell: this sale doubles your partners’ bonus.'); expect(card.querySelector(".hq-partners-n")!.textContent).toContain(String(p.held));
    if (p.unlocked) expect(card.textContent).toMatch(p.worthIt ? /worth it now/ : p.worthItAt ? new RegExp(`worth it at Dungeon ${p.worthItAt}`) : /grows with every dungeon/);
    expect(card.classList.contains('is-ready')).toBe(p.worthIt);
    await r.done(); r.host.remove();
  });
  it.skipIf(V2_ACTIVE)('the estimate is pure and agrees with today’s buyout numbers (the E1b contract, switch off)', () => {
    const c = load('20h');
    const p = partnersEstimate(c);
    expect(partnersEstimate(c)).toEqual(p);
    expect(p.multAfter).toBeCloseTo(1 + (BUYOUT.sharePct * (p.held + p.offer)) / 100);
    expect(p.sellNow).toMatch(/^Sell now: \+\d/);
    const none = partnersEstimate({ ...c, shares: 0 });
    expect(none.held).toBe(0);
  });
});

describe('the rank cap lock on E8\'s read-outs (doc 70 §3.6.5)', () => {
  // E8's approved option D: rank cap = max(2, 1 + ⌈n/2⌉) at dungeon n, here with the caps switch on at Dungeon 4.
  const row = (n: number) => ({ rank: Math.max(2, 1 + Math.ceil(n / 2)) });
  const on = (rank: number) => ({ capFor: () => row(4).rank, rankCapped: (c: CompanyState) => c.rank + 1 > row(4).rank, whyCapped: () => 'Rank 4 opens at Dungeon 5', capRow: row, capDungeon: () => 4 });
  it('reads "Rank cap 3 · rises at Dungeon 5", and locks with E8\'s reason at the cap', () => {
    const c = load('8h');
    const below = rankCapInfo({ ...c, rank: 2 }, on(2));
    expect(below).toMatchObject({ cap: 3, risesAt: 5, capped: false, chip: 'Rank cap 3 · rises at Dungeon 5' });
    const at = rankCapInfo({ ...c, rank: 3 }, on(3));
    expect(at).toMatchObject({ capped: true, why: 'Rank 4 opens at Dungeon 5' });
  });
  it('caps off (shipped): no dungeon lock, the ladder runs to the top', () => {
    const c = load('8h');
    expect(rankCapInfo(c)).toMatchObject({ cap: MAX_RANK, risesAt: null, capped: false });
    expect(rankCapInfo({ ...c, rank: MAX_RANK }).capped).toBe(true);
  });
});

describe('the Remodel entry (S5)', () => {
  it('once Remodel opens, HQ links the frontier dungeon’s floor plan; before that it is absent (hidden, not greyed)', async () => {
    const { isUnlocked } = await import('../src/v04/engine/unlocks');
    const { frontierOf } = await import('../src/v04/ui/defend');
    for (const name of ['fresh', '20h', 'v022-40h']) {
      const c = load(name), now = Date.now();
      const r = await render(c, now);
      const row = r.host.querySelector('[data-hq="remodel"]');
      expect(!!row, name).toBe(isUnlocked(c, 'remodel'));
      if (row) expect(row.textContent).toContain(`Remodel D${frontierOf(c).n}`); // a chip on Head Office until Dungeons takes it
      await r.done(); r.host.remove();
    }
  });
});

describe('the rank card on E8\'s real caps (featureOn(\'caps\'))', () => {
  it('caps on, a fresh company at Dungeon 1: "Rank cap 2 · rises at Dungeon 3"; capped at rank 2 with E8\'s reason', async () => {
    const { setFeature } = await import('../src/v04/engine/features');
    const { whyCapped } = await import('../src/v04/engine/caps');
    setFeature('caps', true);
    try {
      const c = load('fresh');
      expect(rankCapInfo(c)).toMatchObject({ cap: 2, risesAt: 3, capped: false, chip: 'Rank cap 2 · rises at Dungeon 3' });
      const at = { ...c, rank: 2 };
      const info = rankCapInfo(at);
      expect(info.capped).toBe(true);
      expect(info.why).toBe(whyCapped(at, 'rank'));
      const r = await render(c, Date.now());
      expect(r.host.querySelector('[data-rank-cap]')!.textContent).toBe('Rank cap 2 · rises at Dungeon 3');
      await r.done(); r.host.remove();
    } finally { setFeature('caps', false); }
  });
});

describe('the E6 walkthrough on HQ (introAllows)', () => {
  it('during Dungeon 1 only the rank card shows; the rest of the hub is absent', async () => {
    const intro = await import('../src/v04/engine/intro');
    const c = load('fresh');
    const r = await render(c, Date.now());
    const allRows = intro.introAllows(c, 'hq_other_rows');
    expect(!!r.host.querySelector('[data-partners-card]')).toBe(allRows);
    expect(!!r.host.querySelector('[data-rank-card]')).toBe(intro.introAllows(c, 'hq_rank'));
    await r.done(); r.host.remove();
  });
});

describe('E8 and E1b seams on the hub and the Career sheet (S5)', () => {
  it('the rank card says the next rank as E8 words it (rankGoalLine), unless the cap explains instead', async () => {
    const { rankGoalLine } = await import('../src/v04/engine/promotion');
    for (const name of ['8h', '20h']) {
      const c = load(name);
      const { host, done } = await render(c, Date.now());
      const line = rankGoalLine(c), shown = host.querySelector('[data-rank-goal]')?.textContent ?? null;
      if (line && !rankCapInfo(c).capped) expect(shown).toBe(line); else expect(shown).toBeNull();
      await done();
    }
  });
  it('an attribute shows E1b\'s soft-wall line exactly when softWall gives one', async () => {
    const { softWall } = await import('../src/v04/engine/progression');
    const { CareerSheet } = await import('../src/v04/ui/hq/CareerSheet');
    const c = load('20h');
    const host = document.createElement('div'); document.body.appendChild(host);
    const root = createRoot(host);
    await rAct(async () => root.render(<CareerSheet company={c} act={() => {}} />));
    for (const li of host.querySelectorAll<HTMLElement>('[data-core]')) {
      const core = li.dataset.core as Parameters<typeof softWall>[2];
      const want = li.dataset.capped ? '' : softWall(c, 'rank', core).line;
      expect(li.querySelector('.k-softwall')?.textContent ?? '').toBe(want);
    }
    await rAct(async () => root.unmount());
  });
});

describe('E2 Divisions hand-off and E1b new market (S5)', () => {
  it('the Divisions hand-off shows only with the endless switch on and divisions earned, with E2\'s Endless card', async () => {
    const { setFeature } = await import('../src/v04/engine/features');
    const { divisionsUnlocked } = await import('../src/v04/engine/divisions');
    const c = load('20h');
    setFeature('endless', false);
    try {
      let r = await render(c, Date.now());
      expect(r.host.querySelector('[data-divisions-handoff]')).toBeNull();
      await r.done();
      setFeature('endless', true);
      expect(divisionsUnlocked(c) && !divisionsUnlocked(load('fresh'))).toBe(true); // both branches are exercised
      for (const x of [c, load('fresh')]) {
        r = await render(x, Date.now());
        const card = r.host.querySelector('[data-divisions-handoff]');
        if (divisionsUnlocked(x)) {
          expect(card?.textContent).toContain('The Postal and Kitchen divisions are now Endless boards.');
          expect(card?.querySelector('[data-endless-card]')).toBeTruthy();
        } else expect(card).toBeNull();
        await r.done();
      }
    } finally { setFeature('endless', false); }
  });
  it('the sale ceremony says the new market while the sale moves the company onto economy v2', async () => {
    const { setFeature } = await import('../src/v04/engine/features');
    const { NEW_MARKET_LINE } = await import('../src/v04/engine/buyout');
    const { SilentPartners } = await import('../src/v04/ui/Buyout');
    const c = load('20h');
    for (const on of [false, true]) {
      setFeature('econV2', on);
      try {
        const host = document.createElement('div'); document.body.appendChild(host);
        const root = createRoot(host);
        await rAct(async () => root.render(<SilentPartners company={{ ...c, econ: undefined }} act={() => {}} onNotice={() => {}} onDone={() => {}} />));
        const sell = [...host.querySelectorAll('button')].find(b => /^Sell the company/.test(b.textContent ?? ''))!;
        await rAct(async () => sell.click());
        expect(host.querySelector('[data-new-market]')?.textContent ?? null).toBe(on ? NEW_MARKET_LINE : null);
        await rAct(async () => root.unmount());
      } finally { setFeature('econV2', false); }
    }
  });
});
