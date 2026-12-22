/** v0.4 Monster Crew core types (DEC-037). IDs match design section 10 and the ChatGPT content contract. */
export const STAT_KEYS = ['hp', 'atk', 'def', 'mag', 'res', 'spd', 'crit', 'critdmg', 'dodge'] as const;
export type StatKey = typeof STAT_KEYS[number];
export type Stats = Record<StatKey, number>;

export const CORES = ['might', 'grit', 'hustle', 'luck', 'sorcery'] as const;
export type CoreId = typeof CORES[number];
export const SUBS = ['atk', 'critdmg', 'hp', 'def', 'spd', 'dodge', 'crit', 'goldfind', 'mag', 'res'] as const;
export type SubId = typeof SUBS[number];

export const RARITY_IDS = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'absurd'] as const;
export type Rarity = typeof RARITY_IDS[number];
export const SLOTS = ['weapon', 'armor', 'trinket'] as const;
export type Slot = typeof SLOTS[number];
export const STAT_PROFILES = ['ATK', 'DEF', 'HP', 'MAG', 'RES', 'SPD', 'CRIT', 'CRITDMG', 'DODGE', 'ATK_SPD', 'HP_DEF', 'MAG_RES', 'GOLDFIND'] as const;
export type StatProfile = typeof STAT_PROFILES[number];

export const MONSTER_IDS = ['goblin_grunt', 'slime_intern', 'goblin_shaman', 'skeleton_clerk', 'mimic_accountant', 'imp_marketing', 'ogre_bouncer', 'spider_hr'] as const;
export type MonsterId = typeof MONSTER_IDS[number];
export const CLASS_IDS = ['knight', 'mage', 'cleric', 'rogue', 'ranger', 'barbarian', 'bard', 'paladin'] as const;
export type ClassId = typeof CLASS_IDS[number];
export const CHAMPION_IDS = ['champion_paladin', 'champion_archmage', 'champion_bard'] as const;
export type ChampionId = typeof CHAMPION_IDS[number];
export type Role = 'tank' | 'bruiser' | 'caster' | 'support';

export const CARD_EFFECT_TYPES = ['stat_pct', 'heal_after_wave', 'revive_once', 'lifesteal', 'thorns', 'gold_pct', 'souls_pct', 'double_strike_chance', 'shield_start', 'execute_below'] as const;
export type CardEffectType = typeof CARD_EFFECT_TYPES[number];
export interface CardEffect { type: CardEffectType; stat?: StatKey; value: number }

export interface ItemInstance { uid: string; defId: string; rarity: Rarity; level: number; locked?: boolean }
export interface MonsterInstance { uid: string; type: MonsterId; level: number; xp: number; gear: Partial<Record<Slot, string>> }
