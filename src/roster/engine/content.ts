/** Shared progression content (M5): tunables and data. Values are first proposals to tune with Q2's sims. */
import type { Faction, Track } from './types';

export const ROSTER = {
  /** L-06: no XP for content more than this many levels below the unit. */
  xpFloorGap: 5,
  /** DA-031: a job's mastery XP needed before its trait can fill the inherit slot (Expedition rank 3 at 12 XP a rank). */
  inheritAtXp: 36,
  boardSize: 4,
  /** docs/103 L-15: the roster holds at most this many of each faction (hiring past it: "Roster full."). */
  maxHeroes: 12, maxMonsters: 12,
  /** L-15: a board refresh costs this much Gold, free once a (UTC) day when nothing on the board can be hired. */
  refreshPrice: 100,
};

/** docs/103 L-11: recruit fees flat by rarity (Q2's wallet model), the board's odds, and a small stat edge. */
export const RARITY: Record<'common' | 'uncommon' | 'rare' | 'epic', { fee: number; weight: number; statPct: number }> = {
  common: { fee: 0, weight: 60, statPct: 0 }, uncommon: { fee: 1200, weight: 25, statPct: 5 },
  rare: { fee: 2500, weight: 11, statPct: 10 }, epic: { fee: 5000, weight: 4, statPct: 15 },
};
export type Rarity = keyof typeof RARITY;

/** Q2's mean Gold per XP across the modes by level (tools/sim/WALLET.md), held at level 10's beyond it. */
const GOLD_PER_XP: [number, number][] = [[1, 11.9], [3, 13], [5, 13.2], [8, 13.7], [10, 14.2]];
export function goldPerXp(level: number): number {
  const L = Math.max(1, Math.min(10, level));
  for (let i = 1; i < GOLD_PER_XP.length; i++) {
    const [l1, g1] = GOLD_PER_XP[i - 1]!, [l2, g2] = GOLD_PER_XP[i]!;
    if (L <= l2) return g1 + ((g2 - g1) * (L - l1)) / (l2 - l1);
  }
  return GOLD_PER_XP.at(-1)![1];
}
/** A level step's value (L → L+1): Gold per XP × the step's XP on the shared curve (10·L). */
export const levelValue = (level: number): number => goldPerXp(level) * 10 * level;

/** DESIGN §6.4: ten upgrades a track a cycle; all three complete → one boost; rank r needs r cycles, then promotion. */
export const TRAINING = {
  perTrack: 10, perUpgradePct: 1, boostPct: 5,
  /** docs/103 L-10 (re-ruled): DA-028's stat tracks at 50 × 1.03^bought per faction (fitted to ~20% of break-even
   *  income: cycle 1 about 2.4k Gold, cycle 2 about 8.2k). */
  price: (bought: number) => Math.round(50 * 1.03 ** bought),
  tracks: ['atk', 'def', 'hp'] as Track[],
};

export interface FormDef { form: string; level: number; stats: Partial<Record<'hp' | 'atk' | 'def' | 'mag' | 'res', number>>; material?: { id: string; count: number } }
/** DA-030: species trees (branches; secret forms later). Stats are percent for the form. */
export const EVOLUTIONS: Record<string, FormDef[]> = {
  slime_intern: [{ form: 'magma_slime', level: 10, stats: { atk: 15 } }, { form: 'frost_slime', level: 10, stats: { def: 15 } }],
  goblin_grunt: [{ form: 'goblin_brute', level: 10, stats: { hp: 15 } }, { form: 'goblin_scout', level: 10, stats: { atk: 10, def: 5 } }],
  imp_marketing: [{ form: 'imp_hexer', level: 10, stats: { mag: 15 } }],
};

