// @vitest-environment jsdom
// 20261225-claude-remodel-drag-001: the drag-and-drop Remodel editor in jsdom — the tap-tap path (tap a tile or a tray
// item, then a lit place), one drop per undo step with Redo, selling from the tray, slot names that say the fit, the
// keyboard, and the drag layer's pointer rules (mouse slop, touch long-press, scroll-first never drags, the click after a
// drag is swallowed, Escape cancels).
import { act as reactAct, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { dungeonOf, type BoardTile } from '../src/v04/engine/dungeon';
import { FIRE_CODE_TEXT } from '../src/v04/engine/franchise';
import { announceUnlocks } from '../src/v04/engine/unlocks';
import type { TileId, TrapId } from '../src/v04/engine/types';
import type { Act } from '../src/v04/ui/act';
import { announcer } from '../src/v04/ui/a11y/announce';
import { overlays } from '../src/v04/ui/shell/overlay';
import { FranchiseEditor, legibleWidth } from '../src/v04/ui/FranchiseEditor';
import { DragLayer } from '../src/v04/ui/drag/dragLayer';
import { dropCost, dropLines } from '../src/v04/ui/drag/remodelDrop';
import { layoutOf } from '../src/v04/engine/dungeon';
import { plotTiles } from '../src/v04/ui/boardLegibility';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); announcer.reset(); overlays.reset(); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; vi.useRealTimers(); });
const mount = (ui: React.ReactNode) => reactAct(() => root.render(ui));
const click = (el: Element | null | undefined) => { expect(el).toBeTruthy(); reactAct(() => { (el as HTMLElement).click(); }); };
const T = (kind: TileId, extra: Partial<BoardTile> = {}): BoardTile => ({ kind, level: 1, ...(kind === 'trap' ? { trap: 'spikes' as TrapId } : {}), ...extra });
function board(spec: Record<number, BoardTile> = {}): CompanyState {
  const c = newCompany('v13-drag-ui');
  const d = c.dungeons[0]!;
  const all: Record<number, BoardTile> = { 5: T('campfire'), 6: T('campfire'), 7: T('shrine'), 8: T('shrine'), 9: T('vault'), 19: T('card_shrine'), 21: T('minion_room'), 22: T('minion_room'), 23: T('minion_room'), ...spec };
  const tiles = d.tiles.map((t, i) => (i === 0 ? t : all[i] ?? T('corridor')));
  const rooms: Record<string, string[]> = {};
  tiles.forEach((t, i) => { if (t.kind === 'minion_room') rooms[String(i)] = []; });
  return announceUnlocks({ ...c, gold: 50_000, counters: { ...c.counters, raids: 2 }, seen: ['orientation', 'forks', 'cards'], dungeons: [{ ...d, tiles, rooms, bosses: { mini: [], mid: [], final: [] }, franchise: undefined }] }, ['remodel']);
}
function Harness({ start }: { start: CompanyState }) {
  const [company, setCompany] = useState(start);
  const act: Act = fn => setCompany(cur => { try { return fn(cur); } catch { return cur; } });
  return <><FranchiseEditor start="edit" company={company} act={act} n={1} onClose={() => {}} /><output data-tiles>{JSON.stringify(company.dungeons[0]!.tiles)}</output></>;
}
const slot = (i: number) => document.querySelector<HTMLButtonElement>(`[data-remodel-stage] [data-slot="${i}"]`);
const footer = () => document.querySelector('[data-remodel-footer]')!.textContent ?? '';
/** Let the progressive judge light every slot (it works a few slots per task). */
const settle = () => { for (let k = 0; k < 40; k++) reactAct(() => { vi.advanceTimersByTime(20); }); };
/** Q1 item 4: a tap only selects a tile; its card's Move lifts it for the tap-tap path. */
const lift = (i: number) => { click(slot(i)); click(document.querySelector('[data-move-selected]')); };
const button = (text: RegExp) => [...document.querySelectorAll('button')].find(b => text.test(b.textContent ?? ''));

