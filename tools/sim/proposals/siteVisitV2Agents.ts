/** Doc 58 §§5, 9.4 and 11.3. The Phase 8/9 model consumes these inputs without touching live gear or crew. */
import type { SeededRng } from '../../../src/engine/rng';

export const PERSONALITIES = ['reckless', 'cautious', 'hearty', 'hyper', 'smug', 'fidgety', 'bookish', 'stubborn',
  'lazy', 'methodical', 'dramatic', 'greedy'] as const;
export type Personality = typeof PERSONALITIES[number];
export const CHAPERONES = ['slime', 'goblin', 'spider', 'imp'] as const;
export type Chaperone = typeof CHAPERONES[number];
export const KIT_SLOTS = ['weapon', 'armour', 'trinket', 'commute'] as const;
export type KitSlot = typeof KIT_SLOTS[number];
export const KIT_RARITIES = ['common', 'rare', 'epic', 'executive'] as const;
export interface KitItem { id: string; slot: KitSlot; rarity: number; stats: number; effect: 'skill' | 'rest' | 'shield' | 'hand' | 'cash' | 'tape' | 'speed' }
export type FieldKit = Partial<Record<KitSlot, KitItem>>;
const ITEMS: readonly Omit<KitItem, 'rarity' | 'stats'>[] = [
  { id: 'training_rod', slot: 'weapon', effect: 'skill' },
  { id: 'visitor_jacket', slot: 'armour', effect: 'shield' },
  { id: 'compact_first_aid', slot: 'trinket', effect: 'rest' },
  { id: 'receipt_wallet', slot: 'trinket', effect: 'cash' },
  { id: 'folding_broom', slot: 'commute', effect: 'hand' },
  { id: 'hellhound_bicycle', slot: 'commute', effect: 'speed' },
  { id: 'company_car', slot: 'commute', effect: 'tape' },
  { id: 'bat_cloak', slot: 'commute', effect: 'shield' },
];

export function drawKit(rng: SeededRng, spec: string): KitItem[] {
  const choices = ITEMS.filter(item => !KIT_SLOTS.includes(spec as KitSlot) || item.slot === spec);
  const rarity = spec === 'executive' ? 3 : spec === 'rare' ? 1 + Number(rng.nextFloat() < 0.15) : Number(rng.nextFloat() < 0.16);
  const first = Math.floor(rng.nextFloat() * choices.length);
  return Array.from({ length: Math.min(3, choices.length) }, (_, i) => ({
    ...choices[(first + i) % choices.length]!, rarity, stats: 0.75 * (rarity + 1),
  }));
}

export function equipBest(equipped: FieldKit, choices: readonly KitItem[]): KitItem | undefined {
  const benefit = (item: KitItem) => item.stats * 4 + (item.effect === 'skill' || item.effect === 'rest' ? 3 : 1);
  const improvement = (item: KitItem) => benefit(item) - (equipped[item.slot] ? benefit(equipped[item.slot]!) : 0);
  const best = [...choices].sort((a, b) => improvement(b) - improvement(a))[0];
  if (!best || improvement(best) <= 0) return undefined;
  equipped[best.slot] = best;
  return best;
}

export function mergeKit(items: readonly KitItem[]): KitItem[] {
  const pool = [...items];
  for (let rarity = 0; rarity < KIT_RARITIES.length - 1; rarity++) {
    for (const item of pool.filter(item => item.rarity === rarity)) {
      const copies = pool.filter(other => other.id === item.id && other.rarity === rarity);
      if (copies.length < 3) continue;
      for (const copy of copies.slice(0, 3)) pool.splice(pool.indexOf(copy), 1);
      pool.push({ ...item, rarity: rarity + 1, stats: 0.75 * (rarity + 2) });
    }
  }
  return pool;
}

export interface AgentMeta { seniority: number; intelligence: number; kit: FieldKit; album: number }
export function metaBonus(meta: AgentMeta): number {
  return Math.min(30, Math.max(0, meta.seniority) * 3) + Math.min(15, Math.max(0, meta.intelligence))
    + Math.min(15, Math.min(5, Math.max(0, meta.album)) + Object.values(meta.kit).reduce((sum, item) => sum + item.stats, 0));
}
export function kitEffect(kit: FieldKit, effect: KitItem['effect']): number {
  return Object.values(kit).filter(item => item.effect === effect).reduce((sum, item) => sum + item.rarity + 1, 0);
}
export function expectedAgent(metaPct: number): AgentMeta {
  const seniority = Math.min(10, metaPct * 0.5 / 3);
  const intelligence = Math.min(15, metaPct * 0.25);
  const allowance = (metaPct - seniority * 3 - intelligence) / KIT_SLOTS.length;
  const kit: FieldKit = {};
  if (allowance > 0) {
    for (const slot of KIT_SLOTS) {
      const item = ITEMS.find(item => item.slot === slot)!;
      kit[slot] = { ...item, rarity: Math.min(3, Math.floor(allowance / 0.75)), stats: allowance };
    }
  }
  return { seniority, intelligence, kit, album: 0 };
}

export const CONTRACT_TERMS = ['no_break_room', 'stronger_foes', 'one_fewer_reroll', 'extra_elite_aide', 'mystery_hp_cost'] as const;
export type ContractTerm = typeof CONTRACT_TERMS[number];
export const termIntelMultiplier = (terms: readonly ContractTerm[]) => 1 + 0.1 * new Set(terms).size;
