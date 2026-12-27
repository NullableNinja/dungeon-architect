// @vitest-environment jsdom
// Package D §7 (D2-09): raid event cards take the ticker under the board, one at a time, then the narration returns.
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { startRaid, type Landing, type RaidState } from '../src/v04/engine/raid';
import { cardsForEntry } from '../src/v04/ui/events/eventCards';
import { RaidTicker } from '../src/v04/ui/system/RaidTicker';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => { document.body.innerHTML = ''; });

/** The raid after a trap landing (a synthetic log entry: the mapping is eventCards.ts's, tested in v08-events). */
function rollToEvent(c0: CompanyState): CompanyState {
  const r = c0.raid!;
  const e = { turn: r.turn + 1, kind: 'trap', tile: 2, text: 'Spike Pit fires.', ev: { trap: 'spikes', heroes: 2, pct: 12, level: 1 } } as unknown as Landing;
  expect(cardsForEntry(e, 'k').length).toBeGreaterThan(0);
  return { ...c0, raid: { ...r, log: [...r.log, e] } };
}

describe('the raid ticker', () => {
  it('shows the narration until an event lands, then the event (icon, headline, why), then the narration again', async () => {
    const c0 = startRaid(newCompany('ticker'), 1);
    const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
    const draw = (r: RaidState, ready = true, blocked = false) => rAct(async () => root.render(
      <RaidTicker raid={r} speed={4} autopilot ready={ready} blocked={blocked}><p className="v6-ticker w7-strip" data-narration>Narration</p></RaidTicker>));
    await draw(c0.raid!);
    expect(host.querySelector('[data-narration]')).toBeTruthy();
    expect(host.querySelector('[data-ticker-card]')).toBeNull();
    const c1 = rollToEvent(c0);
    await draw(c1.raid!, false); // the token is still hopping: the card waits
    expect(host.querySelector('[data-ticker-card]')).toBeNull();
    await draw(c1.raid!, true);
    const strip = host.querySelector<HTMLButtonElement>('[data-ticker-card]')!;
    expect(strip).toBeTruthy();
    expect(strip.className).toContain('v6-ticker'); // the same yellow strip, in the same place
    expect(strip.querySelector('.ds-ticker-text b')!.textContent!.length).toBeGreaterThan(0);
    // the accessible name is the visible text plus a hidden hint, so axe's label-content-name-mismatch passes
    expect(strip.hasAttribute('aria-label')).toBe(false);
    const name = strip.textContent!.replace(/\s+/g, ' ').trim();
    const headline = strip.querySelector('.ds-ticker-text b')!.textContent!, why = strip.querySelector('.ds-ticker-text small')!.textContent!;
    expect(name).toContain(`${headline} ${why}`);
    expect(name).toMatch(/Tap for the next\.$/);
    expect(host.querySelector('.event-card')).toBeNull(); // nothing floats over the board
    // tap moves on; once the queue is empty the narration is back
    for (let i = 0; i < 6 && host.querySelector('[data-ticker-card]'); i++) {
      await rAct(async () => { host.querySelector<HTMLButtonElement>('[data-ticker-card]')!.click(); await new Promise(r => setTimeout(r, 220)); });
    }
    expect(host.querySelector('[data-narration]')).toBeTruthy();
    await rAct(async () => root.unmount());
  });
  it('a battle or a pick files whatever is showing', async () => {
    const c0 = startRaid(newCompany('ticker-b'), 1);
    const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
    await rAct(async () => root.render(<RaidTicker raid={c0.raid!} speed={1} autopilot={false} ready blocked={false}><p data-narration>N</p></RaidTicker>));
    const c1 = rollToEvent(c0);
    await rAct(async () => root.render(<RaidTicker raid={c1.raid!} speed={1} autopilot={false} ready blocked={false}><p data-narration>N</p></RaidTicker>));
    expect(host.querySelector('[data-ticker-card]')).toBeTruthy();
    await rAct(async () => root.render(<RaidTicker raid={c1.raid!} speed={1} autopilot={false} ready blocked><p data-narration>N</p></RaidTicker>));
    expect(host.querySelector('[data-ticker-card]')).toBeNull();
    expect(host.querySelector('[data-narration]')).toBeTruthy();
    await rAct(async () => root.unmount());
  });
});
