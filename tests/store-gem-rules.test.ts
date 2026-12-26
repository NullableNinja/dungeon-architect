// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { newCompany } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { featureOn, setFeature } from '../src/v04/engine/features';
import { CHESTS, chestPrice, openChest } from '../src/v04/engine/treasury';
import { hireContract, mythicContract } from '../src/v04/engine/roster';
import { pendingIncome } from '../src/v04/engine/dungeon';
import { awaySummary } from '../src/v04/engine/away';
import { GEMS_PER_MANAGER_HOUR, raidPot } from '../src/v04/engine/data05';
import { CONTRACT, MYTHIC_CONTRACT } from '../src/v04/engine/data07';
import { RARITY_IDS } from '../src/v04/engine/types';
import { STORE_PRICES, contractTerms, dropCap, gemDustPerManagerHour } from '../src/v04/engine/store/gemRules';
import { frontierRaidGold, frontierSoulsPerWin } from '../src/v04/engine/store/frontier';
import { guardStore, migrateStore, repairStore } from '../src/v04/engine/store/state';
import { gearGradeCap } from '../src/v04/engine/caps';

const golden = (name: string) => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8') as string);
/** A company whose frontier is dungeon `n` (dungeon records cloned from its first). */
function atFrontier(c: CompanyState, n: number): CompanyState {
  const base = c.dungeons[0]!;
  return { ...c, dungeons: Array.from({ length: n }, (_, k) => ({ ...base, n: k + 1 })) };
}
/** Funded far past any price in either economy (economy v2's chest prices reach 1e38 gold at D13: Q2). */
const rich = (c: CompanyState): CompanyState => ({ ...c, gold: 1e300, souls: 1e300, gems: 1e6 });

afterEach(() => setFeature('store', null));

describe('E5 store switch', () => {
  it('is off by default, and null restores it', () => {
    expect(featureOn('store')).toBe(false);
    setFeature('store', true);
    expect(featureOn('store')).toBe(true);
    setFeature('store', null);
    expect(featureOn('store')).toBe(false);
  });
});

describe('E5 switch off: v0.31 rules unchanged', () => {
  it('chests in gems at 40 / 120, contracts 150 / 600 gems, dust 0.125, no cap', () => {
    const c = golden('20h');
    expect(CHESTS.map(x => x.currency)).toEqual(['gold', 'gems', 'gems']);
    expect(chestPrice(c, 'rare')).toBe(40);
    expect(chestPrice(c, 'legendary')).toBe(120);
    expect(contractTerms(c, 'legendary')).toMatchObject({ currency: 'gems', price: CONTRACT.gems, open: true });
    expect(contractTerms(c, 'mythic')).toMatchObject({ currency: 'gems', price: MYTHIC_CONTRACT.gems, open: true });
    expect(gemDustPerManagerHour()).toBe(GEMS_PER_MANAGER_HOUR);
    expect(dropCap(c)).toBeNull();
  });
  it('a Hiring Contract still takes 150 gems', () => {
    const c = { ...golden('20h'), gems: 200 };
    const after = hireContract(c);
    expect(after.gems).toBe(50);
    expect(after.souls).toBe(c.souls);
  });
  it('guardStore with the switch off only repairs (golden saves load unchanged)', () => {
    for (const name of ['fresh', '3h', '20h']) {
      const c = golden(name);
      expect(guardStore(c, false)).toEqual(c);
    }
  });
});

