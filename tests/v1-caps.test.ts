// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readdirSync, readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import {
  CAP_KINDS, CAP_TABLE, capDungeon, capFor, capRow, gradeCap, gradeOpensAt, isFrozen, itemFrozen, monsterFrozen, monsterLevelCapFor,
  rankCapped, setCaps, whyCapped,
} from '../src/v04/engine/caps';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { MONSTER_LEVEL_CAP } from '../src/v04/engine/data';
import { monsterRarity } from '../src/v04/engine/recruit';
import { decodeSave } from '../src/v04/engine/save';
import { MONSTER_RARITIES, RARITY_IDS } from '../src/v04/engine/types';

/** v1 E8 caps and grades: the pure table, capFor / gradeCap / isFrozen / whyCapped, over every golden save. */
const DIRECTORY = 'tests/fixtures/saves';
const FIXTURES = (readdirSync(DIRECTORY) as string[]).filter(name => name.endsWith('.json')).sort();
const load = (f: string) => decodeSave(readFileSync(`${DIRECTORY}/${f}`, 'utf8'));
/** A company whose caps follow dungeon `n` (deepest ever cleared = n − 1). */
export const atDungeon = (c: CompanyState, n: number): CompanyState => ({ ...c, milestones: { ...c.milestones, cleared: n - 1 } });

afterEach(() => setCaps(false));

describe('v1 E8 caps: the table', () => {
  it("Tommy's crew grades: uncommon D3, rare D5, epic D7, legendary D9, mythic D11", () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(gradeCap)).toEqual([
      'common', 'common', 'uncommon', 'uncommon', 'rare', 'rare', 'epic', 'epic', 'legendary', 'legendary', 'mythic', 'mythic', 'mythic']);
    expect(gradeCap(40)).toBe('mythic');
    expect(['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'].map(r => gradeOpensAt('crewGrade', r))).toEqual([1, 3, 5, 7, 9, 11]);
  });
  it('approved option D: level 15 a dungeon to 90 at D6, then +10; rank max(2, 1 + ⌈n/2⌉); absurd gear at D13', () => {
    expect([1, 2, 6, 7, 13, 14].map(d => capRow(d).monsterLevel)).toEqual([15, 30, 90, 100, 160, 170]);
    expect([1, 6, 7, 13].map(d => capRow(d).gearLevel)).toEqual([15, 90, 100, 100]);
    expect([1, 2, 3, 4, 5, 13, 21, 40].map(d => capRow(d).rank)).toEqual([2, 2, 3, 3, 4, 8, 12, 12]);
    expect([1, 3, 5, 7, 9, 11, 13].map(d => capRow(d).gearGrade)).toEqual(['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'absurd']);
    expect(capRow(14).crewGrade).toBe('mythic');
  });
  it('every column only rises, dungeon to dungeon', () => {
    for (let d = 2; d <= 30; d++) {
      const a = capRow(d - 1), b = capRow(d);
      expect(MONSTER_RARITIES.indexOf(b.crewGrade)).toBeGreaterThanOrEqual(MONSTER_RARITIES.indexOf(a.crewGrade));
      expect(MONSTER_RARITIES.indexOf(b.tavernTier)).toBeGreaterThanOrEqual(MONSTER_RARITIES.indexOf(a.tavernTier));
      expect(RARITY_IDS.indexOf(b.gearGrade)).toBeGreaterThanOrEqual(RARITY_IDS.indexOf(a.gearGrade));
      expect(b.monsterLevel).toBeGreaterThan(a.monsterLevel);
      expect(b.gearLevel).toBeGreaterThanOrEqual(a.gearLevel);
      expect(b.rank).toBeGreaterThanOrEqual(a.rank);
    }
  });
  it('the Tavern rolls a tier one dungeon after the grade opens, never above it, and never legendary or mythic', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 13].map(d => capRow(d).tavernTier)).toEqual(['common', 'common', 'common', 'uncommon', 'uncommon', 'rare', 'rare', 'epic', 'epic']);
    for (let d = 1; d <= 30; d++) {
      const r = capRow(d);
      expect(MONSTER_RARITIES.indexOf(r.tavernTier)).toBeLessThanOrEqual(MONSTER_RARITIES.indexOf(r.crewGrade));
      expect(['legendary', 'mythic']).not.toContain(r.tavernTier);
    }
    expect(CAP_TABLE).toHaveLength(13);
  });
});

