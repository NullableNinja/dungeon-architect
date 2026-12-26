import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setFeature } from '../src/v04/engine/features'; // v1.0 E9
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { claimIncome, dungeonOf, hireManager, levelUpManager, pendingIncome, postOf, station } from '../src/v04/engine/dungeon';
import { chooseBuild, chooseMemo, choosePath, pickOffer, resolveRaidBattle, rollDie, startRaid } from '../src/v04/engine/raid';
import { addXp, equip, grantItem, levelItem, levelItemCost, mergeItems, promote } from '../src/v04/engine/actions';
import { bonesPerAction, firstClearGems, managerCost, managerLevelCost, managerMult, partiesToClear, soulsPerHour } from '../src/v04/engine/data05';
import { gearLevelCost } from '../src/v04/engine/economy';
import { affixValue, autoMerge, bonesLevelCost, itemStats, reforgeCost, reforgeItem, rollAffix, salvageItem, salvageValue } from '../src/v04/engine/forge';
import { itemScore } from '../src/v04/engine/equip';
import { monsterStats } from '../src/v04/engine/stats';
import { generateRaidParty } from '../src/v04/engine/heroes';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { CONTENT } from '../src/v04/engine/content';
import type { ItemInstance } from '../src/v04/engine/types';
import { V2_ACTIVE } from './econGate';
import { ECON_V2, resetEconV2Override } from '../src/v04/engine/econV2';

const H = 3_600_000;
const SWORD = 'placeholder_wooden_sword';
const atkWeapon = CONTENT.gear.find(g => g.slot === 'weapon' && g.statProfile === 'ATK')!.id;
const reload = (c: CompanyState) => decodeSave(encodeSave(c));
const smith = (c: CompanyState = newCompany('forge')): CompanyState => ({ ...c, rank: 3, gold: 1e9, bones: 1e6 });
function playOut(c: CompanyState, guard = 400): CompanyState {
  for (let i = 0; i < guard && c.raid; i++) {
    const r = c.raid;
    if (r.stage === 'roll') c = rollDie(c);
    else if (r.stage === 'battle') c = resolveRaidBattle(c);
    else if (r.stage === 'pick') c = pickOffer(c, r.offer![0]!);
    else if (r.stage === 'build') c = chooseBuild(c, 0);
    else if (r.stage === 'memo') c = chooseMemo(c, 0);
    else if (r.stage === 'fork') c = choosePath(c, r.fork!.options[0]!);
  }
  return c;
}
const strong = (c: CompanyState): CompanyState => ({ ...c, monsters: c.monsters.map(m => ({ ...m, level: 60 })), rank: 3, attributes: { might: 30, grit: 30, hustle: 30, luck: 30, sorcery: 30 } });
const startEmpty = (c: CompanyState): CompanyState => {
  const started = startRaid(c, 1);
  return { ...started, dungeons: started.dungeons.map(d => ({ ...d, rooms: Object.fromEntries(Object.keys(d.rooms).map(k => [k, []])), bosses: { mini: [], mid: [], final: [] } })) };
};

// v1.0 E9 (lead, 2026-12-26): this file guards the switch-off rule (bones as their own currency), so it runs with the
// currency merge off even when a run forces it on (Q2's ship config); tests/currency-merge.test.ts covers the merge.
beforeEach(() => { setFeature('currencyMerge', false); });
afterEach(() => { setFeature('currencyMerge', null); });

describe('forge: upgrades cost bones and half the gold', () => {
  it('prices bones by level and rarity', () => {
    expect(bonesLevelCost(1, 'common')).toBe(3);
    expect(bonesLevelCost(1, 'rare')).toBe(5);
    expect(bonesLevelCost(11, 'common')).toBe(Math.round(3 * 1.06 ** 10));
    expect(levelItemCost({ level: 5, rarity: 'epic' })).toEqual({ gold: Math.round(gearLevelCost(5, 'epic') / 2), bones: bonesLevelCost(5, 'epic') });
  });
  it('charges both and fails without enough of either', () => {
    const c = smith(grantItem(newCompany('lvl'), SWORD, 'rare', 1, { stat: 'atk', value: affixValue('atk', 'rare', 1) }));
    const uid = c.inventory[0]!.uid;
    const { gold, bones } = levelItemCost(c.inventory[0]!);
    const up = levelItem(c, uid);
    expect(up.gold).toBe(c.gold - gold);
    expect(up.bones).toBe(c.bones - bones);
    expect(up.inventory[0]!.level).toBe(2);
    // The affix grows with the item's level.
    expect(up.inventory[0]!.affix!.value).toBe(affixValue('atk', 'rare', 2));
    expect(() => levelItem({ ...c, bones: bones - 1 }, uid)).toThrow(/bones/);
    expect(() => levelItem({ ...c, gold: gold - 1 }, uid)).toThrow(/gold/);
    expect(levelItem({ ...c, rank: 1 }, uid).inventory[0]!.level).toBe(2); // v0.8 WP-14: upgrades open at rank 1
  });
});

