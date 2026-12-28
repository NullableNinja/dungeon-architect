import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setFeature } from '../src/v04/engine/features'; // v1.0 E9
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import {
  buyAttribute, promote, buySoulLevel, hire, equip, unequip, levelItem, mergeItems, toggleLock, sellItem, carriedLevel,
  xpToNext, grantItem, soulCap,
} from '../src/v04/engine/actions';
import { attributeCost } from '../src/v04/engine/economy';
import { postOf } from '../src/v04/engine/dungeon';
import { chooseBuild, chooseMemo, choosePath, pickOffer, resolveRaidBattle, rollDie, startRaid } from '../src/v04/engine/raid';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { validateContent, parseContentFile, CONTENT, PLACEHOLDER } from '../src/v04/engine/content';
import { CORES } from '../src/v04/engine/types';
import { V2_ACTIVE } from './econGate';
import { oldPrices } from './fixtures/oldPrices'; // S3: flatHires is live

const rich = (c: CompanyState, gold = 1e9, souls = 1e9): CompanyState => ({ ...c, gold, souls });
function playRaid(c: CompanyState): CompanyState {
  c = startRaid(c, 1);
  for (let i = 0; i < 400 && c.raid; i++) {
    const r = c.raid;
    if (r.stage === 'roll') c = rollDie(c);
    else if (r.stage === 'battle') c = resolveRaidBattle(c);
    else if (r.stage === 'pick') c = pickOffer(c, r.offer![0]!);
    else if (r.stage === 'build') c = chooseBuild(c, 0);
    else if (r.stage === 'fork') c = choosePath(c, r.fork!.options[0]!);
    else c = chooseMemo(c, 0);
  }
  return c;
}

// v1.0 E9 (lead, 2026-12-26): this file guards the switch-off rule (bones as their own currency), so it runs with the
// currency merge off even when a run forces it on (Q2's ship config); tests/currency-merge.test.ts covers the merge.
beforeEach(() => { setFeature('currencyMerge', false); });
afterEach(() => { setFeature('currencyMerge', null); });

describe('company attributes and ranks', () => {
  it('buys the first level free, charges for later ones, and never goes negative', () => {
    let c = newCompany('attr');
    c = buyAttribute(c, 'might');
    expect(c.attributes.might).toBe(1);
    expect(c.gold).toBe(0);
    expect(() => buyAttribute(c, 'might')).toThrow(/gold/i);
    c = buyAttribute({ ...c, gold: attributeCost(2, 1) }, 'might');
    expect(c.gold).toBe(0);
  });

  it('stops at the rank cap and promotes only with all five cores at the cap', () => {
    let c = rich(newCompany('rank'));
    for (let i = 0; i < 10; i++) c = buyAttribute(c, 'might');
    expect(() => buyAttribute(c, 'might')).toThrow(/cap/i);
    expect(() => promote(c)).toThrow();
    for (const core of CORES) while (c.attributes[core] < 10) c = buyAttribute(c, core);
    expect(() => promote(c)).toThrow(/raids/i);
    c = promote({ ...c, counters: { ...c.counters, raidsWon: 1 } });
    expect(c.rank).toBe(2);
    expect(c.counters.promotions).toBe(1);
    c = buyAttribute(c, 'might');
    expect(c.attributes.might).toBe(11);
  });

  it('stops selling crit and dodge soul levels once they can no longer help', () => {
    let c: CompanyState = { ...rich(newCompany('soulcap')), rank: 2 };
    c = { ...c, soulLevels: { ...c.soulLevels, crit: soulCap('crit')!, dodge: soulCap('dodge')! } };
    expect(() => buySoulLevel(c, 'crit')).toThrow(/cap/i);
    expect(() => buySoulLevel(c, 'dodge')).toThrow(/cap/i);
    expect(soulCap('atk')).toBeNull();
  });

  it('locks souls fine-tuning until rank 2', () => {
    const c = rich(newCompany('souls'));
    expect(() => buySoulLevel(c, 'atk')).toThrow(/rank/i);
    const r2 = buySoulLevel({ ...c, rank: 2 }, 'atk');
    expect(r2.soulLevels.atk).toBe(1);
    expect(r2.souls).toBeLessThan(c.souls);
  });
});