describe('v1 E8 caps: off is today', () => {
  it('capFor is Infinity, nothing is frozen and whyCapped is silent while off', () => {
    const c = newCompany('caps-off');
    for (const kind of CAP_KINDS) {
      expect(capFor(c, kind)).toBe(Infinity);
      expect(isFrozen(c, kind, 1e9)).toBe(false);
      expect(whyCapped(c, kind)).toBeNull();
    }
    expect(rankCapped({ ...c, rank: 11 })).toBe(false);
    expect(monsterLevelCapFor(c, { level: 1, renewals: 2 }, 'mythic')).toBe(MONSTER_LEVEL_CAP(1, 2));
  });
});

describe('v1 E8 caps: which dungeon', () => {
  it('follows the deepest HQ dungeon opened, or one past the deepest ever cleared (kept across buyouts)', () => {
    const c = newCompany('caps-d');
    expect(capDungeon(c)).toBe(1);
    expect(capDungeon(atDungeon(c, 6))).toBe(6);
    // A division's track does not count; the parked HQ track does.
    expect(capDungeon({ ...c, division: 'postal', dungeons: [], divisions: { hq: c.dungeons } } as unknown as CompanyState)).toBe(1);
  });
  it('the buyout save keeps its high-water dungeon (caps never fall)', () => {
    expect(capDungeon(load('state-buyout.json'))).toBe(capDungeon(load('20h.json')));
  });
});

describe('v1 E8 caps: whyCapped lines', () => {
  it('names what is held back and where it opens', () => {
    setCaps(true);
    const c = newCompany('caps-why');
    expect(whyCapped(c, 'crewGrade')).toBe('Uncommon crew open at Dungeon 3');
    expect(whyCapped(atDungeon(c, 4), 'crewGrade')).toBe('Rare crew open at Dungeon 5');
    expect(whyCapped(atDungeon(c, 8), 'crewGrade')).toBe('Legendary crew open at Dungeon 9');
    expect(whyCapped(atDungeon(c, 11), 'crewGrade')).toBeNull();
    expect(whyCapped(c, 'tavernTier')).toBe('Uncommon hires join the Monster Mixer at Dungeon 4');
    expect(whyCapped(c, 'gearGrade')).toBe('Uncommon gear opens at Dungeon 3');
    expect(whyCapped(c, 'gearGrade', 'rare')).toBe('Rare gear opens at Dungeon 5');
    expect(whyCapped(c, 'gearGrade', 'common')).toBeNull();
    expect(whyCapped(atDungeon(c, 11), 'gearGrade')).toBe('Absurd gear opens at Dungeon 13');
    expect(whyCapped(c, 'crewGrade', 'mythic')).toBe('Mythic crew open at Dungeon 11');
    expect(whyCapped(c, 'monsterLevel')).toBe('Crew levels past 15 open at Dungeon 2');
    expect(whyCapped(c, 'gearLevel')).toBe('Gear levels past 15 open at Dungeon 2');
    expect(whyCapped(atDungeon(c, 7), 'gearLevel')).toBeNull();
    expect(whyCapped(c, 'rank')).toBe('Rank 3 opens at Dungeon 3');
    // An old save already over the cap is told about the rank it would file for next.
    expect(whyCapped({ ...c, rank: 5 }, 'rank')).toBe('Rank 6 opens at Dungeon 9');
    expect(whyCapped(atDungeon(c, 21), 'rank')).toBeNull();
  });
});

describe('v1 E8 caps over every golden save', () => {
  it.each(FIXTURES)('%s loads unchanged with the caps on, keeps everything, and has a finite cap of every kind', filename => {
    const off = load(filename);
    setCaps(true);
    const on = load(filename);
    expect(on).toStrictEqual(off); // loading never takes anything away
    for (const kind of CAP_KINDS) expect(Number.isFinite(capFor(on, kind))).toBe(true);
    for (const m of on.monsters) {
      const cap = monsterLevelCapFor(on, m, monsterRarity(m));
      // Over the cap means frozen; otherwise the cap is never below what the monster already has.
      if (monsterFrozen(on, m, monsterRarity(m))) expect(cap).toBeLessThanOrEqual(m.level);
      else expect(cap).toBeGreaterThanOrEqual(m.level);
    }
    for (const i of on.inventory) expect(itemFrozen(on, i)).toBe(isFrozen(on, 'gearLevel', i.level) || isFrozen(on, 'gearGrade', RARITY_IDS.indexOf(i.rarity)));
    if (on.rank > capFor(on, 'rank')) expect(rankCapped(on)).toBe(true);
  });
  it('the early golden saves sit at D1–D3 and the long ones past D13 (the corpus spans the table)', () => {
    setCaps(true);
    const ds = FIXTURES.map(f => capDungeon(load(f)));
    expect(Math.min(...ds)).toBe(1);
    expect(Math.max(...ds)).toBeGreaterThan(CAP_TABLE.length);
  });
});
