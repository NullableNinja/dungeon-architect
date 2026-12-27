// @vitest-environment jsdom
// S2 (Tommy, 2026-12-27, the case study's "Two sides"): auto-play only after a clear. The engine's autoAllowed(c, n) is
// true once dungeon n has been cleared (a buyout's re-clear counts); the statement shows no countdown on the frontier
// and says so, the raid's Incident Report doesn't open the doors by itself, and a cleared dungeon is unchanged.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { finishRaid, startRaid } from '../src/v04/engine/raid';
import { AUTO_LOCKED_LINE, autoAllowed } from '../src/v04/engine/autoplay';
import { DungeonsScreen, prefetchStatement } from '../src/v04/ui/DungeonsScreen';
import { RaidView } from '../src/v04/ui/RaidView';
import { overlays } from '../src/v04/ui/shell/overlay';
import type { Act } from '../src/v04/ui/act';
beforeAll(async () => { await prefetchStatement(); });

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeEach(() => { overlays.reset(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; overlays.reset(); vi.useRealTimers(); });
const cleared = (c: CompanyState): CompanyState => ({ ...c, dungeons: c.dungeons.map(d => ({ ...d, cleared: true })) });

describe('autoAllowed: auto-continue only on a dungeon cleared at least once', () => {
  it('the frontier is not; a cleared dungeon is; an unknown dungeon is not', () => {
    const c = newCompany('auto-1');
    expect(autoAllowed(c, 1)).toBe(false);
    expect(autoAllowed(cleared(c), 1)).toBe(true);
    expect(autoAllowed(c, 99)).toBe(false);
  });
  it('old saves stay sane: a buyout’s re-clear (cleared before the sale) counts', () => {
    const c = newCompany('auto-2');
    // After an Investor Buyout the dungeons reset (not cleared), but milestones remember the best depth ever cleared.
    const sold = { ...c, buyouts: 1, milestones: { ...(c.milestones ?? {}), cleared: 5 } } as CompanyState;
    expect(sold.dungeons[0]!.cleared).toBe(false);
    expect(autoAllowed(sold, 1)).toBe(true);
    expect(autoAllowed({ ...sold, buyouts: 0 }, 1)).toBe(false); // never sold: only its own clear counts
  });
});

describe('the statement on the frontier: no countdown, the line in its place', () => {
  it('a won raid on an uncleared dungeon waits for the player under Auto-continue', () => {
    vi.useFakeTimers();
    const done = finishRaid(startRaid(newCompany('auto-3'), 1), true);
    const act = vi.fn<Act>();
    reactAct(() => root.render(<DungeonsScreen company={done} act={act} speed={1} onSpeed={() => {}} autopilot="continue" />));
    expect(host.querySelector('[data-auto-paused="frontier"]')?.textContent).toBe(AUTO_LOCKED_LINE);
    expect(host.textContent).not.toContain('next raid in');
    reactAct(() => { vi.advanceTimersByTime(10_000); });
    expect(act.mock.calls.filter(([fn]) => !!fn(done).raid)).toHaveLength(0); // no raid started by itself
  });
  it('a cleared dungeon keeps the countdown', () => {
    const done = finishRaid(startRaid(cleared(newCompany('auto-4')), 1), true);
    reactAct(() => root.render(<DungeonsScreen company={done} act={() => {}} speed={1} onSpeed={() => {}} autopilot="continue" />));
    expect(host.querySelector('[data-auto-paused="frontier"]')).toBeNull();
    expect(host.textContent).toContain('next raid in');
  });
});

describe('the raid on the frontier: the Incident Report waits for Open the doors', () => {
  it('says the line instead of opening the doors by itself', () => {
    vi.useFakeTimers();
    const c = startRaid(newCompany('auto-5'), 1);
    reactAct(() => root.render(<RaidView company={c} act={() => {}} speed={4} onSpeed={() => {}} autopilot="continue" onAutopilot={() => {}} />));
    expect(host.querySelector('[data-auto-locked]')?.textContent).toBe(AUTO_LOCKED_LINE);
    reactAct(() => { vi.advanceTimersByTime(10_000); });
    expect(host.textContent).toContain('Open the doors'); // still up: nothing closed it
  });
});
