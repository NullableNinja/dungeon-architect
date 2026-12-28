// @vitest-environment jsdom
// S5 with S7 (Q3's calm gate, docs/96): under raidCalm nothing draws over the board. RaidView renders the ticker inside the
// status band's slot (S7's .rc-ticker-slot): a card is one compact line there (the headline; the why is read, not shown),
// the floor line takes the same slot instead of the banner over the board, and tickerLine carries the same line.
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { newCompany } from '../src/v04/engine/company';
import { startRaid, type Landing, type RaidState } from '../src/v04/engine/raid';
import { FLOOR_BANNER_MS, RaidTicker } from '../src/v04/ui/system/RaidTicker';
import { useTickerLine } from '../src/v04/ui/system/tickerLine';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => { document.body.innerHTML = ''; vi.useRealTimers(); });
function Band() { const l = useTickerLine(); return <p data-band>{l?.text ?? ''}</p>; }
const trap = (turn: number) => ({ turn, kind: 'trap', tile: 2, text: 'Spike Pit fires.', ev: { trap: 'spikes', heroes: 2, pct: 12, level: 1 } }) as unknown as Landing;

describe('the ticker under the calm raid', () => {
  it('a card is one compact line (headline shown, why read); the band line matches; cleared when the ticker goes', async () => {
    const c = newCompany('calm-ticker'); const r0 = startRaid(c, 1).raid!;
    const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
    const draw = (r: RaidState, ticker = true) => rAct(async () => root.render(<><Band />{ticker && <RaidTicker company={c} raid={r} speed={1} autopilot={false} ready blocked={false} calm>{null}</RaidTicker>}</>));
    await draw(r0);
    await draw({ ...r0, log: [...r0.log, trap(r0.turn + 1)] });
    const card = host.querySelector('[data-ticker-card]')!;
    expect(card.classList.contains('is-compact')).toBe(true);
    expect(card.classList.contains('w7-strip')).toBe(false); // not the strip over the board
    expect(card.querySelector('small')).toBeNull(); // the why is not shown…
    expect(card.querySelector('.a11y-sr')!.textContent!.length).toBeGreaterThan(0); // …it is read
    expect(host.querySelector('[data-floor-banner]')).toBeNull();
    expect(host.querySelector('[data-band]')!.textContent).toBe(card.querySelector('b')!.textContent);
    await draw({ ...r0, log: [...r0.log, trap(r0.turn + 1)] }, false);
    expect(host.querySelector('[data-band]')!.textContent).toBe('');
    await rAct(async () => root.unmount());
  });
  it('a floor change shows its line in the slot, never the banner over the board', async () => {
    vi.useFakeTimers();
    const c = newCompany('calm-floor'); const r0 = startRaid(c, 1).raid!;
    const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
    const draw = (r: RaidState) => rAct(async () => root.render(<RaidTicker company={c} raid={r} speed={1} autopilot={false} ready blocked={false} calm>{null}</RaidTicker>));
    await draw(r0);
    await draw({ ...r0, laps: 1, log: [...r0.log, { turn: r0.turn + 1, roll: 3, tile: 0, kind: 'start', text: 'x', lap: true, gold: 40 } as Landing] });
    expect(host.querySelector('[data-floor-banner]')).toBeNull();
    expect(host.querySelector('[data-floor-line]')!.textContent).toMatch(/^Floor 2 · /);
    await rAct(async () => { vi.advanceTimersByTime(FLOOR_BANNER_MS + 10); });
    expect(host.querySelector('[data-floor-line]')).toBeNull();
    await rAct(async () => root.unmount());
  });
});
