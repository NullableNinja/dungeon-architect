import { MAX_RANK, MONSTER_LEVEL_CAP, GEAR_MAX_LEVEL } from './data';
import { legacyThemeFor } from './data05';
import { newDungeon } from './dungeon';
import { isShapeId } from './board'; // v0.12
import { rollCandidates } from './actions';
import { econRepair } from './econV2'; // v1.0 E1b
import { CONTENT05 } from './content05';
import { CONTENT, gearDef } from './content';
import { affixValue } from './forge';
import {
  BOSS_GATES, CLASS_IDS, CORES, DIVISION_TILE_IDS, FRANCHISE_TILE_IDS, MONSTER_IDS, RARITY_IDS, SLOTS, STAT_KEYS, STATUS_IDS, SUBS, THEME_IDS, TILE_IDS, TRAP_IDS, type MonsterId,
} from './types';

/**
 * Mechanics audit (docs/27_MECHANICS_AUDIT.md, A-01): shape checks for a loaded save, run before `repair`. A save
 * edited by hand, cut short by storage or written by an older build can hold nulls, strings or negatives where the
 * engine expects numbers. Repair used to trust these, so a damaged save could load and then show NaN stats or crash
 * the first raid. This pass makes every field the engine reads well-formed (falling back to safe defaults) and
 * voids an in-progress raid or outcome card it cannot vouch for. It never throws; decodeSave still refuses saves
 * missing the company itself (or its seed, crew or inventory). Values that are already well-formed pass through unchanged.
 */
type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => !!x && typeof x === 'object' && !Array.isArray(x);
const num = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
/** A finite, non-negative number, else `fallback`. */
const amount = (x: unknown, fallback = 0) => (num(x) && x >= 0 ? x : fallback);
/** A non-negative whole number, else `fallback`. */
const whole = (x: unknown, fallback = 0) => (num(x) && x >= 0 ? Math.floor(x) : fallback);
const clampInt = (x: unknown, lo: number, hi: number, fallback: number) => (num(x) ? Math.min(hi, Math.max(lo, Math.floor(x))) : fallback);
const str = (x: unknown): x is string => typeof x === 'string' && x.length > 0;
const oneOf = <T extends string>(list: readonly T[], x: unknown): x is T => typeof x === 'string' && (list as readonly string[]).includes(x);
const uidNo = (uid: string) => { const n = Number(uid.slice(uid.indexOf(':') + 1)); return Number.isFinite(n) ? n : 0; };

/**
 * An affix value is derived from its stat, rarity and level; an impossible one (negative, past the absurd level-100
 * value) is recomputed. A malformed affix is left as it is for `repair` (which drops it) to handle.
 */
function boundedAffix(affix: unknown, rarity: (typeof RARITY_IDS)[number], level: number): Obj {
  if (!isObj(affix) || !oneOf(SUBS, affix.stat)) return affix === undefined ? {} : { affix };
  const ok = num(affix.value) && affix.value >= 0 && affix.value <= affixValue(affix.stat, 'absurd', Math.max(GEAR_MAX_LEVEL, level)); // V1-12: deep gear
  return { affix: ok ? affix : { stat: affix.stat, value: affixValue(affix.stat, rarity, level) } };
}
const cleanHeroItem = (i: Obj) => {
  const { affix, ...rest } = i;
  const out = { ...rest, ...boundedAffix(affix, i.rarity as (typeof RARITY_IDS)[number], i.level as number) };
  // Hero gear has no reforge counter or lock; an affix repair can't use is dropped here.
  return isObj(out.affix) && oneOf(SUBS, out.affix.stat) && num(out.affix.value) ? out : rest;
};

const COUNTERS = ['raids', 'raidsWon', 'raidsLost', 'kills', 'promotions', 'laps'] as const;
/** Anything past this is corruption, not progress (dungeon 100's raid pot is about 1e17). */
const HUGE = 1e100;
/** Level ceilings far above anything reachable, so a corrupt level can't overflow a compounding formula. */
const MAX_ATTRIBUTE = 10 * MAX_RANK, MAX_SOUL_LEVEL = 10_000, MAX_TILE_LEVEL = 10_000, MAX_MANAGER_LEVEL = 1_000, MAX_DUNGEON = 1_000;
/**
 * v1.0 QA V1-12: gear the game rolls itself (hero gear, chests, supervisor gear: half the hero level) passes Lv 100 from
 * about Dungeon 50, and the Blacksmith stops levelling at GEAR_MAX_LEVEL. Repair keeps those levels (stats, sale and
 * salvage values are linear in level, so this ceiling can't overflow); clamping to 100 lowered that gear and wiped a
 * raid's loot on every reload.
 */