describe('tap-tap: the same lit places as the drag', () => {
  it('a tray item lights every slot; a legal tap buys it, a refused one says why and keeps it in hand', () => {
    vi.useFakeTimers();
    mount(<Harness start={board({ 12: T('trap'), 13: T('trap') })} />);
    const spikes = document.querySelector<HTMLButtonElement>('[data-component="trap:spikes"]')!;
    expect(spikes.disabled).toBe(false); // the drag editor picks components up without a corridor selected
    click(spikes);
    expect(spikes.getAttribute('aria-pressed')).toBe('true');
    settle();
    expect(slot(14)!.className).toContain('dl-bad'); // third trap in a row
    expect(slot(14)!.getAttribute('aria-label')).toContain('Not here: Fire code');
    expect(slot(16)!.className).toContain('dl-ok');
    expect(slot(16)!.getAttribute('aria-label')).toMatch(/Buy Surprise Floor Spikes here: 2 permits/);
    click(slot(14));
    expect(footer()).toContain('No changes yet');
    expect(document.querySelector('[data-drop-badge="bad"]')?.textContent).toContain(FIRE_CODE_TEXT);
    expect(document.querySelector('[data-remodel-hint]')!.textContent).toMatch(/Carrying Surprise Floor Spikes/);
    click(slot(16));
    expect(footer()).toContain('1 change');
    expect(document.querySelector('[data-remodel-hint]')!.textContent).not.toMatch(/Carrying/);
    expect(slot(16)!.getAttribute('aria-label')).toMatch(/^Edit Surprise Floor Spikes/);
  });
  it('a tile, then another: a swap; then onto a corridor: a move; each one undo step, and Redo puts it back', () => {
    vi.useFakeTimers();
    const start = board({ 12: T('trap'), 15: T('vault') });
    mount(<Harness start={start} />);
    lift(12); settle();
    expect(slot(12)!.getAttribute('aria-pressed')).toBe('true');
    expect(slot(12)!.className).toContain('dl-source');
    expect(slot(15)!.getAttribute('aria-label')).toMatch(/Swap with Treasure Vault: free/);
    click(slot(15));
    expect(footer()).toContain('1 change');
    lift(15); settle(); click(slot(17)); // the trap now at 15, onto the corridor at 17
    expect(footer()).toContain('2 changes');
    expect(slot(17)!.getAttribute('aria-label')).toMatch(/^Edit Surprise Floor Spikes/);
    click(button(/^Undo$/));
    expect(footer()).toContain('1 change');
    expect(slot(15)!.getAttribute('aria-label')).toMatch(/^Edit Surprise Floor Spikes/);
    click(button(/^Redo$/));
    expect(footer()).toContain('2 changes');
    click(button(/^Undo$/)); click(button(/^Undo$/));
    expect(footer()).toContain('No changes yet');
    expect(button(/^Undo$/)!.disabled).toBe(true);
  });
  it('a component onto a tile replaces it as ONE change (a remove and a buy at their usual prices)', () => {
    vi.useFakeTimers();
    mount(<Harness start={board({ 12: T('vault') })} />);
    click(document.querySelector('[data-component="furnace"]')); settle();
    expect(slot(12)!.getAttribute('aria-label')).toMatch(/Replace Treasure Vault with Furnace: 3 permits/);
    click(slot(12));
    expect(footer()).toMatch(/1 change(?!s)/);
    click(button(/^Undo$/));
    expect(footer()).toContain('No changes yet');
  });
  it('a lifted tile turns the tray into the sell zone with the Remodel rate; Remove sells it as one step', () => {
    vi.useFakeTimers();
    mount(<Harness start={board({ 12: T('vault') })} />);
    lift(12); settle();
    const tray = document.querySelector('[data-drop-tray]')!;
    expect(tray.getAttribute('aria-label')).toBe('Sell zone');
    expect(tray.textContent).toContain('Drop here to sell Treasure Vault');
    expect(tray.textContent).toContain('nothing back: standard equipment');
    click(button(/^Remove/));
    expect(footer()).toContain('1 change');
    expect(slot(12)!.className).toContain('v5-tile-corridor');
    expect(document.querySelector('[data-drop-tray]')!.getAttribute('aria-label')).toBe('Component tray');
  });
  it('tapping the carried tile again, or Escape, puts it down; a corridor first, then a tile, moves the tile there', () => {
    vi.useFakeTimers();
    mount(<Harness start={board({ 12: T('vault') })} />);
    lift(12); click(slot(12));
    expect(slot(12)!.getAttribute('aria-pressed')).toBe('false');
    lift(12);
    reactAct(() => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); });
    expect(slot(12)!.getAttribute('aria-pressed')).toBe('false');
    expect(document.querySelector('[data-remodel-hint]')!.textContent).not.toMatch(/Carrying/);
    click(slot(14)); // an empty corridor first
    expect(document.querySelector('[data-remodel-hint]')!.textContent).toMatch(/Empty corridor selected/);
    click(slot(12));
    expect(footer()).toContain('1 change');
    expect(slot(14)!.getAttribute('aria-label')).toMatch(/^Edit Treasure Vault/);
  });
  it('keyboard: Enter picks up, focus on a slot shows its fit badge, Enter drops', () => {
    vi.useFakeTimers();
    mount(<Harness start={board({ 12: T('trap'), 13: T('trap') })} />);
    const spikes = document.querySelector<HTMLButtonElement>('[data-component="trap:spikes"]')!;
    spikes.focus(); click(spikes); settle(); // a button's Enter is its click
    reactAct(() => { slot(14)!.focus(); });
    expect(document.querySelector('[data-drop-badge="bad"]')?.textContent).toContain(FIRE_CODE_TEXT);
    reactAct(() => { slot(16)!.focus(); });
    expect(document.querySelector('[data-drop-badge="ok"]')?.textContent).toMatch(/Buy Surprise Floor Spikes here/);
    click(slot(16));
    expect(footer()).toContain('1 change');
  });
  it('ctrl-Z and ctrl-shift-Z undo and redo; the announcer says what happened', () => {
    vi.useFakeTimers();
    mount(<Harness start={board({ 12: T('vault') })} />);
    lift(12); settle(); click(slot(14));
    expect(footer()).toContain('1 change');
    reactAct(() => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true })); });
    expect(footer()).toContain('No changes yet');
    reactAct(() => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Z', ctrlKey: true, shiftKey: true })); });
    expect(footer()).toContain('1 change');
    reactAct(() => { vi.advanceTimersByTime(10_000); });
    const said = announcer.said().join(' | ');
    expect(said).toMatch(/Picked up Treasure Vault|Treasure Vault selected/);
    expect(said).toMatch(/Redone|Undone|Move to this corridor/);
  });
  it('Discard asks first, and the review still confirms a drag-built draft', () => {
    vi.useFakeTimers();
    const start = board({ 12: T('vault') });
    mount(<Harness start={start} />);
    lift(12); settle(); click(slot(14));
    click(button(/^Discard$/));
    expect(document.querySelector('[data-remodel-discard]')?.textContent).toContain('Discard 1 change?');
    click(button(/^Keep editing$/));
    expect(document.querySelector('[data-remodel-discard]')).toBeNull();
    click(document.querySelector('[data-remodel-review-btn]'));
    click(document.querySelector('[data-remodel-confirm]'));
    expect(document.querySelector('[data-tiles]')!.textContent).not.toBe(JSON.stringify(start.dungeons[0]!.tiles));
    expect(document.querySelector('[data-remodel-done]')?.textContent).toContain('Remodel approved');
  });
});

