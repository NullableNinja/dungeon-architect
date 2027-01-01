import { createRng } from '../../engine/rng';
import { RARITY_COST, RARITY_MULT, UNLOCKS } from './data';
import { gearDef } from './content';
import { gearStats } from './economy';
import { itemValue, mergeCandidates, mergeItems } from './actions';
import type { CompanyState } from './company';
import { bonesHeld, currencyLabel, earnBones, payBones } from './currency'; // v1.0 E9 currency merge
import { capFor } from './caps'; // v1 E8 caps
import { RARITY_IDS, SUBS, type Affix, type ItemInstance, type Rarity, type Slot, type SubId } from './types';

/**
 * v0.6 Forge (design §17.3): bones-priced upgrades, auto-merge, affixes, reforge and salvage.
 * Every random roll is seeded (company seed + item uid + counter), so a reload never re-rolls.
 */
const fail = (message: string): never => { throw new Error(message); };
const requireSmith = (c: CompanyState) => { if (c.rank < UNLOCKS.blacksmith) fail(`The Blacksmith opens at rank ${UNLOCKS.blacksmith} (Manager).`); };
const levelScale = (level: number) => 1 + 0.05 * (level - 1);
const wornBy = (c: CompanyState, uid: string) => c.monsters.some(m => Object.values(m.gear).includes(uid));

// ---------- upgrade ----------
/** Bones to raise an item from `level` to `level + 1` (the gold price is half the v0.5 price on top). */
export const bonesLevelCost = (level: number, rarity: Rarity) => Math.round(3 * 1.06 ** (level - 1) * RARITY_COST[rarity]);

// ---------- affixes ----------
export const AFFIX_BASE: Record<SubId, number> = { atk: 3, def: 3, hp: 12, mag: 3, res: 3, spd: 1.5, crit: 1, critdmg: 3, dodge: 0.6, goldfind: 2 };
/** An affix line's value for an item of this rarity and level. */
export const affixValue = (stat: SubId, rarity: Rarity, level: number) => Math.round(AFFIX_BASE[stat] * RARITY_MULT[rarity] * levelScale(level) * 100) / 100;
/** Chance (0–1) that a fresh item of this rarity rolls an affix: common never, uncommon 50%, rare and above always. */
export const affixChance = (rarity: Rarity) => (rarity === 'common' ? 0 : rarity === 'uncommon' ? 0.5 : 1);

/** Roll the affix for a new drop or chest item; `undefined` when it rolls none. Deterministic per seed. */
export function rollAffix(seed: string, rarity: Rarity, level: number): Affix | undefined {
  const rng = createRng(seed, 'v06-affix');
  if (rng.nextFloat() >= affixChance(rarity)) return undefined;
  const stat = SUBS[Math.floor(rng.nextFloat() * SUBS.length)]!;
  return { stat, value: affixValue(stat, rarity, level) };
}
/** The item with its affix value brought in line with its current rarity and level (after an upgrade or merge). */
export function rescaleAffix(item: ItemInstance): ItemInstance {
  return item.affix ? { ...item, affix: { stat: item.affix.stat, value: affixValue(item.affix.stat, item.rarity, item.level) } } : item;
}
/** v0.7 Item Audits: the level an item's stats use — its level plus its audit mastery (mastery is uncapped). */
export const effectiveLevel = (item: Pick<ItemInstance, 'level' | 'mastery'>) => item.level + Math.max(0, item.mastery ?? 0);
/**
 * Flat stats an item grants: its gear profile plus its affix, both at the effective level (level + mastery).
 * Used by monster stats, auto-equip scores and the UI.
 */
export function itemStats(item: Pick<ItemInstance, 'defId' | 'rarity' | 'level' | 'affix' | 'mastery'>, slotHint?: Slot): Partial<Record<SubId, number>> {
  const level = effectiveLevel(item);
  const out = gearStats(gearDef(item.defId, slotHint).statProfile, item.rarity, level);
  // The stored affix value follows `level`; mastery scales it on by the same per-level growth.
  if (item.affix && Number.isFinite(item.affix.value)) out[item.affix.stat] = (out[item.affix.stat] ?? 0) + item.affix.value * levelScale(level) / levelScale(item.level);
  return out;
}

// ---------- merge ----------
export interface MergeRecord { defId: string; from: Rarity; to: Rarity }
/**
 * Merge every eligible 3-of-a-kind (same item and rarity, unlocked and not worn — all three), repeatedly, highest
 * rarity first, so fresh merges can chain upward. Respects the Absurd rank gate.
 */
