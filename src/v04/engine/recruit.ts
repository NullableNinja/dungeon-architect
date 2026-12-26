import { createRng } from '../../engine/rng';
import { monsterTier } from './data';
import { LEGENDARY_BUMP, rarityBumpPct } from './data07';
import { MONSTER_RARITIES, type MonsterId, type MonsterInstance, type MonsterRarity } from './types';

/** v0.7 per-monster rarity helpers (no company imports, so company.ts can use them without a cycle). */
export const rarityIndex = (r: MonsterRarity) => MONSTER_RARITIES.indexOf(r);
export const isMonsterRarity = (r: unknown): r is MonsterRarity => typeof r === 'string' && (MONSTER_RARITIES as readonly string[]).includes(r);
/** A monster's rarity: its own, never below its type's tier (older saves without one read as the type's tier). */
export function monsterRarity(m: Pick<MonsterInstance, 'type' | 'rarity'>): MonsterRarity {
  const base = monsterTier(m.type);
  return isMonsterRarity(m.rarity) && rarityIndex(m.rarity) >= rarityIndex(base) ? m.rarity : base;
}
export const nextRarity = (r: MonsterRarity): MonsterRarity | null => MONSTER_RARITIES[rarityIndex(r) + 1] ?? null;

/**
 * A tavern recruit's rarity: the type's tier, sometimes one above it by rank (seeded by the offer key). v1 E8: `cap` (the
 * crew grade cap, from caps.ts; undefined while the caps are off) stops the bump above it. The roll is drawn either way.
 */
export function recruitRarity(type: MonsterId, rank: number, key: string, cap?: MonsterRarity): MonsterRarity {
  const base = monsterTier(type);
  const up = nextRarity(base);
  if (!up || up === 'mythic') return base;
  if (cap !== undefined && rarityIndex(up) > rarityIndex(cap)) return base; // v1 E8 caps
  let pct = rarityBumpPct(rank);
  if (up === 'legendary') pct = rank >= LEGENDARY_BUMP.rank ? pct * LEGENDARY_BUMP.share : 0;
  return pct > 0 && createRng(key, 'v07-rarity-bump').nextFloat() * 100 < pct ? up : base;
}