describe('the shell overlay queue (v0.14)', () => {
  it('"Plans and codes" is a player sheet in the queue: it shows at once and gives its turn back on Done', () => {
    mount(<Harness start={board()} />);
    const sheet = () => document.querySelector<HTMLElement>('[data-remodel-more-sheet]')!;
    expect(sheet().hidden).toBe(true);
    click(document.querySelector('[data-remodel-more]'));
    expect(overlays.isShown('remodel-plans')).toBe(true);
    expect(sheet().hidden).toBe(false);
    expect(document.querySelector('[data-remodel-more]')!.getAttribute('aria-expanded')).toBe('true');
    click(button(/^Done$/));
    expect(overlays.isShown('remodel-plans')).toBe(false);
    expect(sheet().hidden).toBe(true);
  });
  it('the Discard question is a popup in the queue: it waits while another surface holds the screen', () => {
    vi.useFakeTimers();
    mount(<Harness start={board({ 12: T('vault') })} />);
    lift(12); settle(); click(slot(14));
    reactAct(() => { overlays.request('someone-else', 'takeover'); });
    click(button(/^Discard$/));
    expect(document.querySelector('[data-remodel-discard]')).toBeNull(); // queued behind the takeover
    reactAct(() => { overlays.release('someone-else'); });
    expect(overlays.isShown('popup:remodel-discard')).toBe(true);
    expect(document.querySelector('[data-remodel-discard]')).toBeTruthy();
    click(button(/^Keep editing$/));
    expect(overlays.isShown('popup:remodel-discard')).toBe(false);
  });
});

