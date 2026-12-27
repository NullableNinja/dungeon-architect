import { createRng } from '../../engine/rng';
import { DROP_RARITY_WEIGHTS } from './data';
import { heroLevel, potStep } from './data05';
import { dropPool } from './heroes';
import { grantItem } from './actions';
import { rollAffix } from './forge';
import type { CompanyState } from './company';
import { RARITY_IDS, type ItemInstance, type Rarity } from './types';
import { bump } from './lifetime';
import { dropCap, gemChestCurrency, gemChestPrice } from './store/gemRules';
import { capRarity } from './store/frontier';

/**
 * v0.6 Treasury (design §17.2): gear chests bought with gold or gems. Each chest is seeded by the company seed and
 * `chestsOpened`, so opening the same chest after a reload gives the same items.
 *
 * E5 Store (doc 73 T2, `FEATURES.store`): with the switch on, the Rare and Legendary Chests are priced in gold (20 and
 * 60 frontier raids' gold) instead of gems, and their drops are capped at the frontier's grade (`store/gemRules`).
 * `currency` is a getter so every caller that reads it follows the switch.
 */
export type ChestId = 'supply' | 'rare' | 'legendary';
export interface ChestDef {
  id: ChestId; name: string; items: number; currency: 'gold' | 'gems';
  /** Multiplier on the non-common rarity weights. */
  boost: number;
  /** At least one item of this rarity or better. */
  guarantee: Rarity | null;
  /** Pity: a legendary-or-better item at the latest on this many chests since the last one (legendary chest only). */
  pity: number | null;
}
const gemChest = (def: Omit<ChestDef, 'currency'>): ChestDef => Object.defineProperty(def, 'currency', { get: gemChestCurrency, enumerable: true }) as ChestDef;
export const CHESTS: ChestDef[] = [
  { id: 'supply', name: 'Supply Crate', items: 2, currency: 'gold', boost: 1, guarantee: null, pity: null },
  gemChest({ id: 'rare', name: 'Rare Chest', items: 3, boost: 3, guarantee: 'rare', pity: null }),
  gemChest({ id: 'legendary', name: 'Legendary Chest', items: 4, boost: 6, guarantee: 'epic', pity: 10 }),
];

const fail = (message: string): never => { throw new Error(message); };
const chestDef = (id: ChestId): ChestDef => CHESTS.find(x => x.id === id) ?? fail('Unknown chest.');
/** The frontier: the newest dungeon opened. Chest prices and loot follow it. */
/**
 * Doc 57 Lords: Headquarters dungeon n's stored theme, for its loot pool (heroes.ts `lootTheme`). A division's track
 * keeps the original cycle's pools, as its raids do (divisions.ts `divisionParty`).
 */
const storedTheme = (c: CompanyState, n: number) => (!c.division || c.division === 'hq' ? c.dungeons.find(d => d.n === n)?.theme : undefined);
export const chestFrontier = (c: CompanyState) => c.dungeons.reduce((n, d) => Math.max(n, d.n), 1);
/** Item level of chest gear: the same as hero drops on the frontier's first raid. */
export const chestItemLevel = (c: CompanyState) => Math.max(1, Math.round(heroLevel(chestFrontier(c), 1) / 2));

/** Price in the chest's currency (gold for the Supply Crate; gems for the others, or gold under the Store's rules). */
export function chestPrice(c: CompanyState, id: ChestId): number {
  if (id === 'supply') return Math.round(400 * potStep(chestFrontier(c))); // economy v2 (docs/70): today's 1.42^(n − 1) while off
  chestDef(id);
  return gemChestPrice(c, id);
}

const rank = (r: Rarity) => RARITY_IDS.indexOf(r);

/**
 * K1, building levels (docs/92; the lead's definition, 2026-12-27): a Blacksmith "gear tier" is the Treasury chests'
 * rarity cap. Below Blacksmith Lv 3 chests give at most uncommon; Lv 3 (gear tier 3) rare; Lv 4 (gear tier 4) epic; Lv 5
 * no building cap. The integration sets the hook while `buildingLevels` is on (ui/kit/expand/fromEngine.ts); unset (the
 * switch off, every sim and test that does not set it) the draws are today's, byte for byte.
 */
export function blacksmithChestCap(level: number): Rarity | null {
  return level >= 5 ? null : level >= 4 ? 'epic' : level >= 3 ? 'rare' : 'uncommon';
}
let buildingChestCap: ((c: CompanyState) => Rarity | null) | null = null;
/** The integration: the building cap for a company (null for none), or null to remove the hook. */
export function setBuildingChestCap(fn: ((c: CompanyState) => Rarity | null) | null): void { buildingChestCap = fn; }
/** The cap a chest draws under: the lower of E5's dropCap and the building cap; null when neither caps. */
export function chestCap(c: CompanyState): Rarity | null {
  const store = dropCap(c), building = buildingChestCap ? buildingChestCap(c) : null;
  if (!store) return building;
  if (!building) return store;
  return rank(store) <= rank(building) ? store : building;
}

