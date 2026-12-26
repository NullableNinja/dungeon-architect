/**
 * E5 gem rules (doc 73 §1.1–§1.3, T1, T2; the economy designer's agreement in §9). Behind `FEATURES.store`; with the
 * switch off every function here returns today's (v0.31) rule, so shipped balance is unchanged.
 *
 * With the switch on:
 *  1. **Gems never buy PvP power** and **never buy a random reward.** The four random sinks move to earned currencies:
 *     - Rare Chest: 20 frontier raids' gold; Legendary Chest: 60 frontier raids' gold;
 *     - Hiring Contract: 150 × the frontier's souls per win; Mythic Contract: 600 × the same, and only from D11.
 *  2. **Drops are capped at the frontier's grade** (chests and contracts alike).
 *  3. **Supervisor gem dust is 0** (`GEMS_PER_MANAGER_HOUR` 0.125 → 0); gems already held are kept (`migrateStore`).
 * The frontier's numbers come from `./frontier`, the swappable placeholders for E1's `progression.ts`.
 */
import { featureOn } from '../features';
import { GEMS_PER_MANAGER_HOUR } from '../data05';
import { CONTRACT, MYTHIC_CONTRACT } from '../data07';
import type { CompanyState } from '../company';
import type { Rarity } from '../types';
import { gearGradeCap } from '../caps';
import { MYTHIC_FROM_DUNGEON, capRarity, frontierGrade, frontierRaidGold, frontierSoulsPerWin, storeFrontier } from './frontier';

export const storeOn = () => featureOn('store');

/** Doc 73 §9: the random sinks' prices, in frontier units. */
export const STORE_PRICES = {
  rareChestRaids: 20,
  legendaryChestRaids: 60,
  hiringContractWins: 150,
  mythicContractWins: 600,
  mythicFromDungeon: MYTHIC_FROM_DUNGEON,
} as const;

/** v0.31 gem prices of the two gem chests (kept for the switch-off path). */
export const LEGACY_CHEST_GEMS = { rare: 40, legendary: 120 } as const;
export type GemChest = keyof typeof LEGACY_CHEST_GEMS;

// ---------- 3. gem dust ----------
/** Gems a supervised dungeon accrues an hour of pay: 0.125 today, 0 with the Store's rules. */
export const gemDustPerManagerHour = () => (storeOn() ? 0 : GEMS_PER_MANAGER_HOUR);

// ---------- 1. chests ----------
export type Currency = 'gold' | 'gems' | 'souls';
export const gemChestCurrency = (): Currency => (storeOn() ? 'gold' : 'gems');
export function gemChestPrice(c: CompanyState, id: GemChest): number {
  if (!storeOn()) return LEGACY_CHEST_GEMS[id];
  const raids = id === 'rare' ? STORE_PRICES.rareChestRaids : STORE_PRICES.legendaryChestRaids;
  return raids * frontierRaidGold(storeFrontier(c));
}

// ---------- 2. grade cap ----------
/**
 * The best rarity a chest may give this company: no cap with the switch off. With E8's caps on, E8's gear grade for the
 * company (its table is the authority; grantItem clamps every new item to it too), never above Mythic (chests never give
 * Absurd); with caps off, the Store's placeholder (Legendary, Mythic from D11).
 */
export function dropCap(c: CompanyState): Rarity | null {
  if (!storeOn()) return null;
  const e8 = gearGradeCap(c);
  return e8 ? capRarity(e8, 'mythic') : frontierGrade(storeFrontier(c));
}

// ---------- 1. contracts ----------
export type ContractKind = 'legendary' | 'mythic';
export interface ContractTerms {
  kind: ContractKind;
  currency: 'gems' | 'souls';
  price: number;
  /** False when the contract is not offered yet (the Mythic Contract before D11 under the Store's rules). */
  open: boolean;
  /** Why it is closed, in the game's voice. */
  closed?: string;
}
export function contractTerms(c: CompanyState, kind: ContractKind): ContractTerms {
  if (!storeOn()) return { kind, currency: 'gems', price: (kind === 'mythic' ? MYTHIC_CONTRACT : CONTRACT).gems, open: true };
  const n = storeFrontier(c);
  const wins = kind === 'mythic' ? STORE_PRICES.mythicContractWins : STORE_PRICES.hiringContractWins;
  const price = wins * frontierSoulsPerWin(n);
  if (kind === 'mythic' && n < STORE_PRICES.mythicFromDungeon) {
    return { kind, currency: 'souls', price, open: false, closed: `Mythic Contracts open at Dungeon ${STORE_PRICES.mythicFromDungeon}.` };
  }
  return { kind, currency: 'souls', price, open: true };
}
/** The balance a contract is paid from. */
export const contractBalance = (c: CompanyState, t: ContractTerms) => (t.currency === 'souls' ? c.souls ?? 0 : c.gems ?? 0);
/** Check the terms and take the price; throws in the game's voice. */
export function payContract(c: CompanyState, kind: ContractKind): CompanyState {
  const t = contractTerms(c, kind);
  const name = kind === 'mythic' ? 'Mythic' : 'Hiring';
  if (!t.open) throw new Error(t.closed);
  if (contractBalance(c, t) < t.price) throw new Error(`A ${name} Contract costs ${t.price} ${t.currency}.`);
  return t.currency === 'souls' ? { ...c, souls: c.souls - t.price } : { ...c, gems: (c.gems ?? 0) - t.price };
}
