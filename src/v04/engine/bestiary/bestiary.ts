import { MONSTERS, monsterTier } from '../data';
import { monsterRarity, rarityIndex, isMonsterRarity } from '../recruit';
import { claimPageReward, copies, pageProgress as albumProgress, specialCards } from '../album';
import type { CompanyState } from '../company';
import type { DungeonState } from '../dungeon';
import { featureOn } from '../features';
import { backfillStory, repairStory, type StoryState } from './story'; // E4b: the story spine's record
import {
  CHAMPION_IDS, CLASS_IDS, MONSTER_IDS, MONSTER_RARITIES, THEME_IDS,
  type ChampionId, type ClassId, type MonsterId, type MonsterRarity, type ThemeId,
} from '../types';
import {
  BESTIARY_PAGES, CREW_PAGE, GRADE_NEED, OLD_THEMES, TOWER_THEMES, gradeOfPage, isBestiaryPageId, pageDef,
  type BestiaryPageDef, type BestiaryPageId, type Cosmetic, type CrewPageId, type GradePageId,
} from './pages';

/**
 * E4 (docs/75): the Bestiary engine. Everything here is pure and derived from `CompanyState` plus the `bestiary` slice.
 *
 * Layers (docs/75 §3; exact rules from `docs/proposals/bestiary/tools/extract.py`): 0 classified, 1 silhouette,
 * 2 basics, 3 full dossier, 4 secret. A layer is **never lost**: `best` keeps the highest layer each entry has reached,
 * so a Merger that consumes the last of a type, or a Buyout that resets the dungeons, closes nothing.
 */
export type Layer = 0 | 1 | 2 | 3 | 4;
export type EntryId =
  | `monster:${MonsterId}` | `class:${ClassId}` | `champion:${ChampionId}` | 'nemesis' | `lord:${ThemeId}` | `site:${ThemeId}`;

export interface TypeCounters {
  hired: number; merged: number; kos: number; posted: number; downs: number; gold: number;
  bestLevel: number; bestGrade: MonsterRarity;
}
export interface BestiaryState {
  v: 1;
  /**
   * The highest layer each entry has reached (absent = 0). This replaces doc 75's `seen` (which was "reached layer 1"):
   * it also carries the migration backfill (layer 3 for a type with one at level 15) and keeps layers after a Buyout.
   */
  best: Partial<Record<EntryId, Layer>>;
  /** Per monster type: the counters today's save cannot derive (docs/75 §4). */
  types: Partial<Record<MonsterId, TypeCounters>>;
  /** Per Lord: raids repelled with them seated (layer 4 at 10). */
  lords: Partial<Record<ThemeId, { seatedWins: number }>>;
  /** Per champion: defeats, and whether one was with no monster knocked out. */
  champions: Partial<Record<ChampionId, { beaten: number; clean: boolean }>>;
  /** What beat the Nemesis, one key per distinct cause (`trap:spikes`, `stance:…`); layer 4 at NEMESIS_SECRET_CAUSES. */
  nemesisBy: string[];
  /** Bestiary pages claimed (the Case Files pages keep `albumClaimed`). */
  claimed: BestiaryPageId[];
  /** Entries that reached a new layer since the Bestiary was last viewed (the "new" badge). */
  fresh: EntryId[];
  /** E4b (docs/75 §6): the story memos already shown (absent = none yet). Owned by `story.ts`. */
  story?: StoryState;
}
declare module '../company' {
  interface CompanyState {
    /** E4 (docs/75 §4): the Bestiary (absent = never started). Repaired and backfilled by `withBestiary`. */
    bestiary?: BestiaryState;
  }
}