export const GEAR_LEVEL_CEILING = 10_000;
/** v0.7 Career Renewal stars raise the level cap by 25 each; past ~100 the compounding level multiplier overflows. */
const MAX_RENEWALS = 100;
/** Far above any buyout count or share total a real company reaches (shares grow with the deepest dungeon cleared). */
const MAX_SHARES = 1_000_000;
/** HQ tiles plus the v0.7b Expansion Division tiles (division boards live in the same dungeon list) and the v0.9 Remodel special rooms. */
const BOARD_TILES = [...TILE_IDS, ...DIVISION_TILE_IDS, ...FRANCHISE_TILE_IDS] as const;
const KNOWN_GEAR = new Set(CONTENT.gear.map(g => g.id));

/** Shape-check the company fields shared by every save version (company scalars, crew, inventory, tavern). */
export function sanitizeCompany<T>(raw: T): T {
  const c = { ...(raw as unknown as Obj) };
  const rank = clampInt(c.rank, 1, MAX_RANK, 1);
  c.rank = rank;
  const attributes = isObj(c.attributes) ? c.attributes : {};
  c.attributes = Object.fromEntries(CORES.map(k => [k, clampInt(attributes[k], 0, MAX_ATTRIBUTE, 0)]));
  const souls = isObj(c.soulLevels) ? c.soulLevels : {};
  c.soulLevels = Object.fromEntries(SUBS.map(k => [k, clampInt(souls[k], 0, MAX_SOUL_LEVEL, 0)]));
  // v0.9.2 R-004 (REX-09): gold and souls are always repaired (a missing or null one used to refuse the whole save).
  for (const k of ['gold', 'souls', 'bones', 'gems'] as const) if (k in c || k === 'gold' || k === 'souls') c[k] = Math.min(HUGE, amount(c[k]));
  // v0.7 Investor Buyout shares multiply gold, XP, bones and stats; a corrupt count can't be allowed to overflow them.
  for (const k of ['shares', 'buyouts'] as const) if (k in c) c[k] = Math.min(MAX_SHARES, whole(c[k]));
  if ('lineup' in c && !Array.isArray(c.lineup)) c.lineup = [];
  const counters = isObj(c.counters) ? c.counters : {};
  c.counters = { ...counters, ...Object.fromEntries(COUNTERS.map(k => [k, Math.min(HUGE, whole(counters[k]))])) };

  // Inventory: one entry per uid, a known rarity, a whole level from 1 (V1-12: above 100 for deep gear).
  const itemIds = new Set<string>();
  const inventory = (Array.isArray(c.inventory) ? c.inventory : []).flatMap(i => {
    if (!isObj(i) || !str(i.uid) || !str(i.defId) || itemIds.has(i.uid)) return [];
    itemIds.add(i.uid);
    const { locked, ...rest } = i;
    const rarity = oneOf(RARITY_IDS, i.rarity) ? i.rarity : 'common', level = clampInt(i.level, 1, GEAR_LEVEL_CEILING, 1);
    return [{ ...rest, uid: i.uid, defId: i.defId, rarity, level, ...boundedAffix(i.affix, rarity, level), ...(typeof locked === 'boolean' ? { locked } : {}) }];
  });
  c.inventory = inventory;
  const defOf = new Map(inventory.map(i => [i.uid, i.defId]));

  // Crew: one entry per uid, a known type, a level within the rank cap, gear only in real slots and worn once.
  const monsterIds = new Set<string>();
  const worn = new Set<string>();
  c.monsters = (Array.isArray(c.monsters) ? c.monsters : []).flatMap(m => {
    if (!isObj(m) || !str(m.uid) || monsterIds.has(m.uid)) return [];
    monsterIds.add(m.uid);
    const gear = isObj(m.gear) ? m.gear : {};
    const kept: Obj = {};
    for (const slot of SLOTS) {
      const uid = gear[slot];
      if (!str(uid) || !defOf.has(uid) || worn.has(uid)) continue;
      // A known item in the wrong slot is taken off (unknown ids fall back to a same-slot placeholder, so they stay).
      const def = defOf.get(uid)!;
      if (KNOWN_GEAR.has(def) && gearDef(def).slot !== slot) continue;
      worn.add(uid); kept[slot] = uid;
    }
    const { name, look, personality, keepLoadout, renewals, ...rest } = m;
    // Whole, non-negative stars only (repair drops anything else, as before); a corrupt huge count is capped.
    const stars = num(renewals) && Number.isInteger(renewals) && renewals >= 0 ? Math.min(MAX_RENEWALS, renewals) : undefined;
    return [{
      ...rest, type: oneOf(MONSTER_IDS, m.type) ? m.type : ('goblin_grunt' satisfies MonsterId),
      level: clampInt(m.level, 1, MONSTER_LEVEL_CAP(rank, stars ?? 0), 1), xp: amount(m.xp), gear: kept,
      ...(stars !== undefined ? { renewals: stars } : {}),
      ...(str(name) ? { name } : {}), ...(str(look) ? { look } : {}), ...(typeof personality === 'string' ? { personality } : {}),
      ...(typeof keepLoadout === 'boolean' ? { keepLoadout } : {}),
    }];
  });

  // Next uid: always past every uid in use, so new items and hires never collide with old ones.
  const highest = [...monsterIds, ...itemIds].reduce((t, uid) => Math.max(t, uidNo(uid)), 0);
  c.nextUid = Math.max(num(c.nextUid) && c.nextUid <= Number.MAX_SAFE_INTEGER ? whole(c.nextUid, 1) : 1, highest + 1);

  // Tavern: three known monster types, else a fresh deterministic roll.
  const tavern = isObj(c.tavern) ? c.tavern : {};
  const refresh = whole(tavern.refresh);
  const candidates = Array.isArray(tavern.candidates) && tavern.candidates.length && tavern.candidates.every(t => oneOf(MONSTER_IDS, t)) ? tavern.candidates as MonsterId[] : null;
  const offers = Array.isArray(tavern.offers) && candidates && tavern.offers.length === candidates.length
    && tavern.offers.every(o => isObj(o) && str(o.name) && str(o.look) && typeof o.personality === 'string') ? tavern.offers : undefined;
  c.tavern = candidates
    ? { ...tavern, candidates, refresh, ...(offers ? { offers } : { offers: undefined }) }
    : { candidates: rollCandidates({ seed: String(c.seed), rank } as never, refresh), refresh };
  return econRepair(c) as unknown as T; // v1.0 E1b: `econ` is 2 or absent
}