describe('E5 switch on: gems never buy a random reward (T2)', () => {
  it('the Rare and Legendary Chests cost 20 and 60 frontier raids of gold', () => {
    setFeature('store', true);
    for (const n of [1, 4, 9, 13]) {
      const c = atFrontier(golden('20h'), n);
      expect(CHESTS.map(x => x.currency)).toEqual(['gold', 'gold', 'gold']);
      expect(chestPrice(c, 'rare')).toBe(20 * raidPot(n, 1, false));
      expect(chestPrice(c, 'legendary')).toBe(60 * raidPot(n, 1, false));
      expect(frontierRaidGold(n)).toBe(raidPot(n, 1, false));
    }
  });
  it('opening a Rare Chest takes gold, not gems', () => {
    setFeature('store', true);
    const c = { ...golden('20h'), gems: 0, inventory: [] };
    const price = chestPrice(c, 'rare');
    const { company } = openChest({ ...c, gold: price }, 'rare');
    expect(company.gold).toBe(0);
    expect(company.gems).toBe(0);
    // Half the price, not price − 1: under economy v2 the price passes 2^53, where price − 1 rounds back to price (Q2).
    expect(() => openChest({ ...c, gold: price / 2, gems: 1e6 }, 'rare')).toThrow(/gold/);
  });
  it('Hiring and Mythic Contracts cost 150× and 600× the frontier souls per win; Mythic only from D11', () => {
    setFeature('store', true);
    const d5 = atFrontier(golden('20h'), 5), d11 = atFrontier(golden('20h'), 11);
    expect(contractTerms(d5, 'legendary')).toMatchObject({ currency: 'souls', price: 150 * frontierSoulsPerWin(5), open: true });
    expect(contractTerms(d5, 'mythic')).toMatchObject({ currency: 'souls', price: 600 * frontierSoulsPerWin(5), open: false });
    expect(contractTerms(d11, 'mythic')).toMatchObject({ currency: 'souls', price: 600 * frontierSoulsPerWin(11), open: true });
    expect(() => mythicContract(rich(d5))).toThrow(/Dungeon 11/);
    const hired = hireContract({ ...d5, souls: 150 * frontierSoulsPerWin(5), gems: 999 });
    expect(hired.souls).toBe(0);
    expect(hired.gems).toBe(999);
    expect(() => hireContract({ ...d5, souls: 0, gems: 1e6 })).toThrow(/souls/);
    const mythic = mythicContract(rich(d11));
    expect(mythic.monsters.at(-1)!.rarity).toBe('mythic');
    expect(mythic.gems).toBe(1e6);
  });
  it('no gem price is left on a random sink', () => {
    setFeature('store', true);
    const c = rich(atFrontier(golden('20h'), 12));
    for (const chest of CHESTS) expect(chest.currency).not.toBe('gems');
    for (const kind of ['legendary', 'mythic'] as const) expect(contractTerms(c, kind).currency).not.toBe('gems');
    const before = c.gems;
    let x = c;
    for (const id of ['supply', 'rare', 'legendary'] as const) x = openChest(x, id).company;
    x = mythicContract(hireContract(x));
    expect(x.gems).toBe(before);
  });
});

describe('E5 switch on: drops capped at the frontier grade', () => {
  it('chest gear never passes Legendary before D11 and never reaches Absurd', () => {
    setFeature('store', true);
    let c = rich(atFrontier(golden('20h'), 6));
    expect(dropCap(c)).toBe('legendary');
    const seen = new Set<string>();
    for (let k = 0; k < 120; k++) {
      const r = openChest(c, 'legendary');
      c = { ...r.company, inventory: [] };
      r.items.forEach(i => seen.add(i.rarity));
    }
    expect(seen.has('mythic')).toBe(false);
    expect(seen.has('absurd')).toBe(false);
    expect(seen.has('legendary')).toBe(true); // the pity still pays
    expect(dropCap(atFrontier(c, 11))).toBe('mythic');
  });
  it('with the switch off the same seeded chest is byte-for-byte today’s', () => {
    const c = rich(golden('20h'));
    const off = openChest(c, 'legendary').items.map(i => [i.defId, i.rarity]);
    setFeature('store', true);
    const on = openChest(c, 'legendary').items.map(i => [i.defId, i.rarity]);
    // Same seed, same defs; rarities may only drop to the cap.
    expect(on.map(x => x[0])).toEqual(off.map(x => x[0]));
    for (const [, r] of on) expect(RARITY_IDS.indexOf(r as never)).toBeLessThanOrEqual(RARITY_IDS.indexOf('legendary'));
  });
});