/** Layer 3 for a monster type: raids repelled with one posted. */
export const POSTED_FOR_DOSSIER = 10;
/** Migration backfill (docs/75 §4): a type with one at this level or more starts at the full dossier. */
export const BACKFILL_DOSSIER_LEVEL = 15;
/** Hero class layer 3: heroes of that class downed. */
export const DOWNED_FOR_DOSSIER = 25;
/** Champion and Nemesis layer 3: defeats. */
export const BEATEN_FOR_DOSSIER = 3;
/** Lord layer 4: raids repelled with them seated. */
export const SEATED_FOR_SECRET = 10;
/** Nemesis layer 4: beaten by this many different causes (docs/75 §3 "with each of its counters"). */
export const NEMESIS_SECRET_CAUSES = 3;
/** Hiring Contracts (and so legendary silhouettes) open at Dungeon 3's 4th win (`unlocks.ts` 'contracts'). */
const CONTRACTS = { dungeon: 3, wins: 4 };

export const newBestiary = (): BestiaryState => ({ v: 1, best: {}, types: {}, lords: {}, champions: {}, nemesisBy: [], claimed: [], fresh: [] });
export const newCounters = (type: MonsterId): TypeCounters => ({ hired: 0, merged: 0, kos: 0, posted: 0, downs: 0, gold: 0, bestLevel: 0, bestGrade: monsterTier(type) });

export const ENTRY_IDS: readonly EntryId[] = [
  ...MONSTER_IDS.map(id => `monster:${id}` as const), ...CLASS_IDS.map(id => `class:${id}` as const),
  ...CHAMPION_IDS.map(id => `champion:${id}` as const), 'nemesis' as const,
  ...THEME_IDS.map(id => `lord:${id}` as const), ...THEME_IDS.map(id => `site:${id}` as const),
];
const ENTRY_SET = new Set<string>(ENTRY_IDS);
export const isEntryId = (x: unknown): x is EntryId => typeof x === 'string' && ENTRY_SET.has(x);

// ---------- reading the company ----------
const stateOf = (c: CompanyState): BestiaryState => c.bestiary ?? newBestiary();
/** The Headquarters track, wherever it is parked (division boards have their own dungeons). */
export function hqDungeons(c: Pick<CompanyState, 'dungeons' | 'division' | 'divisions'>): DungeonState[] {
  return !c.division || c.division === 'hq' ? c.dungeons : (c.divisions?.hq ?? []);
}
const contractsOpen = (c: CompanyState) => {
  const d = hqDungeons(c).find(x => x.n === CONTRACTS.dungeon);
  return !!d && (d.raidsWon >= CONTRACTS.wins || d.cleared);
};
/** The best grade (index) of a type: on staff now, or ever (the counter). */
function bestGradeIndex(c: CompanyState, s: BestiaryState, type: MonsterId): number {
  const now = c.monsters.filter(m => m.type === type).reduce((b, m) => Math.max(b, rarityIndex(monsterRarity(m))), -1);
  const ever = s.types[type] ? rarityIndex(s.types[type]!.bestGrade) : -1;
  return Math.max(now, ever);
}