/** Shape-check the v0.5+ fields: dungeons, the raid in progress and the last outcome card. */
export function sanitizeWorld<T>(raw: T): T {
  const c = sanitizeCompany(raw) as unknown as Obj;
  const seed = String(c.seed);
  const seen = new Set<number>();
  const dungeons = (Array.isArray(c.dungeons) ? c.dungeons : []).flatMap(d => {
    if (!isObj(d) || !num(d.n) || !Number.isInteger(d.n) || d.n < 1 || d.n > MAX_DUNGEON || seen.has(d.n)) return [];
    const n = d.n;
    seen.add(n);
    // v0.9 Remodel: a well-formed board keeps its shape (a remodelled plan and its levels); one unknown tile becomes an
    // empty corridor (franchise.ts repairFranchise) instead of regenerating the whole board. START must still lead it.
    const tilesOk = Array.isArray(d.tiles) && d.tiles.length >= 8 && d.tiles.every(t => isObj(t)) && (d.tiles[0] as Obj).kind === 'start';
    const tiles = tilesOk
      ? (d.tiles as Obj[]).map(t => (oneOf(BOARD_TILES, t.kind) ? t : { kind: 'corridor' })).map(t => ({ ...t, level: clampInt(t.level, 1, MAX_TILE_LEVEL, 1), ...(t.kind === 'trap' ? { trap: oneOf(TRAP_IDS, t.trap) ? t.trap : 'spikes' } : {}) }))
      : newDungeon(seed, n).tiles;
    const manager = isObj(d.manager) ? { ...d.manager, level: clampInt(d.manager.level, 1, MAX_MANAGER_LEVEL, 1) } : null;
    // v0.8 WP-03: the Interim Supervisor's marks are kept only when well-formed (absent = an ordinary supervisor).
    if (manager) { const m = manager as Obj; if (m.interim !== true) delete m.interim; if (!num(m.since) || (m.since as number) < 0) delete m.since; if (!m.interim) delete m.since; }
    if (d.firstSession !== true) delete (d as Obj).firstSession;
    const { chords, incomeDust, shape, ...rest } = d;
    // v0.12: a known shape is kept (always the last key); a regenerated board takes the generator's own shape.
    const shapeKept = tilesOk ? (isShapeId(shape) ? { shape } : {}) : { shape: newDungeon(seed, n).shape };
    const fraction = (x: unknown) => num(x) && x >= 0 && x < 1;
    const dustOk = isObj(incomeDust) && fraction(incomeDust.gold) && fraction(incomeDust.souls) && fraction(incomeDust.xp);
    return [{
      ...rest, n, tiles, theme: oneOf(THEME_IDS, d.theme) ? d.theme : legacyThemeFor(n), // doc 57: a save without one predates the 13-theme cycle
      rooms: isObj(d.rooms) ? d.rooms : {}, bosses: isObj(d.bosses) ? d.bosses : {},
      raidsWon: whole(d.raidsWon), raidsLost: whole(d.raidsLost), cleared: d.cleared === true, manager,
      ...(dustOk ? { incomeDust } : {}),
      ...(tilesOk ? (num(chords) && Number.isInteger(chords) && chords >= 0 && chords <= 8 ? { chords } : {}) : { chords: newDungeon(seed, n).chords }),
      ...shapeKept,
    }];
  }).sort((a, b) => a.n - b.n);
  // A company always has at least its first dungeon.
  if (!dungeons.length) dungeons.push({ ...newDungeon(seed, 1) } as never);
  c.dungeons = dungeons;
  c.raid = validRaid(c.raid, dungeons) ? c.raid : null;
  if (c.raid) c.raid = cleanRaid(c.raid as Obj);
  // Older outcome cards lack bones/gems; a missing amount reads as 0.
  const o = c.lastOutcome as Obj;
  c.lastOutcome = validOutcome(o) ? { ...o, ...Object.fromEntries(OUTCOME_AMOUNTS.map(k => [k, amount(o[k])])) } : null;
  return c as unknown as T;
}

