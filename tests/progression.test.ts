import { afterEach, describe, expect, it } from 'vitest';
import { ECON_V2, resetEconV2Override } from '../src/v04/engine/econV2';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { attributeCost, gearLevelCost } from '../src/v04/engine/economy';
import { RAID, managerLevelCost, raidPot, upgradeCost } from '../src/v04/engine/data05';
import { partnersView } from '../src/v04/engine/partners';
import { buyoutShares, shareMult } from '../src/v04/engine/buyout';
import { curvePrice, decades, levelCost, magnitude, partnersEstimate, readyForNext, scratchRead, softWall } from '../src/v04/engine/progression';
import { V2_ACTIVE } from './econGate';

// E1b (doc 78): the frozen option C selectors. Off = today's prices; on = one curve, a magnitude a dungeon.
const saved = structuredClone({ ...ECON_V2 });
afterEach(() => { Object.assign(ECON_V2, structuredClone(saved)); resetEconV2Override(); });
const on = () => { ECON_V2.enabled = true; };

const fresh = () => newCompany('e1b-progression', 0);
/** A company with dungeons 1…n open, the first `clearedTo` cleared. */
function withDungeons(n: number, clearedTo: number): CompanyState {
  const c = fresh(), d1 = c.dungeons[0]!;
  return { ...c, dungeons: Array.from({ length: n }, (_, i) => ({ ...structuredClone(d1), n: i + 1, cleared: i + 1 <= clearedTo, manager: null })) };
}
const trapIndex = (c: CompanyState, n = 1) => c.dungeons[n - 1]!.tiles.findIndex(t => t.kind === 'trap' || t.kind === 'minion_room');

