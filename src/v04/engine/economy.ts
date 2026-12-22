import { GEAR_MAX_LEVEL, PROFILE_BASE, POINT_STATS, RARITY_COST, RARITY_MULT, TUNING } from './data';
import type { CoreId, Rarity, StatProfile, SubId } from './types';
import { CORES } from './types';

/** Gold to buy core level `level` (1-based). Level 1 is free; then a steady climb plus a step per rank. */
export function attributeCost(level: number, rank: number): number {
  if (level <= 1) return 0;
  return Math.round(TUNING.attributeBase * TUNING.attributeGrowth ** (level - 2) * TUNING.rankCostStep ** (rank - 1));
}
export const rankCap = (rank: number) => 10 * rank;
export function canPromote(attributes: Record<CoreId, number>, rank: number): boolean {
  return CORES.every(core => attributes[core] >= rankCap(rank));
}
const REVIEW_FLOORS = [3, 10, 20, 32, 45, 60, 75, 90, 110, 130, 150];
/** Performance review: the floor that must be cleared to promote out of `rank`. */
export const promotionFloor = (rank: number) => REVIEW_FLOORS[rank - 1] ?? 150 + 25 * (rank - 11);
/** Souls to buy fine-tuning level `level` (1-based). */
export const soulCost = (level: number) => Math.ceil(TUNING.soulBase * TUNING.soulGrowth ** (level - 1));
/** Gold to raise an item from `level` to `level + 1`. */
export function gearLevelCost(level: number, rarity: Rarity): number {
  return Math.round(TUNING.gearBase * TUNING.gearGrowth ** (Math.min(level, GEAR_MAX_LEVEL) - 1) * RARITY_COST[rarity]);
}
/** Gold to hire the next monster when `owned` monsters are already on staff. */
export const hireCost = (owned: number) => owned < TUNING.freeHires ? 0 : Math.round(TUNING.hireBase * TUNING.hireGrowth ** (owned - TUNING.freeHires));

/** Flat stats an item grants. Percentage-point stats grow slowly with level so crit/dodge stay sane. */
export function gearStats(profile: StatProfile, rarity: Rarity, level: number): Partial<Record<SubId, number>> {
  const out: Partial<Record<SubId, number>> = {};
  for (const [stat, base] of Object.entries(PROFILE_BASE[profile]) as [SubId, number][]) {
    const growth = POINT_STATS.has(stat) ? TUNING.gearPointGrowth : TUNING.gearLevelGrowth;
    out[stat] = base * RARITY_MULT[rarity] * (1 + growth * (level - 1));
  }
  return out;
}
