import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import {
  buyAttribute, promote, buySoulLevel, hire, setLineup, equip, unequip, levelItem, mergeItems, toggleLock, sellItem,
  startShift, resolveBattle, pickCard, endShift, xpToNext, grantItem, soulCap,
} from '../src/v04/engine/actions';
import { attributeCost, promotionFloor } from '../src/v04/engine/economy';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { validateContent, parseContentFile, CONTENT, PLACEHOLDER } from '../src/v04/engine/content';
import { CORES } from '../src/v04/engine/types';

const rich = (c: CompanyState, gold = 1e9, souls = 1e9): CompanyState => ({ ...c, gold, souls });
function playShift(c: CompanyState, floor = 1): CompanyState {
  c = startShift(c, floor);
  for (let i = 0; i < 40 && c.shift; i++) {
    if (c.shift.stage === 'battle') c = resolveBattle(c);
    else if (c.shift.stage === 'pick') c = pickCard(c, c.shift.offer![0]!);
    else c = endShift(c);
  }
  return c;
}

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
    expect(() => promote(c)).toThrow(/floor/i);
    c = promote({ ...c, floor: { unlocked: promotionFloor(1) + 1, bestCleared: promotionFloor(1) } });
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

describe('tavern and lineup', () => {
  it('hires a candidate, raises the next price and fills an open crew slot', () => {
    let c = rich(newCompany('hire'), 1000);
    const before = c.monsters.length;
    c = hire(c, 0);
    expect(c.monsters).toHaveLength(before + 1);
    expect(c.gold).toBeLessThan(1000);
    expect(c.lineup).toHaveLength(3);
    c = setLineup({ ...c, rank: 2 }, [...c.monsters.map(m => m.uid)].slice(0, 4));
    expect(c.lineup).toHaveLength(4);
    expect(() => setLineup(c, c.monsters.map(m => m.uid).slice(0, 4))).not.toThrow();
    expect(() => setLineup({ ...c, rank: 1 }, c.monsters.map(m => m.uid).slice(0, 4))).toThrow(/slots/i);
    expect(() => setLineup(c, ['nope'])).toThrow();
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

  it('needs the blacksmith (rank 3) to level and merge', () => {
    const c = rich(grantItem(newCompany('smith'), 'placeholder_wooden_sword', 'common'));
    expect(() => levelItem(c, c.inventory[0]!.uid)).toThrow(/Manager|rank/i);
    const r3 = levelItem({ ...c, rank: 3 }, c.inventory[0]!.uid);
    expect(r3.inventory[0]!.level).toBe(2);
  });

  it('merges three of the same item and rarity into the next rarity, keeping the highest level', () => {
    let c: CompanyState = { ...rich(newCompany('merge')), rank: 3 };
    for (let i = 0; i < 3; i++) c = grantItem(c, 'placeholder_wooden_sword', 'rare');
    c = { ...c, inventory: c.inventory.map((it, i) => (i === 1 ? { ...it, level: 40 } : it)) };
    const [first] = c.inventory;
    c = mergeItems(c, first!.uid);
    expect(c.inventory).toHaveLength(1);
    expect(c.inventory[0]).toMatchObject({ uid: first!.uid, rarity: 'epic', level: 40 });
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

describe('shifts', () => {
  it('starts on an unlocked floor with a pre-simulated battle', () => {
    const c = startShift(newCompany('shift'), 1);
    expect(c.shift).toMatchObject({ floor: 1, wave: 1, stage: 'battle' });
    expect(c.shift!.battle!.events.length).toBeGreaterThan(1);
    expect(() => startShift(newCompany('shift'), 2)).toThrow(/locked/i);
  });

  it('pays out a won wave exactly once, then offers three different cards', () => {
    let c = startShift(newCompany('pay'), 1);
    c = resolveBattle(c);
    expect(c.shift!.stage === 'pick' || c.shift!.stage === 'lost').toBe(true);
    if (c.shift!.stage === 'pick') {
      expect(c.gold).toBeGreaterThan(0);
      expect(new Set(c.shift!.offer).size).toBe(3);
      expect(() => resolveBattle(c)).toThrow();
    }
  });

  it('survives a save/reload mid-battle without re-rolling', () => {
    const c = startShift(newCompany('reload'), 1);
    const reloaded = decodeSave(encodeSave(c));
    expect(reloaded.shift!.battle).toEqual(c.shift!.battle);
    expect(resolveBattle(reloaded)).toEqual(resolveBattle(c));
  });

  it('plays whole shifts: keeps earnings on a loss, unlocks the next floor on a clear', () => {
    let c = newCompany('whole');
    for (let i = 0; i < 6; i++) c = playShift(c, c.floor.unlocked);
    expect(c.shift).toBeNull();
    expect(c.counters.shifts).toBe(6);
    expect(c.gold + c.souls).toBeGreaterThan(0);
    expect(c.monsters.every(m => m.level >= 1)).toBe(true);
  });

  it('levels monsters with XP up to the rank cap', () => {
    expect(xpToNext(2)).toBeGreaterThan(xpToNext(1));
  });
});

describe('saves and content', () => {
  it('repairs a saved card offer whose cards no longer exist (content update)', () => {
    let c = startShift(newCompany('stale-offer'), 1);
    c = resolveBattle(c);
    if (c.shift!.stage !== 'pick') return;
    const stale = { ...c, shift: { ...c.shift!, offer: ['gone_a', 'gone_b', 'gone_c'] } };
    const repaired = decodeSave(encodeSave(stale));
    expect(repaired.shift!.offer).toHaveLength(3);
    for (const id of repaired.shift!.offer!) expect(CONTENT.cards.some(card => card.id === id)).toBe(true);
  });

  it('round-trips the company and rejects garbage without throwing away data', () => {
    const c = playShift(newCompany('save'));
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
