import { afterEach, describe, expect, it } from 'vitest';
import { ECON_V2 } from '../src/v04/engine/econV2';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { attributeCost, gearLevelCost } from '../src/v04/engine/economy';
import { managerLevelCost, upgradeCost } from '../src/v04/engine/data05';
import { buyoutShares, shareMult } from '../src/v04/engine/buyout';
import { curvePrice, decades, levelCost, magnitude, partnersEstimate, readyForNext, softWall, TRACKS } from '../src/v04/engine/progression';

// E1b (doc 78): the frozen option C selectors. Off = today's prices; on = one curve, a magnitude a dungeon.
const saved = structuredClone({ ...ECON_V2 });
afterEach(() => { Object.assign(ECON_V2, structuredClone(saved)); });
const on = () => { ECON_V2.enabled = true; };

const fresh = () => newCompany('e1b-progression', 0);
/** A company with dungeons 1…n open, the first `clearedTo` cleared. */
function withDungeons(n: number, clearedTo: number): CompanyState {
  const c = fresh(), d1 = c.dungeons[0]!;
  return { ...c, dungeons: Array.from({ length: n }, (_, i) => ({ ...structuredClone(d1), n: i + 1, cleared: i + 1 <= clearedTo, manager: null })) };
}
const trapIndex = (c: CompanyState, n = 1) => c.dungeons[n - 1]!.tiles.findIndex(t => t.kind === 'trap' || t.kind === 'minion_room');

describe('switch off: the game is unchanged', () => {
  it('ships off', () => { expect(ECON_V2.enabled).toBe(false); });
  it('levelCost is today\'s list price on every track that sells levels', () => {
    const c = withDungeons(3, 2), i = trapIndex(c, 2), tile = c.dungeons[1]!.tiles[i]!;
    for (const L of [2, 5, 17]) {
      expect(levelCost(c, 'rank', 'might', L)).toBe(attributeCost(L, c.rank));
      expect(levelCost(c, 'trap', `2:${i}`, L)).toBe(upgradeCost(tile.kind as 'trap', L - 1, 2));
      expect(levelCost(c, 'branch', '3', L)).toBe(managerLevelCost(3, L - 1));
      expect(levelCost(c, 'crew', 'm:1', L)).toBe(0);
      expect(levelCost(c, 'remodel', '1', L)).toBe(0);
    }
    const g = { ...c, inventory: [{ ...(c.inventory[0] ?? { uid: 'i:x', rarity: 'common', level: 1 }), uid: 'i:x', level: 3 } as CompanyState['inventory'][number]] };
    expect(levelCost(g, 'gear', 'i:x', 4)).toBe(gearLevelCost(3, g.inventory[0]!.rarity));
  });
  it('partners keep today\'s numbers', () => {
    const c = { ...withDungeons(8, 8), shares: 10 };
    const e = partnersEstimate(c);
    expect(e.offer).toBe(buyoutShares(c));
    expect(e.multNow).toBeCloseTo(shareMult(c), 12);
    expect(e.unlockDungeon).toBe(5);
  });
});

