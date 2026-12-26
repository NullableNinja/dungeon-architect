import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon } from '../src/v04/engine/dungeon';
import { heroLevel } from '../src/v04/engine/data05';
import { dropPool } from '../src/v04/engine/heroes';
import { affixValue } from '../src/v04/engine/forge';
import { CHESTS, chestPrice, openChest } from '../src/v04/engine/treasury';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { RARITY_IDS, type Rarity } from '../src/v04/engine/types';
import { V2_ACTIVE } from './econGate';

const rich = (c: CompanyState = newCompany('treasury')): CompanyState => ({ ...c, gold: 1e9, gems: 1e6 });
const atLeast = (r: Rarity, min: Rarity) => RARITY_IDS.indexOf(r) >= RARITY_IDS.indexOf(min);

describe('treasury chests', () => {
  it('lists three chests with their currencies', () => {
    expect(CHESTS.map(c => [c.id, c.name, c.items, c.currency])).toEqual([
      ['supply', 'Supply Crate', 2, 'gold'], ['rare', 'Rare Chest', 3, 'gems'], ['legendary', 'Legendary Chest', 4, 'gems'],
    ]);
  });
  it.skipIf(V2_ACTIVE)('prices the Supply Crate by the frontier dungeon and the others in gems', () => {
    const c = newCompany('p');
    expect(chestPrice(c, 'supply')).toBe(400);
    const three = { ...c, dungeons: [...c.dungeons, newDungeon('p', 2), newDungeon('p', 3)] };
    expect(chestPrice(three, 'supply')).toBe(Math.round(400 * 1.42 ** 2));
    expect(chestPrice(c, 'rare')).toBe(40);
    expect(chestPrice(c, 'legendary')).toBe(120);
  });
  it('charges the right currency and fails without enough', () => {
    const c = rich();
    const supply = openChest(c, 'supply');
    expect(supply.company.gold).toBe(c.gold - 400);
    expect(supply.company.gems).toBe(c.gems);
    expect(supply.items.length).toBe(2);
    const rare = openChest(c, 'rare');
    expect(rare.company.gems).toBe(c.gems - 40);
    expect(rare.company.gold).toBe(c.gold);
    expect(() => openChest({ ...c, gold: 399 }, 'supply')).toThrow(/gold/);
    expect(() => openChest({ ...c, gems: 39 }, 'rare')).toThrow(/gems/);
    expect(() => openChest({ ...c, gems: 119 }, 'legendary')).toThrow(/gems/);
  });
  it('draws from the frontier theme pool at the frontier item level, with affixes, into the inventory', () => {
    const c = rich();
    const { company, items } = openChest(c, 'legendary');
    const pool = new Set(dropPool(1).map(p => p.id));
    const level = Math.max(1, Math.round(heroLevel(1, 1) / 2));
    expect(items.length).toBe(4);
    for (const item of items) {
      expect(pool.has(item.defId)).toBe(true);
      expect(item.level).toBe(level);
      if (atLeast(item.rarity, 'rare')) expect(item.affix!.value).toBe(affixValue(item.affix!.stat, item.rarity, level));
      expect(company.inventory).toContainEqual(item);
    }
    expect(company.chestsOpened).toBe(1);
  });
  it('guarantees a rare+ in every Rare Chest and an epic+ in every Legendary Chest', () => {
    let c = rich();
    for (let i = 0; i < 40; i++) {
      const rare = openChest(c, 'rare');
      expect(rare.items.length).toBe(3);
      expect(rare.items.some(x => atLeast(x.rarity, 'rare'))).toBe(true);
      const legendary = openChest(rare.company, 'legendary');
      expect(legendary.items.some(x => atLeast(x.rarity, 'epic'))).toBe(true);
      c = { ...legendary.company, inventory: [] };
    }
  });
  it('is deterministic: the same chest after a reload gives identical items; the next chest differs', () => {
    const c = rich();
    const first = openChest(c, 'rare');
    const again = openChest(decodeSave(encodeSave(c)), 'rare');
    expect(again.items).toEqual(first.items);
    expect(again.company.inventory).toEqual(first.company.inventory);
    const next = openChest(first.company, 'rare');
    expect(next.items.map(i => [i.defId, i.rarity, i.affix])).not.toEqual(first.items.map(i => [i.defId, i.rarity, i.affix]));
  });
  it('pity: a legendary+ item on the 10th Legendary Chest since the last at the latest', () => {
    const forced = openChest({ ...rich(), chestPity: 9 }, 'legendary');
    expect(forced.items.some(x => atLeast(x.rarity, 'legendary'))).toBe(true);
    expect(forced.company.chestPity).toBe(0);
    let c = rich();
    let gap = 0, longest = 0;
    for (let i = 0; i < 60; i++) {
      const { company, items } = openChest(c, 'legendary');
      const hit = items.some(x => atLeast(x.rarity, 'legendary'));
      gap = hit ? 0 : gap + 1;
      longest = Math.max(longest, gap);
      expect(company.chestPity).toBe(gap);
      c = { ...company, inventory: [] };
    }
    expect(longest).toBeLessThanOrEqual(9);
  });
  it('other chests leave the pity counter alone', () => {
    const c = { ...rich(), chestPity: 4 };
    expect(openChest(c, 'rare').company.chestPity).toBe(4);
    expect(openChest(c, 'supply').company.chestPity).toBe(4);
  });
});