describe('forge: affixes', () => {
  it('rolls by rarity: commons never, rare and above always, uncommons about half; deterministic per seed', () => {
    expect(rollAffix('s', 'common', 1)).toBeUndefined();
    for (let i = 0; i < 50; i++) expect(rollAffix(`s${i}`, 'rare', 3)).toBeDefined();
    const uncommon = Array.from({ length: 400 }, (_, i) => rollAffix(`u${i}`, 'uncommon', 1)).filter(Boolean).length;
    expect(uncommon).toBeGreaterThan(150);
    expect(uncommon).toBeLessThan(250);
    expect(rollAffix('same', 'epic', 4)).toEqual(rollAffix('same', 'epic', 4));
    const a = rollAffix('v', 'legendary', 10)!;
    expect(a.value).toBe(affixValue(a.stat, 'legendary', 10));
  });
  it('itemStats adds the affix to the gear profile, and monster stats and auto-equip scores use it', () => {
    const plain: ItemInstance = { uid: 'i:1', defId: atkWeapon, rarity: 'rare', level: 1 };
    const boosted: ItemInstance = { ...plain, uid: 'i:2', affix: { stat: 'atk', value: 50 } };
    expect(itemStats(boosted).atk).toBeCloseTo((itemStats(plain).atk ?? 0) + 50);
    let c: CompanyState = { ...newCompany('aff'), inventory: [plain, boosted] };
    const m = c.monsters[0]!;
    expect(itemScore(c, m, 'i:2', false)).toBeGreaterThan(itemScore(c, m, 'i:1', false));
    const without = monsterStats(equip(c, m.uid, 'i:1'), m).atk;
    c = equip(c, m.uid, 'i:2');
    expect(monsterStats(c, c.monsters[0]!).atk).toBeGreaterThan(without);
  });
  it('hero gear carries affixes and looted gear keeps them', () => {
    const party = generateRaidParty('loot', 6, 1, partiesToClear(6));
    const gear = party.heroes.flatMap(h => h.gear);
    for (const g of gear) if (g.rarity !== 'common' && g.rarity !== 'uncommon') expect(g.affix).toBeDefined();
    const won = playOut(startRaid(strong(newCompany('loot')), 1));
    expect(won.lastOutcome!.won).toBe(true);
    const looted = won.lastOutcome!.items;
    const fresh = won.inventory.slice(-looted.length);
    expect(fresh.map(i => i.affix)).toEqual(looted.map(i => i.affix));
  });
  it('a merge up to rare or better always has an affix', () => {
    let c = smith();
    for (let i = 0; i < 3; i++) c = grantItem(c, SWORD, 'uncommon');
    const out = mergeItems(c, c.inventory[0]!.uid);
    expect(out.inventory[0]!.rarity).toBe('rare');
    expect(out.inventory[0]!.affix!.value).toBe(affixValue(out.inventory[0]!.affix!.stat, 'rare', 1));
  });
});

describe('forge: auto-merge', () => {
  it('merges every eligible stack, repeatedly and chaining upward, with a summary', () => {
    let c = smith();
    for (let i = 0; i < 9; i++) c = grantItem(c, SWORD, 'common');
    const { company, merges } = autoMerge(c);
    expect(merges.length).toBe(4);
    expect(merges.at(-1)).toEqual({ defId: SWORD, from: 'uncommon', to: 'rare' });
    expect(company.inventory.map(i => i.rarity)).toEqual(['rare']);
  });
  it('merges the highest rarity first', () => {
    let c = smith();
    for (let i = 0; i < 3; i++) c = grantItem(c, SWORD, 'common');
    for (let i = 0; i < 3; i++) c = grantItem(c, SWORD, 'epic');
    expect(autoMerge(c).merges.map(m => m.from)).toEqual(['epic', 'common']);
  });
  it('never uses locked or worn items', () => {
    let c = smith();
    for (let i = 0; i < 3; i++) c = grantItem(c, SWORD, 'common');
    const locked = { ...c, inventory: c.inventory.map((i, k) => (k === 0 ? { ...i, locked: true } : i)) };
    expect(autoMerge(locked).merges).toEqual([]);
    const worn = equip(c, 'm:1', c.inventory[0]!.uid);
    expect(autoMerge(worn).merges).toEqual([]);
  });
  it('respects the Absurd rank gate and the Blacksmith gate', () => {
    let c = smith();
    for (let i = 0; i < 3; i++) c = grantItem(c, SWORD, 'mythic');
    expect(autoMerge(c).merges).toEqual([]);
    expect(autoMerge({ ...c, rank: 9 }).merges).toEqual([{ defId: SWORD, from: 'mythic', to: 'absurd' }]);
    expect(() => autoMerge({ ...c, rank: 2 })).toThrow(/rank 3/);
  });
});

