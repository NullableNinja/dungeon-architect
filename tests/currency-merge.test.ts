// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readdirSync, readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import {
  CURRENCY_IDS, applyCurrencyMerge, bonesHeld, currencyLabel, currencyMigrationNote, earnBones, formatAmount, formatNumber,
  mergedPrice, migrateCurrencies, payBones, walletOf,
} from '../src/v04/engine/currency';
import { FEATURES, featureOn, setFeature } from '../src/v04/engine/features';
import { carriedLevel, levelItem, levelItemCost } from '../src/v04/engine/actions';
import { RARITY_IDS } from '../src/v04/engine/types';
import { bulkSalvage, reforgeCost, reforgeItem, salvageItem, salvageValue } from '../src/v04/engine/forge';
import { auditEntryFee, startAudit } from '../src/v04/engine/audit';
import { clockOut } from '../src/v04/engine/projects';
import { pendingIncome, stationedIn } from '../src/v04/engine/dungeon';
import { decodeSave } from '../src/v04/engine/save';
import { earnWalletRedTape, repairWalletRedTape, spendWalletRedTape, walletRedTape } from '../src/v04/engine/redTape';
import { playRaid } from '../src/v04/engine/simulate';

const DIRECTORY = 'tests/fixtures/saves';
const FIXTURES = (readdirSync(DIRECTORY) as string[]).filter(name => name.endsWith('.json')).sort();
const text = (name: string) => readFileSync(`${DIRECTORY}/${name}`, 'utf8') as string;
/** A golden save as the shipped game loads it, or migrated by the pure function (the load hook is tested in currency-merge-load). */
const load = (name: string, merged: boolean): CompanyState => {
  const was = featureOn('currencyMerge');
  setFeature('currencyMerge', false);
  try { const c = decodeSave(text(name)); return merged ? migrateCurrencies(c) : c; } finally { setFeature('currencyMerge', was); }
};
const withMerge = <T,>(fn: () => T): T => {
  const was = featureOn('currencyMerge');
  setFeature('currencyMerge', true);
  try { return fn(); } finally { setFeature('currencyMerge', was); }
};
const smith = (c: CompanyState): CompanyState => ({ ...c, rank: Math.max(c.rank, 3) });

// Each test starts with the merge off, whatever the run forces (Q2's ship config turns it on), and flips it itself.
beforeEach(() => { setFeature('currencyMerge', false); });
afterEach(() => { setFeature('currencyMerge', null); });

describe('E9 currency merge: the switch', () => {
  it('is off by default', () => {
    expect(FEATURES.currencyMerge).toBe(false);
  });
  it('with the switch off, the load hook is the identity on every golden save', () => {
    for (const name of FIXTURES) {
      const c = load(name, false);
      expect(applyCurrencyMerge(c), name).toBe(c);
    }
  });
  it('with the switch off, earns and spends of bones are the shipped rule', () => {
    const c = load('3h.json', false);
    expect(earnBones(c, 10).bones).toBe(c.bones + 10);
    expect(earnBones(c, 10).gold).toBe(c.gold);
    expect(payBones(c, 10).bones).toBe(c.bones - 10);
    expect(bonesHeld(c)).toBe(c.bones);
    expect(mergedPrice({ gold: 3, bones: 4 })).toEqual({ gold: 3, bones: 4 });
  });
});

