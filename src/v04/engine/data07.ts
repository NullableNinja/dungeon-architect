import type { MonsterSpec } from './data';
import type { MonsterRarity, MonsterTier, Stats } from './types';
import { ECON, LITE_R6, SHIPPED } from './econFlag'; // Package B Lite + R6

/**
 * v0.7 Expanded Roster numbers (design §13, Claude-owned). Text lives in roster07Text.ts until ChatGPT's monsters.json
 * covers the new ids; looks fall back to a placeholder sprite until the monster library has them.
 */
const s = (hp: number, atk: number, def: number, mag: number, res: number, spd: number, crit: number, dodge: number): Stats =>
  ({ hp, atk, def, mag, res, spd, crit, critdmg: 0, dodge });

/** Base stats are role baselines comparable to the Common eight; the rarity multiplier (RARITY_STAT_MULT) is applied on top. */
export const V07_MONSTERS = {
  // ---------- Uncommon (rank 2, hire ×2) ----------
  hellhound_courier: { role: 'bruiser', attack: 'physical', base: s(115, 22, 9, 0, 8, 130, 10, 8), special: 'drain', unlockRank: 2, rarity: 'uncommon' },
  gargoyle_night_guard: { role: 'tank', attack: 'physical', base: s(230, 16, 24, 0, 12, 70, 3, 0), special: 'counter', unlockRank: 2, rarity: 'uncommon', taunt: true },
  kobold_trap_technician: { role: 'caster', attack: 'physical', base: s(90, 19, 7, 0, 9, 105, 8, 8), special: 'trapcraft', unlockRank: 2, rarity: 'uncommon', targetsBack: true },
  orc_union_rep: { role: 'bruiser', attack: 'physical', base: s(150, 24, 12, 0, 8, 90, 7, 2), special: 'howl', unlockRank: 2, rarity: 'uncommon' },
  mummy_records_clerk: { role: 'tank', attack: 'physical', base: s(210, 14, 16, 0, 16, 72, 3, 1), special: 'regrow', unlockRank: 2, rarity: 'uncommon', taunt: true },
  gremlin_it: { role: 'caster', attack: 'magic', base: s(80, 6, 5, 21, 12, 120, 6, 9), special: 'multi', unlockRank: 2, rarity: 'uncommon' },
  cultist_compliance_officer: { role: 'support', attack: 'magic', base: s(100, 8, 8, 18, 16, 92, 3, 3), special: 'cleanse', unlockRank: 2, rarity: 'uncommon' },
  wisp_consultant: { role: 'caster', attack: 'magic', base: s(75, 5, 5, 22, 14, 115, 6, 14), special: 'charm', unlockRank: 2, rarity: 'uncommon' },
  // ---------- Rare (rank 4, hire ×4) ----------
  succubus_sales_rep: { role: 'caster', attack: 'magic', base: s(90, 7, 6, 24, 14, 110, 8, 9), special: 'charm', unlockRank: 4, rarity: 'rare' },
  lich_accountant: { role: 'support', attack: 'magic', base: s(95, 6, 7, 22, 18, 88, 3, 3), special: 'raise', unlockRank: 4, rarity: 'rare' },
  minotaur_middle_manager: { role: 'bruiser', attack: 'physical', base: s(170, 27, 14, 0, 8, 85, 8, 1), special: 'rage', unlockRank: 4, rarity: 'rare' },
  werewolf_night_lead: { role: 'bruiser', attack: 'physical', base: s(140, 24, 10, 0, 8, 112, 10, 6), special: 'howl', unlockRank: 4, rarity: 'rare' },
  banshee_receptionist: { role: 'caster', attack: 'magic', base: s(85, 6, 6, 22, 16, 105, 5, 10), special: 'scream', unlockRank: 4, rarity: 'rare' },
  plague_doctor: { role: 'support', attack: 'magic', base: s(105, 8, 9, 20, 16, 90, 3, 3), special: 'cleanse', unlockRank: 4, rarity: 'rare' },
  brimstone_golem_doorman: { role: 'tank', attack: 'physical', base: s(270, 18, 24, 0, 14, 62, 3, 0), special: 'counter', unlockRank: 4, rarity: 'rare', taunt: true },
  wraith_auditor: { role: 'caster', attack: 'magic', base: s(85, 6, 5, 23, 15, 108, 6, 12), special: 'drain', unlockRank: 4, rarity: 'rare' },
  // ---------- Epic (rank 6, hire ×8) ----------
  fallen_angel_chaplain: { role: 'support', attack: 'magic', base: s(115, 10, 10, 22, 18, 95, 4, 4), special: 'raise', unlockRank: 6, rarity: 'epic' },
  beholder_auditor: { role: 'caster', attack: 'magic', base: s(100, 6, 8, 25, 16, 92, 6, 3), special: 'gaze', unlockRank: 6, rarity: 'epic' },
  djinn_concierge: { role: 'caster', attack: 'magic', base: s(95, 6, 7, 24, 15, 105, 6, 7), special: 'hoard', unlockRank: 6, rarity: 'epic' },
  chimera_liaison: { role: 'bruiser', attack: 'physical', base: s(160, 26, 12, 0, 10, 100, 9, 3), special: 'scream', unlockRank: 6, rarity: 'epic' },
  // ---------- Legendary (Hiring Contracts only) ----------
  hydra_board_member: { role: 'tank', attack: 'physical', base: s(260, 20, 22, 0, 16, 78, 4, 1), special: 'regrow', unlockRank: 1, rarity: 'legendary', taunt: true },
  dragon_cfo: { role: 'bruiser', attack: 'magic', base: s(160, 8, 14, 26, 14, 95, 8, 2), special: 'hoard', unlockRank: 1, rarity: 'legendary' },
  kraken_logistics_chief: { role: 'bruiser', attack: 'physical', base: s(180, 24, 16, 0, 12, 90, 7, 2), special: 'multi', unlockRank: 1, rarity: 'legendary' },
  archdemon_vp: { role: 'caster', attack: 'magic', base: s(110, 8, 9, 26, 18, 100, 7, 5), special: 'howl', unlockRank: 1, rarity: 'legendary' },
} satisfies Record<string, MonsterSpec>;

