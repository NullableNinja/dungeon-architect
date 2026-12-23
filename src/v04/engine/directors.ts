import { MONSTERS, TUNING } from './data';
import { themeText } from './content05';
import { dungeonOf, type DungeonState } from './dungeon';
import { THEME_IDS, type MonsterId, type Stats, type ThemeId } from './types';
import type { Combatant, DirectorAbility, DirectorAura, DirectorConfig } from './battle';
import type { CompanyState } from './company';

/**
 * v0.7 Directors (design 2026-12-23 §3): each theme's Lord joins the board on the first clear of a dungeon of that
 * theme; later first clears of the same theme add tenure. A Director sits in one dungeon's Director's Chair, fights
 * in that dungeon's final-boss battle and lends its aura to every battle there. Pure functions; errors are readable.
 */
export interface DirectorState { id: ThemeId; level: number; tenure: number; /** Review I2: the deepest HQ dungeon already counted for tenure. */ tenureN?: number }
export interface DirectorSpec {
  aura: DirectorAura; ability: DirectorAbility; auraText: string; abilityName: string; abilityText: string;
  /** Placeholder art until the Director portraits land: this monster type with a crown treatment. */
  placeholder: MonsterId;
}
export const DIRECTORS: Record<ThemeId, DirectorSpec> = {
  basement: { aura: 'goblin_attack', ability: 'mob_rule', auraText: 'Goblins +20% attack', abilityName: 'Mob Rule', abilityText: 'All crew +30% speed for 2 actions', placeholder: 'goblin_grunt' },
  crypt: { aura: 'dot_boost', ability: 'late_fees', auraText: 'Burn, poison and bleed +50%', abilityName: 'Late Fees', abilityText: 'Drains 8% max HP from every hero, healing herself', placeholder: 'skeleton_clerk' },
  vault: { aura: 'pot_bonus', ability: 'compound_interest', auraText: 'Raid pot +25%', abilityName: 'Compound Interest', abilityText: 'Hits for 1.2×, compounding +20% per previous use', placeholder: 'mimic_accountant' },
  sewer: { aura: 'start_poison', ability: 'backflow', auraText: 'Heroes start each fight poisoned', abilityName: 'Backflow', abilityText: 'Poisons every hero, ×2 if already poisoned', placeholder: 'slime_intern' },
  foundry: { aura: 'trap_damage', ability: 'overtime', auraText: 'Traps +40% damage', abilityName: 'Overtime', abilityText: 'Crew deal ×1.5 damage for the rest of the fight (Overtime starts early)', placeholder: 'ogre_bouncer' },
  tower: { aura: 'freeze_chance', ability: 'bureaucracy', auraText: 'Freeze chance +15% for all ice effects', abilityName: 'Bureaucracy', abilityText: 'Freezes every hero once per fight', placeholder: 'goblin_shaman' },
};
/** Raid-level aura numbers (the battle-level ones live in battle.ts's v0.7 directors block). */
export const DIRECTOR_AURA = { potPct: 25, trapPct: 40, freezePct: 15 };
export const DIRECTOR_TUNING = { baseMult: 3, levelGrowth: 1.12, tenurePct: 10, costBase: 20, costGrowth: 1.18, levelsPerRank: 25 };
export const DIRECTOR_UNIT_PREFIX = 'dir:';

const fail = (message: string): never => { throw new Error(message); };
const SCALED = new Set(['hp', 'atk', 'def', 'mag', 'res']);
const isTheme = (id: unknown): id is ThemeId => typeof id === 'string' && (THEME_IDS as readonly string[]).includes(id);

