// K1, building levels (docs/92; the lead's definition, 2026-12-27): a Blacksmith "gear tier" is the Treasury chests'
// rarity cap: uncommon below Lv 3, rare at Lv 3, epic at Lv 4, none at Lv 5; the lower of it and E5's dropCap wins;
// pity is held until allowed; with no hook (the switch off) the seeded draws are byte-identical.
import { afterEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { blacksmithChestCap, chestCap, openChest, setBuildingChestCap } from '../src/v04/engine/treasury';
import { RARITY_IDS, type Rarity } from '../src/v04/engine/types';

afterEach(() => setBuildingChestCap(null));
const rich = (seed: string): CompanyState => ({ ...newCompany(seed), gold: 1e15, gems: 1e9 } as CompanyState);
const rank = (r: Rarity) => RARITY_IDS.indexOf(r);
/** Open `n` chests in a row and return every item's rarity. */
function openMany(c0: CompanyState, id: 'supply' | 'rare' | 'legendary', n: number): { c: CompanyState; rarities: Rarity[] } {
  let c = c0; const rarities: Rarity[] = [];
  for (let i = 0; i < n; i++) { const r = openChest(c, id); c = r.company; rarities.push(...r.items.map(x => x.rarity)); }
  return { c, rarities };
}

describe('the Blacksmith’s gear tier as a chest cap', () => {
  it('the rule: uncommon below Lv 3, rare at Lv 3, epic at Lv 4, none at Lv 5', () => {
    expect([1, 2, 3, 4, 5].map(blacksmithChestCap)).toEqual(['uncommon', 'uncommon', 'rare', 'epic', null]);
  });
  it('no hook (the switch off): the draws are byte-identical to a hook that never caps', () => {
    const a = openMany(rich('k1-tier-a'), 'legendary', 12);
    setBuildingChestCap(() => null);
    const b = openMany(rich('k1-tier-a'), 'legendary', 12);
    expect(b.c).toEqual(a.c);
    expect(b.rarities).toEqual(a.rarities);
  });
  for (const [level, cap] of [[2, 'uncommon'], [3, 'rare'], [4, 'epic']] as const) {
    it(`Blacksmith Lv ${level}: no chest item above ${cap}, guarantees included`, () => {
      setBuildingChestCap(() => blacksmithChestCap(level));
      for (const id of ['supply', 'rare', 'legendary'] as const) {
        const { rarities } = openMany(rich(`k1-tier-${level}-${id}`), id, 15);
        expect(Math.max(...rarities.map(rank)), id).toBeLessThanOrEqual(rank(cap));
      }
    });
  }
  it('the lower of the building cap and E5’s dropCap wins', () => {
    const c = rich('k1-tier-min');
    setBuildingChestCap(() => 'epic');
    expect(chestCap(c)).toBe('epic'); // the store is off: no dropCap
    setBuildingChestCap(() => null);
    expect(chestCap(c)).toBeNull();
  });
  it('pity is held, not lost: under the cap a Legendary chest never resets it, and it keeps counting', () => {
    setBuildingChestCap(() => 'epic');
    const { c, rarities } = openMany(rich('k1-tier-pity'), 'legendary', 14);
    expect(rarities.some(r => rank(r) >= rank('legendary'))).toBe(false);
    expect(c.chestPity).toBe(14);
    // the cap lifts (Blacksmith Lv 5): the held pity gives a legendary on the next chest
    setBuildingChestCap(() => null);
    const next = openChest(c, 'legendary');
    expect(next.items.some(i => rank(i.rarity) >= rank('legendary'))).toBe(true);
    expect(next.company.chestPity).toBe(0);
  });
});