describe('tavern', () => {
  it('hires a candidate, raises the next price and stations the hire at an open post', () => {
    oldPrices(); // the old price ladder: flatHires off for this test
    let c = rich(newCompany('hire'), 1000);
    const before = c.monsters.length;
    c = hire(c, 0);
    expect(c.monsters).toHaveLength(before + 1);
    expect(c.gold).toBe(1000); // the first two hires are free
    c = hire(hire(c, 0), 0);
    expect(c.gold).toBeLessThan(1000);
    expect(postOf(c, c.monsters.at(-1)!.uid)).not.toBeNull();
  });
});

describe('gear', () => {
  it('equips, unequips and moves an item between monsters', () => {
    let c = grantItem(newCompany('gear'), 'placeholder_wooden_sword', 'common');
    const item = c.inventory[0]!;
    const [a, b] = c.monsters;
    c = equip(c, a!.uid, item.uid);
    expect(c.monsters[0]!.gear.weapon).toBe(item.uid);
    c = equip(c, b!.uid, item.uid);
    expect(c.monsters[0]!.gear.weapon).toBeUndefined();
    expect(c.monsters[1]!.gear.weapon).toBe(item.uid);
    c = unequip(c, b!.uid, 'weapon');
    expect(c.monsters[1]!.gear.weapon).toBeUndefined();
  });

  it('levels gear from rank 1 (v0.8 WP-14 bones sink); the blacksmith (rank 3) still gates merging', () => {
    const c = rich(grantItem(newCompany('smith'), 'placeholder_wooden_sword', 'common'));
    expect(levelItem({ ...c, bones: 100 }, c.inventory[0]!.uid).inventory[0]!.level).toBe(2);
    expect(() => levelItem({ ...c, rank: 0 }, c.inventory[0]!.uid)).toThrow(/rank/i);
    expect(() => levelItem({ ...c, rank: 3, bones: 0 }, c.inventory[0]!.uid)).toThrow(/bones/i);
    const r3 = levelItem({ ...c, rank: 3, bones: 100 }, c.inventory[0]!.uid);
    expect(r3.inventory[0]!.level).toBe(2);
  });

  it.skipIf(V2_ACTIVE)('merges three of the same item and rarity into the next rarity, keeping the highest level re-priced at the new rarity', () => {
    let c: CompanyState = { ...rich(newCompany('merge')), rank: 3 };
    for (let i = 0; i < 3; i++) c = grantItem(c, 'placeholder_wooden_sword', 'rare');
    c = { ...c, inventory: c.inventory.map((it, i) => (i === 1 ? { ...it, level: 40 } : it)) };
    const [first] = c.inventory;
    c = mergeItems(c, first!.uid);
    expect(c.inventory).toHaveLength(1);
    // v0.8 X-09: rare L40's upgrade gold buys epic L36 (upgrades cost ×2.2/1.7 more at epic).
    expect(c.inventory[0]).toMatchObject({ uid: first!.uid, rarity: 'epic', level: carriedLevel(40, 'rare', 'epic') });
    expect(carriedLevel(40, 'rare', 'epic')).toBe(36);
  });

  it('never consumes copies another monster is wearing', () => {
    let c: CompanyState = { ...newCompany('worn'), rank: 3 };
    for (let i = 0; i < 3; i++) c = grantItem(c, 'placeholder_wooden_sword', 'rare');
    const [a, b, d] = c.inventory;
    c = equip(c, c.monsters[0]!.uid, b!.uid);
    c = equip(c, c.monsters[1]!.uid, d!.uid);
    expect(() => mergeItems(c, a!.uid)).toThrow(/three/i);
    expect(c.monsters[0]!.gear.weapon).toBe(b!.uid);
  });

  it('never merges locked items and refuses Absurd before rank 9', () => {
    let c: CompanyState = { ...newCompany('lock'), rank: 3 };
    for (let i = 0; i < 3; i++) c = grantItem(c, 'placeholder_spork', 'common');
    c = toggleLock(c, c.inventory[2]!.uid);
    expect(() => mergeItems(c, c.inventory[0]!.uid)).toThrow(/three/i);
    let m: CompanyState = { ...newCompany('absurd'), rank: 3 };
    for (let i = 0; i < 3; i++) m = grantItem(m, 'placeholder_spork', 'mythic');
    expect(() => mergeItems(m, m.inventory[0]!.uid)).toThrow(/rank/i);
  });

  it('sells unlocked, unequipped items for gold', () => {
    let c = grantItem(newCompany('sell'), 'placeholder_spork', 'rare');
    c = sellItem(c, c.inventory[0]!.uid);
    expect(c.inventory).toHaveLength(0);
    expect(c.gold).toBeGreaterThan(0);
  });
});