export const directorName = (id: ThemeId) => themeText(id).lordName;
export const isDirectorUnit = (id: string) => id.startsWith(DIRECTOR_UNIT_PREFIX);
/** Theme of a Director battle unit id (`dir:<theme>`), if it is one. */
export const directorOfUnit = (id: string): ThemeId | null => { const t = id.slice(DIRECTOR_UNIT_PREFIX.length); return isDirectorUnit(id) && isTheme(t) ? t : null; };
/** Souls to raise a Director from `level` to `level + 1`. */
export const directorLevelCost = (level: number) => Math.round(DIRECTOR_TUNING.costBase * DIRECTOR_TUNING.costGrowth ** (level - 1));
export const directorMaxLevel = (rank: number) => DIRECTOR_TUNING.levelsPerRank * rank;
export const directorsOf = (c: Pick<CompanyState, 'directors'>): DirectorState[] => c.directors ?? [];
export const findDirector = (c: Pick<CompanyState, 'directors'>, id: string): DirectorState | undefined => directorsOf(c).find(d => d.id === id);
/** The dungeon number a Director sits in, if any. */
export const seatOf = (c: Pick<CompanyState, 'dungeons'>, id: string): number | null => c.dungeons.find(d => d.director === id)?.n ?? null;

/** `3 × goblin_grunt base` on hp/atk/def/mag/res, × 1.12^(level−1) × (1 + 0.1 × tenure) × the company rank multiplier. */
export function directorStats(c: Pick<CompanyState, 'rank'>, dir: Pick<DirectorState, 'level' | 'tenure'>): Stats {
  const base = MONSTERS.goblin_grunt.base;
  const mult = DIRECTOR_TUNING.baseMult * DIRECTOR_TUNING.levelGrowth ** (dir.level - 1) * (1 + DIRECTOR_TUNING.tenurePct / 100 * dir.tenure) * TUNING.rankStatMult ** (c.rank - 1);
  const out = { ...base };
  for (const key of Object.keys(out) as (keyof Stats)[]) if (SCALED.has(key)) out[key] = Math.round(base[key] * mult * 10) / 10;
  return out;
}

/** The Director seated in dungeon d, if it is a valid, joined Director. */
export function seatedDirector(c: Pick<CompanyState, 'directors'>, d: DungeonState): DirectorState | null {
  return d.director ? findDirector(c, d.director) ?? null : null;
}
/** Battle hook for dungeon d: the seated Director's aura and ability. `fighting` = the Director is a unit in this battle. */
export function directorConfig(c: Pick<CompanyState, 'directors'>, d: DungeonState, fighting = false): DirectorConfig | undefined {
  const dir = seatedDirector(c, d);
  if (!dir) return undefined;
  const spec = DIRECTORS[dir.id];
  return { aura: spec.aura, ability: spec.ability, ...(fighting ? { unit: DIRECTOR_UNIT_PREFIX + dir.id } : {}) };
}
/** The seated Director as a crew boss unit for dungeon d's final-boss battle; `hp` carries within a raid (0 = down). */
export function directorCombatant(c: Pick<CompanyState, 'directors' | 'rank'>, d: DungeonState, carriedHp?: number): Combatant | null {
  const dir = seatedDirector(c, d);
  if (!dir) return null;
  const spec = DIRECTORS[dir.id], monster = MONSTERS[spec.placeholder];
  const stats = directorStats(c, dir);
  const maxHp = Math.max(1, Math.round(stats.hp));
  const hp = carriedHp === undefined ? maxHp : Math.min(maxHp, carriedHp);
  if (hp <= 0) return null;
  return { id: DIRECTOR_UNIT_PREFIX + dir.id, side: 'crew', name: directorName(dir.id), kind: spec.placeholder, slot: 0, role: 'bruiser',
    attack: 'physical', special: spec.ability, taunt: monster.taunt, stats, hp, boss: true };
}
/** Aura check for raid-level effects (pot, traps, ice traps) in dungeon d. */
export const hasAura = (c: Pick<CompanyState, 'directors'>, d: DungeonState, aura: DirectorAura) => directorConfig(c, d)?.aura === aura;

