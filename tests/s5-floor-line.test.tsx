// @vitest-environment jsdom
// S5 with S2: the floor change (a lap, the lift back to the lobby) reads as one line on the banner and the ticker.
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { newCompany } from '../src/v04/engine/company';
import { startRaid, type RaidState } from '../src/v04/engine/raid';
import { FLOOR_BANNER_MS, RaidTicker } from '../src/v04/ui/system/RaidTicker';
import type { Landing } from '../src/v04/engine/raid';
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => { document.body.innerHTML = ''; vi.useRealTimers(); });
import { cardsForEntry } from '../src/v04/ui/events/eventCards';
import { floorLine, floorText } from '../src/v04/ui/events/floor';

const lap = (over: Partial<Landing> = {}) => ({ turn: 7, roll: 3, tile: 0, kind: 'start', text: 'x', lap: true, gold: 40, ...over }) as Landing;

describe('floorLine', () => {
  it('names the floor and the dungeon; one wording for the banner and the ticker', () => {
    expect(floorLine(2, 'Crypt Annex')).toEqual({ title: 'Floor 2', sub: 'Deeper into Crypt Annex' });
    expect(floorText(floorLine(3, 'Crypt Annex'))).toBe('Floor 3 · Deeper into Crypt Annex');
    expect(floorText(floorLine(2))).toBe('Floor 2 · Deeper in');
  });
  it('the lap card takes the floor line, with the ticket gold and the heroes\' lap power, and no stamp', () => {
    const [card] = cardsForEntry(lap(), 'k', { floor: 3, name: 'Crypt Annex' });
    expect(card!.headline).toBe('Floor 3 · Deeper into Crypt Annex');
    expect(card!.why).toContain('+40 ticket gold');
    expect(card!.why).toContain('10% harder');
    expect(card!.stamp).toBeUndefined();
  });
  it('no lap, no floor card', () => {
    expect(cardsForEntry(lap({ lap: false }), 'k', { floor: 2 }).some(c => c.headline.startsWith('Floor'))).toBe(false);
  });
});

describe('the floor banner', () => {
  it('shows once the token is still, then the strip says the same words', async () => {
    vi.useFakeTimers();
    const c = newCompany('floor-banner');
    const r0 = startRaid(c, 1).raid!;
    const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
    const draw = (r: RaidState, ready: boolean) => rAct(async () => root.render(
      <RaidTicker company={c} raid={r} speed={1} autopilot={false} ready={ready} blocked={false}><p data-narration>N</p></RaidTicker>));
    await draw(r0, true);
    const r1 = { ...r0, laps: 1, log: [...r0.log, lap({ turn: r0.turn + 1 })] };
    await draw(r1, false); // the token is dropping in: nothing yet
    expect(host.querySelector('[data-floor-banner]')).toBeNull();
    await draw(r1, true);
    const banner = host.querySelector('[data-floor-banner]')!;
    expect(banner.textContent).toMatch(/^Floor 2Deeper into /);
    expect(host.querySelector('[data-ticker-card]')).toBeNull(); // the strip waits under the banner
    await rAct(async () => { vi.advanceTimersByTime(FLOOR_BANNER_MS + 10); });
    expect(host.querySelector('[data-floor-banner]')).toBeNull();
    const card = host.querySelector('[data-ticker-card] .ds-ticker-text b')!;
    expect(card.textContent).toBe(banner.textContent!.replace(/^(Floor 2)/, '$1 · '));
    await rAct(async () => root.unmount());
  });
});
