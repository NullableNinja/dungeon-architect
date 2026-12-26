import { GEAR_MAX_LEVEL, PROFILE_BASE, POINT_STATS, RARITY_COST, RARITY_MULT, TUNING } from './data';
import type { CoreId, Rarity, StatProfile, SubId } from './types';
import { CORES } from './types';
import { ECON_V2, dungeonStep, magStep, rankDungeon } from './econV2'; // E1b: economy v2, behind featureOn('econV2')

/** Gold to buy core level `level` (1-based). Level 1 is free; then a steady climb plus a step per rank. */
export function attributeCost(level: number, rank: number): number {
  if (level <= 1) return 0;
  // E1b economy v2: rank r trains at the magnitude of Dungeon rankDungeon(r) (today: ×rankCostStep a rank), so a rank behind the frontier
  // is cheap to catch up and a rank ahead of it is a soft wall.
  return Math.round(Math.min(1e300, TUNING.attributeBase * TUNING.attributeGrowth ** (level - 2) * (ECON_V2.enabled ? magStep(rankDungeon(rank)) : dungeonStep(rank, TUNING.rankCostStep))));
}
export const rankCap = (rank: number) => 10 * rank;
export function canPromote(attributes: Record<CoreId, number>, rank: number): boolean {
  return CORES.every(core => attributes[core] >= rankCap(rank));
}
/** Souls to buy fine-tuning level `level` (1-based). */
export const soulCost = (level: number) => Math.ceil(TUNING.soulBase * TUNING.soulGrowth ** (level - 1));
/** Gold to raise an item from `level` to `level + 1`. */
export function gearLevelCost(level: number, rarity: Rarity): number {
  // E1b economy v2: an item of level L is priced at the magnitude of the dungeon whose heroes are that level
  // (heroLevel = 1 + 4(n − 1)), so gear keeps pace with the dungeon it is used in, and raising it past that is a soft wall.
  const band = Math.floor((Math.max(1, Math.min(level, GEAR_MAX_LEVEL)) - 1) / 4) + 1;
  return Math.round(Math.min(1e300, TUNING.gearBase * TUNING.gearGrowth ** (Math.min(level, GEAR_MAX_LEVEL) - 1) * RARITY_COST[rarity] * (ECON_V2.enabled ? magStep(band) : 1)));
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