describe('switch on: one curve, a magnitude a dungeon', () => {
  it('D1 hundreds–thousands, D2 10K–100K, D3 millions, D4 billions, D5 trillions', () => {
    on();
    const band = (n: number, lo: number, hi: number) => {
      for (const t of TRACKS) for (const L of [2, ECON_V2.curve.par]) {
        const p = curvePrice(t, n, L); expect(p).toBeGreaterThanOrEqual(lo); expect(p).toBeLessThan(hi);
      }
    };
    band(1, 100, 1e4); band(2, 1e4, 1e6); band(3, 1e6, 1e9); band(4, 1e9, 1e12); band(5, 1e12, 1e15);
  });
  it('the median price of D1 and D2 sits in Tommy\'s bands (Q2)', () => {
    on();
    const median = (n: number) => { const v: number[] = []; for (const t of TRACKS) for (let L = 2; L <= ECON_V2.curve.par; L++) v.push(curvePrice(t, n, L)); v.sort((a, b) => a - b); return v[Math.floor(v.length / 2)]!; };
    expect(median(1)).toBeGreaterThanOrEqual(100); expect(median(1)).toBeLessThan(1e4);
    expect(median(2)).toBeGreaterThanOrEqual(1e4); expect(median(2)).toBeLessThan(1e5);
    expect(median(3)).toBeGreaterThanOrEqual(1e6); expect(median(3)).toBeLessThan(1e9);
  });
  it('each dungeon costs more than the last, and the taper keeps everything finite', () => {
    on();
    for (let n = 2; n <= 400; n++) expect(decades(n)).toBeGreaterThanOrEqual(decades(n - 1));
    // Lead decision 2026-12-26: ×100, ×100, then ×1,000 a dungeon to D13, then ×10.
    expect(decades(2) - decades(1)).toBe(2);
    expect(decades(3) - decades(2)).toBe(2);
    for (let n = 4; n <= 13; n++) expect(decades(n) - decades(n - 1)).toBe(3);
    for (let n = 14; n <= 200; n++) expect(decades(n) - decades(n - 1)).toBe(1);
    expect(decades(13)).toBe(36);
    expect(decades(200)).toBe(223);
    for (const n of [13, 60, 200, 10_000]) for (const L of [2, 25, 500, 1e6]) expect(Number.isFinite(curvePrice('remodel', n, L))).toBe(true);
    expect(Number.isFinite(magnitude(1e9))).toBe(true);
  });
  it('a maxed dungeon keeps levelling: past the wall prices climb steeply, never stop', () => {
    on();
    const { par, levelGrowth, wallGrowth } = ECON_V2.curve;
    expect(curvePrice('rank', 1, par) / curvePrice('rank', 1, par - 1)).toBeCloseTo(levelGrowth, 3);
    expect(curvePrice('rank', 1, par + 1) / curvePrice('rank', 1, par)).toBeCloseTo(wallGrowth, 3);
    for (let L = 2; L < 200; L++) expect(curvePrice('trap', 2, L + 1)).toBeGreaterThan(curvePrice('trap', 2, L));
  });
  it('levelCost is the live v2 price, at the item\'s home dungeon', () => {
    on();
    const c = withDungeons(3, 2), i = trapIndex(c, 2), kind = c.dungeons[1]!.tiles[i]!.kind as 'trap';
    expect(levelCost(c, 'trap', `2:${i}`, 5)).toBe(upgradeCost(kind, 4, 2));
    expect(upgradeCost(kind, 4, 2) / upgradeCost(kind, 4, 1)).toBeCloseTo(100, -1); // ×100 a dungeon, D1→D2 (rounded prices)
    expect(levelCost(c, 'branch', '1', 5)).toBe(managerLevelCost(1, 4));
    expect(levelCost(c, 'rank', 'might', 5)).toBe(attributeCost(5, c.rank));
    expect(levelCost(c, 'rank', 'nope', 5)).toBe(attributeCost(5, c.rank)); // unknown id: no throw
    expect(levelCost(c, 'rank', 'might', 1)).toBe(0);
  });
  it('off and on agree at Dungeon 1 for rooms, traps and training', () => {
    const c = withDungeons(1, 0), i = trapIndex(c, 1);
    const off = [levelCost(c, 'trap', `1:${i}`, 6), levelCost(c, 'rank', 'might', 6)];
    on();
    expect([levelCost(c, 'trap', `1:${i}`, 6), levelCost(c, 'rank', 'might', 6)]).toEqual(off);
  });
});

