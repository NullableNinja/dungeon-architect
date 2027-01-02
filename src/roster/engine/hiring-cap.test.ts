// H1 fh-h1-033 (docs/103 L-15, the lead via Q3's pass): hiring is no longer unlimited. The roster holds at most 12
// heroes and 12 monsters ("Roster full."); refreshing the board costs 100 Gold, free once a day (the real clock, UTC
// days) when nothing on the board can be hired. Common recruits stay free (L-11).
import { describe, expect, it } from 'vitest';
import { ROSTER } from './content';
import { newRoster } from './roster';
import { boardRefresh, hire, hiringBoard, isFull, refreshBoard } from './recruit';
import { readRoster, serializeRoster } from './save';
import type { RosterState } from './types';
import { applyRoster, rosterView } from '../shell';

const DAY = 86_400_000, NOW = 20_000 * DAY + 5 * 3600_000;
const withGold = (r: RosterState, gold: number): RosterState => ({ ...r, gold });
/** Hire every hireable candidate, refreshing (paid) until `n` taps are spent. */
function tapHire(r0: RosterState, taps: number): RosterState {
  let r = withGold(r0, 1e9);
  for (let k = 0; k < taps; k++) { const s = hiringBoard(r).findIndex(c => c.price === 0 && !isFull(r, c.faction)); r = s >= 0 ? hire(r, s) : refreshBoard(r); }
  return r;
}

describe('the roster cap (L-15)', () => {
  it('the numbers: 12 heroes, 12 monsters, refresh 100 Gold', () => {
    expect(ROSTER.maxHeroes).toBe(12); expect(ROSTER.maxMonsters).toBe(12); expect(ROSTER.refreshPrice).toBe(100);
  });
  it('hiring stops at the cap, faction by faction; the refusal says "Roster full."', () => {
    const r = tapHire(newRoster('cap'), 400);
    expect(r.heroes).toHaveLength(12); expect(r.monsters).toHaveLength(12);
    const slot = hiringBoard(r).findIndex(c => c.price === 0);
    expect(hire(r, slot)).toBe(r);
    expect(applyRoster(r, { t: 'hire', slot })).toMatchObject({ ok: false, reason: 'Roster full.' });
  });
  it('a full faction refuses while the other still hires', () => {
    let r = withGold(newRoster('half'), 1e9);
    const filler = (i: number) => ({ ...r.heroes[0]!, id: `hx${i}` });
    r = { ...r, heroes: [...r.heroes, ...Array.from({ length: 12 - r.heroes.length }, (_, i) => filler(i))] };
    let heroSlot = -1, monsterSlot = -1;
    for (let k = 0; k < 50 && (heroSlot < 0 || monsterSlot < 0); k++) {
      const b = hiringBoard(r); heroSlot = b.findIndex(c => c.faction === 'hero'); monsterSlot = b.findIndex(c => c.faction === 'monster');
      if (heroSlot < 0 || monsterSlot < 0) r = refreshBoard(r, NOW);
    }
    expect(hire(r, heroSlot)).toBe(r);
    expect(hire(r, monsterSlot).monsters.length).toBe(r.monsters.length + 1);
    expect(rosterView(r, NOW).full).toEqual({ hero: true, monster: false });
  });
});

describe('refreshing the board (L-15)', () => {
  it('costs 100 Gold; without it, refused with the Gold reason', () => {
    const r = withGold(newRoster('pay'), 150), a = refreshBoard(r, NOW);
    expect(a.gold).toBe(50); expect(hiringBoard(a)).not.toEqual(hiringBoard(r));
    expect(refreshBoard(a)).toBe(a);
    expect(applyRoster(a, { t: 'refresh' })).toMatchObject({ ok: false, reason: 'Not enough Gold.' });
  });
  it('free once a day, and only when nothing on the board can be hired', () => {
    // A board with a free (common) recruit: refresh is paid.
    let r = withGold(newRoster('free'), 0);
    const hasFree = (x: RosterState) => hiringBoard(x).some(c => c.price <= x.gold);
    expect(boardRefresh(r, NOW)).toEqual({ price: 100, free: false });
    // Find a board where nothing is affordable (all fees above 0 Gold), by paying with a topped-up copy.
    for (let k = 0; k < 500 && hasFree(r); k++) r = withGold(refreshBoard(withGold(r, 100), NOW), 0);
    expect(hasFree(r)).toBe(false);
    expect(boardRefresh(r, NOW)).toEqual({ price: 0, free: true });
    const once = refreshBoard(r, NOW);
    expect(once).not.toBe(r); expect(once.gold).toBe(0);
    // Used today: the next is paid, even on a board with nothing to hire, until the next UTC day.
    const stuck = { ...once, board: { ...once.board, refreshes: r.board.refreshes } };
    expect(boardRefresh(stuck, NOW + 3600_000)).toEqual({ price: 100, free: false });
    expect(boardRefresh(stuck, NOW + DAY)).toEqual({ price: 0, free: true });
    // A clock set back never gives a second free refresh.
    expect(boardRefresh(stuck, NOW - DAY).free).toBe(false);
  });
  it('without a time (an old caller), a refresh is always paid', () => {
    const r = withGold(newRoster('old'), 100);
    expect(refreshBoard(r).gold).toBe(0);
  });
  it('a full roster\'s board counts as nothing to hire', () => {
    const r = withGold(tapHire(newRoster('fullfree'), 400), 0);
    expect(boardRefresh(r, NOW).free).toBe(true);
  });
  it('the day of the last free refresh round-trips in the save; junk reads as a shape failure', () => {
    let r = withGold(newRoster('save'), 0);
    for (let k = 0; k < 500 && hiringBoard(r).some(c => c.price <= r.gold); k++) r = withGold(refreshBoard(withGold(r, 100), NOW), 0);
    const used = refreshBoard(r, NOW);
    expect(used.board.freeDay).toBe(Math.floor(NOW / DAY));
    expect(readRoster(serializeRoster(used)).state).toEqual(used);
    expect(readRoster(JSON.stringify({ ...used, board: { ...used.board, freeDay: 'today' } })).failure).toBe('shape');
  });
});
