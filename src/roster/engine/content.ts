/** Shared progression content (M5): tunables and data. Values are first proposals to tune with Q2's sims. */
import type { Faction, Track } from './types';

export const ROSTER = {
  /** L-06: no XP for content more than this many levels below the unit. */
  xpFloorGap: 5,
  /** DA-031: a job's mastery XP needed before its trait can fill the inherit slot (Expedition rank 3 at 12 XP a rank). */
  inheritAtXp: 36,
  boardSize: 4,
  /** A hire's Gold price, rising gently with hires made. */
  hirePrice: (hires: number) => 200 + 100 * hires,
};

/** DESIGN §6.4: ten upgrades a track a cycle; all three complete → one boost; rank r needs r cycles, then promotion. */
export const TRAINING = {
  perTrack: 10, perUpgradePct: 1, boostPct: 5,
  /** Gold for the next upgrade, by the faction's total upgrades bought. */
  price: (bought: number) => Math.round(50 * 1.06 ** bought),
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
};
/** Blacksmith recipes from the materials the modes bank. */
export const RECIPES: Record<string, { gear: string; materials: Record<string, number>; gold: number }> = {
  thread_cloak: { gear: 'thread_cloak', materials: { thread: 3 }, gold: 150 },
};
export const BLACKSMITH = {
  /** Gold to level an item from `level`. */
  levelPrice: (level: number) => Math.round(80 * 1.25 ** (level - 1)),
  maxLevel: 20,
  /** Each level adds this share of the base stats; each grade multiplies them. */
  perLevel: 0.1, perGrade: 0.25, maxGrade: 7,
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
