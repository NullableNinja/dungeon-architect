// @vitest-environment jsdom
// E2 slice 2 · the Endless Dungeon screens (doc 71): the home on the live diorama, opening, the crew lock on screen,
// posting and notice, the board and layout picker, and the floor plan on the unchanged Remodel editor.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { act as reactAct, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { setFeature } from '../src/v04/engine/features';
import { postOf } from '../src/v04/engine/dungeon';
import { endlessCrew, endlessDungeon, endlessHolds, endlessShim, endlessUnshim, openEndless } from '../src/v04/engine/endless';
import { EndlessCard, EndlessScreen } from '../src/v04/ui/endless/EndlessScreen';
import type { Act } from '../src/v04/ui/act';
import previewEntry from '../src/v04/ui/endless/previewEntry';

const load = (): CompanyState => ({ ...decodeSave(readFileSync('tests/fixtures/saves/8h.json', 'utf8')), raid: null, lastOutcome: null });
let live: CompanyState;
let errors: string[] = [];
function Harness({ start }: { start: CompanyState }) {
  const [c, setC] = useState(start);
  live = c;
  const act: Act = fn => setC(prev => { try { return fn(prev); } catch (e) { errors.push((e as Error).message); return prev; } });
  return <EndlessScreen company={c} act={act} onClose={() => undefined} />;
}
function mount(start: CompanyState) {
  const host = document.createElement('div'); document.body.append(host);
  const root = createRoot(host);
  reactAct(() => { root.render(<Harness start={start} />); });
  return { host, done: () => { reactAct(() => root.unmount()); host.remove(); } };
}
const click = (el: Element | null) => { expect(el).not.toBeNull(); reactAct(() => { (el as HTMLButtonElement).click(); }); };

beforeEach(() => { setFeature('endless', true); errors = []; });
afterEach(() => setFeature('endless', null));

