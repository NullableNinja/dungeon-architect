// @vitest-environment jsdom
import { act as reactAct, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon, type BoardTile } from '../src/v04/engine/dungeon';
import { FRANCHISE } from '../src/v04/engine/franchise';
import { finishRaid, startRaid } from '../src/v04/engine/raid';
import { remodelPreview, type RemodelOp } from '../src/v04/engine/remodel';
import type { TileId } from '../src/v04/engine/types';
import type { Act } from '../src/v04/ui/act';
import { AwaySheet } from '../src/v04/ui/AwayGoals';
import { DungeonsScreen } from '../src/v04/ui/DungeonsScreen';
import { FranchiseEditor, ReviewPanel } from '../src/v04/ui/FranchiseEditor';
import { useAnyDrawerOpen } from '../src/v04/ui/paper';
import { RaidView } from '../src/v04/ui/RaidView';
import { announceUnlocks } from '../src/v04/engine/unlocks';
import { prefetchStatement } from '../src/v04/ui/DungeonsScreen'; // the Quarterly Statement is a lazy chunk (bundle budget)
beforeAll(async () => { await prefetchStatement(); }); // loaded once, it renders synchronously as before

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const HOUR = 3_600_000;

let host: HTMLDivElement, root: Root;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; vi.useRealTimers(); });
const mount = (ui: React.ReactNode) => reactAct(() => root.render(ui));
const click = (el: Element | null | undefined) => { expect(el).toBeTruthy(); reactAct(() => { (el as HTMLElement).click(); }); };
const byText = (text: RegExp) => [...document.querySelectorAll('button')].find(b => text.test(b.textContent ?? ''));

// ---------- 1. Remodel confirm reports only a remodel that was applied ----------
const T = (kind: TileId, extra: Partial<BoardTile> = {}): BoardTile => ({ kind, level: 1, ...(kind === 'trap' ? { trap: 'spikes' as const } : {}), ...extra });
function board(): CompanyState {
  const c = { ...newCompany('v091-remodel'), gold: 5000 };
  const d = c.dungeons[0]!;
  const all: Record<number, BoardTile> = { 5: T('campfire'), 6: T('campfire'), 7: T('shrine'), 8: T('shrine'), 9: T('vault'), 12: T('trap'), 19: T('card_shrine'), 21: T('minion_room'), 22: T('minion_room'), 23: T('minion_room') };
  const tiles = d.tiles.map((t, i) => (i === 0 ? t : all[i] ?? T('corridor')));
  const rooms: Record<string, string[]> = {};
  tiles.forEach((t, i) => { if (t.kind === 'minion_room') rooms[String(i)] = []; });
  // v0.9.2 R-051: Remodel edits need the department earned; this fixture files its memo.
  return announceUnlocks({ ...c, dungeons: [{ ...d, tiles, rooms }] }, ['remodel']);
}
/** A swap the engine accepts on this board. */
function validSwap(c: CompanyState): RemodelOp & { op: 'swap' } {
  for (let a = 1; a < 24; a++) for (let b = a + 1; b < 24; b++) {
    const op = { op: 'swap' as const, a, b };
    if (remodelPreview(c, 1, [op]).ok) return op;
  }
  throw new Error('no valid swap');
}
/** Harness: a live company like V04App's (errors are caught and leave the company as it was). */
function Harness({ start, broken }: { start: CompanyState; broken: boolean }) {
  const [company, setCompany] = useState(start);
  const act: Act = fn => setCompany(cur => {
    try { const next = fn(cur); if (broken) throw new Error('The save is blocked.'); return next; } catch { return cur; }
  });
  return <><FranchiseEditor start="edit" company={company} act={act} n={1} onClose={() => {}} /><output data-tiles>{JSON.stringify(company.dungeons[0]!.tiles)}</output></>;
}
function draftAndConfirm(start: CompanyState) {
  const swap = validSwap(start);
  const slots = document.querySelectorAll('.v5-node.v8-slot');
  click(slots[swap.a]); click(slots[swap.b]);
  click(document.querySelector('[data-remodel-review-btn]'));
  click(document.querySelector('[data-remodel-confirm]'));
}

describe('v0.9.1 item 1: Remodel confirm', () => {
  it('shows "Remodel approved" and clears the draft when the commit changed the floor plan', () => {
    const start = board();
    mount(<Harness start={start} broken={false} />);
    draftAndConfirm(start);
    expect(document.querySelector('[data-tiles]')!.textContent).not.toBe(JSON.stringify(start.dungeons[0]!.tiles));
    expect(document.querySelector('[data-remodel-done]')?.textContent).toContain('Remodel approved');
    expect(document.querySelector('[data-remodel-footer]')!.textContent).toContain('No changes yet');
  });
  it('keeps the draft and shows an error, never "Remodel approved", when nothing was applied', () => {
    const start = board();
    mount(<Harness start={start} broken />);
    draftAndConfirm(start);
    expect(document.querySelector('[data-tiles]')!.textContent).toBe(JSON.stringify(start.dungeons[0]!.tiles));
    expect(document.querySelector('[data-remodel-done]')).toBeNull();
    expect(document.body.textContent).not.toContain('Remodel approved');
    expect(document.querySelector('[data-remodel-failed]')?.textContent).toMatch(/not applied/i);
    expect(document.querySelector('[data-remodel-footer]')!.textContent).toContain('1 change');
  });
});