describe('the one-screen editor', () => {
  it('renders the board, tray and footer up front, and plans, codes and checks in a sheet one tap away', () => {
    const html = renderToStaticMarkup(<FranchiseEditor start="edit" company={board()} act={() => {}} n={1} onClose={() => {}} />);
    expect(html).toContain('data-remodel-stage');
    expect(html).toContain('data-drop-tray');
    expect(html).toMatch(/<section class="dl-more"[^>]*hidden=""/);
    expect(html).toContain('Plans<span class="a11y-sr"> and codes');
    expect(html).toContain('>Redo<');
  });
  it('the legible width keeps 44 px tap boxes (and the chit rim) clear of each other on every slot', () => {
    for (const n of [1, 6, 13]) {
      const c = newCompany(`legible-${n}`);
      const layout = layoutOf({ tiles: Array.from({ length: 24 + 2 * Math.min(8, n - 1) }, () => T('corridor')), chords: c.dungeons[0]!.chords, shape: n === 1 ? 'ring' : 'run' });
      const w = legibleWidth(layout);
      const pos = plotTiles(layout, w).pos;
      let min = Infinity;
      for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) min = Math.min(min, Math.hypot(pos[i]!.x - pos[j]!.x, pos[i]!.y - pos[j]!.y));
      expect(min).toBeGreaterThanOrEqual(47.5);
    }
  });
  it('badge words: costs at the Remodel rate, synergies and staff', () => {
    expect(dropCost({ permits: 3, gold: 0, action: 'buy', pastAllowance: false })).toBe('3 permits');
    expect(dropCost({ permits: 1, gold: 1200, action: 'buy', pastAllowance: true })).toBe('1 permit + 1.2K gold (past the allowance)');
    expect(dropCost({ permits: -2, gold: -40, action: 'sell', pastAllowance: false })).toBe('2 permits + 40 gold back');
    expect(dropCost({ permits: 0, gold: 0, action: 'sell', pastAllowance: false })).toBe('nothing back: standard equipment');
    expect(dropCost({ permits: 0, gold: 0, action: 'swap', pastAllowance: false })).toBe('free');
    const v = { at: 3, action: 'swap' as const, ops: [], ok: true, reason: null, permits: 0, gold: 0, pastAllowance: false, gained: ['chain_reaction' as const], lost: [], toBreakRoom: 2 };
    expect(dropLines(v, 'Spikes', 'Vault')).toEqual({ title: 'Swap with Vault', line: 'free · +Chain Reaction · 2 monsters to the break room' });
  });
});

