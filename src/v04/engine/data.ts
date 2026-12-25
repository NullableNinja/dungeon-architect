import type { ClassId, CoreId, MonsterId, MonsterTier, Rarity, Role, Stats, StatProfile, SubId } from './types';
import { RARITY_IDS } from './types';
import { V07_MONSTERS } from './data07';

/**
 * All v0.4 numbers live here (Claude-owned, design sections 7–9). Text lives in content.
 * Values are tuning targets checked by tests/v04-economy.test.ts.
 */
export const RARITIES = RARITY_IDS;
export const RARITY_MULT: Record<Rarity, number> = { common: 1, uncommon: 1.5, rare: 2.2, epic: 3.2, legendary: 4.6, mythic: 6.6, absurd: 9.5 };
export const RARITY_COST: Record<Rarity, number> = { common: 1, uncommon: 1.3, rare: 1.7, epic: 2.2, legendary: 2.9, mythic: 3.8, absurd: 5 };
export const GEAR_MAX_LEVEL = 100;
/** Highest rarity that can drop (Absurd is merge-only). */
export const DROP_RARITY_WEIGHTS: Record<Rarity, number> = { common: 60, uncommon: 25, rare: 10, epic: 4, legendary: 0.9, mythic: 0.1, absurd: 0 };

export const TUNING = {
  attributeBase: 36, attributeGrowth: 1.1, rankCostStep: 1.6,
  soulBase: 3, soulGrowth: 1.15,
  gearBase: 6, gearGrowth: 1.07,
  // Economy audit (docs/26_ECONOMY_AUDIT.md): hires cost 50 × 1.07^(owned − 5), was 30 × 1.45^(owned − 5).
  hireBase: 50, hireGrowth: 1.07, freeHires: 5,
  monsterLevelGrowth: 0.03, rankStatMult: 1.15,
  /** Flat multiplier on every monster's hp/atk/def/mag/res: fewer desks, stronger monsters (economy audit). */
  crewStatMult: 1.3,
  gearLevelGrowth: 0.1, gearPointGrowth: 0.02,
  enemyFloorGrowth: 1.07, enemyWaveGrowth: 0.03, eliteMult: 1.5, championMult: 2.4,
  goldPerWave: 10, goldFloorGrowth: 1.065, soulsPerKill: 1,
  xpPerWave: 12, xpFloorGrowth: 1.08,
  dropChance: 0.35, eliteDropChance: 0.7, waveHealPct: 25, reviveHpPct: 25,
  maxActions: 120, specialEvery: 3,
  /** Enrage timer: from this action on, all damage ×1.5 and healing ×0.5 (sustain parties can't stall forever). */
  overtimeAt: 60, overtimeDamage: 1.5, overtimeHeal: 0.5,
  /**
   * v1.0 readiness #4 (docs/44 §6): sudden death, from Dungeon `suddenDeathFromDungeon` (where board fatigue starts).
   * From action `suddenDeathAt` the fight's clock runs `suddenDeathSpeed`× faster: every hit and heal on both sides
   * counts that many times (damage over time keeps its own ticks), and Overtime and the 120-action cap are read on that
   * clock, so a fight ends by action 24 + 96 ÷ 6 = 40 (about 15 s at 4×). Late fights ran to the cap: 30–43 s each at
   * 4×. Who wins moved by 0, 0 and −2 points at the 12 h, 20 h and 40 h companies (docs/44 §6.3).
   */
  suddenDeathAt: 24, suddenDeathSpeed: 6, suddenDeathTickExp: 0.5, suddenDeathHealExp: 0.75, suddenDeathFromDungeon: 5,
};

/**
 * Per core level: scaling stats (atk/hp/def/spd/mag/res) COMPOUND by this percent per level, so late levels stay
 * meaningful against compounding adventurer growth; crit/critdmg/dodge add points; goldfind adds percent.
 */
export const CORE_EFFECTS: Record<CoreId, Partial<Record<SubId, number>>> = {
  might: { atk: 4, critdmg: 1 },
  grit: { hp: 4, def: 3 },
  hustle: { spd: 1, dodge: 0.25 },
  luck: { crit: 0.25, goldfind: 3 },
  sorcery: { mag: 4, res: 3 },
};
/** Souls fine-tuning per level: percent for scaling stats, percentage points for crit/critdmg/dodge. */
export const SOUL_EFFECT: Record<SubId, number> = { atk: 2, hp: 2, def: 2, mag: 2, res: 2, spd: 1, goldfind: 2, crit: 0.5, critdmg: 1, dodge: 0.3 };
export const POINT_STATS = new Set(['crit', 'critdmg', 'dodge']);
export const STAT_CAPS = { crit: 100, dodge: 60 };

export interface MonsterSpec {
  role: Role; attack: 'physical' | 'magic'; base: Stats; special: string; unlockRank: number; taunt?: boolean;
  /** v0.7: the type's rarity tier (default common) and back-row targeting. */
  rarity?: MonsterTier; targetsBack?: boolean;
}
const s = (hp: number, atk: number, def: number, mag: number, res: number, spd: number, crit: number, dodge: number): Stats =>
  ({ hp, atk, def, mag, res, spd, crit, critdmg: 0, dodge });