// ---------- 2. Raid header reads fully on a phone ----------
describe('v0.9.1 item 2: Raid header', () => {
  it('uses a compact "Raid N · DN" label with the full text for assistive tech', () => {
    const c = startRaid(newCompany('v091-raid'), 1);
    const html = renderToStaticMarkup(<RaidView company={c} act={() => {}} speed={1} onSpeed={() => {}} autopilot="off" onAutopilot={() => {}} />);
    // v1.0 W5: the label is the raid's h1; the compact text is shown, the full text is screen-reader text (WCAG 2.5.3)
    const label = html.match(/<h1 class="v6-label v91-raid-title"[^>]*><span aria-hidden="true">([^<]*)<\/span><span class="a11y-sr">([^<]*)<\/span><\/h1>/);
    expect(label?.[1]).toBe(`Raid ${c.raid!.raidNo} · D1`);
    expect(label?.[2]).toBe(`Raid ${c.raid!.raidNo} · Dungeon 1`);
    expect(label?.[0]).toContain(`title="Raid ${c.raid!.raidNo} · Dungeon 1"`);
  });
});

// ---------- 5. The away sheet pauses battles and Auto-continue ----------
function Probe() { return <i data-drawer-open={String(useAnyDrawerOpen())} />; }
/** Four cleared, supervised dungeons last collected at t = 0: eight hours later the away sheet has a haul. */
function awayCompany(): CompanyState {
  let c = newCompany('v091-away', 0);
  c = { ...c, dungeons: [...c.dungeons, ...[2, 3, 4].map(n => newDungeon(c.seed, n, 0))] };
  return { ...c, dungeons: c.dungeons.map(d => ({ ...d, cleared: true, raidsWon: 5, manager: { level: 3 }, lastClaim: 0 })) };
}

describe('v0.9.1 item 5: the "While you were away" sheet counts as a drawer', () => {
  it('useAnyDrawerOpen is true while the away sheet is open and false once it closes', () => {
    const c = awayCompany();
    const ui = (open: boolean) => <><AwaySheet company={c} act={() => {}} open={open} onClose={() => {}} now={8 * HOUR} /><Probe /></>;
    mount(ui(true));
    expect(document.querySelector('[aria-label="While you were away"]')).toBeTruthy();
    expect(document.querySelector('[data-drawer-open]')!.getAttribute('data-drawer-open')).toBe('true');
    mount(ui(false));
    expect(document.querySelector('[data-drawer-open]')!.getAttribute('data-drawer-open')).toBe('false');
  });
  it('the Auto-continue countdown holds under the away sheet and runs once it closes', () => {
    vi.useFakeTimers();
    const c0 = newCompany('v091-auto'); // Tommy (auto only after a clear): a cleared dungeon, so Auto-continue runs
    const done = finishRaid(startRaid({ ...c0, dungeons: [{ ...c0.dungeons[0]!, cleared: true }] }, 1), true);
    const act = vi.fn<Act>();
    /** Calls that start the next raid (Home also files coach marks through act). */
    const raidStarts = () => act.mock.calls.filter(([fn]) => !!fn(done).raid).length;
    const ui = (open: boolean) => <>
      <AwaySheet company={awayCompany()} act={() => {}} open={open} onClose={() => {}} now={8 * HOUR} />
      <DungeonsScreen company={done} act={act} speed={1} onSpeed={() => {}} autopilot="continue" />
    </>;
    mount(ui(true));
    expect(document.body.textContent).toContain('next raid in 4');
    reactAct(() => { vi.advanceTimersByTime(10_000); });
    expect(document.body.textContent).toContain('next raid in 4');
    expect(raidStarts()).toBe(0);
    mount(ui(false));
    for (let i = 0; i < 4; i++) reactAct(() => { vi.advanceTimersByTime(1_000); });
    expect(raidStarts()).toBe(1);
  });
});

// ---------- 6. Remodel review explains a capped supervisor bonus ----------
describe('v0.9.1 item 6: capped supervisor bonus note', () => {
  const c = board();
  const preview = remodelPreview(c, 1, [validSwap(c)]);
  const cap = FRANCHISE.incomeMaxPct;
  it('says the bonus is already at the cap when it is capped before and after', () => {
    const html = renderToStaticMarkup(<ReviewPanel company={c} n={1} preview={{ ...preview, incomePctBefore: cap, incomePctAfter: cap }} />);
    expect(html).toContain(`Supervisor bonus already at the cap (+${cap}%)`);
  });
  it('says nothing about the cap otherwise', () => {
    const html = renderToStaticMarkup(<ReviewPanel company={c} n={1} preview={{ ...preview, incomePctBefore: cap - 2, incomePctAfter: cap }} />);
    expect(html).not.toContain('already at the cap');
  });
});
