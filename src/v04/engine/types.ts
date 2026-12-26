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

/** The original eight v0.4 types (the Common tier; every one has art). */
export const COMMON_MONSTER_IDS = ['goblin_grunt', 'slime_intern', 'goblin_shaman', 'skeleton_clerk', 'mimic_accountant', 'imp_marketing', 'ogre_bouncer', 'spider_hr'] as const;
/** v0.7 Expanded Roster (design §13): 8 uncommon, 8 rare, 4 epic and 4 legendary types. Art and text may arrive later. */
export const V07_MONSTER_IDS = [
  'hellhound_courier', 'gargoyle_night_guard', 'kobold_trap_technician', 'orc_union_rep', 'mummy_records_clerk', 'gremlin_it', 'cultist_compliance_officer', 'wisp_consultant',
  'succubus_sales_rep', 'lich_accountant', 'minotaur_middle_manager', 'werewolf_night_lead', 'banshee_receptionist', 'plague_doctor', 'brimstone_golem_doorman', 'wraith_auditor',
  'fallen_angel_chaplain', 'beholder_auditor', 'djinn_concierge', 'chimera_liaison',
  'hydra_board_member', 'dragon_cfo', 'kraken_logistics_chief', 'archdemon_vp',
] as const;
export const MONSTER_IDS = [...COMMON_MONSTER_IDS, ...V07_MONSTER_IDS] as const;
export type MonsterId = typeof MONSTER_IDS[number];
/** v0.7 monster rarity tiers (a property of the type, not of the recruit). */
export const MONSTER_TIERS = ['common', 'uncommon', 'rare', 'epic', 'legendary'] as const;
export type MonsterTier = typeof MONSTER_TIERS[number];
/** v0.7 per-monster rarity (Tommy, "ranked monsters"): a type's tier is its starting rarity; mythic has special sources only. */
export const MONSTER_RARITIES = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'] as const;
export type MonsterRarity = typeof MONSTER_RARITIES[number];
export const CLASS_IDS = ['knight', 'mage', 'cleric', 'rogue', 'ranger', 'barbarian', 'bard', 'paladin'] as const;
export type ClassId = typeof CLASS_IDS[number];
export const CHAMPION_IDS = ['champion_paladin', 'champion_archmage', 'champion_bard'] as const;
export type ChampionId = typeof CHAMPION_IDS[number];
export type Role = 'tank' | 'bruiser' | 'caster' | 'support';

export const CARD_EFFECT_TYPES = ['stat_pct', 'heal_after_wave', 'revive_once', 'lifesteal', 'thorns', 'gold_pct', 'souls_pct', 'double_strike_chance', 'shield_start', 'execute_below'] as const;
export type CardEffectType = typeof CARD_EFFECT_TYPES[number];
export interface CardEffect { type: CardEffectType; stat?: StatKey; value: number }

/** v0.6 Forge (design §17.3): one bonus stat line, rolled on drops and chest items, re-rolled at the Forge. */
export interface Affix { stat: SubId; value: number }
export interface ItemInstance {
  uid: string; defId: string; rarity: Rarity; level: number; locked?: boolean;
  /** v0.6 bonus stat line; its value follows the item's rarity and level. */
  affix?: Affix;
  /** v0.6 times this item has been reforged (seeds the next reforge). */
  reforges?: number;
  /** v0.7 Item Audits: mastery from audit floors (uncapped; stats use level + mastery) and the deepest floor reached. */
  mastery?: number; auditDepth?: number;
}
export interface MonsterInstance {
  uid: string; type: MonsterId; level: number; xp: number; gear: Partial<Record<Slot, string>>;
  /** v0.5 persistent identity: a name, an appearance from the monster library and a personality (stat quirk). */
  name?: string; look?: string; personality?: string;
  /** v0.6: auto-equip never changes this monster's gear. */
  keepLoadout?: boolean;
  /** v0.7 careers (design §12): the specialisation path id (one of its type's three), chosen at Associate. */
  career?: string;
  /** v0.7 rarity of this employee (at least its type's tier); promotion by merge raises it up to epic. */
  rarity?: MonsterRarity;
  /** v0.7 Career Renewal stars: +10% stats each, +25 level cap each. */
  renewals?: number;
  /** v1.0 (Tommy, 2026-12-26): career path changes made so far; the first is free (absent = 0). See careerAuto.ts. */
  careerChanges?: number;
}