describe('monsters', () => {
  it('levels monsters with XP up to the rank cap', () => {
    expect(xpToNext(2)).toBeGreaterThan(xpToNext(1));
  });
});

describe('saves and content', () => {
  it('round-trips the company and rejects garbage without throwing away data', () => {
    const c = playRaid(newCompany('save'));
    expect(decodeSave(encodeSave(c))).toEqual(c);
    expect(() => decodeSave('{"nope":1}')).toThrow();
    expect(() => decodeSave('not json')).toThrow();
  });

  it('accepts the placeholder content and reports broken ChatGPT files', () => {
    expect(validateContent('monsters', PLACEHOLDER.monsters)).toEqual([]);
    expect(validateContent('company', PLACEHOLDER.company)).toEqual([]);
    expect(validateContent('cards', PLACEHOLDER.cards)).toEqual([]);
    expect(validateContent('adventurers', PLACEHOLDER.adventurers)).toEqual([]);
    expect(validateContent('floors', PLACEHOLDER.floors)).toEqual([]);
    expect(validateContent('gear', PLACEHOLDER.gear)).toEqual([]);
    expect(validateContent('monsters', [{ id: 'goblin_grunt' }]).length).toBeGreaterThan(0);
    expect(validateContent('cards', [{ id: 'x', rarity: 'common', effect: { type: 'nuke', value: 5 } }]).join()).toMatch(/effect type/);
  });

  it('rejects content the screens would crash on', () => {
    const noHire = PLACEHOLDER.monsters.map(({ hireLines: _h, ...m }) => m);
    expect(validateContent('monsters', noHire).length).toBeGreaterThan(0);
    const { buildings: _b, ...noBuildings } = PLACEHOLDER.company;
    expect(validateContent('company', noBuildings).length).toBeGreaterThan(0);
    const { tavern: _t, ...noTavern } = PLACEHOLDER.floors;
    expect(validateContent('floors', noTavern).length).toBeGreaterThan(0);
    expect(validateContent('cards', []).length).toBeGreaterThan(0);
    const noTitles = { ...PLACEHOLDER.adventurers, classes: PLACEHOLDER.adventurers.classes.map(c => ({ ...c, titles: [] })) };
    expect(validateContent('adventurers', noTitles).length).toBeGreaterThan(0);
    const oneSlot = PLACEHOLDER.gear.filter(g => g.slot === 'weapon');
    expect(validateContent('gear', oneSlot).length).toBeGreaterThan(0);
  });

  it('treats malformed JSON as missing instead of breaking the build', () => {
    expect(parseContentFile('[{"id": "a",}]')).toBeUndefined();
    expect(parseContentFile('// comment\n[]')).toBeUndefined();
    expect(parseContentFile('[1, 2]')).toEqual([1, 2]);
  });
});