describe('forge: reforge and salvage', () => {
  const withRare = () => smith(grantItem(newCompany('re'), SWORD, 'rare', 5, { stat: 'atk', value: affixValue('atk', 'rare', 5) }));
  it('re-rolls the affix to another stat for bones, stably across a reload', () => {
    const c = withRare();
    const uid = c.inventory[0]!.uid;
    expect(reforgeCost(c.inventory[0]!)).toBe(Math.round(25 * 1.7 * 1.2));
    const once = reforgeItem(c, uid);
    expect(once.bones).toBe(c.bones - reforgeCost(c.inventory[0]!));
    const item = once.inventory[0]!;
    expect(item.affix!.stat).not.toBe('atk');
    expect(item.affix!.value).toBe(affixValue(item.affix!.stat, 'rare', 5));
    expect(item.reforges).toBe(1);
    expect(reforgeItem(reload(c), uid).inventory[0]).toEqual(item);
    expect(reforgeItem(reload(once), uid).inventory[0]).toEqual(reforgeItem(once, uid).inventory[0]);
    expect(reforgeItem(once, uid).inventory[0]!.reforges).toBe(2);
  });
  it('fails without bones, on commons and before rank 3', () => {
    const c = withRare();
    expect(() => reforgeItem({ ...c, bones: 0 }, c.inventory[0]!.uid)).toThrow(/bones/);
    const common = smith(grantItem(newCompany('re'), SWORD, 'common'));
    expect(() => reforgeItem(common, common.inventory[0]!.uid)).toThrow(/Common/);
    expect(() => reforgeItem({ ...c, rank: 2 }, c.inventory[0]!.uid)).toThrow(/rank 3/);
  });
  it('salvages unlocked, unworn items for bones', () => {
    const c = withRare();
    const uid = c.inventory[0]!.uid;
    expect(salvageValue(c.inventory[0]!)).toBe(Math.round(10 * 2.2 ** 1.3 * 1.2));
    const out = salvageItem(c, uid);
    expect(out.inventory).toEqual([]);
    expect(out.bones).toBe(c.bones + salvageValue(c.inventory[0]!));
    expect(() => salvageItem({ ...c, inventory: c.inventory.map(i => ({ ...i, locked: true })) }, uid)).toThrow(/Unlock/);
    expect(() => salvageItem(equip(c, 'm:1', uid), uid)).toThrow(/Unequip/);
    expect(() => salvageItem(c, 'i:nope')).toThrow(/No such/);
  });
});

describe('bones on the board', () => {
  it('pays bonesPerAction per step', () => {
    expect([1, 2, 5, 10].map(bonesPerAction)).toEqual([2, 3, 5, 15]);
  });
  it('banks steps on every move and +1× on a trap hit, immediately', () => {
    let c = startRaid(newCompany('bones'), 1);
    // Every tile is a trap: the first move walks, then springs one.
    c = { ...c, dungeons: c.dungeons.map(d => ({ ...d, tiles: d.tiles.map((t, i) => (i === 0 ? t : { kind: 'trap' as const, trap: 'net' as const, level: 1 })) })) };
    c = rollDie(c);
    if (c.raid!.stage === 'fork') c = choosePath(c, c.raid!.fork!.options[0]!);
    const steps = c.raid!.log.filter(l => l.path).reduce((t, l) => t + l.path!.length, 0);
    expect(steps).toBeGreaterThan(0);
    expect(c.bones).toBe(steps * 2 + 2);
    expect(c.raid!.bones).toBe(c.bones);
  });
  it('adds 3× per battle and 5× per hero downed; the outcome reports the raid total', () => {
    let c = startRaid(strong(newCompany('battle')), 1);
    let before = 0, battles = 0, downed = 0;
    for (let i = 0; i < 400 && c.raid; i++) {
      const r = c.raid;
      if (r.stage === 'battle') {
        const alive = r.heroes.filter(h => h.hp > 0).length;
        before = c.bones;
        c = resolveRaidBattle(c);
        const after = c.raid ? c.raid.heroes.filter(h => h.hp > 0).length : 0;
        battles += 1; downed += alive - after;
        expect(c.bones - before).toBe(2 * (3 + 5 * (alive - after)));
      } else c = playOut(c, 1);
    }
    expect(battles).toBeGreaterThan(0);
    expect(c.lastOutcome!.bones).toBe(c.bones);
    expect(c.lastOutcome!.bones).toBeGreaterThanOrEqual(2 * (3 * battles + 5 * downed));
  });
  it('keeps the bones on a loss', () => {
    const lost = playOut(startEmpty(newCompany('lose')));
    expect(lost.lastOutcome!.won).toBe(false);
    expect(lost.bones).toBeGreaterThan(0);
    expect(lost.lastOutcome!.bones).toBe(lost.bones);
  });
});