export function autoMerge(c: CompanyState): { company: CompanyState; merges: MergeRecord[] } {
  requireSmith(c);
  const merges: MergeRecord[] = [];
  // v1 E8: a merge makes the next grade up, so with the caps on the top source grade is one below the gear grade cap.
  const top = Math.min(RARITY_IDS.indexOf(c.rank >= UNLOCKS.absurdMerge ? 'mythic' : 'legendary'), capFor(c, 'gearGrade') - 1);
  for (let guard = 0; guard < 10_000; guard++) {
    let target: ItemInstance | undefined;
    const worn = new Set(c.monsters.flatMap(m => Object.values(m.gear))); // Q2 perf: one pass per merge, not wornBy per item (same test)
    for (let r = top; r >= 0 && !target; r--) {
      const rarity = RARITY_IDS[r]!;
      const free = c.inventory.filter(i => i.rarity === rarity && !i.locked && !worn.has(i.uid));
      const counts = new Map<string, number>();
      for (const i of free) counts.set(i.defId, (counts.get(i.defId) ?? 0) + 1);
      // Keep the highest-level copy; the two lowest-level copies are consumed.
      target = free.filter(i => (counts.get(i.defId) ?? 0) >= 3).sort((a, b) => b.level - a.level || a.uid.localeCompare(b.uid))[0];
    }
    if (!target || mergeCandidates(c, target.uid).length < 2) break;
    const from = target.rarity;
    c = mergeItems(c, target.uid);
    merges.push({ defId: target.defId, from, to: RARITY_IDS[RARITY_IDS.indexOf(from) + 1]! });
  }
  return { company: c, merges };
}

// ---------- reforge ----------
/** Bones to re-roll an item's affix stat. */
export const reforgeCost = (item: Pick<ItemInstance, 'rarity' | 'level'>) => Math.round(25 * RARITY_COST[item.rarity] * levelScale(item.level));
/**
 * Re-roll an item's affix to a different stat (an uncommon without an affix gains one). Seeded by the item's reforge
 * counter, so the result is the same after a reload. Commons can't hold affixes.
 */
export function reforgeItem(c: CompanyState, uid: string): CompanyState {
  requireSmith(c);
  const item = c.inventory.find(i => i.uid === uid) ?? fail('No such item.');
  if (item!.rarity === 'common') fail('Common items have no bonus stat to reforge.');
  const cost = reforgeCost(item!);
  if (bonesHeld(c) < cost) fail(`Not enough ${currencyLabel('bones', { lower: true })} (${cost} needed).`);
  const reforges = (item!.reforges ?? 0) + 1;
  const rng = createRng(`${c.seed}:reforge:${uid}`, String(reforges));
  const options = SUBS.filter(s => s !== item!.affix?.stat);
  const stat = options[Math.floor(rng.nextFloat() * options.length)]!;
  const affix: Affix = { stat, value: affixValue(stat, item!.rarity, item!.level) };
  const paid = payBones(c, cost);
  return { ...paid, inventory: paid.inventory.map(i => (i.uid === uid ? { ...i, affix, reforges } : i)) };
}

// ---------- salvage ----------
/** Bones an item salvages for. */
export const salvageValue = (item: Pick<ItemInstance, 'rarity' | 'level'>) => Math.round(10 * RARITY_MULT[item.rarity] ** 1.3 * levelScale(item.level));
/** Destroy an unlocked, unworn item for bones. */
export function salvageItem(c: CompanyState, uid: string): CompanyState {
  requireSmith(c);
  const item = c.inventory.find(i => i.uid === uid) ?? fail('No such item.');
  if (item!.locked) fail('Unlock the item before salvaging it.');
  if (c.audit?.item === uid) fail('That item is out for audit. Close the audit first.');
  if (wornBy(c, uid)) fail('Unequip the item before salvaging it.');
  return { ...earnBones(c, salvageValue(item!)), inventory: c.inventory.filter(i => i.uid !== uid) };
}

// ---------- v0.6.1 bulk clear-out (Tommy: "a quick and easy way to mass sell / mass salvage") ----------
/** Unworn, unlocked items at or below `maxRarity`, lowest first. */
export function bulkCandidates(c: CompanyState, maxRarity: Rarity): ItemInstance[] {
  const top = RARITY_IDS.indexOf(maxRarity);
  // v0.9.2 R-005: one pass over the crew's gear instead of a crew scan per item (1,800 items × 550 monsters froze Gear).
  const worn = new Set(c.monsters.flatMap(m => Object.values(m.gear)));
  return c.inventory.filter(i => !i.locked && !worn.has(i.uid) && c.audit?.item !== i.uid && RARITY_IDS.indexOf(i.rarity) <= top)
    .sort((a, b) => RARITY_IDS.indexOf(a.rarity) - RARITY_IDS.indexOf(b.rarity) || a.level - b.level);
}
export function bulkSell(c: CompanyState, maxRarity: Rarity): { company: CompanyState; count: number; gold: number } {
  const items = bulkCandidates(c, maxRarity), drop = new Set(items.map(i => i.uid));
  const gold = items.reduce((t, i) => t + itemValue(i), 0);
  return { company: { ...c, gold: c.gold + gold, inventory: c.inventory.filter(i => !drop.has(i.uid)) }, count: items.length, gold };
}
export function bulkSalvage(c: CompanyState, maxRarity: Rarity): { company: CompanyState; count: number; bones: number } {
  requireSmith(c);
  const items = bulkCandidates(c, maxRarity), drop = new Set(items.map(i => i.uid));
  const bones = items.reduce((t, i) => t + salvageValue(i), 0);
  return { company: { ...earnBones(c, bones), inventory: c.inventory.filter(i => !drop.has(i.uid)) }, count: items.length, bones };
}