// ---------- layer derivation (today's save only, before the `best` floor) ----------
function monsterLayerNow(c: CompanyState, s: BestiaryState, type: MonsterId): Layer {
  const tier = monsterTier(type);
  const t = s.types[type];
  const onStaff = c.monsters.some(m => m.type === type);
  const grade = bestGradeIndex(c, s, type);
  if (grade >= 0 && (tier === 'legendary' ? grade >= rarityIndex('mythic') : grade > rarityIndex(tier))) return 4;
  if ((t?.posted ?? 0) >= POSTED_FOR_DOSSIER) return 3;
  if (onStaff || (t?.hired ?? 0) > 0) return 2;
  const open = tier === 'legendary' ? contractsOpen(c) : c.rank >= MONSTERS[type].unlockRank;
  return open || (c.tavern?.candidates ?? []).includes(type) ? 1 : 0;
}
function classLayerNow(c: CompanyState, cls: ClassId): Layer {
  const downed = c.stats?.heroesDownedByClass?.[cls] ?? 0;
  if (albumProgress(c, cls).complete) return 4;
  if (downed >= DOWNED_FOR_DOSSIER) return 3;
  return downed > 0 ? 2 : 0;
}
function championLayerNow(c: CompanyState, s: BestiaryState, id: ChampionId): Layer {
  const ch = s.champions[id];
  if (ch?.clean) return 4;
  if ((ch?.beaten ?? 0) >= BEATEN_FOR_DOSSIER) return 3;
  return (ch?.beaten ?? 0) > 0 || copies(c, `champion:${id}`) > 0 ? 2 : 0;
}
function nemesisLayerNow(c: CompanyState, s: BestiaryState): Layer {
  const n = c.nemesis;
  if (!n) return 0;
  if (n.beaten >= 1 && s.nemesisBy.length >= NEMESIS_SECRET_CAUSES) return 4;
  if (n.beaten >= BEATEN_FOR_DOSSIER) return 3;
  return n.beaten >= 1 ? 2 : n.met >= 1 ? 1 : 0;
}
function lordLayerNow(c: CompanyState, s: BestiaryState, theme: ThemeId, ds: DungeonState[]): Layer {
  if ((s.lords[theme]?.seatedWins ?? 0) >= SEATED_FOR_SECRET) return 4;
  if ((c.directors ?? []).some(d => d.id === theme)) return 3;
  const mine = ds.filter(d => d.theme === theme);
  if (mine.some(d => d.raidsWon + d.raidsLost > 0)) return 2;
  return mine.length ? 1 : 0;
}
function siteLayerNow(theme: ThemeId, ds: DungeonState[]): Layer {
  const mine = ds.filter(d => d.theme === theme);
  const cleared = mine.filter(d => d.cleared).length;
  if (cleared >= 2) return 4;
  if (cleared >= 1) return 3;
  if (mine.some(d => d.raidsWon + d.raidsLost > 0)) return 2;
  return mine.length ? 1 : 0;
}

/** Every entry's layer today, from the save alone (no floor). */
export function derivedLayers(c: CompanyState, s: BestiaryState = stateOf(c)): Record<EntryId, Layer> {
  const ds = hqDungeons(c);
  const out = {} as Record<EntryId, Layer>;
  for (const id of MONSTER_IDS) out[`monster:${id}`] = monsterLayerNow(c, s, id);
  for (const id of CLASS_IDS) out[`class:${id}`] = classLayerNow(c, id);
  for (const id of CHAMPION_IDS) out[`champion:${id}`] = championLayerNow(c, s, id);
  out.nemesis = nemesisLayerNow(c, s);
  for (const id of THEME_IDS) { out[`lord:${id}`] = lordLayerNow(c, s, id, ds); out[`site:${id}`] = siteLayerNow(id, ds); }
  return out;
}
/** Every entry's layer: today's, never below the highest it has reached. */
export function bestiaryLayers(c: CompanyState): Record<EntryId, Layer> {
  const s = stateOf(c);
  const now = derivedLayers(c, s);
  for (const id of ENTRY_IDS) now[id] = Math.max(now[id], s.best[id] ?? 0) as Layer;
  return now;
}
export const layerOf = (c: CompanyState, id: EntryId): Layer => bestiaryLayers(c)[id];

/** The monsters on a Crew Files page, in `MONSTER_IDS` order. */
export const crewOfPage = (page: CrewPageId): MonsterId[] => MONSTER_IDS.filter(id => CREW_PAGE[monsterTier(id)] === page);
/** How many types have ever reached grade `g` or better. */
export function typesAtGrade(c: CompanyState, g: MonsterRarity): number {
  const s = stateOf(c);
  return MONSTER_IDS.filter(t => bestGradeIndex(c, s, t) >= rarityIndex(g)).length;
}

// ---------- pages ----------
export interface BestiaryPageProgress {
  id: BestiaryPageId; have: number; need: number; complete: boolean; claimed: boolean;
  /** Gems the claim pays (Case Files pages: the album's own reward, 30 or 0, plus its chest). */
  gems: number; cosmetic: Cosmetic | null;
}
const PAGE_ORDER = BESTIARY_PAGES.map(p => p.id);
const OTHER_PAGES = PAGE_ORDER.filter(id => id !== 'complete');