// ---------- the drag layer ----------
function rect(el: HTMLElement, x: number, y: number, w = 44, h = 44) { el.getBoundingClientRect = () => ({ x, y, left: x, top: y, width: w, height: h, right: x + w, bottom: y + h, toJSON: () => ({}) }) as DOMRect; }
const pe = (type: string, x: number, y: number, pointerType = 'mouse', pointerId = 1) => {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 });
  Object.defineProperties(e, { pointerType: { value: pointerType }, pointerId: { value: pointerId } });
  return e;
};
function rig() {
  const rootEl = document.createElement('div'); document.body.appendChild(rootEl);
  const src = document.createElement('button'); src.dataset.src = 'a'; rootEl.appendChild(src); rect(src, 0, 0);
  const t1 = document.createElement('button'); rootEl.appendChild(t1); rect(t1, 200, 200);
  const t2 = document.createElement('button'); rootEl.appendChild(t2); rect(t2, 300, 300);
  const ghost = document.createElement('div'); rootEl.appendChild(ghost); rect(ghost, 0, 0, 64, 84);
  const log: string[] = [];
  const layer = new DragLayer<string, string>({
    root: rootEl, source: el => ((el as HTMLElement).closest('[data-src]') ? { payload: 'a', el: src } : null),
    targets: () => [{ el: t1, data: 't1' }, { el: t2, data: 't2' }], ghost: () => ghost,
    onLift: p => log.push(`lift ${p}`), onHover: h => log.push(`hover ${h?.data ?? '-'}`), onDrop: h => log.push(`drop ${h?.data ?? '-'}`), onCancel: () => log.push('cancel'),
  });
  return { rootEl, src, ghost, log, layer };
}
describe('DragLayer', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => setTimeout(() => f(0), 0)); vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id)); });
  afterEach(() => { vi.unstubAllGlobals(); });
  it('a mouse lifts after a 6 px move, hovers the target under it, drops there, and swallows the click that follows', () => {
    const { src, ghost, log, layer, rootEl } = rig();
    src.dispatchEvent(pe('pointerdown', 10, 10));
    window.dispatchEvent(pe('pointermove', 14, 12));
    expect(log).toEqual([]);
    window.dispatchEvent(pe('pointermove', 20, 20));
    expect(log).toEqual(['lift a']);
    expect(src.hasAttribute('data-drag-lifted')).toBe(true);
    window.dispatchEvent(pe('pointermove', 222, 222)); vi.advanceTimersByTime(20);
    expect(log.at(-1)).toBe('hover t1');
    expect(ghost.style.transform).toMatch(/translate3d/);
    window.dispatchEvent(pe('pointerup', 222, 222));
    expect(log.at(-1)).toBe('drop t1');
    let clicked = 0; rootEl.addEventListener('click', () => clicked++);
    src.click();
    expect(clicked).toBe(0);
    layer.destroy();
  });
  it('REX22-01: the click of a release off the board lands outside the root (a scrim) and is swallowed there too', () => {
    const { src, log, layer, rootEl } = rig();
    const scrim = document.createElement('div'); document.body.appendChild(scrim); scrim.appendChild(rootEl);
    let closed = 0; scrim.addEventListener('click', () => closed++);
    src.dispatchEvent(pe('pointerdown', 10, 10)); window.dispatchEvent(pe('pointermove', 30, 30)); window.dispatchEvent(pe('pointerup', 5, 5));
    expect(log.at(-1)).toBe('drop -');
    scrim.click(); // the browser sends the click to the common ancestor of press and release
    expect(closed).toBe(0);
    scrim.click(); // only that one click: the next is the player's
    expect(closed).toBe(1);
    // A press anywhere starts a new gesture: a release that produced no click never swallows the next tap.
    src.dispatchEvent(pe('pointerdown', 10, 10)); window.dispatchEvent(pe('pointermove', 30, 30)); window.dispatchEvent(pe('pointerup', 5, 5));
    scrim.dispatchEvent(pe('pointerdown', 5, 5)); scrim.click();
    expect(closed).toBe(2);
    layer.destroy(); scrim.remove();
  });
  it('touch: a long press lifts, and the hit point rides above the finger; moving first is a scroll, never a drag', () => {
    const { src, log, layer } = rig();
    src.dispatchEvent(pe('pointerdown', 10, 10, 'touch', 7));
    vi.advanceTimersByTime(230);
    expect(log[0]).toBe('lift a');
    window.dispatchEvent(pe('pointermove', 222, 222 + 56, 'touch', 7)); vi.advanceTimersByTime(20);
    expect(log.at(-1)).toBe('hover t1');
    window.dispatchEvent(pe('pointerup', 222, 278, 'touch', 7));
    expect(log.at(-1)).toBe('drop t1');
    log.length = 0;
    src.dispatchEvent(pe('pointerdown', 10, 10, 'touch', 8));
    window.dispatchEvent(pe('pointermove', 10, 40, 'touch', 8)); // a scroll before the long press
    vi.advanceTimersByTime(400);
    expect(log).toEqual([]);
    window.dispatchEvent(pe('pointerup', 10, 40, 'touch', 8));
    layer.destroy();
  });
  it('Escape cancels a drag; dropping on nothing reports no target', () => {
    const { src, log, layer } = rig();
    src.dispatchEvent(pe('pointerdown', 10, 10)); window.dispatchEvent(pe('pointermove', 30, 30));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(log.at(-1)).toBe('cancel');
    src.dispatchEvent(pe('pointerdown', 10, 10)); window.dispatchEvent(pe('pointermove', 30, 30)); window.dispatchEvent(pe('pointerup', 600, 20));
    expect(log.at(-1)).toBe('drop -');
    layer.destroy();
  });
});