describe('switch off: the game is unchanged', () => {
  it.skipIf(V2_ACTIVE)('ships off', () => { expect(ECON_V2.enabled).toBe(false); });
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

describe('switch on (option D): the magnitude ladder', () => {
  it('D1 150, D2 15K, D3 1.5M, D4 1.5B, D5 1.5T: ×100, ×100, then ×1,000 a dungeon to D13', () => {
    on();
    expect(magnitude(1)).toBeCloseTo(150, 6);
    expect(magnitude(2) / 1.5e4).toBeCloseTo(1, 9);
    expect(magnitude(3) / 1.5e6).toBeCloseTo(1, 9);
    expect(magnitude(4) / 1.5e9).toBeCloseTo(1, 9);
    expect(magnitude(5) / 1.5e12).toBeCloseTo(1, 9);
    for (let n = 4; n <= 13; n++) expect(decades(n) - decades(n - 1)).toBeCloseTo(3, 9);
    expect(magnitude(13) / 1.5e36).toBeCloseTo(1, 6);
  });
  it('then ×10 a dungeon to D200, then +0.05 decades a dungeon: finite at D1000 and beyond', () => {
    on();
    for (let n = 14; n <= 200; n++) expect(decades(n) - decades(n - 1)).toBeCloseTo(1, 9);
    for (let n = 201; n <= 1000; n++) expect(decades(n) - decades(n - 1)).toBeCloseTo(0.05, 9);
    expect(decades(1000)).toBeLessThan(270);
    for (const n of [200, 1000, 1e6]) for (const L of [2, 40, 500]) {
      expect(Number.isFinite(curvePrice('remodel', n, L))).toBe(true);
      expect(Number.isFinite(upgradeCost('trap', L, n))).toBe(true);
      expect(Number.isFinite(raidPot(n, 10, true))).toBe(true);
    }
  });
  it('the live prices and the raid pot step together, so Dungeon 1 is today\'s and each dungeon is its magnitude', () => {
    on();
    expect(raidPot(1, 1, false)).toBe(RAID.potBase);
    for (const n of [2, 3, 5, 13, 40]) {
      const step = magnitude(n) / magnitude(1);
      expect(raidPot(n, 1, false) / (RAID.potBase * step)).toBeCloseTo(1, 3);
      expect(upgradeCost('trap', 5, n) / upgradeCost('trap', 5, 1) / step).toBeCloseTo(1, 2);
    }
  });
  it('one seamless level curve (curve.levelGrowth): no kink at the wall or anywhere past it', () => {
    on();
    const g = ECON_V2.curve.levelGrowth;
    for (let L = 2; L < 300; L++) expect(curvePrice('trap', 3, L + 1) / curvePrice('trap', 3, L)).toBeCloseTo(g, 4); // the design curve too (Q2)
    for (let L = 1; L < 300; L++) expect(upgradeCost('trap', L + 1, 6) / upgradeCost('trap', L, 6)).toBeCloseTo(g, 6);
  });
  it('levelCost is the live price at the item\'s home dungeon', () => {
    on();
    const c = withDungeons(3, 2), i = trapIndex(c, 2), kind = c.dungeons[1]!.tiles[i]!.kind as 'trap';
    expect(levelCost(c, 'trap', `2:${i}`, 5)).toBe(upgradeCost(kind, 4, 2));
    expect(levelCost(c, 'branch', '1', 5)).toBe(managerLevelCost(1, 4));
    expect(levelCost(c, 'rank', 'might', 5)).toBe(attributeCost(5, c.rank));
    expect(levelCost(c, 'rank', 'nope', 5)).toBe(attributeCost(5, c.rank)); // unknown id: no throw
    expect(levelCost(c, 'rank', 'might', 1)).toBe(0);
  });
  it('training: rank r is priced at Dungeon r up to rank 3, then 2r − 3 to rank 7, then r + 4', () => {
    on();
    const at = (r: number, n: number) => expect(attributeCost(5, r) / attributeCost(5, 1) / (magnitude(n) / magnitude(1))).toBeCloseTo(1, 2);
    at(2, 2); at(3, 3); at(4, 5); at(7, 11); at(8, 12); at(9, 13); at(12, 16); // past rank 7: r + 4 (lead ruling)
  });
});

describe('softWall (lead ruling: about 20 minutes of income, 5 in D1–D5; and a move-on line while Ready)', () => {
  const setTile = (c: CompanyState, n: number, i: number, level: number): CompanyState => ({ ...c, dungeons: c.dungeons.map(d => (d.n === n ? { ...d, tiles: d.tiles.map((t, k) => (k === i ? { ...t, level } : t)) } : d)) });
  it('the wall is the first level costing more than wallHours of raid income, the same level in D1 and D5', () => {
    on();
    const c = withDungeons(10, 9), i = trapIndex(c, 1);
    const w4 = softWall(c, 'trap', `6:${i}`).wallLevel, w7 = softWall(c, 'trap', `9:${i}`).wallLevel, w1 = softWall(c, 'trap', `1:${i}`).wallLevel;
    expect(w4).toBeGreaterThan(15); expect(w4).toBeLessThan(45);
    expect(Math.abs(w7 - w4)).toBeLessThanOrEqual(1); // scale-free from D6
    expect(w1).toBeLessThan(w4); // D1–D5: the early 5-minute wall
    const budget = ECON_V2.curve.wallHours * ECON_V2.curve.raidsPerHour * raidPot(6, 1, false);
    expect(ECON_V2.curve.wallHours).toBeCloseTo(1 / 3, 9);
    expect(levelCost(c, 'trap', `6:${i}`, w4 + 1)).toBeGreaterThan(budget);
    expect(levelCost(c, 'trap', `6:${i}`, w4)).toBeLessThanOrEqual(budget);
    const early = ECON_V2.curve.earlyWallHours * ECON_V2.curve.raidsPerHour * raidPot(1, 1, false);
    expect(levelCost(c, 'trap', `1:${i}`, w1 + 1)).toBeGreaterThan(early);
  });
  it('below, near, past; past shows the line once the next dungeon is open', () => {
    on();
    const c = withDungeons(2, 1), i = trapIndex(c, 1), id = `1:${i}`, w = softWall(c, 'trap', id).wallLevel;
    expect(softWall(setTile(c, 1, i, 1), 'trap', id).state).toBe('below');
    expect(softWall(setTile(c, 1, i, Math.ceil(w * 0.85)), 'trap', id).state).toBe('near');
    const past = softWall(setTile(c, 1, i, w + 12), 'trap', id);
    expect(past).toMatchObject({ state: 'past', home: 1, moveOn: 2 });
    expect(past.hours).toBeGreaterThan(0);
    expect(past.line).toMatch(/^Each level now takes ~\d+ (h|min) · Dungeon 2 pays ×100$/);
    expect(softWall(setTile(c, 1, i, 1), 'trap', id).line).toBe('');
  });
  it('while Ready, every item carries the move-on line, even below the price wall', () => {
    on();
    const c = withDungeons(2, 1);
    const strong: CompanyState = { ...c, attributes: { might: 40, grit: 40, hustle: 40, luck: 40, sorcery: 40 }, monsters: c.monsters.map(m => ({ ...m, level: 60 })) };
    expect(readyForNext(strong)).toMatchObject({ ready: true, next: 2, text: 'Ready for Dungeon 2 · it pays ×100' });
    const w = softWall(strong, 'rank', 'might');
    expect(w.state).not.toBe('past');
    expect(w).toMatchObject({ moveOn: 2, line: 'Dungeon 2 pays ×100 — time to move on' });
  });
  it('before the next dungeon is open, past the wall, the line points at the clear (lead ruling)', () => {
    on();
    const open = withDungeons(1, 0), i = trapIndex(open, 1);
    const w = softWall(open, 'trap', `1:${i}`);
    expect(softWall(setTile(open, 1, i, w.wallLevel + 20), 'trap', `1:${i}`)).toMatchObject({ state: 'past', moveOn: null });
    expect(softWall(setTile(open, 1, i, w.wallLevel + 20), 'trap', `1:${i}`).line).toMatch(/^Each level now takes ~\d+ (h|min) · clear this dungeon to reach ×100$/);
    expect(softWall(setTile(open, 1, i, 1), 'trap', `1:${i}`).line).toBe('');
  });
});

describe('readyForNext (option D: a full-raid scratch read of 60% or more)', () => {
  it('locked until a dungeon is cleared and the next is open', () => {
    expect(readyForNext(withDungeons(1, 0))).toMatchObject({ ready: false, reason: 'locked', next: null, read: null, text: '' });
    expect(readyForNext(withDungeons(1, 1)).reason).toBe('locked'); // D2 not open
  });
  it('no prompt once the player has raided the next dungeon (Q2, in play)', () => {
    on();
    const c = withDungeons(2, 1);
    const entered: CompanyState = { ...c, dungeons: c.dungeons.map(d => (d.n === 2 ? { ...d, raidsWon: 2 } : d)) };
    expect(readyForNext(entered)).toMatchObject({ ready: false, reason: 'locked', next: null, read: null });
  });
  it('reads the next dungeon, agrees with its own threshold, and caches per state', () => {
    on();
    const c = withDungeons(2, 1), r = readyForNext(c);
    expect(r.next).toBe(2);
    expect(r.read).not.toBeNull();
    expect(r.read!).toBeGreaterThanOrEqual(0); expect(r.read!).toBeLessThanOrEqual(1);
    expect(r.ready).toBe(r.read! >= ECON_V2.curve.readyRead);
    expect(r.reason).toBe(r.ready ? 'ready' : 'building');
    expect(r.text).toContain('Dungeon 2');
    if (r.ready) expect(r.text).toBe('Ready for Dungeon 2 · it pays ×100');
    expect(scratchRead(c, 2)).toBe(r.read);
  });
});

describe('partnersEstimate (option D: ⌊(D − 3)^2.2⌋ at +3%, sell when the sale doubles the bonus)', () => {
  it('chip before the unlock, before the first sale, and after', () => {
    on();
    expect(partnersEstimate(withDungeons(3, 3)).chip).toBe('Investors: D5');
    const e8 = partnersEstimate(withDungeons(8, 8));
    expect(e8.offer).toBe(34);
    expect(e8.chip).toBe('Partners 0 · offer +34');
    expect(e8.worthIt).toBe(true);
    const held = partnersEstimate({ ...withDungeons(8, 8), shares: 25 });
    expect(held.chip).toBe('Partners 25 · +75%');
    expect(held.sellNow).toBe('Sell now: +34 partners → +177% on all gold, XP and monster stats (×2.77)');
    expect(held.worthIt).toBe(false);
  });
  it('the sale, the Buyout screen and the estimate agree', () => {
    on();
    const c = { ...withDungeons(9, 9), shares: 25 }, e = partnersEstimate(c), v = partnersView(c);
    expect(buyoutShares(c)).toBe(e.offer);
    expect(v.offer).toBe(e.offer);
    expect(v.multAfter).toBeCloseTo(e.multAfter, 12);
    expect(v.multNow).toBeCloseTo(shareMult(c), 12);
    expect(v.advice.tone === 'sell').toBe(e.worthIt);
    expect(JSON.stringify(v)).not.toMatch(/bones/i);
  });
  it('the doubling rule, and where it next fires', () => {
    on();
    const big = partnersEstimate({ ...withDungeons(8, 8), shares: 1000 });
    expect(big.worthIt).toBe(false);
    expect(big.worthItAt).toBeGreaterThan(8);
  });
});
