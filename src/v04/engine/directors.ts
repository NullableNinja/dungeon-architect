import { MONSTERS, TUNING } from './data';
import { themeText } from './content05';
import { dungeonOf, stationedIn, type DungeonState } from './dungeon';
import { THEME_IDS, type ClassId, type MonsterId, type Stats, type ThemeId } from './types';
import { monsterStats } from './stats'; // v0.10 R-081
import { LORD_KINDS, type Combatant, type DirectorAbility, type DirectorAura, type DirectorConfig } from './battle';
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
  // Doc 57 (change 20261225-claude-lords-001): the seven new Lords' own auras and abilities (battle.ts LORD_TUNING has
  // the numbers). Until this change they borrowed the original six's mechanics (tools/sim/lords.ts BORROWED).
  parking: { aura: 'zero_tolerance', ability: 'clamped', auraText: 'Trap statuses a hero carries in hit 50% harder', abilityName: 'Clamped', abilityText: 'Hits the hardest-hitting hero and stuns it for a turn', placeholder: 'ogre_bouncer' },
  callcentre: { aura: 'please_hold', ability: 'transfer', auraText: 'Heroes start each fight 30% of a turn behind', abilityName: 'Transferring You Now', abilityText: 'The hero next to act goes to the back of the line and waits again', placeholder: 'banshee_receptionist' },
  servers: { aura: 'firewall', ability: 'reboot', auraText: 'IT gremlins and kobolds +20% attack', abilityName: 'Turned Off and On Again', abilityText: 'Every hero loses its shield and its turn progress', placeholder: 'gremlin_it' },
  hr: { aura: 'mandatory_training', ability: 'disciplinary', auraText: 'Spiders and cultists +30% defence', abilityName: 'Disciplinary Hearing', abilityText: 'Stuns the hardest-hitting hero for 3 turns, once per fight', placeholder: 'spider_hr' },
  marketing: { aura: 'brand_awareness', ability: 'rebrand', auraText: 'Imps and succubi +20% attack', abilityName: 'Rebrand', abilityText: 'Every hero\'s shield becomes Shock; a hero without one is Weakened', placeholder: 'succubus_sales_rep' },
  legal: { aura: 'binding_terms', ability: 'fine_print', auraText: 'Heroes heal 30% less', abilityName: 'Fine Print', abilityText: 'Each hero\'s next heal damages it instead', placeholder: 'wraith_auditor' },
  executive: { aura: 'synergy', ability: 'delegation', auraText: 'Archdemons, dragons and hydras each add 15% of the others\' attack', abilityName: 'Delegation', abilityText: 'Repeats the last special a crew member used', placeholder: 'archdemon_vp' },
};
/** Raid-level aura numbers (the battle-level ones live in battle.ts's v0.7 directors block). */
export const DIRECTOR_AURA = { potPct: 25, trapPct: 40, freezePct: 15 };
export const DIRECTOR_TUNING = { baseMult: 3, levelGrowth: 1.12, tenurePct: 10, costBase: 20, costGrowth: 1.18, levelsPerRank: 25 };
/**
 * v0.10 R-081 (MARCUS-08): Directors scale and counter. The aura grows +`auraPerLevelPct`% a level; against a party
 * with `counterHeroes` or more heroes of the Director's counter classes it is ×`counterMult`. The body fights at least
 * `bodyBasePct` + `bodyPerLevelPct`×level percent (capped at `bodyMaxPct`) of the strongest monster posted at the final
 * gate, so a level is never dead against a deep crew.
 */
export const DIRECTOR_SCALE = { auraPerLevelPct: 2, counterHeroes: 2, counterMult: 2, bodyBasePct: 50, bodyPerLevelPct: 2, bodyMaxPct: 150 };
/** v0.10 R-081: the hero classes each Director's aura is strongest against. */
export const DIRECTOR_COUNTERS: Record<ThemeId, readonly ClassId[]> = {
  basement: ['knight', 'paladin'], crypt: ['cleric', 'bard'], vault: ['rogue', 'ranger'],
  sewer: ['barbarian', 'paladin'], foundry: ['mage', 'rogue'], tower: ['ranger', 'mage'],
  // Doc 57: provisional (unchanged by the Lords' own mechanics in 20261225-claude-lords-001).
  parking: ['rogue', 'barbarian'], callcentre: ['bard', 'cleric'], servers: ['mage', 'knight'], hr: ['paladin', 'knight'],
  marketing: ['bard', 'rogue'], legal: ['cleric', 'paladin'], executive: ['knight', 'barbarian'],
};
/** v0.10 R-081: this Director counters a party with these classes. */
export const countersParty = (id: ThemeId, party: readonly ClassId[]) => party.filter(cls => DIRECTOR_COUNTERS[id].includes(cls)).length >= DIRECTOR_SCALE.counterHeroes;
/** v0.10 R-081: the aura multiplier for a Director of `level` against `party` (1 at level 1 with no counter). */
export const auraPower = (dir: Pick<DirectorState, 'id' | 'level'>, party: readonly ClassId[] = []) =>
  (1 + DIRECTOR_SCALE.auraPerLevelPct / 100 * (Math.max(1, dir.level) - 1)) * (countersParty(dir.id, party) ? DIRECTOR_SCALE.counterMult : 1);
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

/**
 * v0.10 R-081: the body a Director fights with in dungeon d: its own stats, or a share of the strongest monster posted
 * at the final gate (`DIRECTOR_SCALE`), whichever is higher per stat. Tenure adds its +10% a year on top of that share.
 */
