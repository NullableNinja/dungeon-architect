import type { ClassId, SkillId, StatusId } from './types';

/** v0.5 run skills (design section 7). Every stationed monster in a fight fires each skill it has on its own cadence. */
export type Element = 'physical' | 'magic' | 'fire' | 'ice' | 'shock' | 'poison';
export interface SkillSpec { element: Element; every: number; scale: number; status?: StatusId; aoe?: boolean }
export const SKILLS: Record<SkillId, SkillSpec> = {
  throwing_stars: { element: 'physical', every: 2, scale: 0.35 },
  fireball: { element: 'fire', every: 3, scale: 1.1, status: 'burn' },
  chain_lightning: { element: 'shock', every: 3, scale: 0.6, status: 'shock' },
  ice_shard: { element: 'ice', every: 3, scale: 0.8, status: 'freeze' },
  poison_cloud: { element: 'poison', every: 4, scale: 0.25, status: 'poison', aoe: true },
  meteor: { element: 'fire', every: 6, scale: 1.2, aoe: true },
  paper_cut: { element: 'physical', every: 2, scale: 0.15, status: 'bleed' },
  arcane_memo: { element: 'magic', every: 3, scale: 1.0 },
};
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