describe('gems', () => {
  it('first clear pays 25 + 5n, a champion raid 10 more; replays pay none', () => {
    let c = strong(newCompany('gems'));
    for (let i = 0; i < partiesToClear(1); i++) {
      c = playOut(startRaid(c, 1));
      expect(c.lastOutcome!.won).toBe(true);
      if (i < partiesToClear(1) - 1) expect(c.lastOutcome!.gems).toBe(0);
    }
    expect(c.lastOutcome!.cleared).toBe(true);
    expect(c.lastOutcome!.gems).toBe(firstClearGems(1) + 10);
    expect(c.gems).toBe(40);
    c = playOut(startRaid(c, 1));
    expect(c.lastOutcome!.gems).toBe(0);
    expect(c.gems).toBe(40);
  });
  it('each promotion pays 20', () => {
    const c = { ...newCompany('p'), attributes: { might: 10, grit: 10, hustle: 10, luck: 10, sorcery: 10 }, counters: { ...newCompany('p').counters, raidsWon: 1 } };
    expect(promote(c).gems).toBe(20);
  });
  it('managers accrue 0.125 gems an hour, banked whole with the dust kept', () => {
    const base = newCompany('m', 0);
    // v1.0 readiness #1: a present player (lastActive), so the stretch pays full rate (away, it tapers: docs/44 §6).
    let c: CompanyState = { ...hireManager({ ...base, gold: 1e6, dungeons: base.dungeons.map(d => ({ ...d, cleared: true })) }, 1, 0), lastActive: 8 * H };
    expect(pendingIncome(c, dungeonOf(c, 1), 4 * H)).toMatchObject({ gems: 0, gemDust: 0.5 });
    c = claimIncome(c, 1, 4 * H, addXp);
    expect([c.gems, c.gemDust]).toEqual([0, 0.5]);
    expect(pendingIncome(c, dungeonOf(c, 1), 8 * H).gems).toBe(1);
    c = claimIncome(c, 1, 8 * H, addXp);
    expect([c.gems, c.gemDust]).toEqual([1, 0]);
  });
});

