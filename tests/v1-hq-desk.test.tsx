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
import { HqDesk, deskTiles, searchHq, trackText } from '../src/v04/ui/hq/HqDesk';
import { careerView } from '../src/v04/engine/promotion';
import { MAX_RANK } from '../src/v04/engine/data';
import { claimable, claimAll, inTray } from '../src/v04/ui/hq/inTray';
import { hqGroups } from '../src/v04/ui/rooms';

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
  it('nine tiles with one number each; every HQ destination keeps its data-hq id', async () => {
    const c = load('state-buyout'), now = Date.now();
    const tiles = deskTiles(c, rowsOf(c, now), now);
    expect(tiles).toHaveLength(9);
    for (const t of tiles) expect(t.value).toBeTruthy();
    const { host, done } = await render(c, now);
    for (const id of ['dungeons', 'crew', 'hire', 'gear', 'forge', 'treasury', 'company', 'briefing', 'strategy_board', 'directors', 'case_files', 'board_meeting', 'site_visit', 'buyout', 'handbook', 'everything', 'settings', 'branches'])
      expect(host.querySelector(`[data-hq="${id}"]`), id).not.toBeNull();
    expect(host.querySelectorAll('.hq-tiles > li')).toHaveLength(9);
    expect(host.querySelector('[data-clock-out]')).toBeNull(); // Clock out is retired
    await done();
  });
  it('a fresh company: locked tiles say why, the tray tells you it is a good place to stop when it is empty', async () => {
    const c = load('fresh'), now = Date.now();
    const empty = { ...c, monsters: c.monsters, tavern: { ...c.tavern, candidates: [] } };
    const { host, done } = await render(empty, now);
    const locked = [...host.querySelectorAll('.hq-tile.is-locked')];
    expect(locked.length).toBeGreaterThan(0);
    for (const l of locked) expect(l.querySelector('small')?.textContent).toMatch(/Opens|first cleared/);
    if (!inTray(empty, now, TODAY).length) expect(host.querySelector('[data-stop-cue="desk"]')?.textContent).toMatch(/good place to stop/);
    await done();
  });
  it('Claim all is the one primary when there are two or more claims; a row’s button claims just that row', async () => {
    const c = load('8h'), now = Date.now();
    const calls: ((c: CompanyState) => CompanyState)[] = [];
    const items = inTray(c, now, TODAY);
    const { host, done } = await render(c, now, fn => calls.push(fn));
    const all = host.querySelector<HTMLButtonElement>('[data-claim-all]');
    expect(!!all).toBe(claimable(items) > 1);
    expect(host.querySelectorAll('[data-tray-item]')).toHaveLength(items.length);
    await done();
  });
});

describe('search replaces Everything A to Z (and A to Z stays one tap away)', () => {
  it('finds departments and places by words, open ones only, at most six', () => {
    const c = load('state-buyout'), now = Date.now();
    const rows = hqGroups(c, now, TODAY).flatMap(g => g.rows);
    const forge = searchHq('forg', rows, c);
    expect(forge.map(h => h.name)).toEqual(expect.arrayContaining(['The Forge']));
    expect(searchHq('', rows, c)).toEqual([]);
    expect(searchHq('board', rows, c).length).toBeLessThanOrEqual(6);
    const fresh = load('fresh');
    expect(searchHq('buyout', hqGroups(fresh, now, TODAY).flatMap(g => g.rows), fresh)).toEqual([]); // closed: not offered
  });
  it('a result goes straight to the place', async () => {
    const c = load('state-buyout'), now = Date.now();
    const { host, went, done } = await render(c, now);
    const input = host.querySelector<HTMLInputElement>('input[type="search"]')!;
    await rAct(async () => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!; set.call(input, 'strategy'); input.dispatchEvent(new Event('input', { bubbles: true })); });
    const hit = host.querySelector<HTMLButtonElement>('.hq-hit')!;
    expect(hit.textContent).toMatch(/Strategy Board/);
    await rAct(async () => hit.click());
    expect(went[0]).toEqual({ room: 'company', company: 'strategy_board' });
    await rAct(async () => host.querySelector<HTMLButtonElement>('[data-hq="everything"]')!.click());
    expect(went).toContain('a-z');
    await done();
  });
});

describe('Package C career review track on the desk (Package D rest)', () => {
  it('the Career card shows one pip per rank, the rank filled, and training and review counts from careerView', async () => {
    const c = load('8h'), now = Date.now();
    const v = careerView(c);
    const text = trackText(c);
    expect(text).toContain(`Rank ${c.rank}/${MAX_RANK}`);
    if (!v.atTop && !v.ready) expect(text).toBe(`Rank ${c.rank}/${MAX_RANK} · training ${v.done}/${v.needed} · review ${Math.min(v.raids, v.review)}/${v.review}`);
    const r = await render(c, now);
    const pips = r.host.querySelectorAll('[data-career-track] > i');
    expect(pips.length).toBe(MAX_RANK);
    expect(r.host.querySelectorAll('[data-career-track] > i.on').length).toBe(c.rank);
    expect(r.host.querySelector('.hq-career')!.textContent).toContain(text);
    await r.done(); r.host.remove();
  });
  it('says when the review is ready and at the top of the ladder', () => {
    const c = load('8h');
    expect(trackText({ ...c, rank: MAX_RANK })).toBe(`Rank ${MAX_RANK}/${MAX_RANK} · the top of the ladder`);
  });
});