export interface GearDef { id: string; slot: 'weapon' | 'armor' | 'trinket'; faction: Faction | 'any'; stats: Partial<Record<'hp' | 'atk' | 'def' | 'mag' | 'res', number>> }
/** DESIGN §9.1: universal and faction gear. The first six are the Expedition's boss drops; the cloak is the Guild thread recipe. */
export const GEAR_DEFS: Record<string, GearDef> = {
  bouncer_buckler: { id: 'bouncer_buckler', slot: 'armor', faction: 'hero', stats: { def: 6, hp: 20 } },
  lucky_lanyard: { id: 'lucky_lanyard', slot: 'trinket', faction: 'any', stats: { atk: 3, mag: 3 } },
  compliance_seal: { id: 'compliance_seal', slot: 'trinket', faction: 'any', stats: { res: 8 } },
  audit_gloves: { id: 'audit_gloves', slot: 'weapon', faction: 'hero', stats: { atk: 8 } },
  dragon_scale_vest: { id: 'dragon_scale_vest', slot: 'armor', faction: 'any', stats: { def: 10, res: 6 } },
  golden_parachute: { id: 'golden_parachute', slot: 'trinket', faction: 'any', stats: { hp: 40 } },
  thread_cloak: { id: 'thread_cloak', slot: 'armor', faction: 'hero', stats: { res: 6, hp: 15 } },
  // docs/103 L-09: every unit wears three pieces; a recruit arrives with them at tier 1.
  starter_blade: { id: 'starter_blade', slot: 'weapon', faction: 'any', stats: { atk: 2, mag: 2 } },
  starter_vest: { id: 'starter_vest', slot: 'armor', faction: 'any', stats: { def: 2, hp: 6 } },
  starter_charm: { id: 'starter_charm', slot: 'trinket', faction: 'any', stats: { res: 2 } },
};
export const STARTER_GEAR = ['starter_blade', 'starter_vest', 'starter_charm'];
/** Blacksmith recipes from the materials the modes bank. */
export const RECIPES: Record<string, { gear: string; materials: Record<string, number>; gold: number }> = {
  thread_cloak: { gear: 'thread_cloak', materials: { thread: 3 }, gold: 150 },
};
export const BLACKSMITH = {
  /** docs/103 L-09 (the lead: correct as first built): reaching tier t costs 70 × 1.10^t, and tier 1 comes free with the
   *  recruit, so the upgrade from `level` to the next costs the next tier's price (tier 2: 85). */
  levelPrice: (level: number) => Math.round(70 * 1.1 ** (level + 1)),
  maxLevel: 20,
  /** Each level adds this share of the base stats; each grade multiplies them. */
  perLevel: 0.3, perGrade: 0.25, maxGrade: 7, // L-13: gear stats scale with level (0.1 → 0.3)
};

/** Recruits: production hero classes and monster kinds, with role titles (no names). */
export const HERO_CLASSES = ['knight', 'rogue', 'mage', 'cleric', 'ranger', 'barbarian', 'bard', 'paladin'];
export const MONSTER_KINDS = ['goblin_grunt', 'slime_intern', 'imp_marketing', 'skeleton_clerk', 'goblin_shaman'];
export const TITLES: Record<string, string[]> = {
  knight: ['Shield-bearer', 'Gate warden'], rogue: ['Lockpick', 'Night runner'], mage: ['Hedge scholar', 'Lamp reader'], cleric: ['Field medic', 'Bell keeper'],
  ranger: ['Tracker', 'Trail scout'], barbarian: ['Brawler', 'Axe hand'], bard: ['Tavern voice', 'Road singer'], paladin: ['Oath-sworn', 'Chapel guard'],
  goblin_grunt: ['Night porter', 'Shift lead'], slime_intern: ['Mop crew', 'Filing assistant'], imp_marketing: ['Pamphleteer', 'Sign painter'],
  skeleton_clerk: ['Archivist', 'Ledger keeper'], goblin_shaman: ['Brew hand', 'Candle tender'],
};
/** The starting roster: the Guild's four and the Defense crew (the heroes' Expedition jobs by role). */
export const STARTING = {
  heroes: [['knight', 'vanguard'], ['rogue', 'duelist'], ['mage', 'stormcaller'], ['cleric', 'warden']] as [string, string][],
  monsters: ['goblin_grunt', 'slime_intern', 'imp_marketing'],
};
export const JOB_IDS = ['vanguard', 'duelist', 'stormcaller', 'warden'];