describe('softWall', () => {
  const setTile = (c: CompanyState, i: number, level: number): CompanyState => ({ ...c, dungeons: c.dungeons.map(d => (d.n === 1 ? { ...d, tiles: d.tiles.map((t, k) => (k === i ? { ...t, level } : t)) } : d)) });
  it('the wall is where a level here costs a fresh start one dungeon on; below, near, past', () => {
    on();
    const c = withDungeons(2, 1), i = trapIndex(c, 1), id = `1:${i}`;
    const w = softWall(c, 'trap', id).wallLevel;
    expect(w).toBeGreaterThan(5);
    expect(levelCost(c, 'trap', id, w + 1)).toBeGreaterThanOrEqual(levelCost(c, 'trap', `2:${i}`, 2));
    expect(levelCost(c, 'trap', id, w)).toBeLessThan(levelCost(c, 'trap', `2:${i}`, 2));
    expect(softWall(setTile(c, i, 1), 'trap', id).state).toBe('below');
    expect(softWall(setTile(c, i, Math.ceil(w * 0.85)), 'trap', id).state).toBe('near');
    const past = softWall(setTile(c, i, w), 'trap', id);
    expect(past).toMatchObject({ state: 'past', home: 1, moveOn: 2 });
    expect(past.vsNextDungeon).toBeGreaterThanOrEqual(1);
  });
  it('levelling past the wall never stops: prices keep climbing, finite', () => {
    on();
    const c = withDungeons(1, 1), i = trapIndex(c, 1);
    for (let L = 2; L < 400; L++) expect(levelCost(c, 'trap', `1:${i}`, L + 1)).toBeGreaterThan(levelCost(c, 'trap', `1:${i}`, L));
    expect(Number.isFinite(levelCost(c, 'trap', `1:${i}`, 5000))).toBe(true);
  });
  it('moveOn is null until the home dungeon is cleared', () => {
    on();
    const open = withDungeons(1, 0), i = trapIndex(open, 1);
    expect(softWall(setTile(open, i, 500), 'trap', `1:${i}`).moveOn).toBeNull();
  });
});

describe('readyForNext', () => {
  it('locked until the frontier is cleared', () => {
    const r = readyForNext(withDungeons(1, 0));
    expect(r).toMatchObject({ ready: false, reason: 'locked', next: null, text: '' });
  });
  it('building, then ready once enough tracks are at the wall', () => {
    on();
    const c = withDungeons(1, 1);
    const building = readyForNext(c);
    expect(building.reason).toBe('building');
    expect(building.next).toBe(2);
    const par = ECON_V2.curve.par, attrs = Object.fromEntries(Object.keys(c.attributes).map(k => [k, par])) as CompanyState['attributes'];
    const walled: CompanyState = { ...c, attributes: attrs, dungeons: c.dungeons.map(d => ({ ...d, tiles: d.tiles.map(t => ({ ...t, level: 200 })) })), monsters: c.monsters.map(m => ({ ...m, level: par })) };
    const ready = readyForNext(walled);
    expect(ready).toMatchObject({ ready: true, reason: 'ready', next: 2 });
    expect(ready.text).toContain('Dungeon 2');
    expect(ready.progress).toBe(1);
  });
  it('ready when the gold already buys well into the next dungeon', () => {
    on();
    const c = { ...withDungeons(1, 1), gold: 1e30 };
    expect(readyForNext(c).ready).toBe(true);
  });
});

describe('partnersEstimate', () => {
  it('chip before the unlock, before the first sale, and after', () => {
    on();
    expect(partnersEstimate(withDungeons(3, 3)).chip).toBe('Investors: D5');
    const e8 = partnersEstimate(withDungeons(8, 8));
    expect(e8.offer).toBe(Math.floor(5 ** 2.5));
    expect(e8.chip).toBe(`Partners 0 · offer +${e8.offer}`);
    expect(e8.worthIt).toBe(true);
    const held = partnersEstimate({ ...withDungeons(8, 8), shares: 25 });
    expect(held.chip).toBe('Partners 25 · +100%');
    expect(held.sellNow).toMatch(/^Sell now: \+55 partners → \+320% on all gold, XP and monster stats \(×4\.20\)$/);
  });
  it('the doubling rule, and where it next fires', () => {
    on();
    const big = partnersEstimate({ ...withDungeons(8, 8), shares: 1000 });
    expect(big.worthIt).toBe(false);
    expect(big.worthItAt).toBeGreaterThan(8);
    expect(buyoutShares(withDungeons(8, 8))).toBe(big.offer); // the sale matches the estimate
  });
});
