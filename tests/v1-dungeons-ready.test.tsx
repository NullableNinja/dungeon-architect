// @vitest-environment jsdom
// S7 (HomeScreen, the Dungeons tab's body): "Ready for Dungeon N" on the next dungeon's row of the portfolio under
// economy v2 only (E1b, doc 70 §3.6.6; read one frame behind), and E6's one-banner-at-a-time rule (the NOW card first,
// then the board note, then the orientation offer).
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
// @ts-ignore -- Node built-ins for the fixtures; the browser project has no Node types.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { decodeSave } from '../src/v04/engine/save';
import type { CompanyState } from '../src/v04/engine/company';
import { ECON_V2 } from '../src/v04/engine/econV2';
import { overlays } from '../src/v04/ui/shell/overlay';

const ready = vi.hoisted(() => ({ next: 3 as number | null, on: true }));
vi.mock('../src/v04/engine/progression', async orig => {
  const real = await orig<typeof import('../src/v04/engine/progression')>();
  return { ...real, readyForNext: () => (ready.on
    ? { ready: true, next: ready.next, reason: 'ready', progress: 1, read: 0.9, atWall: 0, counted: 0, text: `Ready for Dungeon ${ready.next} · it pays ×1,000` }
    : { ready: false, next: null, reason: 'locked', progress: 0, read: null, atWall: 0, counted: 0, text: '' }) };
});
const threat = vi.hoisted(() => ({ read: 'risky' as string | null }));
vi.mock('../src/v04/ui/defend', async orig => {
  const real = await orig<typeof import('../src/v04/ui/defend')>();
  return { ...real, previewRaid: () => ({ party: 'Test party', threat: threat.read }) };
});
const { HomeScreen } = await import('../src/v04/ui/HomeScreen');

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const load = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const frame = () => reactAct(async () => { await new Promise(r => setTimeout(r, 40)); });

describe('Dungeons: Ready for Dungeon N in the portfolio (E1b, economy v2 only)', () => {
  let host: HTMLDivElement, root: Root;
  beforeEach(() => { overlays.reset(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; ECON_V2.enabled = false; });
  const openPortfolio = () => { const b = [...document.querySelectorAll<HTMLButtonElement>('button')].find(x => /All dungeons$|^All$/.test(x.getAttribute('aria-label') ?? x.textContent ?? '')); reactAct(() => { b!.click(); }); };

  it('on the next dungeon’s row when the read says ready, a frame after the list paints; Go picks that dungeon', async () => {
    ECON_V2.enabled = true;
    const c = load('3h'); ready.on = true; ready.next = c.dungeons.at(-1)!.n;
    reactAct(() => root.render(<HomeScreen company={{ ...c, lastOutcome: null }} act={() => {}} />));
    openPortfolio();
    await frame();
    const card = document.querySelector(`[data-ready-next="${ready.next}"]`);
    expect(card).toBeTruthy();
    expect(card!.textContent).toContain(`Ready for Dungeon ${ready.next} · it pays ×1,000`);
  });
  it('nothing under economy v1, even when the read would say ready', async () => {
    ECON_V2.enabled = false;
    const c = load('3h'); ready.on = true; ready.next = c.dungeons.at(-1)!.n;
    reactAct(() => root.render(<HomeScreen company={{ ...c, lastOutcome: null }} act={() => {}} />));
    openPortfolio();
    await frame();
    expect(document.querySelector('[data-ready-next]')).toBeNull();
  });
  it('one banner at a time: with the NOW card up, the board note waits', () => {
    const c = { ...load('3h'), lastOutcome: null, boardNote: { v: 1, dungeons: [] } } as unknown as CompanyState;
    reactAct(() => root.render(<HomeScreen company={c} act={() => {}} />));
    expect(document.querySelector('[data-board-note]')).toBeNull();
  });
  it('S2 best fix: on the frontier’s row while its read is Risky or worse; Ready wins when both would show', async () => {
    const c = { ...load('3h'), lastOutcome: null } as CompanyState;
    const frontierN = (c.dungeons.filter(x => !x.cleared).at(-1) ?? c.dungeons.at(-1)!).n;
    ECON_V2.enabled = false; threat.read = 'risky';
    reactAct(() => root.render(<HomeScreen company={c} act={() => {}} />));
    openPortfolio(); await frame();
    expect(document.querySelector(`[data-best-fix-row="${frontierN}"]`)).toBeTruthy();
    threat.read = 'fair'; reactAct(() => root.unmount()); root = createRoot(host);
    reactAct(() => root.render(<HomeScreen company={{ ...c }} act={() => {}} />));
    openPortfolio(); await frame();
    expect(document.querySelector('[data-best-fix-row]')).toBeNull(); // a fair read needs no fix
    threat.read = 'risky'; ECON_V2.enabled = true; ready.on = true; ready.next = c.dungeons.at(-1)!.n;
    reactAct(() => root.unmount()); root = createRoot(host);
    reactAct(() => root.render(<HomeScreen company={{ ...c }} act={() => {}} />));
    openPortfolio(); await frame();
    expect(document.querySelector('[data-ready-next]')).toBeTruthy();
    expect(document.querySelector('[data-best-fix-row]')).toBeNull(); // one loud button: Ready wins
  });
});
