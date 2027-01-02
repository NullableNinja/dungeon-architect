/**
 * Adventurer's Guild content (M4): tunables, abilities, presets, the starting recruits and routes. Data only; ids are
 * roles (working copy, no canon). Values are starting points for the sim.
 */
import type { ActionId, Adventurer, Foe, PresetId, Role, Rule } from './types';

export const GUILD = {
  /** Game time one floor takes (a fight and the walk to the next). L-07: 60 s, so a grotto run takes 10 min. */
  floorMs: 60_000,
  /** L-07: a dispatch without a material target comes home within this much game time (min). */
  maxSortieMin: 60,
  /** L-03: a repeat without a material target stops after this many route clears. */
  repeatClears: 8,
  /** The most away time one settlement counts. */
  awayCapHours: 8,
  /** Consecutive wipes on one floor that stop a repeat. */
  wipeStop: 2,
  /** XP each party member earns per floor cleared (applied once, at the return). */
  xpPerFloor: 2,
  /** Max HP when the shell passes no `maxHpOf` (tests; the adapter's production HP otherwise). */
  fallbackHp: (level: number) => 100 + 20 * level,
};

/** Tactic actions: energy cost, cooldown in the hero's turns, and the report wording. */
export const ABILITIES: Record<ActionId, { name: string; cost: number; cooldown: number; done: string }> = {
  attack: { name: 'Attack', cost: 0, cooldown: 0, done: 'Attacked.' },
  pass: { name: 'Pass', cost: 0, cooldown: 0, done: 'Waited.' },
  guard: { name: 'Guard', cost: 10, cooldown: 2, done: 'Guarded the party.' },
  revive: { name: 'Revive', cost: 40, cooldown: 3, done: 'Revived a fallen ally.' },
  greater_heal: { name: 'Greater Heal', cost: 30, cooldown: 1, done: 'Healed the wounded ally at {hp}% HP.' },
  group_heal: { name: 'Group Heal', cost: 40, cooldown: 2, done: 'Healed the whole party.' },
  cleanse: { name: 'Cleanse', cost: 20, cooldown: 1, done: 'Cleansed an ally.' },
  blessing: { name: 'Defensive Blessing', cost: 30, cooldown: 4, done: 'Blessed the party.' },
  execute: { name: 'Execute', cost: 20, cooldown: 1, done: 'Finished off a weakened foe.' },
  strike: { name: 'Power strike', cost: 20, cooldown: 1, done: 'Landed a power strike.' },
  ultimate: { name: 'Ultimate', cost: 100, cooldown: 0, done: 'Unleashed an ultimate.' },
};

const R = (when: Rule['when'], target: Rule['target'], action: Rule['action']): Rule => ({ when, target, action });
// The vocabulary's fixed thresholds (S2's views, src/guild/ui/stub.ts): an ally below 30%, two allies below 60%, a foe
// below 25%, my HP below 30%. Presets use only these, so every preset reads in the editor exactly as it plays.
const ATTACK = R({ t: 'always' }, 'frontEnemy', 'attack');
const ALLY_LOW = { t: 'allyHpBelow', pct: 30 } as const, ALLIES_HURT = { t: 'alliesBelow', count: 2, pct: 60 } as const;
const FOE_WEAK = { t: 'enemyHpBelow', pct: 25 } as const, SELF_LOW = { t: 'selfHpBelow', pct: 30 } as const;
const healer: Rule[] = [
  R({ t: 'allyDown' }, 'downAlly', 'revive'), R(ALLY_LOW, 'lowestAlly', 'greater_heal'),
  R(ALLIES_HURT, 'party', 'group_heal'), R({ t: 'allyHasStatus', status: 'ink_blot' }, 'statusAlly', 'cleanse'),
];
/** The seven presets (DA register §7.5): a production stance plus default rules by role. Edit a copy to customise. */
export const PRESETS: Record<PresetId, { name: string; stance: string; rules: Record<Role, Rule[]> }> = {
  balanced: { name: 'Balanced', stance: 'balanced', rules: {
    tank: [R(ALLIES_HURT, 'party', 'guard'), ATTACK],
    bruiser: [R(FOE_WEAK, 'weakestEnemy', 'execute'), ATTACK],
    caster: [R({ t: 'bossPresent' }, 'boss', 'ultimate'), ATTACK],
    support: [...healer, R({ t: 'bossPresent', lacking: 'blessed' }, 'party', 'blessing'), ATTACK] } },
  aggressive: { name: 'Aggressive', stance: 'allout', rules: {
    tank: [R({ t: 'always' }, 'frontEnemy', 'ultimate'), ATTACK],
    bruiser: [R(FOE_WEAK, 'weakestEnemy', 'strike'), R({ t: 'enemyRole', role: 'healer' }, 'healerEnemy', 'strike'), ATTACK],
    caster: [R({ t: 'always' }, 'frontEnemy', 'ultimate'), ATTACK],
    support: [R({ t: 'allyDown' }, 'downAlly', 'revive'), R(ALLY_LOW, 'lowestAlly', 'greater_heal'), ATTACK] } },
  defensive: { name: 'Defensive', stance: 'hold', rules: {
    tank: [R(ALLY_LOW, 'party', 'guard'), ATTACK],
    bruiser: [R(SELF_LOW, 'self', 'guard'), ATTACK], caster: [R({ t: 'bossPresent' }, 'boss', 'ultimate'), ATTACK],
    support: [...healer, R({ t: 'bossPresent', lacking: 'blessed' }, 'party', 'blessing'), ATTACK] } },
  boss_hunter: { name: 'Boss Hunter', stance: 'protect', rules: {
    tank: [R({ t: 'bossPresent' }, 'party', 'guard'), ATTACK],
    bruiser: [R({ t: 'bossPresent' }, 'boss', 'ultimate'), R({ t: 'bossPresent' }, 'boss', 'strike'), ATTACK],
    caster: [R({ t: 'bossPresent' }, 'boss', 'ultimate'), R({ t: 'bossPresent' }, 'boss', 'strike'), ATTACK],
    support: [...healer, R({ t: 'bossPresent', lacking: 'blessed' }, 'party', 'blessing'), ATTACK] } },
  treasure: { name: 'Treasure Hunter', stance: 'balanced', rules: {
    tank: [ATTACK], bruiser: [R(FOE_WEAK, 'weakestEnemy', 'execute'), ATTACK],
    caster: [R({ t: 'bossPresent' }, 'boss', 'ultimate'), ATTACK], support: [...healer, ATTACK] } },
  experience: { name: 'Experience Farming', stance: 'balanced', rules: {
    tank: [ATTACK], bruiser: [R({ t: 'always' }, 'allEnemies', 'strike'), ATTACK], caster: [R({ t: 'always' }, 'allEnemies', 'strike'), ATTACK], support: [...healer, ATTACK] } },
  survival: { name: 'Survival', stance: 'hold', rules: {
    tank: [R(ALLIES_HURT, 'party', 'guard'), ATTACK],
    bruiser: [R(SELF_LOW, 'self', 'guard'), ATTACK],
    caster: [R(SELF_LOW, 'self', 'guard'), ATTACK],
    support: [R({ t: 'allyDown' }, 'downAlly', 'revive'), R(SELF_LOW, 'self', 'guard'), R(ALLIES_HURT, 'party', 'group_heal'), ATTACK] } },
};