export const MONSTERS: Record<MonsterId, MonsterSpec> = {
  goblin_grunt: { role: 'bruiser', attack: 'physical', base: s(120, 22, 10, 0, 8, 100, 8, 4), special: 'double_strike', unlockRank: 1 },
  slime_intern: { role: 'tank', attack: 'physical', base: s(200, 12, 18, 0, 14, 80, 3, 2), special: 'shield_self', unlockRank: 1, taunt: true },
  goblin_shaman: { role: 'caster', attack: 'magic', base: s(90, 6, 6, 24, 14, 95, 5, 4), special: 'aoe_magic', unlockRank: 1 },
  skeleton_clerk: { role: 'support', attack: 'magic', base: s(100, 8, 8, 18, 16, 90, 3, 3), special: 'heal_ally', unlockRank: 1 },
  mimic_accountant: { role: 'bruiser', attack: 'physical', base: s(140, 26, 14, 0, 8, 85, 10, 2), special: 'opening_crit', unlockRank: 2 },
  imp_marketing: { role: 'caster', attack: 'magic', base: s(85, 8, 6, 22, 12, 115, 6, 10), special: 'weaken', unlockRank: 3 },
  ogre_bouncer: { role: 'tank', attack: 'physical', base: s(260, 20, 22, 0, 10, 70, 4, 0), special: 'stun_attacker', unlockRank: 4, taunt: true },
  spider_hr: { role: 'caster', attack: 'physical', base: s(95, 20, 8, 0, 10, 110, 8, 8), special: 'poison', unlockRank: 5 },
  // v0.7 roster: 24 more types (data07.ts).
  ...V07_MONSTERS,
};
/** v0.7: a type's rarity tier. */
export const monsterTier = (type: MonsterId): MonsterTier => MONSTERS[type]?.rarity ?? 'common';
export const STARTER_MONSTERS: MonsterId[] = ['goblin_grunt', 'slime_intern', 'goblin_shaman'];

export interface ClassSpec { role: Role; attack: 'physical' | 'magic'; base: Stats; special: string; taunt?: boolean; targetsBack?: boolean }
export const CLASSES: Record<ClassId, ClassSpec> = {
  knight: { role: 'tank', attack: 'physical', base: s(150, 14, 18, 0, 10, 80, 4, 2), special: 'shield_self', taunt: true },
  mage: { role: 'caster', attack: 'magic', base: s(80, 4, 5, 22, 14, 95, 5, 3), special: 'aoe_magic' },
  cleric: { role: 'support', attack: 'magic', base: s(90, 8, 8, 14, 14, 90, 3, 3), special: 'heal_ally' },
  rogue: { role: 'bruiser', attack: 'physical', base: s(85, 18, 6, 0, 8, 125, 20, 10), special: 'double_strike' },
  ranger: { role: 'bruiser', attack: 'physical', base: s(90, 17, 7, 0, 8, 105, 10, 6), special: 'pierce', targetsBack: true },
  barbarian: { role: 'bruiser', attack: 'physical', base: s(140, 26, 4, 0, 4, 85, 8, 2), special: 'rage' },
  bard: { role: 'support', attack: 'magic', base: s(85, 10, 6, 10, 10, 100, 5, 5), special: 'haste_party' },
  paladin: { role: 'tank', attack: 'physical', base: s(150, 14, 16, 0, 14, 85, 4, 2), special: 'self_heal', taunt: true },
};
export const CHAMPION_CLASS: Record<string, ClassId> = { champion_paladin: 'paladin', champion_archmage: 'mage', champion_bard: 'bard' };

/** Flat stats an item adds at level 1, Common (before rarity and level growth). */
export const PROFILE_BASE: Record<StatProfile, Partial<Record<SubId, number>>> = {
  ATK: { atk: 8 }, DEF: { def: 6 }, HP: { hp: 40 }, MAG: { mag: 8 }, RES: { res: 6 }, SPD: { spd: 4 },
  CRIT: { crit: 2 }, CRITDMG: { critdmg: 6 }, DODGE: { dodge: 1.5 }, ATK_SPD: { atk: 5, spd: 2.5 },
  HP_DEF: { hp: 25, def: 4 }, MAG_RES: { mag: 5, res: 4 }, GOLDFIND: { goldfind: 6 },
};

/** Rank unlocks (design 8.3). */
export const UNLOCKS = { soulTuning: 2, blacksmith: 3, overtime: 4, businesses: 6, board: 7, prestige: 8, absurdMerge: 9,
  /** v0.8 WP-14: bones get a rank-1 sink: Forge Upgrade opens at rank 1 (merge, reforge and salvage stay at `blacksmith`). */
  forgeUpgrade: 1 };
export const CREW_SLOTS = (rank: number) => (rank >= 5 ? 5 : rank >= 2 ? 4 : 3);
/** v0.7 careers (design §12): 25 levels per company rank plus 25 per Career Renewal star. */
export const MONSTER_LEVEL_CAP = (rank: number, renewals = 0) => 25 * rank + 25 * Math.max(0, Math.floor(renewals));
export const MAX_RANK = 12;
