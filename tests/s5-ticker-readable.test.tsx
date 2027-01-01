// @vitest-environment jsdom
// S5, readability at speed (the lead's ruling for Tommy, 2026-12-27): every headline holds at least 1.2 s; the strip
// never changes while the die or the token is moving; at 2× and up minor cards merge into one headline and only room
// fights and the Heart keep their stamp (the flash).
import { act as rAct } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { newCompany } from '../src/v04/engine/company';
import { startRaid, type Landing, type RaidState } from '../src/v04/engine/raid';
import { HEADLINE_MIN_MS, cardDurationMs, keepsFlash, readableAtSpeed, type EventCard } from '../src/v04/ui/events/eventCards';
import { RaidTicker } from '../src/v04/ui/system/RaidTicker';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => { document.body.innerHTML = ''; vi.useRealTimers(); });

const card = (key: string, over: Partial<EventCard> = {}): EventCard => ({ key, tone: 'good', icon: { type: 'trap', id: 'spikes' }, tile: 2, headline: `Spike Pit ${key}!`, why: 'why', ...over });
const ambush = card('amb', { icon: { type: 'tile', id: 'minion_room' }, stamp: 'Ambush!', headline: 'Ambush!' });
const heart = card('heart', { icon: { type: 'tile', id: 'final' }, stamp: 'The Heart', headline: 'The end of the road' });

describe('readableAtSpeed', () => {
  it('1×: every card as it was', () => {
    const cards = [card('a'), card('b', { stamp: 'Knocked out' }), card('c')];
    expect(readableAtSpeed(cards, 1)).toEqual(cards);
  });
  it('2×: a run of traps merges into one headline; other stamps drop; fights and the Heart keep theirs', () => {
    const out = readableAtSpeed([card('a'), card('b', { stamp: 'Knocked out' }), card('c'), ambush, card('d', { icon: { type: 'tile', id: 'shrine' }, tone: 'bad', headline: 'Shrine: heroes +10% attack' }), heart], 2);
    expect(out.map(c => c.headline)).toEqual(['Trap hall: 3 traps fired', 'Ambush!', 'Shrine: heroes +10% attack', 'The end of the road']);
    expect(out[0]!.stamp).toBeUndefined();
    expect(out[0]!.why).toBe('Spike Pit a; Spike Pit b; Spike Pit c.');
    expect(out.filter(c => c.stamp).map(c => c.key)).toEqual(['amb', 'heart']);
    expect(keepsFlash(ambush) && keepsFlash(heart)).toBe(true);
  });
  it('2×: mixed minor cards read as one line', () => {
    const shrine = card('s', { icon: { type: 'tile', id: 'shrine' }, headline: 'Shrine blessing' });
    const fire = card('f', { icon: { type: 'tile', id: 'campfire' }, headline: 'Campfire' });
    expect(readableAtSpeed([shrine, fire], 2)[0]!.headline).toBe('Shrine blessing · Campfire');
    expect(readableAtSpeed([shrine, fire, card('x')], 4)[0]!.headline).toBe('Shrine blessing · +2 more');
  });
  it('no headline is shorter than 1.2 s, at any speed or backlog', () => {
    for (const speed of [1, 2, 4]) for (const auto of [false, true]) for (const backlog of [0, 3])
      expect(cardDurationMs({}, speed, auto, backlog)).toBeGreaterThanOrEqual(HEADLINE_MIN_MS);
  });
});

describe('the ticker waits for a still board', () => {
  it('holds a card past its time while the die or token moves, then moves on once the board is still', async () => {
    vi.useFakeTimers();
    const c0 = startRaid(newCompany('ticker-hold'), 1);
    const r0 = c0.raid!;
    const e = (turn: number, tile: number) => ({ turn, kind: 'trap', tile, text: 'Spike Pit fires.', ev: { trap: 'spikes', heroes: 2, pct: 12, level: 1 } }) as unknown as Landing;
    const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
    const draw = (r: RaidState, ready: boolean) => rAct(async () => root.render(
      <RaidTicker raid={r} speed={1} autopilot={false} ready={ready} blocked={false}><p data-narration>N</p></RaidTicker>));
    await draw(r0, true);
    const r1 = { ...r0, log: [...r0.log, e(r0.turn + 1, 2)] };
    await draw(r1, true);
    const first = host.querySelector('[data-ticker-card]')!.getAttribute('data-ticker-card');
    expect(first).toBeTruthy();
    const r2 = { ...r1, log: [...r1.log, e(r0.turn + 2, 3)] };
    await draw(r2, false); // the next roll: the die tumbles, the token hops
    await rAct(async () => { vi.advanceTimersByTime(HEADLINE_MIN_MS * 3); });
    expect(host.querySelector('[data-ticker-card]')!.getAttribute('data-ticker-card')).toBe(first); // held while moving
    await draw(r2, true); // landed: the held card leaves, the next one shows
    await rAct(async () => { vi.advanceTimersByTime(400); });
    const next = host.querySelector('[data-ticker-card]')?.getAttribute('data-ticker-card');
    expect(next).toBeTruthy();
    expect(next).not.toBe(first);
    await rAct(async () => root.unmount());
  });
});

describe('a decision holds the ticker (audit B01)', () => {
  it('while the Red Tape choice is open no card shows (the narration does); after it the held card returns', async () => {
    vi.useFakeTimers();
    const r0 = startRaid(newCompany('ticker-decision'), 1).raid!;
    const e = { turn: r0.turn + 1, kind: 'trap', tile: 2, text: 'Spike Pit fires.', ev: { trap: 'spikes', heroes: 2, pct: 12, level: 1 } } as unknown as Landing;
    const host = document.createElement('div'); document.body.appendChild(host); const root = createRoot(host);
    const draw = (r: RaidState, decision: boolean) => rAct(async () => root.render(
      <RaidTicker raid={r} speed={1} autopilot={false} ready={!decision} blocked={false} decision={decision}><p data-narration>N</p></RaidTicker>));
    await draw(r0, false);
    const r1 = { ...r0, log: [...r0.log, e] };
    await draw(r1, false);
    const key = host.querySelector('[data-ticker-card]')!.getAttribute('data-ticker-card');
    await draw(r1, true); // the next roll opens the choice
    expect(host.querySelector('[data-ticker-card]')).toBeNull();
    expect(host.querySelector('[data-narration]')).not.toBeNull();
    await rAct(async () => { vi.advanceTimersByTime(HEADLINE_MIN_MS * 4); });
    expect(host.querySelector('[data-ticker-card]')).toBeNull(); // still held, never pushed over the choice
    await draw(r1, false); // chosen: the held card comes back
    expect(host.querySelector('[data-ticker-card]')?.getAttribute('data-ticker-card')).toBe(key);
    await rAct(async () => root.unmount());
  });
});
