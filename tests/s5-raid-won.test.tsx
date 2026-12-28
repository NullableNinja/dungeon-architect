// @vitest-environment jsdom
// S5, the raid-won moment (the lead's ruling, 2026-12-27): a won raid is confetti plus a banner above GO that leaves by
// itself; no statement to dismiss. The statement stays for the first raid (b2), a loss and a dungeon clear. GO offers
// the next raid. Reduced motion: no confetti.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { finishRaid, startRaid } from '../src/v04/engine/raid';
import { cardDue } from '../src/v04/engine/intro/progress';
import { DungeonsScreen, prefetchStatement } from '../src/v04/ui/DungeonsScreen';
import { quietWin } from '../src/v04/ui/results/quietWin';
import { WIN_BANNER_MS, winHighlight, winLine } from '../src/v04/ui/system/WinBanner';
import { defendState, runDefend } from '../src/v04/ui/defend';
import { goTaskOf } from '../src/v04/ui/shell/GoBar';
import { overlays } from '../src/v04/ui/shell/overlay';
import type { Act } from '../src/v04/ui/act';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
beforeAll(async () => { await prefetchStatement(); });
let host: HTMLDivElement, root: Root;
beforeEach(() => { overlays.reset(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; overlays.reset(); vi.useRealTimers(); vi.restoreAllMocks(); });

/** A seasoned company (walkthrough done) that just finished raid N on Dungeon 1. */
function seasoned(won: boolean, seed = 'won-1'): CompanyState {
  const base = newCompany(seed);
  const vet: CompanyState = { ...base, intro: undefined, counters: { ...(base.counters ?? {}), raids: 4 } } as CompanyState;
  const done = finishRaid(startRaid(vet, 1), won);
  return { ...done, counters: { ...(done.counters ?? {}), raids: 5 } } as CompanyState;
}
const statementShown = () => !!document.querySelector('.pa-outcome');
const banner = () => document.querySelector<HTMLButtonElement>('[data-win-banner]');
const noop: Act = () => {};
async function show(c: CompanyState, autopilot: 'off' | 'continue' = 'off') {
  await reactAct(async () => { root.render(<DungeonsScreen company={c} act={noop} speed={1} onSpeed={() => {}} autopilot={autopilot} />); });
}

describe('quietWin: which results skip the statement', () => {
  it('a seasoned won raid is quiet; a loss, a clear, the first raid, b2 and Auto-continue are not', () => {
    const won = seasoned(true);
    expect(cardDue(won, 'results')).toBe(false);
    expect(quietWin(won)).toBe(true);
    expect(quietWin(seasoned(false))).toBe(false);
    expect(quietWin({ ...won, lastOutcome: { ...won.lastOutcome!, cleared: true } })).toBe(false);
    expect(quietWin({ ...won, lastOutcome: { ...won.lastOutcome!, abandoned: true } })).toBe(false);
    expect(quietWin({ ...won, counters: { ...won.counters!, raids: 1 } } as CompanyState)).toBe(false);
    expect(quietWin(won, 'continue')).toBe(false);
    const fresh = finishRaid(startRaid(newCompany('won-b2'), 1), true); // the walkthrough's first result (b2)
    expect(quietWin(fresh)).toBe(false);
  });
  it('the banner line and its highlight', () => {
    const o = { ...seasoned(true).lastOutcome!, gold: 12_400, items: [], stars: undefined };
    expect(winLine(o)).toMatch(/^Raid repelled · \+12\.4K gold$/);
    expect(winHighlight(o)).toBeNull();
    expect(winHighlight(o, true)).toBe('Petty Cash: pick an envelope');
  });
});

describe('the won raid on the Dungeons page', () => {
  it('opens no statement; the banner shows with confetti and leaves by itself', async () => {
    vi.useFakeTimers();
    vi.spyOn(window, 'matchMedia').mockImplementation(q => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false }) as MediaQueryList);
    await show(seasoned(true));
    expect(statementShown()).toBe(false);
    expect(banner()?.textContent).toContain('Raid repelled');
    expect(document.querySelector('.rw-confetti')).not.toBeNull();
    await reactAct(async () => { vi.advanceTimersByTime(WIN_BANNER_MS + 50); });
    expect(banner()).toBeNull();
    expect(statementShown()).toBe(false);
  });
  it('tapping the banner opens the full statement', async () => {
    await show(seasoned(true));
    await reactAct(async () => { banner()!.click(); });
    expect(banner()).toBeNull();
    expect(statementShown()).toBe(true);
  });
  it('reduced motion: the banner, no confetti', async () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(q => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false }) as MediaQueryList);
    document.documentElement.dataset.motion = 'reduced';
    try {
      await show(seasoned(true));
      expect(banner()).not.toBeNull();
      expect(document.querySelector('.rw-confetti')).toBeNull();
    } finally { delete document.documentElement.dataset.motion; }
  });
  it('a loss, a clear and Auto-continue still open the statement', async () => {
    await show(seasoned(false));
    expect(statementShown()).toBe(true); expect(banner()).toBeNull();
    const won = seasoned(true);
    await show({ ...won, lastOutcome: { ...won.lastOutcome!, cleared: true } });
    expect(statementShown()).toBe(true); expect(banner()).toBeNull();
    await show(won, 'continue');
    expect(statementShown()).toBe(true);
  });
  it('GO offers the next raid, and Defend files the result', () => {
    const won = seasoned(true);
    const pick = goTaskOf(won, defendState(won), Date.now(), '2026-12-27', { room: 'dungeons' });
    expect(pick.task.id).toBe('defend');
    const next = runDefend(won, defendState(won), Date.now());
    expect(next.raid).toBeTruthy();
    expect(next.lastOutcome).toBeFalsy();
  });
});
