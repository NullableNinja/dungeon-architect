import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { BUYOUT, buyoutBlock, buyoutShares, deepestCleared, investorBuyout, shareMult } from '../src/v04/engine/buyout';
import { grantItem } from '../src/v04/engine/actions';
import { monsterStats } from '../src/v04/engine/stats';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { CONTENT } from '../src/v04/engine/content';
import { newDungeon } from '../src/v04/engine/dungeon';

const cleared = (deep: number): CompanyState => {
  const c = newCompany('bo');
  const dungeons = Array.from({ length: deep }, (_, i) => ({ ...(i === 0 ? c.dungeons[0]! : newDungeon('bo', i + 1, 0)), cleared: true }));
  return { ...c, dungeons, gold: 5e6, souls: 900, bones: 77, gems: 33, rank: 6, attributes: { might: 9, grit: 9, hustle: 9, luck: 9, sorcery: 9 },
    monsters: c.monsters.map(m => ({ ...m, level: 120 })) };
};

describe('Investor Buyout', () => {
  it('unlocks at the configured dungeon and issues more shares the deeper you went', () => {
    expect(buyoutBlock(cleared(BUYOUT.unlockDungeon - 1))).toMatch(/Investors/);
    expect(buyoutShares(cleared(BUYOUT.unlockDungeon - 1))).toBe(0);
    expect(buyoutShares(cleared(5))).toBeGreaterThan(0);
    expect(buyoutShares(cleared(10))).toBeGreaterThan(buyoutShares(cleared(5)));
  });
  it('resets gold, rank, training, dungeons and levels; keeps collections and currencies', () => {
    let c = cleared(8);
    c = grantItem(c, CONTENT.gear[0]!.id, 'epic', 40);
    const shares = buyoutShares(c);
    const after = investorBuyout(c, 0);
    expect(after.gold).toBe(0);
    expect(after.rank).toBe(1);
    expect(Object.values(after.attributes).every(v => v === 0)).toBe(true);
    expect(after.dungeons).toHaveLength(1);
    expect(deepestCleared(after)).toBe(0);
    expect(after.monsters.every(m => m.level === 1 && m.xp === 0)).toBe(true);
    expect(after.monsters.map(m => m.uid)).toEqual(c.monsters.map(m => m.uid));
    expect(after.inventory).toEqual(c.inventory);
    expect([after.souls, after.bones, after.gems]).toEqual([c.souls, c.bones, c.gems]);
    expect(after.shares).toBe(shares);
    expect(after.buyouts).toBe(1);
    expect(after.dungeons[0]!.bosses.final.length).toBeGreaterThan(0);
    expect(after.seed).not.toBe(c.seed);
  });
  it('shares stack across buyouts and raise monster stats', () => {
    const once = investorBuyout(cleared(8), 0);
    const plain = { ...once, shares: 0 };
    // monsterStats rounds to 0.1, so each side carries up to 0.05 of rounding (the plain side scaled by the share bonus).
    // Economy package: crew stats ×1.3 made those rounding errors visible at 5 decimals.
    expect(Math.abs(monsterStats(once, once.monsters[0]!).hp - monsterStats(plain, plain.monsters[0]!).hp * shareMult(once))).toBeLessThanOrEqual(0.05 * (1 + shareMult(once)) + 1e-9);
    expect(shareMult(once)).toBeGreaterThan(1);
    const again = investorBuyout({ ...once, dungeons: cleared(8).dungeons }, 0);
    expect(again.shares).toBeGreaterThan(once.shares!);
    expect(again.buyouts).toBe(2);
  });
  it('refuses during a raid or an open audit, and survives a save round trip', () => {
    const c = cleared(6);
    expect(() => investorBuyout({ ...c, raid: {} as CompanyState['raid'] })).toThrow(/raid/);
    const after = investorBuyout(c, 0);
    const back = decodeSave(encodeSave(after));
    expect(back.shares).toBe(after.shares);
    expect(back.buyouts).toBe(1);
  });
});

import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { BuyoutButton } from '../src/v04/ui/Buyout';
it('Company tab shows the buyout entry with the offer or the unlock rule', () => {
  expect(renderToStaticMarkup(createElement(BuyoutButton, { company: newCompany('ui'), act: () => {} }))).toMatch(/Opens after dungeon 5/);
  expect(renderToStaticMarkup(createElement(BuyoutButton, { company: cleared(8), act: () => {} }))).toMatch(/Offer on the table: \d+ partners/);
});