// ---------- joining and tenure ----------
export interface DirectorEvent { id: ThemeId; joined: boolean; tenure: number }
/** Call on the FIRST clear of a dungeon of `theme`: the Lord joins (level 1), or a later clear adds +1 tenure. */
export function onThemeCleared(c: CompanyState, theme: ThemeId, n?: number, hq = true): { company: CompanyState; event: DirectorEvent | undefined } {
  const have = findDirector(c, theme);
  const counted = hq && n !== undefined ? n : 0;
  if (!have) return { company: { ...c, directors: [...directorsOf(c), { id: theme, level: 1, tenure: 0, ...(counted > 0 ? { tenureN: counted } : {}) }] }, event: { id: theme, joined: true, tenure: 0 } };
  // Review I2: tenure only for an HQ dungeon deeper than any already counted, so buyouts and divisions can't farm it.
  if (n !== undefined && (!hq || !(n > (have.tenureN ?? 0)))) return { company: c, event: undefined };
  const tenure = have.tenure + 1;
  return { company: { ...c, directors: directorsOf(c).map(d => (d.id === theme ? { ...d, tenure, ...(n !== undefined ? { tenureN: n } : {}) } : d)) }, event: { id: theme, joined: false, tenure } };
}

// ---------- levelling ----------
export function levelUpDirector(c: CompanyState, id: string): CompanyState {
  const dir = findDirector(c, id) ?? fail('That Director has not joined the board yet.');
  const cap = directorMaxLevel(c.rank);
  if (dir!.level >= cap) fail(`At the level cap (${cap}). A promotion raises it.`);
  const cost = directorLevelCost(dir!.level);
  if (c.souls < cost) fail(`Not enough souls (${cost} needed).`);
  return { ...c, souls: c.souls - cost, directors: directorsOf(c).map(d => (d.id === id ? { ...d, level: d.level + 1 } : d)) };
}

// ---------- the Director's Chair ----------
const fightIn = (c: CompanyState, n: number | null) => n !== null && !!c.raid && c.raid.dungeon === n && c.raid.stage === 'battle';
/** Seat Director `id` in dungeon n (it leaves any other chair), or empty the chair with `id = null`. */
export function assignDirector(c: CompanyState, n: number, id: string | null): CompanyState {
  const d = dungeonOf(c, n);
  if (id !== null && !findDirector(c, id)) fail('That Director has not joined the board yet.');
  const from = id === null ? null : seatOf(c, id);
  if (fightIn(c, n) || fightIn(c, from)) fail('The Director’s Chair is locked during a fight.');
  if ((d.director ?? null) === id) return c;
  return { ...c, dungeons: c.dungeons.map(x => {
    if (x.n === n) { const { director: _old, ...rest } = x; return id === null ? rest : { ...rest, director: id }; }
    if (id !== null && x.director === id) { const { director: _gone, ...rest } = x; return rest; }
    return x;
  }) };
}

// ---------- save repair ----------
/** Valid, unique Directors with whole levels ≥ 1 and tenure ≥ 0. */
export function repairDirectors(list: unknown): DirectorState[] {
  const out: DirectorState[] = [];
  for (const raw of Array.isArray(list) ? list : []) {
    const d = raw as Partial<DirectorState>;
    if (!isTheme(d?.id) || out.some(x => x.id === d.id)) continue;
    const level = Number.isFinite(d.level) ? Math.max(1, Math.floor(d.level!)) : 1;
    const tenure = Number.isFinite(d.tenure) ? Math.max(0, Math.floor(d.tenure!)) : 0;
    const tenureN = Number.isFinite(d.tenureN) && d.tenureN! > 0 ? Math.floor(d.tenureN!) : undefined;
    out.push({ id: d.id, level, tenure, ...(tenureN ? { tenureN } : {}) });
  }
  return out;
}
/** Chairs that name a joined Director, each Director in at most one chair (the first dungeon keeps it). */
export function repairChairs(dungeons: DungeonState[], directors: DirectorState[]): DungeonState[] {
  const seated = new Set<string>();
  return dungeons.map(d => {
    if (d.director === undefined) return d;
    const ok = typeof d.director === 'string' && directors.some(x => x.id === d.director) && !seated.has(d.director);
    if (ok) { seated.add(d.director!); return d; }
    const { director: _bad, ...rest } = d;
    return rest;
  });
}
