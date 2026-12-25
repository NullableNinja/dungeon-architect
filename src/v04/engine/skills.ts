import type { BattleSkillId, ClassId, StatusId } from './types';

/** v0.5 run skills (design section 7). Every stationed monster in a fight fires each skill it has on its own cadence. */
export type Element = 'physical' | 'magic' | 'fire' | 'ice' | 'shock' | 'poison';
export interface SkillSpec { element: Element; every: number; scale: number; status?: StatusId; aoe?: boolean }
export const SKILLS: Record<BattleSkillId, SkillSpec> = {
  throwing_stars: { element: 'physical', every: 2, scale: 0.35 },
  fireball: { element: 'fire', every: 3, scale: 1.1, status: 'burn' },
  chain_lightning: { element: 'shock', every: 3, scale: 0.6, status: 'shock' },
  ice_shard: { element: 'ice', every: 3, scale: 0.8, status: 'freeze' },
  poison_cloud: { element: 'poison', every: 4, scale: 0.25, status: 'poison', aoe: true },
  meteor: { element: 'fire', every: 6, scale: 1.2, aoe: true },
  paper_cut: { element: 'physical', every: 2, scale: 0.15, status: 'bleed' },
  arcane_memo: { element: 'magic', every: 3, scale: 1.0 },
  // Competitor Analysis v2 P7 (docs/58 §6.2): the Site Visit's four new actives (never dealt in a raid).
  shredder: { element: 'physical', every: 4, scale: 0.12, status: 'bleed' },
  coffee_spill: { element: 'fire', every: 3, scale: 0.7, status: 'burn' },
  hold_music: { element: 'magic', every: 4, scale: 0.3 },
  audit_trail: { element: 'magic', every: 3, scale: 0.5 },
};
/** v2 P7: Audit Trail's mark: the marked foe takes this much more damage, for this many of its own actions. */
export const MARK = { damageTakenPct: 25, actions: 3 } as const;
/** v2 P7: Hold Music shifts every foe's turn gauge back by this much; evolved, it also Weakens for this many actions. */
export const HOLD_MUSIC = { gauge: 300, weaken: 2 } as const;
export const SKILL_MAX_LEVEL = 5;
/** Level 5 is the evolved form. */
export const isEvolved = (level: number) => level >= SKILL_MAX_LEVEL;
export const skillLevelMult = (level: number) => 1 + 0.25 * (Math.min(level, SKILL_MAX_LEVEL) - 1);

/** Percent damage reduction by hero class and element (shown on the hero card). */
export const CLASS_RESIST: Record<ClassId, Partial<Record<Element, number>>> = {
  knight: { physical: 15 }, mage: { fire: 30, magic: 15 }, cleric: { poison: 30 }, rogue: { poison: 15 },
  ranger: { ice: 20 }, barbarian: { ice: 30 }, bard: { magic: 20 }, paladin: { shock: 30, magic: 10 },
};

/** Status strengths: damage-over-time is a percent of the victim's max HP per tick (so it scales everywhere). */
export const STATUS = {
  burn: { ticks: 3, pctMaxHp: 4 },
  poison: { ticks: 4, pctMaxHp: 3 },
  bleed: { ticks: 3, pctMaxHp: 3 },
  shock: { ticks: 2, damageTakenPct: 25 },
  freeze: { skips: 1 },
};