function rawProgress(c: CompanyState, def: BestiaryPageDef, L: Record<EntryId, Layer>): [number, number] {
  const s = stateOf(c);
  const count = (ids: readonly EntryId[], at: Layer) => ids.filter(id => L[id] >= at).length;
  if (def.album) { const p = albumProgress(c, def.album); return [p.owned, p.total]; }
  switch (def.id) {
    case 'day-one': {
      const starters = (['goblin_grunt', 'slime_intern', 'goblin_shaman'] as const).filter(t => L[`monster:${t}`] >= 2).length;
      const anyClass = CLASS_IDS.some(k => L[`class:${k}`] >= 2);
      return [starters + (L['lord:basement'] >= 3 ? 1 : 0) + (L['site:basement'] >= 3 ? 1 : 0) + (anyClass ? 1 : 0), 6];
    }
    case 'visitors-repeat': return [count([...CHAMPION_IDS.map(id => `champion:${id}` as const), 'nemesis'], 3), CHAMPION_IDS.length + 1];
    case 'board-old': return [count(OLD_THEMES.map(t => `lord:${t}` as const), 3), OLD_THEMES.length];
    case 'board-tower': return [count(TOWER_THEMES.map(t => `lord:${t}` as const), 3), TOWER_THEMES.length];
    case 'sites-old': return [count(OLD_THEMES.map(t => `site:${t}` as const), 3), OLD_THEMES.length];
    case 'sites-tower': return [count(TOWER_THEMES.map(t => `site:${t}` as const), 3), TOWER_THEMES.length];
    case 'complete': return [OTHER_PAGES.filter(id => isClaimed(c, s, id)).length, OTHER_PAGES.length];
    default: break;
  }
  if (def.id.startsWith('crew-')) { const ids = crewOfPage(def.id as CrewPageId); return [count(ids.map(t => `monster:${t}` as const), 3), ids.length]; }
  const g = gradeOfPage(def.id as GradePageId), need = GRADE_NEED[g];
  return [Math.min(need, typesAtGrade(c, g)), need];
}
function isClaimed(c: CompanyState, s: BestiaryState, id: BestiaryPageId): boolean {
  const def = pageDef(id);
  return def.album ? (c.albumClaimed ?? []).includes(def.album) : s.claimed.includes(id);
}

export function bestiaryPages(c: CompanyState): BestiaryPageProgress[] {
  const L = bestiaryLayers(c), s = stateOf(c);
  return BESTIARY_PAGES.map(def => {
    const [have, need] = rawProgress(c, def, L);
    const gems = def.album ? (def.album === 'special' ? 0 : 30) : def.gems;
    return { id: def.id, have, need, complete: need > 0 && have >= need, claimed: isClaimed(c, s, def.id), gems, cosmetic: def.cosmetic };
  });
}
export const bestiaryPage = (c: CompanyState, id: BestiaryPageId) => bestiaryPages(c).find(p => p.id === id)!;
/** Pages complete and not yet claimed, in binder order. */
export const claimableBestiaryPages = (c: CompanyState): BestiaryPageId[] => bestiaryPages(c).filter(p => p.complete && !p.claimed).map(p => p.id);

const fail = (message: string): never => { throw new Error(message); };
/**
 * Claim one completed page: its gems once, and its cosmetic (owned from then on, read by `bestiaryCosmetics`).
 * A Case Files page claims through `album.ts`, so its 30 gems and chest are exactly as before.
 */
export function claimBestiaryPage(c: CompanyState, id: BestiaryPageId): CompanyState {
  if (!isBestiaryPageId(id)) fail('Unknown page.');
  const def = pageDef(id);
  if (def.album) return claimPageReward(c, def.album);
  const p = bestiaryPage(c, id);
  if (p.claimed) fail('That page was already claimed.');
  if (!p.complete) fail(`Finish this page first (${p.have} of ${p.need}).`);
  const s = stateOf(c);
  return { ...c, gems: (c.gems ?? 0) + def.gems, bestiary: { ...s, claimed: [...s.claimed, id] } };
}
/** The home screen's Next card: claim every ready page in one tap (C11). Complete Records goes last, so it can follow. */
export function claimAllBestiary(c: CompanyState): CompanyState {
  let out = c;
  for (const id of claimableBestiaryPages(c).filter(id => id !== 'complete')) out = claimBestiaryPage(out, id);
  return claimableBestiaryPages(out).includes('complete') ? claimBestiaryPage(out, 'complete') : out;
}
/** Cosmetics owned: one per claimed Bestiary page that has one. */
export function bestiaryCosmetics(c: CompanyState): { page: BestiaryPageId; cosmetic: Cosmetic }[] {
  const s = stateOf(c);
  return BESTIARY_PAGES.filter(p => p.cosmetic && s.claimed.includes(p.id)).map(p => ({ page: p.id, cosmetic: p.cosmetic! }));
}