describe('E9 currency merge: the save migration on every golden save', () => {
  for (const name of FIXTURES) {
    it(`${name}: gold + bones, nothing else moves (gem dust is E5's), idempotent`, () => {
      const before = load(name, false);
      const after = migrateCurrencies(before);
      const note = currencyMigrationNote(before);
      expect(after.gold).toBe(before.gold + before.bones);
      expect(after.bones).toBe(0);
      expect(after.gems).toBe(before.gems);
      expect(after.gemDust).toBe(before.gemDust);
      expect(note.bonesToGold).toBe(before.bones);
      // Nobody loses value: gold + bones (at 1:1) and gems + dust never fall.
      expect(after.gold + after.bones).toBeGreaterThanOrEqual(before.gold + before.bones);
      // Every other field is untouched.
      const strip = ({ gold: _g, bones: _b, ...rest }: CompanyState) => rest;
      expect(strip(after)).toEqual(strip(before));
      expect(migrateCurrencies(after)).toBe(after);
      const loaded = after;
      // The wallet shows five currencies; gold already holds the bones.
      expect(withMerge(() => Object.keys(walletOf(loaded)))).toEqual([...CURRENCY_IDS]);
      expect(withMerge(() => walletOf(loaded).gold)).toBe(before.gold + before.bones);
    });
  }
  it('every gear upgrade affordable before the merge is affordable after it', () => {
    let checked = 0;
    for (const name of FIXTURES) {
      const before = load(name, false);
      const after = load(name, true);
      for (const item of before.inventory) {
        const old = levelItemCost(item);
        const merged = withMerge(() => levelItemCost(item));
        expect(merged.bones).toBe(0);
        expect(merged.gold).toBe(old.gold + old.bones);
        if (before.gold >= old.gold && before.bones >= old.bones) { expect(after.gold).toBeGreaterThanOrEqual(merged.gold); checked++; }
      }
    }
    expect(checked).toBeGreaterThan(100);
  });
});

describe('E9 currency merge: engine earns and spends move to gold', () => {
  it('a Forge upgrade costs gold only (gold + bones at 1:1)', () => {
    const c = load('3h.json', true);
    const item = c.inventory.find(i => i.level < 100)!;
    const price = withMerge(() => levelItemCost(item));
    const next = withMerge(() => levelItem(c, item.uid));
    expect(next.gold).toBe(c.gold - price.gold);
    expect(next.bones).toBe(0);
  });
  it('the same upgrade with the switch off spends both, as shipped', () => {
    const c = load('3h.json', false);
    const item = c.inventory.find(i => i.level < 100)!;
    const price = levelItemCost(item);
    const next = levelItem(c, item.uid);
    expect(next.gold).toBe(c.gold - price.gold);
    expect(next.bones).toBe(c.bones - price.bones);
  });
  it('a merge carries the same level with the switch on (X-09 re-prices by the shipped gold part)', () => {
    for (let i = 0; i + 1 < RARITY_IDS.length; i++) for (const level of [1, 10, 50, 100]) {
      const off = carriedLevel(level, RARITY_IDS[i]!, RARITY_IDS[i + 1]!);
      expect(withMerge(() => carriedLevel(level, RARITY_IDS[i]!, RARITY_IDS[i + 1]!))).toBe(off);
    }
  });
  it('salvage pays gold; reforge charges gold', () => {
    const c = smith(load('20h.json', true));
    const worn = new Set(c.monsters.flatMap(m => Object.values(m.gear)));
    const spare = c.inventory.find(i => !worn.has(i.uid) && !i.locked && c.audit?.item !== i.uid)!;
    const salvaged = withMerge(() => salvageItem(c, spare.uid));
    expect(salvaged.gold).toBe(c.gold + salvageValue(spare));
    expect(salvaged.bones).toBe(0);
    const bulk = withMerge(() => bulkSalvage(c, 'common'));
    expect(bulk.company.gold).toBe(c.gold + bulk.bones);
    const rare = c.inventory.find(i => i.rarity !== 'common')!;
    const reforged = withMerge(() => reforgeItem(c, rare.uid));
    expect(reforged.gold).toBe(c.gold - reforgeCost(rare));
    expect(reforged.bones).toBe(0);
  });
  it('the Item Audit fee is paid in gold', () => {
    const c = load('0.5h.json', true);
    const item = c.inventory[0]!;
    const crew = [c.monsters[0]!.uid];
    const next = withMerge(() => startAudit({ ...c, audit: null, raid: null }, item.uid, crew));
    expect(next.gold).toBe(c.gold - auditEntryFee(item));
    expect(next.bones).toBe(0);
  });
  it('a raid banks its bones as gold', () => {
    const c = load('3h.json', true);
    const n = c.dungeons.filter(d => stationedIn(d).length).at(-1)!.n;
    const off = playRaid(load('3h.json', false), n, undefined, 'smart');
    const on = withMerge(() => playRaid(c, n, undefined, 'smart'));
    expect(on.company.bones).toBe(0);
    // Same seed, same raid (the rng never moves): before theft, the gold difference is exactly the bones the shipped
    // raid banked. Theft takes 15% of gold held (capped at one pot), so on a loss the merged purse can lose more: the
    // one delta of the fold, reported to Q2.
    expect(on.won).toBe(off.won);
    const bonesBanked = off.company.bones - load('3h.json', false).bones;
    expect(bonesBanked).toBeGreaterThan(0);
    const stolen = (x: CompanyState) => x.lastOutcome?.stolenGold ?? 0;
    expect(on.company.lastOutcome?.gold).toBe(off.company.lastOutcome?.gold);
    expect(on.company.gold - c.gold + stolen(on.company)).toBe(off.company.gold - load('3h.json', false).gold + stolen(off.company) + bonesBanked);
  });
  it("Overtime's bank of bones pays gold on clock-out", () => {
    const c = load('20h.json', true);
    const run = { run: 1, seed: 'x', n: 1, floor: 3, crewHp: {}, crew: [], bank: { souls: 5, bones: 40, crates: 0 } };
    const shifted = { ...c, projects: { ...(c.projects ?? {}), overtime: run } } as CompanyState;
    const out = withMerge(() => clockOut(shifted));
    expect(out.gold).toBe(c.gold + 40);
    expect(out.souls).toBe(c.souls + 5);
    expect(out.bones).toBe(0);
  });
  it('leaves gem dust alone (E5 owns it): supervisors accrue the same with the merge on', () => {
    const c = load('20h.json', true);
    const d = c.dungeons.find(x => x.manager)!;
    const later = d.lastClaim + 3 * 3_600_000;
    const on = withMerge(() => pendingIncome(c, d, later));
    const off = pendingIncome(load('20h.json', false), d, later);
    expect(on.gemDust).toBe(off.gemDust);
    expect(on.gold).toBe(off.gold);
  });
});

