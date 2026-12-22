import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { autoEquip, itemScore } from '../src/v04/engine/equip';
import { CONTENT } from '../src/v04/engine/content';
import { station } from '../src/v04/engine/dungeon';
import { finishRaid, startRaid } from '../src/v04/engine/raid';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import type { ItemInstance } from '../src/v04/engine/types';

const def = (slot: string, profile: string) => CONTENT.gear.find(g => g.slot === slot && g.statProfile === profile)!;
const item = (uid: string, slot: string, profile: string, rarity: ItemInstance['rarity'] = 'common', level = 1): ItemInstance => ({ uid, defId: def(slot, profile).id, rarity, level });

/** m:1 guards a minion room, m:2 and m:3 the Dungeon Heart. */
function company(): CompanyState {
  let c = newCompany('equip');
  const room = Number(Object.keys(c.dungeons[0]!.rooms)[0]);
  c = station(c, 1, { kind: 'boss', gate: 'final' }, ['m:2', 'm:3']);
  c = station(c, 1, { kind: 'room', tile: room }, ['m:1']);
  return c;
}

describe('auto-equip', () => {
  it('gives the best weapon to the Dungeon Heart before a minion room', () => {
    const c = { ...company(), inventory: [item('i:1', 'weapon', 'ATK', 'legendary', 10), item('i:2', 'weapon', 'ATK', 'common', 1)] };
    const { company: out, changes } = autoEquip(c);
    const heart = out.monsters.filter(m => m.uid === 'm:2' || m.uid === 'm:3');
    expect(heart.some(m => m.gear.weapon === 'i:1')).toBe(true);
    expect(out.monsters.find(m => m.uid === 'm:1')!.gear.weapon).not.toBe('i:1');
    expect(changes.length).toBeGreaterThan(0);
  });
  it('never touches a pinned "keep my loadout" monster or its gear', () => {
    const base = company();
    const c: CompanyState = { ...base, inventory: [item('i:1', 'weapon', 'ATK', 'mythic', 50), item('i:2', 'weapon', 'ATK', 'common', 1)],
      monsters: base.monsters.map(m => (m.uid === 'm:1' ? { ...m, keepLoadout: true, gear: { weapon: 'i:1' } } : m)) };
    const { company: out } = autoEquip(c);
    expect(out.monsters.find(m => m.uid === 'm:1')!.gear).toEqual({ weapon: 'i:1' });
    expect(out.monsters.filter(m => m.uid !== 'm:1').some(m => m.gear.weapon === 'i:1')).toBe(false);
  });
  it('keeps gold-find gear on raided-dungeon staff when it is their best trinket', () => {
    const c = { ...company(), inventory: [item('i:9', 'trinket', 'GOLDFIND', 'legendary', 20)] };
    const { company: out } = autoEquip(c);
    expect(out.monsters.some(m => m.gear.trinket === 'i:9')).toBe(true);
    const m = out.monsters.find(x => x.gear.trinket === 'i:9')!;
    expect(itemScore(out, m, 'i:9', true)).toBeGreaterThan(itemScore(out, m, 'i:9', false));
  });
  it('is paused during a raid', () => {
    expect(() => autoEquip(startRaid(company(), 1))).toThrow(/paused while a raid/);
  });
  it('old saves get auto-equip on', () => {
    const c = company();
    const { prefs: _p, ...old } = c as CompanyState & { prefs?: unknown };
    expect(decodeSave(encodeSave(old as CompanyState)).prefs.autoEquip).toBe(true);
  });
  it('a won raid equips the loot automatically and reports how many items were issued', () => {
    const c = startRaid(company(), 1);
    const out = finishRaid({ ...c, raid: { ...c.raid!, heroes: c.raid!.heroes.map(h => ({ ...h, hp: 0 })) } }, true);
    expect(out.lastOutcome!.won).toBe(true);
    expect(out.lastOutcome!.issued).toBeGreaterThan(0);
    const worn = new Set(out.monsters.flatMap(m => Object.values(m.gear)));
    expect(out.inventory.some(i => worn.has(i.uid))).toBe(true);
    const off = finishRaid({ ...c, prefs: { autoEquip: false }, raid: { ...c.raid!, heroes: c.raid!.heroes.map(h => ({ ...h, hp: 0 })) } }, true);
    expect(off.lastOutcome!.issued ?? 0).toBe(0);
  });
});

describe('review fixes', () => {
  it('C1: auto-equip settles — a second pass changes nothing', async () => {
    const { hire } = await import('../src/v04/engine/actions');
    let c: CompanyState = { ...company(), gold: 1e9 };
    for (let i = 0; i < 6; i++) c = hire(c, 0);
    const kinds: [string, string][] = [['weapon', 'ATK'], ['weapon', 'CRIT'], ['weapon', 'CRITDMG'], ['armor', 'DEF'], ['armor', 'HP'], ['trinket', 'GOLDFIND'], ['trinket', 'DODGE']];
    const inv: ItemInstance[] = [];
    kinds.forEach(([slot, prof], k) => { if (CONTENT.gear.some(g => g.slot === slot && g.statProfile === prof)) for (let i = 0; i < 4; i++) inv.push(item(`i:${k}${i}`, slot, prof, (['common', 'rare', 'epic', 'legendary'] as const)[i], 1 + i * 7)); });
    c = { ...c, inventory: inv };
    const first = autoEquip(c);
    const second = autoEquip(first.company);
    expect(second.changes).toEqual([]);
  });
});

it('I1: the Gear badge uses a cheap check — lit only when a free item fits an empty slot', async () => {
  const { gearBadge } = await import('../src/v04/engine/equip');
  const c = company();
  expect(gearBadge(c)).toBe(false);
  const withItem = { ...c, inventory: [item('i:5', 'weapon', 'ATK')] };
  expect(gearBadge(withItem)).toBe(true);
  expect(gearBadge(autoEquip(withItem).company)).toBe(false);
});