describe('supervisor levels', () => {
  const managed = (): CompanyState => {
    const base = newCompany('sup', 0);
    return { ...hireManager({ ...base, gold: 1e6, dungeons: base.dungeons.map(d => ({ ...d, cleared: true })) }, 1, 0), lastActive: 8 * H }; // v1.0: present (full rate)
  };
  // v1.0 readiness #1 (docs/44 §6): +25% a level up to Dungeon 4 as before; +15% past it (re-ruled with evidence).
  it('multiplier: +25% a level (+15% past D4) and double at every tenth level', () => {
    expect(managerMult(1)).toBe(1);
    expect(managerMult(2)).toBe(1.25);
    expect(managerMult(9)).toBe(3);
    expect(managerMult(10)).toBe(2 * (1 + 0.25 * 9));
    expect(managerMult(20)).toBe(4 * (1 + 0.25 * 19));
    expect(managerMult(10, 5)).toBeCloseTo(2 * (1 + 0.15 * 9), 9);
    expect(managerLevelCost(1, 1)).toBe(Math.round(managerCost(1) * 0.5));
    expect(managerLevelCost(3, 4)).toBe(Math.round(managerCost(3) * 0.5 * 1.32 ** 3));
    expect(soulsPerHour(1)).toBe(3);
    expect(soulsPerHour(2, 10)).toBeCloseTo(3 * 1.25 * managerMult(10));
  });
  it.skipIf(V2_ACTIVE)('levels up for gold and raises gold and souls per hour', () => {
    const c = managed();
    const at = (x: CompanyState) => pendingIncome(x, dungeonOf(x, 1), 8 * H);
    const up = levelUpManager(c, 1);
    expect(dungeonOf(up, 1).manager!.level).toBe(2);
    expect(up.gold).toBe(c.gold - managerLevelCost(1, 1));
    expect(at(up).souls).toBe(Math.floor(3 * 1.25 * 8));
    expect(at(up).gold).toBeGreaterThan(at(c).gold * 1.24);
    let ten = c;
    for (let i = 0; i < 9; i++) ten = levelUpManager(ten, 1);
    expect(dungeonOf(ten, 1).manager!.level).toBe(10);
    expect(at(ten).souls).toBe(Math.floor(3 * managerMult(10) * 8));
  });
  // Economy v2 twin (lead ruling 2026-12-26, Q2 20261226-claude-v1-q2-032): E8's away floor (awayPay.ts, Q1-025) lifts a
  // paying supervisor's gold to a share of the frontier's raid pay, so today's exact gold no longer holds under v2.
  it('levels up for gold and raises souls per hour; under economy v2 gold never falls on a level up', () => {
    ECON_V2.enabled = true;
    try {
      const c = managed();
      const at = (x: CompanyState) => pendingIncome(x, dungeonOf(x, 1), 8 * H);
      const up = levelUpManager(c, 1);
      expect(dungeonOf(up, 1).manager!.level).toBe(2);
      expect(up.gold).toBe(c.gold - managerLevelCost(1, 1));
      expect(at(up).souls).toBe(Math.floor(3 * 1.25 * 8)); // the floor is gold only
      expect(at(up).gold).toBeGreaterThanOrEqual(at(c).gold);
      expect(at(c).gold).toBeGreaterThan(0);
    } finally { resetEconV2Override(); }
  });
  it('needs a manager and enough gold', () => {
    expect(() => levelUpManager(newCompany('x'), 1)).toThrow(/manager/);
    expect(() => levelUpManager({ ...managed(), gold: 0 }, 1)).toThrow(/gold/);
  });
});

describe('restaffing mid-raid (design §14)', () => {
  const raid = () => {
    const c = startRaid(newCompany('staff'), 1);
    return { c, room: Number(Object.keys(dungeonOf(c, 1).rooms)[0]) };
  };
  it('allows stations in the raided dungeon between rolls', () => {
    const { c, room } = raid();
    const moved = station(c, 1, { kind: 'room', tile: room }, ['m:1']);
    expect(postOf(moved, 'm:1')).toEqual({ n: 1, post: { kind: 'room', tile: room } });
  });
  it('locks stations during a fight', () => {
    const { c, room } = raid();
    const fighting = { ...c, raid: { ...c.raid!, stage: 'battle' as const } };
    expect(() => station(fighting, 1, { kind: 'room', tile: room }, ['m:1'])).toThrow(/during a fight/);
  });
  it('a knocked-out monster stays knocked out wherever it moves', () => {
    const { c, room } = raid();
    const ko = { ...c, raid: { ...c.raid!, monsterHp: { 'm:1': 0 } } };
    const moved = station(ko, 1, { kind: 'room', tile: room }, ['m:1']);
    expect(moved.raid!.monsterHp['m:1']).toBe(0);
  });
});

describe('saves', () => {
  it('old saves without the new fields repair to zeros', () => {
    const c = newCompany('old');
    const { bones: _b, gems: _g, gemDust: _d, chestPity: _p, chestsOpened: _o, seen: _s, ...old } = c;
    const loaded = decodeSave(encodeSave(old as CompanyState));
    expect([loaded.bones, loaded.gems, loaded.gemDust, loaded.chestPity, loaded.chestsOpened]).toEqual([0, 0, 0, 0, 0]);
    expect(loaded.seen).toEqual([]);
  });
  it('keeps the new fields and affixes, and drops broken ones', () => {
    const c: CompanyState = { ...newCompany('keep'), bones: 12, gems: 7, gemDust: 0.25, chestPity: 3, chestsOpened: 4, seen: ['forge'],
      inventory: [{ uid: 'i:1', defId: SWORD, rarity: 'rare', level: 1, affix: { stat: 'hp', value: 26.4 }, reforges: 2 },
        { uid: 'i:2', defId: SWORD, rarity: 'rare', level: 1, affix: { stat: 'nope' as 'hp', value: 1 } }] };
    const loaded = reload(c);
    expect([loaded.bones, loaded.gems, loaded.gemDust, loaded.chestPity, loaded.chestsOpened, loaded.seen]).toEqual([12, 7, 0.25, 3, 4, ['forge']]);
    expect(loaded.inventory[0]).toEqual(c.inventory[0]);
    expect(loaded.inventory[1]!.affix).toBeUndefined();
  });
});