describe('E9 currency merge: words and numbers', () => {
  it('names the five currencies, and never says bones with the merge on', () => {
    expect(CURRENCY_IDS.map(id => currencyLabel(id))).toEqual(['Gold', 'Souls', 'Red Tape', 'Partners', 'Gems']);
    expect(currencyLabel('souls', { n: 1, lower: true })).toBe('soul');
    expect(currencyLabel('shares')).toBe('Partners');
    expect(currencyLabel('bones')).toBe('Bones');
    withMerge(() => {
      expect(currencyLabel('bones')).toBe('Gold');
      expect(formatAmount('bones', 384, { delta: true })).toBe('+384 gold');
      for (const id of ['bones', ...CURRENCY_IDS] as const) expect(formatAmount(id, 12_345).toLowerCase()).not.toMatch(/bone/);
    });
  });
  it('formats numbers by LANGUAGE §3 N1–N3 on abbreviate', () => {
    expect(formatNumber(244)).toBe('244');
    expect(formatNumber(7834)).toBe('7,834');
    expect(formatNumber(9999)).toBe('9,999');
    expect(formatNumber(10_400)).toBe('10.4K');
    expect(formatNumber(3_400_000)).toBe('3.4M');
    expect(formatNumber(1.234e15)).toBe('1.23Qa');
    expect(formatNumber(1.5e36)).toBe('1.50aa');
    expect(formatNumber(1e223)).toBe('10.0ck');
    expect(formatNumber(-2.5e16)).toBe('−25.0Qa');
    expect(formatAmount('gold', 628_000, { delta: true })).toBe('+628.0K gold');
    expect(formatAmount('gold', -1200, { delta: true })).toBe('−1,200 gold');
    expect(formatAmount('souls', 1)).toBe('1 soul');
    expect(formatAmount('redTape', 3)).toBe('3 Red Tape');
  });
});

describe('E9 currency merge: Red Tape in the wallet', () => {
  it('earns, spends and repairs as a whole number; absent stays absent', () => {
    const c = load('fresh.json', false);
    expect(walletRedTape(c)).toBe(0);
    const earned = earnWalletRedTape(c, 20);
    expect(earned.redTape).toBe(20);
    expect(spendWalletRedTape(earned, 4)?.redTape).toBe(16);
    expect(spendWalletRedTape(earned, 21)).toBeNull();
    expect(earnWalletRedTape(c, 0)).toBe(c);
    expect(repairWalletRedTape(undefined)).toBeUndefined();
    expect(repairWalletRedTape(-3)).toBe(0);
    expect(repairWalletRedTape(2.7)).toBe(2);
    expect(repairWalletRedTape('x')).toBe(0);
  });
});