export function directorBody(c: CompanyState, d: DungeonState, dir: Pick<DirectorState, 'level' | 'tenure'>): Stats {
  const own = directorStats(c, dir);
  const posted = d.bosses.final.map(uid => c.monsters.find(m => m.uid === uid)).filter((m): m is NonNullable<typeof m> => !!m).map(m => monsterStats(c, m));
  if (!posted.length) return own;
  const best = posted.reduce((a, b) => (b.hp + b.atk + b.mag > a.hp + a.atk + a.mag ? b : a));
  const share = Math.min(DIRECTOR_SCALE.bodyMaxPct, DIRECTOR_SCALE.bodyBasePct + DIRECTOR_SCALE.bodyPerLevelPct * dir.level) / 100 * (1 + DIRECTOR_TUNING.tenurePct / 100 * dir.tenure);
  const out = { ...own };
  for (const key of Object.keys(out) as (keyof Stats)[]) if (SCALED.has(key)) out[key] = Math.max(own[key], Math.round(best[key] * share * 10) / 10);
  return out;
}
/** The Director seated in dungeon d, if it is a valid, joined Director. */
export function seatedDirector(c: Pick<CompanyState, 'directors'>, d: DungeonState): DirectorState | null {
  return d.director ? findDirector(c, d.director) ?? null : null;
}
/** Battle hook for dungeon d: the seated Director's aura and ability. `fighting` = the Director is a unit in this battle. */
export function directorConfig(c: Pick<CompanyState, 'directors'>, d: DungeonState, fighting = false, party: readonly ClassId[] = []): DirectorConfig | undefined {
  const dir = seatedDirector(c, d);
  if (!dir) return undefined;
  const spec = DIRECTORS[dir.id];
  const power = auraPower(dir, party); // v0.10 R-081
  return { aura: spec.aura, ability: spec.ability, ...(fighting ? { unit: DIRECTOR_UNIT_PREFIX + dir.id } : {}), ...(power !== 1 ? { power } : {}) };
}
/** v0.10 R-081: the seated Director's aura multiplier in dungeon d against `party` (0 = nobody seated). */
export const seatedAuraPower = (c: Pick<CompanyState, 'directors'>, d: DungeonState, party: readonly ClassId[] = []) => { const dir = seatedDirector(c, d); return dir ? auraPower(dir, party) : 0; };
/** The seated Director as a crew boss unit for dungeon d's final-boss battle; `hp` carries within a raid (0 = down). */
export function directorCombatant(c: CompanyState, d: DungeonState, carriedHp?: number): Combatant | null {
  const dir = seatedDirector(c, d);
  if (!dir) return null;
  const spec = DIRECTORS[dir.id], monster = MONSTERS[spec.placeholder];
  const stats = directorBody(c, d, dir); // v0.10 R-081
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
  const parked = id !== null && Object.values(c.divisions ?? {}).some(list => (list ?? []).some(x => x.director === id));
  if ((d.director ?? null) === id && !parked) return c;
  const leave = (x: DungeonState): DungeonState => { if (id === null || x.director !== id) return x; const { director: _gone, ...rest } = x; return rest; };
  // Soak finding (2026-12-25): the Director leaves every other chair in every track, active or parked (a parked
  // division's chair used to stay, so one Director sat in two chairs and a reload dropped one of them).
  const divisions = parked ? Object.fromEntries(Object.entries(c.divisions!).map(([track, list]) => [track, list?.map(leave)])) as CompanyState['divisions'] : c.divisions;
  return { ...c, ...(parked ? { divisions } : {}), dungeons: c.dungeons.map(x => {
    if (x.n === n) { const { director: _old, ...rest } = x; return id === null ? rest : { ...rest, director: id }; }
    return leave(x);
  }) };
}

/**
 * v0.10 R-078/R-081: the Director to seat in dungeon n against `party` (the simulator's choice and the threat read's
 * "Best Director for this party"). `null` when nobody has joined.
 */
export function recommendDirector(c: Pick<CompanyState, 'directors' | 'dungeons'> & Partial<Pick<CompanyState, 'monsters'>>, n: number, party: readonly ClassId[] = []): ThemeId | null {
  // v0.10 R-081: a Director that counters this party first (its aura doubles), then the strongest aura (level), then tenure.
  // Doc 57 Lords: a new Lord whose aura lifts monster types none of dungeon n's staff are counts as no aura at all.
  const power = (d: DirectorState) => (typeAuraIdle(c, n, d.id) ? 0 : auraPower(d, party));
  const list = [...directorsOf(c)].sort((a, b) => power(b) - power(a) || b.tenure - a.tenure || THEME_IDS.indexOf(a.id) - THEME_IDS.indexOf(b.id));
  return list[0]?.id ?? null;
}
/**
 * Doc 57 Lords (change 20261225-claude-lords-001): true when Director `id`'s aura only lifts certain monster types
 * (Firewall, Mandatory Training, Brand Awareness, Synergy) and dungeon n's posted staff don't hold them (Synergy
 * needs two). False for every other aura, and when the company's monsters are not given.
 */
export function typeAuraIdle(c: Pick<CompanyState, 'dungeons'> & Partial<Pick<CompanyState, 'monsters'>>, n: number, id: ThemeId): boolean {
  const aura = DIRECTORS[id].aura;
  if (!c.monsters || !(aura === 'firewall' || aura === 'mandatory_training' || aura === 'brand_awareness' || aura === 'synergy')) return false;
  const d = c.dungeons.find(x => x.n === n);
  if (!d) return false;
  const kinds: readonly string[] = LORD_KINDS[aura];
  const types = new Map(c.monsters.map(m => [m.uid, m.type]));
  const held = stationedIn(d).filter(uid => kinds.includes(types.get(uid) ?? '')).length;
  return held < (aura === 'synergy' ? 2 : 1);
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