describe('the Endless home', () => {
  it('the Dungeons card: hidden with the switch off; locked before the D3 clear (open early in the preview); opens after', () => {
    const host = document.createElement('div');
    const root = createRoot(host);
    reactAct(() => root.render(<EndlessCard company={load()} onOpen={() => undefined} preview={false} />));
    expect(host.querySelector('[data-endless-card]')!.hasAttribute('disabled')).toBe(false);
    const young = { ...load(), dungeons: load().dungeons.map(d => (d.n >= 3 ? { ...d, cleared: false } : d)) };
    reactAct(() => root.render(<EndlessCard company={young} onOpen={() => undefined} preview={false} />));
    expect(host.textContent).toMatch(/Dungeon 3 clear/);
    expect(host.querySelector('[data-endless-card]')!.hasAttribute('disabled')).toBe(true);
    reactAct(() => root.render(<EndlessCard company={young} onOpen={() => undefined} preview />));
    expect(host.querySelector('[data-endless-card]')!.hasAttribute('disabled')).toBe(false);
    setFeature('endless', false);
    reactAct(() => root.render(<EndlessCard company={load()} onOpen={() => undefined} />));
    expect(host.querySelector('[data-endless-card]')).toBeNull();
    reactAct(() => root.unmount());
  });
  it('first visit: one compact empty state; Build your first board opens it at the board picker, then the live diorama', () => {
    const m = mount(load());
    expect(m.host.querySelector('[data-endless-empty]')).not.toBeNull(); // Q1-024: one empty state, one primary
    expect(m.host.querySelectorAll('.k-btn--primary')).toHaveLength(1);
    expect(m.host.querySelector('[data-endless-open]')!.textContent).toContain('Build your first board');
    expect(m.host.textContent).toContain('Head Office has given you a dungeon of your own');
    expect(m.host.textContent).toContain('Monsters posted here work only here');
    click(m.host.querySelector('[data-endless-open]'));
    expect(live.endless).toBeDefined();
    expect(m.host.querySelector('[data-endless-boards]')).not.toBeNull();
    click(m.host.querySelector('[data-tab="home"]'));
    expect(m.host.querySelector('[data-endless-stage]')).not.toBeNull();
    expect(m.host.querySelector('[data-endless-stage] [data-board-stage], [data-endless-stage] .bs-stage, [data-endless-stage] *')).not.toBeNull();
    expect(m.host.textContent).toContain('Tier D5');
    expect(m.host.textContent).toContain('1/3 tickets');
    m.done();
  });
  it('one header (Q1-024): the screen draws its TitleBar alone, and none inside the preview hub, which has its own', async () => {
    const own = mount(load());
    expect(own.host.querySelectorAll('.k-titlebar')).toHaveLength(1);
    own.done();
    const host = document.createElement('div'); document.body.append(host);
    const root = createRoot(host);
    reactAct(() => { root.render(<>{previewEntry.render({ company: load(), act: () => undefined, onClose: () => undefined })}</>); });
    for (let i = 0; i < 40 && !host.querySelector('[data-endless-empty]'); i++) await reactAct(async () => { await new Promise(r => setTimeout(r, 50)); }); // a lazy chunk
    expect(host.querySelectorAll('.k-titlebar')).toHaveLength(0);
    expect(host.querySelector('[data-endless-empty]')).not.toBeNull();
    reactAct(() => root.unmount()); host.remove();
  });
  it('Crew: post a monster from a main dungeon (it leaves there), then give notice after the free day', () => {
    const opened = openEndless(load(), Date.now() - 48 * 3_600_000);
    const m = mount(opened);
    click(m.host.querySelector('[data-tab="crew"]'));
    expect(m.host.querySelector('[data-endless-crew]')).not.toBeNull();
    click(m.host.querySelector('[data-post="boss:final"] .ed-post-add'));
    const pick = [...m.host.querySelectorAll<HTMLButtonElement>('[data-pick]')].find(b => /leaves Dungeon/.test(b.textContent ?? ''))!;
    const uid = pick.dataset.pick!;
    click(pick);
    expect(errors).toEqual([]);
    expect(endlessCrew(live)).toContain(uid);
    expect(postOf(live, uid)).toBeNull();
    click([...m.host.querySelectorAll(`[data-crew="${uid}"] button`)].find(b => /Give notice/.test(b.textContent ?? ''))!);
    expect(live.endless!.notice[uid]).toBeGreaterThan(Date.now());
    expect(m.host.textContent).toMatch(/leaves in 8 h/);
    click([...m.host.querySelectorAll(`[data-crew="${uid}"] button`)].find(b => /Keep/.test(b.textContent ?? ''))!);
    expect(live.endless!.notice[uid]).toBeUndefined();
    expect(endlessHolds(live, uid)).toBe(true);
    m.done();
  });
  it('Boards: earned boards pick, locked ones say how to earn them; choosing resets to the standard kit', () => {
    const m = mount(openEndless(load(), Date.now()));
    click(m.host.querySelector('[data-tab="boards"]'));
    expect(m.host.querySelectorAll('[data-board]')).toHaveLength(50);
    expect(m.host.querySelector('[data-board="kitchen:run"]')!.hasAttribute('disabled')).toBe(true);
    expect(m.host.textContent).toContain('Hold floor 80 in Overtime to earn it.');
    expect(m.host.querySelector('[data-layout="40"]')!.hasAttribute('disabled')).toBe(true);
    click(m.host.querySelector('[data-board="crypt:run"]'));
    click(m.host.querySelector('[data-layout="28m"]'));
    expect(m.host.textContent).toContain('resets to this board’s standard kit');
    click(m.host.querySelector('[data-choose]'));
    expect(errors).toEqual([]);
    expect(live.endless).toMatchObject({ board: 'crypt:run', layout: '28m' });
    expect(endlessDungeon(live)!.tiles).toHaveLength(28);
    m.done();
  });
});