/** The first four recruits (production hero classes; names come later, with the narrative author). */
export const STARTING_RECRUITS: Adventurer[] = [
  { id: 'r0', classId: 'knight', role: 'tank', level: 1, xp: 0, plan: { preset: 'balanced' } },
  { id: 'r1', classId: 'rogue', role: 'bruiser', level: 1, xp: 0, plan: { preset: 'balanced' } },
  { id: 'r2', classId: 'mage', role: 'caster', level: 1, xp: 0, plan: { preset: 'balanced' } },
  { id: 'r3', classId: 'cleric', role: 'support', level: 1, xp: 0, plan: { preset: 'balanced' } },
];
/** Level from XP (level n needs 10·n(n−1)/2). */
export const levelFromXp = (xp: number): number => { let l = 1; while ((10 * l * (l + 1)) / 2 <= xp) l++; return l; };

const POOLS = [['slime_intern', 'goblin_grunt', 'imp_marketing'], ['skeleton_clerk', 'spider_hr', 'goblin_shaman'], ['mimic_accountant', 'ogre_bouncer', 'gremlin_it']];
const BOSSES = ['ogre_bouncer', 'cultist_compliance_officer', 'dragon_cfo'];
const HEALERS = new Set(['skeleton_clerk']);
const CASTERS = new Set(['goblin_shaman', 'imp_marketing']);
const foe = (kind: string, level: number, boss = false): Foe => ({ kind, level, ...(boss ? { boss } : {}), ...(HEALERS.has(kind) ? { role: 'healer' as const } : CASTERS.has(kind) ? { role: 'caster' as const } : {}) });
/** A deterministic party of three from a pool, rotated by floor. */
const trio = (pool: string[], floor: number, level: number): Foe[] => [0, 1, 2].map(i => foe(pool[(floor + i) % pool.length]!, level));

/** The grotto's difficulty (tuned with the sim: a fresh party should not clear it every time). */
export const GROTTO = { base: 4, perFloor: 1, bossLevel: 12 }; // L-02 base 3; L-12 base 4 (the party wears the roster's starter gear)

export interface RouteDef { id: string; floors: number; material: string; materialPerClear: number; foes: (floor: number) => Foe[]; gold: (floor: number) => number }
/** Regional routes (DA-042): ten floors and a local boss; the completion material is guaranteed. One to start (M4). */
export const ROUTES: Record<string, RouteDef> = {
  mushroom_grotto: { id: 'mushroom_grotto', floors: 10, material: 'thread', materialPerClear: 1,
    foes: f => (f >= 10 ? [foe(BOSSES[0]!, GROTTO.bossLevel, true), foe('slime_intern', GROTTO.bossLevel - 1)] : trio(POOLS[0]!, f, GROTTO.base + Math.floor(f * GROTTO.perFloor))),
    gold: f => 6 + f * 2 },
};
/** The central endless dungeon (DA-042): a boss every ten floors; blocks remix the regional pools. */
export const ENDLESS = {
  bossEvery: 10,
  level: (f: number) => 1 + Math.floor(f * 0.8),
  foes(f: number): Foe[] {
    const block = Math.floor((f - 1) / 10), pool = POOLS[block % POOLS.length]!, lv = ENDLESS.level(f);
    return f % 10 === 0 ? [foe(BOSSES[block % BOSSES.length]!, lv + 1, true), foe(pool[0]!, lv)] : trio(pool, f, lv);
  },
  gold: (f: number) => 8 + f * 3, // L-04 amended (Q2's re-check at 60 s floors): 8 + 3f
  /** A boss floor's first-clear prize, paid once. */
  firstClearGold: (f: number) => 50 * f,
};
