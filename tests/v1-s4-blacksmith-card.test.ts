// S4: the Blacksmith's Town card (blacksmithCard): Equip best while better spares wait, else the best affordable
// upgrade, else nothing. The action is the same engine call the Blacksmith page makes.
import { describe, expect, it } from 'vitest';
import { equip, grantItem } from '../src/v04/engine/actions';
import { newCompany } from '../src/v04/engine/company';
import { CONTENT } from '../src/v04/engine/content';
import { autoEquip } from '../src/v04/engine/equip';
import { setFeature } from '../src/v04/engine/features';
import { blacksmithCard } from '../src/v04/ui/blacksmithCard';

const weapon = CONTENT.gear.find(g => g.slot === 'weapon')!.id;
describe('S4 blacksmithCard', () => {
  it('offers Equip best with the count while better spares wait, and applying it leaves nothing to equip', () => {
    const c = { ...grantItem(newCompany('bc-1'), weapon, 'rare', 4), gold: 5000, bones: 400 };
    const card = blacksmithCard(c);
    expect(card.action?.label).toMatch(/^Equip best · \d+$/);
    expect(autoEquip(card.action!.apply(c)).changes).toHaveLength(0);
  });
  it('then offers the best affordable upgrade, and nothing when the wallet is empty', () => {
    let c = grantItem(newCompany('bc-2'), weapon, 'rare', 4);
    c = { ...equip(c, c.monsters[0]!.uid, c.inventory[0]!.uid), gold: 5000, bones: 400 };
    const card = blacksmithCard(c);
    expect(card.action?.label).toMatch(/^Upgrade \+\d+ · /);
    expect(card.action!.apply(c).inventory[0]!.level).toBeGreaterThan(4);
    expect(blacksmithCard({ ...c, gold: 0, bones: 0 }).action).toBeNull();
  });
  it('the upgrade button names one currency (gold) and fits a phone card; never "bones" with the merge on (S7, LANGUAGE §2)', () => {
    let c = grantItem(newCompany('bc-3'), weapon, 'rare', 4);
    c = { ...equip(c, c.monsters[0]!.uid, c.inventory[0]!.uid), gold: 5000, bones: 400 };
    const off = blacksmithCard(c);
    expect(off.action!.label).toMatch(/^Upgrade \+\d+ · [\d.,KM]+ gold$/);
    expect(off.action!.label).not.toMatch(/bones/i);
    expect(off.action!.label.length).toBeLessThanOrEqual(28);
    try {
      setFeature('currencyMerge', true);
      const on = blacksmithCard(c);
      expect(`${on.status} ${on.action?.label ?? ''}`).not.toMatch(/bones/i);
      expect(on.action!.label).toMatch(/^Upgrade \+\d+ · [\d.,KM]+ gold$/);
    } finally { setFeature('currencyMerge', null); }
  });
});

describe('S4: the blacksmith room alias (rooms.ts)', () => {
  it('roomOf("blacksmith") is the gear room, and BLACKSMITH links there; plain rooms pass through', async () => {
    const { BLACKSMITH, roomOf } = await import('../src/v04/ui/rooms');
    expect(roomOf('blacksmith')).toBe('gear');
    expect(roomOf('crew')).toBe('crew');
    expect(BLACKSMITH).toEqual({ room: 'gear' });
  });
});