/**
 * Stat multiplier on hp/atk/def/mag/res by the monster's own rarity (speed and the capped chance stats are left alone).
 * One rarity system: a type's tier is only its starting rarity.
 */
export const RARITY_STAT_MULT: Record<MonsterRarity, number> = { common: 1, uncommon: 1.15, rare: 1.32, epic: 1.52, legendary: 1.75, mythic: 2.05 };
/** Hire price multiplier by the recruit's rarity (legendary only appears in the tavern as a very rare high-rank roll). */
export const RARITY_HIRE_MULT: Record<MonsterRarity, number> = { common: 1, uncommon: 2, rare: 4, epic: 8, legendary: 16, mythic: 32 };
/**
 * S3 (the lead, Tommy's ask and Q2's change, 2026-12-28; behind `flatHires`): the hire price by rarity, flat, times the
 * careers / Strategy Board discount. No head-count growth, no back-office rate, no 5-free-hire grant; commons are free
 * and only open desks limit them (mythic 1,600 confirmed). The Merger fee is unchanged (PROMOTE).
 */
export const FLAT_HIRE: Record<MonsterRarity, number> = { common: 0, uncommon: 100, rare: 200, epic: 400, legendary: 800, mythic: 1600 };
/**
 * Tavern recruits sometimes arrive one rarity above their type's tier: percent chance by rank (Claude call). The step to
 * legendary (epic types only) needs rank 8 and is a quarter as likely. Mythic never comes from the tavern.
 */
export const rarityBumpPct = (rank: number) => (rank >= 6 ? 8 : rank >= 4 ? 5 : rank >= 2 ? 3 : 0);
export const LEGENDARY_BUMP = { rank: 8, share: 0.25 };
/** Promotion by merge: three of a type and rarity become one of the next rarity, up to epic. Gold fee (Claude call). */
// v0.8 recruiting D1 (docs/36 §6, approved by Tommy 2026-12-23): fee base 250 → 150; tier ×3 and rank ×1.42 unchanged.
export const PROMOTE = { maxRarity: 'epic' as MonsterRarity, feeBase: 150, feeTierGrowth: 3, feeRankGrowth: 1.42 };
/**
 * v0.8 recruiting D2 (docs/36 §6, approved by Tommy 2026-12-23): Exit Interview. A raid won at a dungeon that was not
 * cleared before it has `chance` to leave a voucher for one free tavern hire; at most `cap` are held.
 */
// Package B R3 (Lite + R6): 50% a frontier win, hold 6; set at run time by setEconLiteR6 (engine/econ.ts).
export const EXIT_INTERVIEW: { chance: number; cap: number } = ECON.liteR6 ? { chance: LITE_R6.exitChance, cap: LITE_R6.exitCap } : { chance: SHIPPED.exitChance, cap: SHIPPED.exitCap };
/** Company rank at which the tavern starts offering each tier. */
export const TIER_UNLOCK_RANK: Record<MonsterTier, number> = { common: 1, uncommon: 2, rare: 4, epic: 6, legendary: Infinity };
export const TAVERN_TIERS = ['common', 'uncommon', 'rare', 'epic'] as const satisfies readonly MonsterTier[];

/** Tavern tier odds (percent: common / uncommon / rare / epic) by company rank; rank 6 is 50 / 30 / 15 / 5 (design §13). */
const TAVERN_ODDS: [number, number, number, number][] = [
  [100, 0, 0, 0], [80, 20, 0, 0], [72, 28, 0, 0], [62, 28, 10, 0], [56, 30, 14, 0], [50, 30, 15, 5],
  [46, 30, 17, 7], [42, 30, 19, 9], [39, 30, 20, 11], [36, 30, 21, 13], [34, 30, 22, 14], [32, 30, 23, 15],
];
export function tavernTierOdds(rank: number): Record<(typeof TAVERN_TIERS)[number], number> {
  const row = TAVERN_ODDS[Math.max(1, Math.min(TAVERN_ODDS.length, Math.floor(rank))) - 1]!;
  return { common: row[0], uncommon: row[1], rare: row[2], epic: row[3] };
}

/** Hiring Contract (design §13): gems for a guaranteed legendary-type recruit; pity guarantees a type you don't have yet. */
export const CONTRACT = { gems: 150, pity: 3 };
/** Mythic Contract (Tommy): the gem "purchase" route to a mythic recruit (legendary types at mythic rarity), same pity rule. */
export const MYTHIC_CONTRACT = { gems: 600, pity: 3 };

/** v0.7 Investor Buyout (re-exported by buyout.ts): opens after dungeon `unlockDungeon`; each share adds `sharePct`%. */
export const BUYOUT = { unlockDungeon: 5, sharePct: 2, base: 3, power: 1.8 } as const;