// ---------- v0.5 Raid Board (DEC-038) ----------
export const TILE_IDS = ['start', 'minion_room', 'trap', 'vault', 'campfire', 'shrine', 'build', 'card_shrine', 'memo', 'corridor'] as const;
// v0.7b divisions: Expansion Division tiles (design v0.7 §9). Kept out of TILE_IDS so HQ boards, content files and the
// HQ icon sheet are unchanged; only division boards hold these kinds.
export const DIVISION_TILE_IDS = ['sorting', 'dead_letter', 'walk_in', 'grill'] as const;
export type DivisionTileId = typeof DIVISION_TILE_IDS[number];
// end v0.7b divisions
// v0.8 franchise: special rooms the player buys in the Franchise Builder (never generated). Kept out of TILE_IDS too.
export const FRANCHISE_TILE_IDS = ['break_room', 'records', 'furnace'] as const;
export type FranchiseTileId = typeof FRANCHISE_TILE_IDS[number];
// end v0.8 franchise
export type TileId = typeof TILE_IDS[number] | DivisionTileId | FranchiseTileId;
export const TRAP_IDS = ['spikes', 'fire_jet', 'ice_floor', 'lightning_rod', 'poison_gas', 'net'] as const;
export type TrapId = typeof TRAP_IDS[number];
export const SKILL_IDS = ['throwing_stars', 'fireball', 'chain_lightning', 'ice_shard', 'poison_cloud', 'meteor', 'paper_cut', 'arcane_memo'] as const;
export type SkillId = typeof SKILL_IDS[number];
/**
 * Competitor Analysis v2 P7 (docs/58 §6.2): four run skills only the Site Visit deals. They are kept out of SKILL_IDS, so
 * the main game's raid offers, saves and content checks are unchanged; the battle engine fires any `BattleSkillId`.
 */
export const SV_SKILL_IDS = ['shredder', 'coffee_spill', 'hold_music', 'audit_trail'] as const;
export type SvSkillId = typeof SV_SKILL_IDS[number];
export type BattleSkillId = SkillId | SvSkillId;
export const STATUS_IDS = ['burn', 'freeze', 'shock', 'poison', 'bleed'] as const;
export type StatusId = typeof STATUS_IDS[number];
/** The six original HQ themes (the cycle before doc 57). Saves made under that cycle, and the Site Visit chapters, keep it. */
export const ORIGINAL_THEME_IDS = ['basement', 'crypt', 'vault', 'sewer', 'foundry', 'tower'] as const;
/**
 * Doc 57 (queue item 15, approved 2026-12-25): the 13 HQ themes in climbing order. `themeFor` cycles them, so D7 is
 * Level B13 and Basement II arrives at D14. A dungeon keeps the theme stored at its creation (`DungeonState.theme`).
 */
export const THEME_IDS = [...ORIGINAL_THEME_IDS, 'parking', 'callcentre', 'servers', 'hr', 'marketing', 'legal', 'executive'] as const;
export type ThemeId = typeof THEME_IDS[number];
export const MEMO_EFFECTS = ['gold_gain', 'gold_loss', 'party_heal', 'party_damage', 'party_buff', 'monster_heal', 'trap_upgrade', 'card_draw', 'soul_gain', 'nothing', 'red_tape' /* v0.9 WP-02 */] as const;
export type MemoEffect = typeof MEMO_EFFECTS[number];
export const BOSS_GATES = ['mini', 'mid', 'final'] as const;
export type BossGate = typeof BOSS_GATES[number];