// ---------- sync, backfill, repair ----------
/**
 * Raise `best` to today's layers and mark entries that rose as fresh. Pure; returns `c` itself when nothing changed,
 * so callers can compare by reference. A company with no slice is returned unchanged (absent = never started).
 */
export function syncBestiary(c: CompanyState, opts: { quiet?: boolean } = {}): CompanyState {
  if (!c.bestiary) return c;
  const s0 = c.bestiary;
  // Best level and grade are "max ever": raised from today's crew (level-ups, merges, hires and grants all show here).
  let types: BestiaryState['types'] | null = null;
  for (const m of c.monsters) {
    const t = (types ?? s0.types)[m.type] ?? newCounters(m.type), g = monsterRarity(m);
    if (m.level > t.bestLevel || rarityIndex(g) > rarityIndex(t.bestGrade)) {
      (types ??= { ...s0.types })[m.type] = { ...t, bestLevel: Math.max(t.bestLevel, m.level), bestGrade: rarityIndex(g) > rarityIndex(t.bestGrade) ? g : t.bestGrade };
    }
  }
  const s = types ? { ...s0, types } : s0;
  const now = derivedLayers(c, s);
  let best: BestiaryState['best'] | null = null;
  const risen: EntryId[] = [];
  for (const id of ENTRY_IDS) {
    if (now[id] > (s.best[id] ?? 0)) { (best ??= { ...s.best })[id] = now[id]; risen.push(id); }
  }
  if (!best) return types ? { ...c, bestiary: s } : c;
  const fresh = opts.quiet ? s.fresh : [...new Set([...s.fresh, ...risen])];
  return { ...c, bestiary: { ...s, best, fresh } };
}
/**
 * Migration backfill (docs/75 §4): the first load with the Bestiary fills in what today's save shows, so a veteran
 * isn't sent back to zero: best level and grade from the crew, `hired` at least the number on staff, layer 3 for a type
 * with one at level 15+, layer 4 for one above its starting grade, and the Lord and site layers from the dungeons.
 * Nothing is marked fresh.
 */
export function backfillBestiary(c: CompanyState): BestiaryState {
  const s = newBestiary();
  for (const m of c.monsters) {
    const t = s.types[m.type] ??= newCounters(m.type);
    t.hired += 1;
    t.bestLevel = Math.max(t.bestLevel, m.level);
    if (rarityIndex(monsterRarity(m)) > rarityIndex(t.bestGrade)) t.bestGrade = monsterRarity(m);
    if (m.level >= BACKFILL_DOSSIER_LEVEL) s.best[`monster:${m.type}`] = Math.max(3, s.best[`monster:${m.type}`] ?? 0) as Layer;
  }
  s.story = backfillStory(c); // a veteran's old clears count as shown (every memo stays rereadable)
  return syncBestiary({ ...c, bestiary: s }, { quiet: true }).bestiary!;
}

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
/** Whole, non-negative and below `cap` (gold can pass 1e17 deep in; 1e100 is corruption, as in `saveGuard`). */
const whole = (x: unknown, cap = 1e15) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 && x < 1e100 ? Math.min(Math.floor(x), cap) : 0);
/**
 * Save repair (the lead registers it in `save.ts`): whole non-negative counters, known ids only, layers 1–4, pages once
 * each. Never throws. Absent or not an object → undefined (the slice stays absent).
 */