describe('E5 drop cap with E8 caps (E8 is the grade authority)', () => {
  afterEach(() => setFeature('caps', null));
  it('caps on: the chest cap is E8\u2019s gear grade, never above Mythic; caps off: the placeholder', () => {
    setFeature('store', true);
    setFeature('caps', true);
    for (const n of [1, 3, 5, 7, 9, 11, 13]) {
      const c = atFrontier(golden('20h'), n);
      const e8 = gearGradeCap(c)!;
      expect(e8, `D${n}`).toBeDefined();
      expect(dropCap(c), `D${n}`).toBe(RARITY_IDS.indexOf(e8) > RARITY_IDS.indexOf('mythic') ? 'mythic' : e8);
    }
    setFeature('caps', false);
    expect(dropCap(atFrontier(golden('20h'), 5))).toBe('legendary');
    expect(dropCap(atFrontier(golden('20h'), 11))).toBe('mythic');
  });
});

describe('E5 switch on: gem dust is 0, with a fair migration', () => {
  it('supervisors accrue no gem dust', () => {
    setFeature('store', true);
    const c = golden('20h');
    const now = Math.max(...c.dungeons.map(d => d.lastClaim)) + 8 * 3_600_000;
    for (const d of c.dungeons) expect(pendingIncome(c, d, now).gemDust).toBe(0);
    expect(awaySummary(migrateStore(c), now).gems).toBe(0);
    setFeature('store', false);
    expect(c.dungeons.some(d => pendingIncome(c, d, now).gemDust > 0)).toBe(true);
  });
  it('keeps every gem held and rounds held dust up to a whole gem, once', () => {
    const c = { ...newCompany('e5-mig'), gems: 17, gemDust: 0.4 };
    const m = migrateStore(c);
    expect(m.gems).toBe(18);
    expect(m.gemDust).toBe(0);
    expect(m.store).toEqual({ v: 1, migration: { gemsKept: 17, dustGems: 1 } });
    expect(migrateStore(m)).toBe(m);
    // A slice made by the season pass alone still migrates, and keeps its seasons.
    const seasonOnly = migrateStore({ ...c, store: { v: 1, seasons: { s1: { merit: 40, claimed: { payroll: 0, executive: 0 } } } } });
    expect(seasonOnly.gems).toBe(18);
    expect(seasonOnly.store!.seasons!.s1!.merit).toBe(40);
    const none = migrateStore({ ...c, gemDust: 0 });
    expect(none.gems).toBe(17);
    expect(none.store!.migration!.dustGems).toBe(0);
  });
  it('every golden save migrates without losing a gem', () => {
    for (const name of ['fresh', '0.5h', '1h', '3h', '8h', '20h', 'v022-40h']) {
      const c = golden(name), m = guardStore(c, true);
      expect(m.gems, name).toBe(c.gems + (c.gemDust > 0 ? 1 : 0));
      expect(m.gemDust).toBe(0);
      expect(guardStore(m, true)).toEqual(m);
    }
  });
  it('repairs a bad slice to absent', () => {
    expect(repairStore(undefined)).toBeUndefined();
    expect(repairStore({ v: 9 })).toBeUndefined();
    expect(repairStore([])).toBeUndefined();
    expect(repairStore({ v: 1, migration: { gemsKept: -3, dustGems: 7 } })).toEqual({ v: 1, migration: { gemsKept: 0, dustGems: 1 } });
    expect(repairStore({ v: 1 })).toEqual({ v: 1 });
  });
  it('prices are the doc 73 §9 numbers', () => {
    expect(STORE_PRICES).toMatchObject({ rareChestRaids: 20, legendaryChestRaids: 60, hiringContractWins: 150, mythicContractWins: 600, mythicFromDungeon: 11 });
  });
});