describe('the floor plan is the Remodel editor, on the Endless plan', () => {
  it('the editor’s act edits the Endless plan and never a main dungeon', () => {
    const c = { ...openEndless(load(), Date.now()), gold: 1e9 };
    const s = endlessShim(c)!;
    expect(s.company.dungeons).toHaveLength(1);
    expect(s.company.dungeons[0]!.n).toBe(s.n);
    const d = endlessDungeon(c)!;
    const slot = d.tiles.findIndex((t, i) => i > 2 && t.kind === 'corridor');
    const edited = { ...s.company, dungeons: [{ ...s.company.dungeons[0]!, tiles: s.company.dungeons[0]!.tiles.map((t, i) => (i === slot ? { kind: 'trap' as const, trap: 'spikes' as const, level: 1 } : t)) }] };
    const back = endlessUnshim(c, edited);
    expect(endlessDungeon(back)!.tiles[slot]!.kind).toBe('trap');
    expect(back.dungeons).toBe(c.dungeons);
    expect(() => endlessUnshim(c, { ...edited, dungeons: [{ ...edited.dungeons[0]!, shape: 'spokes' }] })).toThrow(/another board/);
  });
  it('Floor plan opens the Remodel editor', async () => {
    const m = mount(openEndless(load(), Date.now()));
    click(m.host.querySelector('[data-endless-edit]'));
    expect(m.host.querySelector('[data-endless-builder]')).not.toBeNull();
    for (let i = 0; i < 40 && !m.host.querySelector('[data-endless-builder] button'); i++) await reactAct(async () => { await new Promise(r => setTimeout(r, 100)); });
    expect(m.host.querySelector('[data-endless-builder] button')).not.toBeNull(); // the Remodel editor itself
    expect(m.host.textContent).toContain('Remodel · Endless Dungeon');
    expect(m.host.textContent).toContain('Basement · The original ring');
    expect(m.host.querySelector('[data-renovate]')).toBeNull(); // the shape comes with the board
    expect(errors).toEqual([]);
    m.done();
  });
});

describe('the preview hub entry', () => {
  it('is the endless switch’s entry and renders the Endless home', async () => {
    expect(previewEntry).toMatchObject({ id: 'endless', order: 30, label: 'Endless Dungeon' });
    const host = document.createElement('div'); document.body.append(host);
    const root = createRoot(host);
    reactAct(() => root.render(<>{previewEntry.render({ company: load(), act: () => undefined, onClose: () => undefined })}</>));
    for (let i = 0; i < 40 && !host.querySelector('[data-endless-open]'); i++) await reactAct(async () => { await new Promise(r => setTimeout(r, 50)); }); // a lazy chunk
    expect(host.querySelector('[data-endless-open]')).not.toBeNull();
    reactAct(() => root.unmount()); host.remove();
  });
});

describe('music (doc 77, E7 routes)', () => {
  it('the Endless home plays the builder bed while mounted, and releases it after', async () => {
    const { MUSIC_ROUTES, wantedMusic } = await import('../src/v04/ui/music');
    const m = mount(openEndless(load(), Date.now()));
    expect(wantedMusic()).toMatchObject({ state: MUSIC_ROUTES['endless.builder'].state, intensity: MUSIC_ROUTES['endless.builder'].intensity });
    m.done();
    expect(wantedMusic()).toBeNull();
  });
});


describe('the Dungeons tab entry', () => {
  it('the portfolio lists the Endless card after the dungeons; tapping it opens the Endless home', async () => {
    const { HomeScreen } = await import('../src/v04/ui/HomeScreen');
    function H() { const [c, setC] = useState(load()); live = c; return <HomeScreen company={c} act={fn => setC(p => fn(p))} />; }
    const host = document.createElement('div'); document.body.append(host);
    const root = createRoot(host);
    reactAct(() => root.render(<H />));
    const nameBtn = document.querySelector<HTMLButtonElement>('.df-name, [aria-label*="All dungeons"]');
    if (nameBtn) reactAct(() => { nameBtn.click(); });
    const card = document.querySelector<HTMLButtonElement>('[data-endless-card]');
    expect(card).not.toBeNull();
    const rows = [...document.querySelectorAll('.v6-portfolio-row, [data-endless-card]')];
    expect(rows.at(-1)).toBe(card); // at the end of the dungeon list
    reactAct(() => { card!.click(); });
    for (let i = 0; i < 40 && !document.querySelector('[data-endless-overlay]'); i++) await reactAct(async () => { await new Promise(r => setTimeout(r, 50)); });
    expect(document.querySelector('[data-endless-overlay]')).not.toBeNull();
    reactAct(() => root.unmount()); host.remove();
  });
});
