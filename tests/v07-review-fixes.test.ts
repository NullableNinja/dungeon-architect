import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { grantItem } from '../src/v04/engine/actions';
import { onThemeCleared, findDirector } from '../src/v04/engine/directors';
import { ensureDaily } from '../src/v04/engine/daily';
import { CONTENT } from '../src/v04/engine/content';

describe('v0.7 review fixes', () => {
  it('I1: the inventory-cap auto-sale never sells the audited item or a mastered item', () => {
    let c: CompanyState = newCompany('i1');
    const id = CONTENT.gear[0]!.id;
    c = grantItem(c, id, 'common', 1);
    const audited = c.inventory[0]!.uid;
    c = grantItem(c, id, 'common', 1);
    const mastered = c.inventory[1]!.uid;
    c = { ...c, audit: { item: audited } as CompanyState['audit'], inventory: c.inventory.map(i => (i.uid === mastered ? { ...i, mastery: 3 } : i)) };
    for (let k = 0; k < 205; k++) c = grantItem(c, id, 'common', 5);
    expect(c.inventory.some(i => i.uid === audited)).toBe(true);
    expect(c.inventory.some(i => i.uid === mastered)).toBe(true);
  });
  it('I2: tenure only for an HQ dungeon deeper than any already counted', () => {
    let c = onThemeCleared(newCompany('i2'), 'basement', 1, true).company;
    expect(findDirector(c, 'basement')!.tenure).toBe(0);
    expect(onThemeCleared(c, 'basement', 1, true).event).toBeUndefined(); // re-clearing dungeon 1 after a buyout
    expect(onThemeCleared(c, 'basement', 7, false).event).toBeUndefined(); // a division clear
    c = onThemeCleared(c, 'basement', 7, true).company;
    expect(findDirector(c, 'basement')!.tenure).toBe(1);
  });
  it('M2: turning the clock back never re-rolls an earlier briefing', () => {
    const c = ensureDaily(ensureDaily(newCompany('m2'), '2026-12-23'), '2026-12-24');
    expect(ensureDaily(c, '2026-12-23')).toBe(c);
  });
});