const stats = (s: unknown) => isObj(s) && STAT_KEYS.every(k => num(s[k]) && Math.abs(s[k] as number) < HUGE);
const heroItem = (i: unknown) => isObj(i) && str(i.defId) && oneOf(RARITY_IDS, i.rarity) && num(i.level) && Number.isInteger(i.level) && i.level >= 1 && i.level <= GEAR_LEVEL_CEILING; // V1-12
const OUTCOME_AMOUNTS = ['gold', 'souls', 'xp', 'stolenGold', 'bones', 'gems'] as const;
const RAID_STAGES = ['roll', 'battle', 'pick', 'build', 'memo', 'fork'] as const;

/** Can this saved raid be resumed safely? Anything doubtful voids it (rewards already banked stay banked). */
function validRaid(r: unknown, dungeons: { n: number; tiles: unknown[] }[]): r is Obj {
  if (!isObj(r) || !str(r.seed) || !oneOf(RAID_STAGES, r.stage)) return false;
  const d = dungeons.find(x => x.n === r.dungeon);
  if (!d) return false;
  if (!isObj(r.info) || !str(r.info.name)) return false;
  const heroes = r.heroes;
  if (!Array.isArray(heroes) || !heroes.length) return false;
  if (!heroes.every(h => isObj(h) && str(h.id) && typeof h.name === 'string' && oneOf(CLASS_IDS, h.classId) && stats(h.stats) && num(h.maxHp) && h.maxHp > 0 && h.maxHp < HUGE && num(h.hp) && Array.isArray(h.gear))) return false;
  if (!heroes.some(h => (h as Obj).hp as number > 0)) return false;
  if (!num(r.pos) || !Number.isInteger(r.pos) || r.pos < 0 || r.pos >= d.tiles.length) return false;
  for (const k of ['turn', 'laps', 'gatesDone', 'pot', 'sack', 'paid', 'revivesLeft', 'raidNo'] as const) if (!num(r[k]) || (r[k] as number) < 0 || (r[k] as number) > HUGE) return false;
  if ((r.gatesDone as number) > 3) return false;
  if (!Array.isArray(r.cardIds) || !Array.isArray(r.cards) || !r.cards.every(e => isObj(e) && typeof e.type === 'string' && num(e.value))) return false;
  if (!isObj(r.skills) || !Object.values(r.skills).every(v => num(v))) return false;
  if (!isObj(r.buffs) || !['attack', 'defence', 'speed', 'luck'].every(k => num((r.buffs as Obj)[k]))) return false;
  if (!isObj(r.fortify) || !Object.values(r.fortify).every(v => num(v))) return false;
  if (!isObj(r.monsterHp) || !Object.values(r.monsterHp).every(v => num(v) && v >= 0)) return false;
  if (!Array.isArray(r.fought) || !Array.isArray(r.log)) return false;
  return true;
}
/** Tidy the parts of a resumable raid that can be fixed in place. */
function cleanRaid(r: Obj): Obj {
  const heroes = (r.heroes as Obj[]).map(h => ({
    ...h, hp: Math.min(h.maxHp as number, Math.max(0, h.hp as number)), gear: (h.gear as unknown[]).filter(heroItem).map(i => cleanHeroItem(i as Obj)),
    pending: Array.isArray(h.pending) ? h.pending.filter(s => oneOf(STATUS_IDS, s)) : [], gold: Math.min(HUGE, amount(h.gold)),
  }));
  const out: Obj = {
    ...r, heroes, netted: r.netted === true, fought: (r.fought as unknown[]).filter(str), log: (r.log as unknown[]).filter(isObj),
    cardIds: (r.cardIds as unknown[]).filter(str),
    ...(r.dropped !== undefined ? { dropped: Array.isArray(r.dropped) ? r.dropped.filter(heroItem).map(i => cleanHeroItem(i as Obj)) : [] } : {}),
    ...(r.bones !== undefined ? { bones: amount(r.bones) } : {}), ...(r.moves !== undefined ? { moves: whole(r.moves) } : {}),
    // v0.8 WP-01: Winded is a whole number 0–3; burnt campfires are tile indices.
    ...(r.winded !== undefined ? { winded: Math.max(0, Math.min(3, Math.floor(Number(r.winded)) || 0)) } : {}),
    ...(r.burnt !== undefined ? { burnt: Array.isArray(r.burnt) ? [...new Set(r.burnt.filter(t => Number.isInteger(t) && (t as number) >= 0))] : [] } : {}),
    // v0.10 R-064: card shrines already dealt this raid are tile indices too.
    ...(r.dealt !== undefined ? { dealt: Array.isArray(r.dealt) ? [...new Set(r.dealt.filter(t => Number.isInteger(t) && (t as number) >= 0))] : [] } : {}),
  };
  // A fight is only resumable with its pre-simulated result and the post it happened at.
  const b = r.battle, ctx = r.context;
  const battleOk = isObj(b) && Array.isArray(b.units) && b.units.every(u => isObj(u) && str(u.id) && (u.side === 'crew' || u.side === 'enemy') && num(u.maxHp))
    && Array.isArray(b.events) && b.events.every(isObj) && isObj(b.finalHp) && Object.values(b.finalHp).every(v => num(v) && v >= 0) && whole(b.kills, -1) >= 0 && whole(b.revivesUsed, -1) >= 0;
  const contextOk = isObj(ctx) && ((ctx.kind === 'room' && num(ctx.tile)) || (ctx.kind === 'boss' && oneOf(BOSS_GATES, ctx.gate)));
  if (r.stage === 'battle' && !(battleOk && contextOk)) Object.assign(out, { stage: 'roll', battle: null, context: null });
  if (r.stage !== 'battle' && !battleOk) out.battle = null;
  if (r.stage === 'memo' && !CONTENT05.memos.some(m => m.id === r.memo)) out.memo = CONTENT05.memos[0]!.id;
  if (r.stage === 'fork' && !(isObj(r.fork) && Array.isArray(r.fork.options) && r.fork.options.length && r.fork.options.every(num) && num(r.fork.steps) && num(r.fork.die))) Object.assign(out, { stage: 'roll', fork: null });
  if (r.stage === 'pick' && !(Array.isArray(r.offer) && r.offer.every(str))) out.offer = null;
  const buildOk = (o: unknown) => isObj(o) && ((o.kind === 'add_trap' && num(o.tile) && oneOf(TRAP_IDS, o.trap)) || (o.kind === 'upgrade' && num(o.tile)) || (o.kind === 'fortify' && oneOf(BOSS_GATES, o.gate)) || o.kind === 'paperwork' /* v0.9 WP-02 */);
  if (r.stage === 'build' && !(Array.isArray(r.build) && r.build.every(buildOk))) out.build = null;
  return out;
}
function validOutcome(o: unknown): boolean {
  if (o === null || o === undefined) return false;
  if (!isObj(o) || !num(o.dungeon) || !Array.isArray(o.items) || !o.items.every(heroItem)) return false;
  if (!OUTCOME_AMOUNTS.every(k => o[k] === undefined || (num(o[k]) && (o[k] as number) >= 0))) return false;
  return o.stolenItem === null || o.stolenItem === undefined || heroItem(o.stolenItem);
}
