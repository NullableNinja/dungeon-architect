import { describe, expect, it } from 'vitest';
import { reviewRaids } from '../src/v04/engine/data05';
import { attributeCost, canPromote, gearLevelCost, gearStats, hireCost, rankCap, soulCost } from '../src/v04/engine/economy';
import { RARITIES, RARITY_MULT, GEAR_MAX_LEVEL } from '../src/v04/engine/data';
import { monsterStats } from '../src/v04/engine/stats';
import { abbreviate } from '../src/v04/engine/format';
import { newCompany } from '../src/v04/engine/company';

describe('cost curves', () => {
  it('makes the first attribute level free and every later level cost more', () => {
    expect(attributeCost(1, 1)).toBe(0);
    let previous = 0;
    for (let level = 2; level <= 60; level++) {
      const cost = attributeCost(level, Math.ceil(level / 10));
      expect(cost).toBeGreaterThan(previous);
      previous = cost;
    }
  });

  it('caps each core at ten levels per rank and promotes only when all five are at the cap', () => {
    expect(rankCap(1)).toBe(10);
    expect(rankCap(3)).toBe(30);
    const full = { might: 10, grit: 10, hustle: 10, luck: 10, sorcery: 10 };
    expect(canPromote(full, 1)).toBe(true);
    expect(canPromote({ ...full, luck: 9 }, 1)).toBe(false);
    expect(canPromote(full, 2)).toBe(false);
  });

  it('asks for more raids won at every performance review', () => {
    for (let rank = 1; rank < 12; rank++) expect(reviewRaids(rank + 1)).toBeGreaterThan(reviewRaids(rank));
    expect(reviewRaids(1)).toBe(1);
  });

  it('grows soul, gear and hire costs', () => {
    expect(soulCost(2)).toBeGreaterThan(soulCost(1));
    expect(gearLevelCost(50, 'common')).toBeGreaterThan(gearLevelCost(10, 'common'));
    expect(gearLevelCost(10, 'legendary')).toBeGreaterThan(gearLevelCost(10, 'common'));
    expect(hireCost(4)).toBe(0); // two free hires on top of the three starters
    expect(hireCost(6)).toBeGreaterThan(hireCost(5));
    expect(Number.isFinite(gearLevelCost(GEAR_MAX_LEVEL - 1, 'absurd'))).toBe(true);
  });
});

describe('gear', () => {
  it('orders rarities with rising multipliers, Absurd on top', () => {
    expect(RARITIES).toEqual(['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'absurd']);
    for (let i = 1; i < RARITIES.length; i++) expect(RARITY_MULT[RARITIES[i]!]).toBeGreaterThan(RARITY_MULT[RARITIES[i - 1]!]);
    expect(RARITY_MULT.absurd).toBe(9.5);
  });

  it('grows an item’s stats with level and rarity, so a level-100 wooden sword beats a level-1 legendary', () => {
    const atk = (rarity: Parameters<typeof gearStats>[1], level: number) => gearStats('ATK', rarity, level).atk ?? 0;
    expect(atk('common', 2)).toBeGreaterThan(atk('common', 1));
    expect(atk('rare', 10)).toBeGreaterThan(atk('common', 10));
    expect(atk('common', 100)).toBeGreaterThan(atk('legendary', 1));
  });
});

describe('effective monster stats', () => {
  it('stacks level, company attributes, rank, souls and gear', () => {
    const company = newCompany('stats-seed');
    const grunt = company.monsters.find(m => m.type === 'goblin_grunt')!;
    const base = monsterStats(company, grunt);
    const levelled = monsterStats(company, { ...grunt, level: 10 });
    expect(levelled.atk).toBeGreaterThan(base.atk);
    const mighty = monsterStats({ ...company, attributes: { ...company.attributes, might: 10 } }, grunt);
    expect(mighty.atk).toBeGreaterThan(base.atk);
    expect(mighty.hp).toBe(base.hp);
    const ranked = monsterStats({ ...company, rank: 2 }, grunt);
    expect(ranked.hp).toBeGreaterThan(base.hp);
    const souled = monsterStats({ ...company, soulLevels: { ...company.soulLevels, atk: 5 } }, grunt);
    expect(souled.atk).toBeGreaterThan(base.atk);
    const item = { uid: 'item:1', defId: 'placeholder_wooden_sword', rarity: 'rare' as const, level: 5 };
    const geared = monsterStats({ ...company, inventory: [item] }, { ...grunt, gear: { weapon: 'item:1' } });
    expect(geared.atk).toBeGreaterThan(base.atk);
  });
});

describe('number formatting', () => {
  it('abbreviates Disgaea-scale numbers', () => {
    expect(abbreviate(999)).toBe('999');
    expect(abbreviate(1234)).toBe('1.2K');
    expect(abbreviate(3_400_000)).toBe('3.4M');
    expect(abbreviate(5.6e9)).toBe('5.6B');
    expect(abbreviate(7.8e12)).toBe('7.8T');
    // E9 (lead, 2026-12-26): from 1e15 the long-scale names with 3 significant digits (was 1.0aa, 2.5ab).
    expect(abbreviate(1e15)).toBe('1.00Qa');
    expect(abbreviate(2.5e18)).toBe('2.50Qi');
    expect(abbreviate(Number.MAX_VALUE)).not.toMatch(/NaN|Infinity/);
  });
});