export function repairBestiary(raw: unknown): BestiaryState | undefined {
  if (!isObj(raw)) return undefined;
  const out = newBestiary();
  if (isObj(raw.best)) for (const [k, v] of Object.entries(raw.best)) {
    const n = whole(v);
    if (isEntryId(k) && n >= 1) out.best[k] = Math.min(4, n) as Layer;
  }
  if (isObj(raw.types)) for (const [k, v] of Object.entries(raw.types)) {
    if (!(MONSTER_IDS as readonly string[]).includes(k) || !isObj(v)) continue;
    const type = k as MonsterId, base = newCounters(type);
    const grade = isMonsterRarity(v.bestGrade) && rarityIndex(v.bestGrade) >= rarityIndex(base.bestGrade) ? v.bestGrade : base.bestGrade;
    out.types[type] = { hired: whole(v.hired), merged: whole(v.merged), kos: whole(v.kos), posted: whole(v.posted), downs: whole(v.downs), gold: whole(v.gold, 1e99), bestLevel: whole(v.bestLevel), bestGrade: grade };
  }
  if (isObj(raw.lords)) for (const [k, v] of Object.entries(raw.lords)) {
    if ((THEME_IDS as readonly string[]).includes(k) && isObj(v)) out.lords[k as ThemeId] = { seatedWins: whole(v.seatedWins) };
  }
  if (isObj(raw.champions)) for (const [k, v] of Object.entries(raw.champions)) {
    if ((CHAMPION_IDS as readonly string[]).includes(k) && isObj(v)) out.champions[k as ChampionId] = { beaten: whole(v.beaten), clean: v.clean === true };
  }
  if (Array.isArray(raw.nemesisBy)) out.nemesisBy = [...new Set(raw.nemesisBy.filter((x): x is string => typeof x === 'string' && /^(trap|stance):[a-z_]+$/.test(x)))].slice(0, 64);
  if (Array.isArray(raw.claimed)) out.claimed = [...new Set(raw.claimed.filter(isBestiaryPageId))].filter(id => !pageDef(id).album);
  if (Array.isArray(raw.fresh)) out.fresh = [...new Set(raw.fresh.filter(isEntryId))];
  if (raw.story !== undefined) out.story = repairStory(raw.story);
  return out;
}
/**
 * The one call `save.ts` makes at the end of `repair`: repair a present slice; with the switch on, backfill an absent
 * one; then sync layers (quietly on the first backfill). With the switch off an absent slice stays absent, so golden
 * saves load unchanged.
 */
export function withBestiary(c: CompanyState, on = featureOn('bestiary')): CompanyState {
  const { bestiary: raw, ...rest } = c;
  const repaired = repairBestiary(raw);
  if (repaired) return syncBestiary({ ...rest, bestiary: repaired });
  if (!on) return rest as CompanyState;
  return { ...rest, bestiary: backfillBestiary(rest as CompanyState) };
}
/** The Bestiary was opened: clear the "new" badges (all, or just these entries). */
export function markBestiaryViewed(c: CompanyState, ids?: readonly EntryId[]): CompanyState {
  if (!c.bestiary || !c.bestiary.fresh.length) return c;
  const fresh = ids ? c.bestiary.fresh.filter(id => !ids.includes(id)) : [];
  return fresh.length === c.bestiary.fresh.length ? c : { ...c, bestiary: { ...c.bestiary, fresh } };
}

/** Live statistics for one monster type (docs/75 liveStats.monster): counters plus today's crew. */
export function typeStats(c: CompanyState, type: MonsterId) {
  const s = stateOf(c);
  const t = s.types[type] ?? newCounters(type);
  const mine = c.monsters.filter(m => m.type === type);
  const level = mine.reduce((b, m) => Math.max(b, m.level), 0);
  const grade = MONSTER_RARITIES[Math.max(rarityIndex(t.bestGrade), bestGradeIndex(c, s, type))] ?? t.bestGrade;
  return { ...t, onStaff: mine.length, bestLevel: Math.max(t.bestLevel, level), bestGrade: grade };
}
/** Special Cases story parties: filed (layer 2) or not (0). Champion-slot parties included. */
export const storyPartyFiled = (c: CompanyState, cardId: string) => copies(c, cardId) > 0 && specialCards().some(s => s.id === cardId);