function drawRarity(rng: { nextFloat(): number }, boost: number, atLeast: Rarity = 'common', cap: Rarity | null = null): Rarity {
  const weights = RARITY_IDS.map(r => (rank(r) < rank(atLeast) || (cap && rank(r) > rank(cap)) ? 0 : DROP_RARITY_WEIGHTS[r] * (r === 'common' ? 1 : boost)));
  let roll = rng.nextFloat() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < weights.length; i++) { if (weights[i]! <= 0) continue; roll -= weights[i]!; if (roll < 0) return RARITY_IDS[i]!; }
  for (let i = weights.length - 1; i >= 0; i--) if (weights[i]! > 0) return RARITY_IDS[i]!;
  return atLeast;
}
function drawItem(rng: { nextFloat(): number }, pool: { id: string; weight: number }[]): string {
  let roll = rng.nextFloat() * pool.reduce((t, p) => t + p.weight, 0);
  for (const p of pool) { roll -= p.weight; if (roll < 0) return p.id; }
  return pool[pool.length - 1]!.id;
}

/**
 * Pay for and open a chest: its items go straight into the inventory (with affixes). v0.7: `free` opens a reward
 * chest (Case Files, Daily Briefing) without charging; it uses the same seed stream and pity, but does not count
 * toward the "open a chest" daily objective.
 */
export function openChest(c: CompanyState, id: ChestId, opts: { free?: boolean } = {}): { company: CompanyState; items: ItemInstance[] } {
  const chest = chestDef(id);
  const price = opts.free ? 0 : chestPrice(c, id);
  if (chest.currency === 'gold' && c.gold < price) fail(`Not enough gold (${price} needed).`);
  if (chest.currency === 'gems' && (c.gems ?? 0) < price) fail(`Not enough gems (${price} needed).`);
  const opened = c.chestsOpened ?? 0, pity = c.chestPity ?? 0;
  const rng = createRng(c.seed, `v06-chest:${opened}`);
  const pool = dropPool(chestFrontier(c), storedTheme(c, chestFrontier(c))); // doc 57 Lords: the frontier's own loot
  const level = chestItemLevel(c);
  const cap = chestCap(c); // E5's dropCap and (building levels) the Blacksmith's gear tier; null with both off, so the seeded draws are today's
  // a capped draw cannot reach Legendary, so a Rare chest's pity keeps counting until the cap allows it (held, not lost)
  const draws = Array.from({ length: chest.items }, () => ({ defId: drawItem(rng, pool), rarity: drawRarity(rng, chest.boost, 'common', cap) }));
  // Guarantees replace the last item's rarity with one drawn from the guaranteed tiers only.
  const best = () => Math.max(...draws.map(d => rank(d.rarity)));
  const floor = (r: Rarity) => (cap ? capRarity(r, cap) : r);
  if (chest.guarantee && best() < rank(chest.guarantee)) draws[draws.length - 1]!.rarity = drawRarity(rng, chest.boost, floor(chest.guarantee), cap);
  if (chest.pity && pity >= chest.pity - 1 && best() < rank('legendary')) draws[draws.length - 1]!.rarity = drawRarity(rng, chest.boost, floor('legendary'), cap);
  let company: CompanyState = chest.currency === 'gold' ? { ...c, gold: c.gold - price } : { ...c, gems: (c.gems ?? 0) - price };
  const uids: string[] = [];
  draws.forEach((d, k) => {
    uids.push(`i:${company.nextUid}`);
    company = grantItem(company, d.defId, d.rarity, level, rollAffix(`${c.seed}:chest:${opened}:${k}`, d.rarity, level));
  });
  const chestPity = chest.pity ? (best() >= rank('legendary') ? 0 : pity + 1) : pity;
  company = { ...company, chestsOpened: opened + 1, chestPity };
  if (!opts.free) company = bump(company, 'chestsOpened');
  // At the 200-item cap, grantItem sells old junk; a common from this same chest could be sold by a later draw.
  const items = uids.map(uid => company.inventory.find(i => i.uid === uid)).filter((i): i is ItemInstance => !!i);
  return { company, items };
}

// ---------- v0.6.1 supervisors collect gear (Tommy) ----------
/** Gear a supervisor gathers per hour: one every two hours at level 1, +10% per level. */
export const gearPerManagerHour = (level: number) => 0.5 * (1 + 0.1 * (Math.max(1, Math.floor(level)) - 1));
/** Roll `count` items from dungeon n's theme pool at its raid gear level; seeded by the claim so a reload gives the same items. */
/** v0.9.2 R-003 (REX-10): the most items one claim can grant (the inventory cap; grantItem sells junk past it). */
export const MANAGER_GEAR_CLAIM_CAP = 200;
export function grantManagerGear(c: CompanyState, n: number, count: number, salt: string): CompanyState {
  count = Number.isFinite(count) ? Math.min(MANAGER_GEAR_CLAIM_CAP, Math.floor(count)) : 0;
  if (count <= 0) return c;
  const rng = createRng(c.seed, `v061-mgr:${n}:${salt}`);
  const pool = dropPool(n, storedTheme(c, n)); // doc 57 Lords: the dungeon's own loot
  const level = Math.max(1, Math.round(heroLevel(n, 1) / 2));
  let company = c;
  for (let k = 0; k < count; k++) {
    const defId = drawItem(rng, pool), rarity = drawRarity(rng, 1);
    company = grantItem(company, defId, rarity, level, rollAffix(`${c.seed}:mgr:${n}:${salt}:${k}`, rarity, level));
  }
  return company;
}