describe('golden save', () => {
  it('a real 40-slot board edits by tap-tap (8 h and 20 h saves load into the editor)', async () => {
    // @ts-ignore -- Node built-in in the test runner
    const { readFileSync } = await import('node:fs');
    const { decodeSave } = await import('../src/v04/engine/save');
    vi.useFakeTimers();
    const c = decodeSave(readFileSync('tests/fixtures/saves/20h.json', 'utf8'));
    const n = 13;
    function H() { const [co, set] = useState(c); return <FranchiseEditor start="edit" company={co} act={fn => set(x => fn(x))} n={n} onClose={() => {}} />; }
    mount(<H />);
    const d = dungeonOf(c, n);
    const room = d.tiles.findIndex((t, i) => i > 2 && t.kind === 'minion_room');
    lift(room); settle();
    const ok = [...document.querySelectorAll('[data-remodel-stage] [data-slot].dl-ok')];
    expect(ok.length).toBeGreaterThan(3);
    click(ok[0]);
    expect(footer()).toContain('1 change');
  }, 30_000); // decodes the 20 h save and renders a 40-slot editor: slow on a loaded runner
});

describe('Q1 (S5): no dead end when a swap changes nothing', () => {
  it('two rooms of the same kind and level swapped: no change is recorded, the editor says why, and Review can never show "1 change" with nothing to confirm', () => {
    vi.useFakeTimers();
    mount(<Harness start={board()} />);
    lift(21); settle();
    click(slot(22)); settle();
    expect(footer()).toMatch(/No changes yet/);
    expect(document.querySelector('[role="alert"]')?.textContent ?? '').toMatch(/That changes nothing/);
  });
  it('a real swap is listed in words in Review, and a disabled Confirm always says why', () => {
    vi.useFakeTimers();
    mount(<Harness start={board()} />);
    lift(21); settle();
    click(slot(5)); settle(); // a minion room with a campfire: a real change
    expect(footer()).toMatch(/1 change/);
    click(document.querySelector('[data-remodel-review-btn]')); settle();
    const changes = document.querySelector('[data-review-changes]');
    expect(changes?.textContent ?? '').toMatch(/↔/);
    const confirm = document.querySelector<HTMLButtonElement>('[data-remodel-confirm]')!;
    if (confirm.disabled) expect(confirm.querySelector('[data-why]')?.textContent ?? '').not.toBe('');
  });
});

describe('Q1 item 4 (S5): a tap looks, a button acts', () => {
  it('tapping a room selects it and shows what it is, with Move, Remove and Cancel; nothing is lifted until Move', () => {
    vi.useFakeTimers();
    mount(<Harness start={board({ 12: T('vault') })} />);
    click(slot(12)); settle();
    const tray = document.querySelector('[data-drop-tray]')!;
    expect(tray.getAttribute('aria-label')).toBe('Component tray'); // not the sell zone: nothing is carried
    expect(tray.querySelector('.v8-selected-panel')?.textContent).toContain('Treasure Vault');
    expect(document.querySelector('[data-remodel-hint]')!.textContent).toMatch(/Treasure Vault selected/);
    expect(document.querySelectorAll('[data-remodel-stage] [data-slot].dl-ok').length).toBe(0);
    click(slot(12)); // the same tile again: deselected, nothing moved
    expect(tray.querySelector('.v8-selected-panel')).toBeNull();
    expect(footer()).toContain('No changes yet');
    click(slot(12)); click(button(/^Cancel$/));
    expect(tray.querySelector('.v8-selected-panel')).toBeNull();
    click(slot(12)); click(document.querySelector('[data-move-selected]')); settle();
    expect(document.querySelector('[data-drop-tray]')!.getAttribute('aria-label')).toBe('Sell zone');
    expect(document.querySelectorAll('[data-remodel-stage] [data-slot].dl-ok').length).toBeGreaterThan(0);
    click(document.querySelector('[data-put-down]'));
    expect(document.querySelector('[data-remodel-hint]')!.textContent).not.toMatch(/Carrying/);
  });
});
