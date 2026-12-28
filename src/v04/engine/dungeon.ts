import { withAwayFloor } from './awayPay'; // Q1-025: economy v2 away pay
import { shareMult } from './buyout';
import { BRANCH, EMPIRE_RULES, branchTakings, legacyLevel, trayPayHours } from './branchRules'; // Package C rules batch 1
import { gearPerManagerHour, grantManagerGear } from './treasury';
import { createRng } from '../../engine/rng';
import { addTrapCost, alarmGates, bossSlots, boardSize, heroLevel, incomePerHour, managerCost, managerLevelCost, managerXpPerHour, offlineCapHours, offlinePayHours, partiesToClear, roomSlots, soulsPerHour, themeFor, upgradeCost } from './data05';
import { BOSS_GATES, THEME_IDS, TRAP_IDS, type BossGate, type ThemeId, type TileId, type TrapId } from './types';
import { CHORD_LENGTH, boardLayout, shapeFamily, trapRunsOn, type BoardLayout, type ShapeId } from './board';
import type { CompanyState } from './company';
import { ladderGoldMult } from './rivalLadderGold'; // the rival ladder's Market Share
import { talentBonus } from './talents';
import { bump } from './lifetime';
import { gemDustPerManagerHour } from './store/gemRules'; // E5 Store seam
import { dungeonCareerPct } from './careers';
import { FIRST_SESSION, firstRaidPending, interimMult, interimWaiting, isInterim } from './firstSession'; // v0.8 WP-03
import { activeDivision, difficultyOf } from './divisions';
import { bestCleared } from './milestones'; // v1.0 readiness #9
import { FIRE_CODE_TEXT, synergyIncomeMult, trapBreaksFireCode, type FranchiseRecord } from './franchise'; // v0.8 franchise
import { perkDesks, perkPayMult } from './stars'; // Package A 05: review perks (seam)

/** One tile of a dungeon board. Rooms and traps have levels that persist between raids. */
export interface BoardTile { kind: TileId; trap?: TrapId; level: number;
  // v0.8 franchise: what a bought component cost (refunds use it) and levels fitted out with permits.
  paid?: { permits: number; gold: number }; fit?: number;
}
export interface DungeonState {
  n: number; theme: ThemeId; tiles: BoardTile[];
  /** Minion-room stations keyed by tile index, and boss-room stations. Monster uids in fighting order. */
  rooms: Record<string, string[]>; bosses: Record<BossGate, string[]>;
  raidsWon: number; raidsLost: number; cleared: boolean;
  manager: { level: number } | null;
  /** Lead-dev ruling A-07: staff on duty at the last Collect (income counts the lower of this and now). */
  staffAtClaim?: number;
  /** Lead-dev ruling A-08: collects so far; seeds supervisor gear so clock tricks can't replay a haul. */
  claims?: number;
  /** v0.6.1: fractional supervisor gear carried between collects. */
  itemDust?: number;
  /** Mechanics audit A-04: fractional supervisor gold, souls and XP carried between collects (each below 1). */
  incomeDust?: IncomeDust;
  /** When passive income was last claimed (ms since epoch). */
  lastClaim: number;
  /**
   * v0.8 exploit fix X-08: time the device clock was wound back past `lastClaim` (ms) and not yet lived through again.
   * Hours already paid for once; future accrual pays this off first. Absent = none.
   */
  clockDebtMs?: number;
  /**
   * v0.8 review M-1: the stretch just before `lastClaim` (ms) that the last claim did NOT pay because of the offline
   * cap. A later rewind across it adds no debt: only hours actually paid are owed back. Absent = none.
   */
  clockForfeitMs?: number;
  /** Shortcut-corridor length of the floor plan (v0.5 branching boards); absent on older ring-only boards. */
  chords?: number;
  /** v0.7 Director's Chair: the id (theme) of the Director seated here. */
  director?: string;
  /** Temp Agency: temps on each post's empty desks, keyed by `postKey` (absent = none). */
  temps?: Record<string, number>;
  /** v0.8 WP-03: dungeon 1 of a new company until its first raid is won (shorter first raid, Interim Supervisor). */
  firstSession?: true;
  /** v0.8 franchise: the starting floor plan, recorded the first time the player edits this dungeon's layout. */
  franchise?: FranchiseRecord;
  /** v0.10 battle stances (docs/40), keyed by `postKey`. Absent (or a post not listed) = Balanced. */
  stances?: Record<string, StanceId>;
  /** v0.10.3 milestone crate (docs/44 §5): raids played here before the clear that count toward it. Absent = 0. */
  crateRaids?: number;
  /** v1.0 W7 second pass: losses at the current raid slot since the last win (a story party's retry lines). Absent = 0. */
  slotLosses?: number;
  /**
   * v0.12 board redesign (docs/53 §4, Tommy §7.1): the floor plan's shape. Absent = the original ring (a save from before
   * v0.12, until its load reshapes it: see reshape.ts). Always the last key, after `chords` (a reload keeps key order).
   */
  shape?: ShapeId;
}
export type Post = { kind: 'room'; tile: number } | { kind: 'boss'; gate: BossGate };
import type { StanceId } from './battleControls'; // v0.10
import { ENDLESS_HOLD_LINE, endlessHolds } from './endless/hold'; // E2: the Endless crew lock (doc 71 §3.5)

const fail = (message: string): never => { throw new Error(message); };

/**
 * v0.12 (docs/53 §4.2): the shape each Headquarters dungeon is built with, by biome and depth (the biomes cycle every six
 * dungeons, so the second Basement is not the first Basement again). Dungeon 1, the company's original office, keeps
 * the ring. Divisions: the Postal Service's two belts are twin loops, the Kitchen's line stations are lanes.
 */
export const DEPTH_SHAPES: Record<ThemeId, readonly [ShapeId, ShapeId, ShapeId]> = {
  basement: ['loop', 'switchbacks', 'lanes'], crypt: ['run', 'braids', 'twin'], vault: ['loop', 'twin', 'run'],
  sewer: ['switchbacks', 'lanes', 'twin'], foundry: ['loop', 'twin', 'lanes'], tower: ['run', 'switchbacks', 'braids'],
  // doc 57 §2 (each new dungeon's 1st / 2nd / 3rd+ visit): Level B13 ramps then a descent; the Hold Line's queues;
  // the mainframe loop; the complaints box; the parade route; the corridor of appeals; the private lift climb.
  parking: ['switchbacks', 'run', 'lanes'], callcentre: ['lanes', 'twin', 'braids'], servers: ['loop', 'lanes', 'twin'],
  hr: ['loop', 'twin', 'switchbacks'], marketing: ['run', 'loop', 'lanes'], legal: ['braids', 'switchbacks', 'twin'],
  executive: ['run', 'loop', 'braids'],
};
export const DIVISION_SHAPES: Record<string, ShapeId> = { postal: 'twin', kitchen: 'lanes' };
/** Study switch (tools/sim/boardShapes.ts): false builds every new dungeon as the original ring, for the before/after pass. */
export const BOARD_SHAPES = { enabled: true };
export function shapeFor(n: number, division: string = 'hq'): ShapeId {
  if (!BOARD_SHAPES.enabled) return 'ring';
  if (division !== 'hq') return DIVISION_SHAPES[division] ?? 'ring';
  if (n <= 1) return 'ring';
  // The visit to this biome: the themes cycle every THEME_IDS.length dungeons (13 since doc 57), first, second, third+.
  return DEPTH_SHAPES[themeFor(n)][Math.min(2, Math.floor((n - 1) / THEME_IDS.length))] ?? 'ring';
}
/** The dungeon's shape (absent = the original ring). */
export const shapeOf = (d: Pick<DungeonState, 'shape'>): ShapeId => d.shape ?? 'ring';
/** Run-family boards (long run, braids, switchbacks, lanes) end at the Heart's door: the final boss is at the end of the road. */
export const isRunBoard = (d: Pick<DungeonState, 'tiles' | 'chords' | 'shape'>) => shapeFamily(layoutOf(d).shape) === 'run'; // the drawn shape: a board too small for its shape is a ring

/** The standard tile bag of dungeon n (START first, then the seeded shuffle; today's rules, unchanged since v0.5). */
function standardTiles(seed: string, n: number): BoardTile[] {
  const size = boardSize(n), extra = size - 24;
  const rng = createRng(seed, `v05-board:${n}`);
  const counts: [TileId, number][] = [
    ['minion_room', 5 + Math.ceil(extra / 4)], ['trap', 3 + Math.floor(extra / 6)], ['vault', 2], ['campfire', 2], ['shrine', 2],
    ['build', 3], ['card_shrine', 3], ['memo', 2],
  ];
  const bag: TileId[] = counts.flatMap(([kind, count]) => Array<TileId>(count).fill(kind));
  while (bag.length < size - 1) bag.push('corridor');
  for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rng.nextFloat() * (i + 1)); [bag[i], bag[j]] = [bag[j]!, bag[i]!]; }
  // Keep the first two tiles after START gentle: no hero campfire or shrine before the party has been hurt.
  for (let i = 0; i < 2; i++) if (bag[i] === 'campfire' || bag[i] === 'shrine') { const k = bag.findIndex((t, idx) => idx > 3 && (t === 'minion_room' || t === 'trap')); if (k > 0) [bag[i], bag[k]] = [bag[k]!, bag[i]!]; }
  return [{ kind: 'start', level: 1 }, ...bag.map(kind => ({ kind, level: 1, ...(kind === 'trap' ? { trap: TRAP_IDS[Math.floor(rng.nextFloat() * TRAP_IDS.length)]! } : {}) }))];
}
/**
 * v0.12: lay a tile bag out on a shape. The ring and the loop share one route, so they keep the bag as it is (the boards
 * of v0.5–v0.11, slot for slot). Other shapes keep the same tiles and only move traps that would break the fire code
 * (three in a row along any corridor) to a free slot, deterministically from the seed. Never touches START or the two
 * slots after it beyond what the lobby rule allows.
 */
export function fitTilesToShape<T extends { kind: TileId }>(tiles: T[], layout: BoardLayout, seed: string, salt: string): T[] {
  if (layout.shape === 'ring' || layout.shape === 'loop') return tiles;
  const out = [...tiles];
  const rng = createRng(seed, `v12-shape:${salt}`);
  const isTrap = (arr: readonly { kind: TileId }[]) => arr.map(t => t.kind === 'trap');
  const gentle = (i: number, kind: TileId) => !(i >= 1 && i <= 2 && (kind === 'campfire' || kind === 'shrine'));
  for (let guard = 0; guard < 64; guard++) {
    const rows = trapRunsOn(layout, isTrap(out));
    if (!rows.length) break;
    const hits = new Map<number, number>();
    for (const row of rows) for (const i of row) hits.set(i, (hits.get(i) ?? 0) + 1);
    const from = [...hits.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]![0];
    const order = out.map((_, i) => i).filter(i => i > 0 && out[i]!.kind !== 'trap' && out[i]!.kind !== 'start' && gentle(from, out[i]!.kind));
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rng.nextFloat() * (i + 1)); [order[i], order[j]] = [order[j]!, order[i]!]; }
    const swap = (to: number) => { const next = [...out]; [next[from], next[to]] = [next[to]!, next[from]!]; return next; };
    const to = order.find(j => trapRunsOn(layout, isTrap(swap(j))).length < rows.length) ?? order[0];
    if (to === undefined) break;
    const next = swap(to);
    out.splice(0, out.length, ...next);
  }
  return out;
}

/** Build dungeon n's board deterministically: START at 0, then a seeded shuffle of the template, laid out on its shape. */
export function newDungeon(seed: string, n: number, now = 0, shape: ShapeId = shapeFor(n)): DungeonState {
  const layout = boardLayout(boardSize(n), CHORD_LENGTH, shape);
  const tiles = fitTilesToShape(standardTiles(seed, n), layout, seed, String(n));
  const rooms: Record<string, string[]> = {};
  tiles.forEach((t, i) => { if (t.kind === 'minion_room') rooms[String(i)] = []; });
  return { n, theme: themeFor(n), tiles, rooms, bosses: { mini: [], mid: [], final: [] }, raidsWon: 0, raidsLost: 0, cleared: false, manager: null, lastClaim: now, chords: CHORD_LENGTH, shape: layout.shape };
}

const layouts = new Map<string, BoardLayout>();
/** v0.12: the cache key of a floor plan's route: its shape, slot count and corridor setting. */
export const layoutKey = (d: Pick<DungeonState, 'tiles' | 'chords' | 'shape'>) => `${d.shape ?? 'ring'}:${d.tiles.length}:${d.chords ?? 0}`;
/** The dungeon's floor plan (route graph + drawing positions), derived from its shape, size and corridor setting. */
export function layoutOf(d: Pick<DungeonState, 'tiles' | 'chords' | 'shape'>): BoardLayout {
  const key = layoutKey(d);
  let layout = layouts.get(key);
  if (!layout) { layout = boardLayout(d.tiles.length, d.chords ?? 0, d.shape ?? 'ring'); layouts.set(key, layout); }
  return layout;
}
export const dungeonOf = (c: CompanyState, n: number): DungeonState => c.dungeons.find(d => d.n === n) ?? fail(`Dungeon ${n} is not open yet.`);
export const gatesFor = (d: DungeonState): [number, number, number] => (firstRaidPending(d) ? [...FIRST_SESSION.gates] : alarmGates(d.n)); // v0.8 WP-03: 4/8/12 in a new company's first raid
export const raidsNeeded = (d: DungeonState) => partiesToClear(d.n);
/**
 * v1.0 readiness #9 (R-073, docs/44 §6): after an Investor Buyout, every Headquarters dungeon up to the best depth
 * ever cleared is a re-clear: one raid (its champion) clears it. The new run gets back to the frontier in about an hour
 * instead of replaying hundreds of raids it can't lose. A company that never sold, divisions and new depths are as before.
 */
export const isReclear = (c: Pick<CompanyState, 'buyouts' | 'milestones' | 'dungeons' | 'directors' | 'division' | 'divisions'>, n: number) =>
  (c.buyouts ?? 0) > 0 && activeDivision(c as CompanyState) === 'hq' && n <= bestCleared(c);
/** v1.0 readiness #9: raids dungeon n needs to clear for this company (1 on a re-clear, else `partiesToClear`). */
export const raidsToClear = (c: CompanyState, n: number) => (isReclear(c, n) ? 1 : partiesToClear(n));
export const totalLevels = (d: DungeonState) => d.tiles.reduce((t, tile) => t + (tile.kind === 'minion_room' || tile.kind === 'trap' ? tile.level : 0), 0);
export function stationedIn(d: DungeonState): string[] {
  return [...Object.values(d.rooms).flat(), ...BOSS_GATES.flatMap(g => d.bosses[g])];
}
/**
 * Performance audit (docs/32): every monster's post, indexed once per `dungeons` array. Dungeon updates are
 * immutable (a new array on every change), so the index is rebuilt exactly when stations change. Before this, each
 * lookup scanned every room of every dungeon: Crew with 120 monsters and 51 dungeons spent ~300 ms (4x CPU) here.
 */
const postIndex = new WeakMap<readonly DungeonState[], Map<string, { n: number; post: Post }>>();
function postIndexOf(dungeons: readonly DungeonState[]): Map<string, { n: number; post: Post }> {
  let index = postIndex.get(dungeons);
  if (index) return index;
  index = new Map();
  for (const d of dungeons) {
    // First match wins, in the same order as the original scan (rooms, then boss gates, dungeon by dungeon).
    for (const [tile, uids] of Object.entries(d.rooms)) for (const uid of uids) if (!index.has(uid)) index.set(uid, { n: d.n, post: { kind: 'room', tile: Number(tile) } });
    for (const gate of BOSS_GATES) for (const uid of d.bosses[gate]) if (!index.has(uid)) index.set(uid, { n: d.n, post: { kind: 'boss', gate } });
  }
  postIndex.set(dungeons, index);
  return index;
}
/** The dungeon a monster guards, if any. */
export const postOf = (c: CompanyState, uid: string): { n: number; post: Post } | null => {
  const hit = postIndexOf(c.dungeons).get(uid);
  return hit ? { n: hit.n, post: { ...hit.post } } : null;
};
/**
 * Slots at a post. Pass the company (v0.7: Strategy Board HR nodes add a slot to every minion room at node 5 and to
 * every boss room at node 10); a bare rank still works and gives the base count without talents.
 */
export type SlotsFor = number | Pick<CompanyState, 'rank' | 'talents'>;
export function capacity(d: DungeonState, post: Post, who: SlotsFor): number {
  const rank = typeof who === 'number' ? who : who.rank;
  const extra = typeof who === 'number' ? { roomSlots: 0, bossSlots: 0 } : talentBonus(who);
  if (post.kind === 'boss') return bossSlots(post.gate, rank) + extra.bossSlots + perkDesks(d, post.gate); // Package A 05: +1 desk in the Heart
  const tile = d.tiles[post.tile];
  if (!tile || tile.kind !== 'minion_room') fail('That tile is not a minion room.');
  return roomSlots(tile!.level) + extra.roomSlots;
}
export const withoutMonsters = (d: DungeonState, uids: string[]): DungeonState => {
  const gone = new Set(uids); // Q2 perf (full crews): a Set, not `includes` per posted monster (same result)
  return {
    ...d,
    rooms: Object.fromEntries(Object.entries(d.rooms).map(([k, v]) => [k, v.filter(u => !gone.has(u))])),
    bosses: { mini: d.bosses.mini.filter(u => !gone.has(u)), mid: d.bosses.mid.filter(u => !gone.has(u)), final: d.bosses.final.filter(u => !gone.has(u)) },
  };
};
const replaceDungeon = (c: CompanyState, d: DungeonState): CompanyState => ({ ...c, dungeons: c.dungeons.map(x => (x.n === d.n ? d : x)) });
const raidHere = (c: CompanyState, n: number) => c.raid !== null && c.raid.dungeon === n;
/** v0.6 §14: the raided dungeon can be restaffed between rolls, never while a fight is on. */
const fightHere = (c: CompanyState, n: number) => raidHere(c, n) && c.raid!.stage === 'battle';
const FIGHT_LOCK = 'Stations are locked during a fight.';

/** Station monsters at one post. A monster guards one post in one dungeon: it leaves wherever it was. */
export function station(c: CompanyState, n: number, post: Post, uids: string[]): CompanyState {
  const target = dungeonOf(c, n);
  const owned = new Set(c.monsters.map(m => m.uid)); // Q2 perf: one pass (same test as `some` per uid)
  if (new Set(uids).size !== uids.length || uids.some(uid => !owned.has(uid))) fail('Unknown or repeated monster.');
  if (uids.some(uid => endlessHolds(c, uid))) fail(ENDLESS_HOLD_LINE); // E2: held by the Endless Dungeon
  if (uids.length > capacity(target, post, c)) fail(`Only ${capacity(target, post, c)} slot(s) at that post.`);
  const busy = c.raid ? [c.raid.dungeon] : [];
  if (busy.length) for (const uid of uids) { const at = postOf(c, uid); if (at && at.n !== n && busy.includes(at.n)) fail('That monster is defending a raid in progress.'); } // Q2 perf: no raid, nothing to check
  if (fightHere(c, n)) fail(FIGHT_LOCK);
  let next: CompanyState = { ...c, dungeons: c.dungeons.map(d => withoutMonsters(d, uids)) };
  // v0.7b divisions: one post across ALL divisions, so the monster also leaves any parked division's track.
  if (c.divisions) next = { ...next, divisions: Object.fromEntries(Object.entries(c.divisions).map(([id, list]) => [id, list?.map(d => withoutMonsters(d, uids))])) };
  const d = dungeonOf(next, n);
  const placed: DungeonState = post.kind === 'boss' ? { ...d, bosses: { ...d.bosses, [post.gate]: [...uids] } } : { ...d, rooms: { ...d.rooms, [String(post.tile)]: [...uids] } };
  // A real hire takes a temp's desk: the post keeps only as many temps as still fit beside its monsters.
  const key = postKey(post), temps = placed.temps?.[key] ?? 0;
  const keep = Math.max(0, Math.min(temps, capacity(placed, post, c) - uids.length));
  next = replaceDungeon(next, keep === temps ? placed : { ...placed, temps: { ...placed.temps, [key]: keep } });
  return next;
}
export function unstation(c: CompanyState, uid: string): CompanyState {
  const at = postOf(c, uid);
  if (!at) return c;
  if (fightHere(c, at.n)) fail(FIGHT_LOCK);
  return { ...c, dungeons: c.dungeons.map(d => withoutMonsters(d, [uid])) };
}

/** v0.7: gold to upgrade tile `index` of dungeon n, after the Strategy Board build discount. */
export function upgradePrice(c: CompanyState, n: number, index: number): number {
  const tile = dungeonOf(c, n).tiles[index];
  if (!tile || (tile.kind !== 'minion_room' && tile.kind !== 'trap')) fail('Only rooms and traps can be upgraded.');
  return tileUpgradeCost(c, n, index);
}
/** v0.7: gold to build the next trap in dungeon n, after the Strategy Board build discount. */
export const addTrapPrice = (c: CompanyState, n: number) => Math.round(addTrapCost(n, trapCount(dungeonOf(c, n))) * talentBonus(c).buildCostMult);

// ---------- Temp Agency (docs/26_ECONOMY_AUDIT.md) ----------
export const postKey = (post: Post) => (post.kind === 'boss' ? `boss:${post.gate}` : `room:${post.tile}`);
/** Every post of a dungeon: boss rooms (Dungeon Heart first), then minion rooms in board order. */
export const postsOf = (d: DungeonState): Post[] => [
  { kind: 'boss', gate: 'final' }, { kind: 'boss', gate: 'mid' }, { kind: 'boss', gate: 'mini' },
  ...Object.keys(d.rooms).map(Number).sort((a, b) => a - b).map(tile => ({ kind: 'room' as const, tile })),
];
const realAt = (d: DungeonState, post: Post) => (post.kind === 'boss' ? d.bosses[post.gate] : d.rooms[String(post.tile)] ?? []);
/**
 * Temps working at one post (never more than the desks its monsters leave free). Pass the company, as for `capacity`:
 * Strategy Board HR slots are desks a temp can fill too.
 */
export const tempsAt = (d: DungeonState, post: Post, who: SlotsFor) => Math.max(0, Math.min(Math.floor(d.temps?.[postKey(post)] ?? 0), capacity(d, post, who) - realAt(d, post).length));
/**
 * Rex fuzz F1 (20261224-claude-v10-int-001): the stored temps of every post trimmed to the desks its monsters leave
 * free, and dropped on keys that are not posts of this dungeon. The extras go home (no salary was paid for a temp that
 * never fought). Called by save repair and wherever desks can shrink or monsters arrive (Remodel, division switch).
 * Returns `d` itself when nothing changes, so an untouched save never changes shape.
 */
export function fitTemps(d: DungeonState, who: SlotsFor): DungeonState {
  if (d.temps === undefined) return d;
  const temps: Record<string, number> = {};
  for (const post of postsOf(d)) { const k = tempsAt(d, post, who); if (k > 0) temps[postKey(post)] = k; }
  const before = Object.entries(d.temps);
  if (before.length === Object.keys(temps).length && before.every(([key, k]) => temps[key] === k)) return d;
  const { temps: _old, ...rest } = d;
  return Object.keys(temps).length ? { ...rest, temps } : rest;
}
export const tempCount = (d: DungeonState, who: SlotsFor) => postsOf(d).reduce((t, post) => t + tempsAt(d, post, who), 0);
/** Desks with neither a monster nor a temp. */
export const emptyDesks = (d: DungeonState, who: SlotsFor) => postsOf(d).reduce((t, post) => t + capacity(d, post, who) - realAt(d, post).length - tempsAt(d, post, who), 0);
/**
 * One tap: a temp at every empty desk of dungeon n (or, with `bossesOnly`, at the boss rooms' empty desks). No fee now;
 * each temp draws a salary per raid (`tempSalary`).
 */
export function hireTemps(c: CompanyState, n: number, bossesOnly = false): CompanyState {
  const d = dungeonOf(c, n);
  if (fightHere(c, n)) fail(FIGHT_LOCK);
  const posts = postsOf(d).filter(post => !bossesOnly || post.kind === 'boss');
  const free = (post: Post) => capacity(d, post, c) - realAt(d, post).length - tempsAt(d, post, c);
  if (!posts.some(post => free(post) > 0)) fail('Every desk is already filled.');
  const temps = { ...d.temps };
  for (const post of posts) { const k = capacity(d, post, c) - realAt(d, post).length; if (k > 0) temps[postKey(post)] = k; }
  return replaceDungeon(c, { ...d, temps });
}
/** Send every temp in dungeon n home. */
export function dismissTemps(c: CompanyState, n: number): CompanyState {
  const d = dungeonOf(c, n);
  if (fightHere(c, n)) fail(FIGHT_LOCK);
  const { temps: _gone, ...rest } = d;
  return replaceDungeon(c, rest);
}

/** Raise a room or trap one level (gold). Persists for every later raid in this dungeon. */
export function upgradeTile(c: CompanyState, n: number, index: number): CompanyState {
  const d = dungeonOf(c, n), tile = d.tiles[index];
  if (!tile || (tile.kind !== 'minion_room' && tile.kind !== 'trap')) fail('Only rooms and traps can be upgraded.');
  const cost = tileUpgradeCost(c, n, index);
  if (c.gold < cost) fail(`Not enough gold (${cost} needed).`);
  return bump(replaceDungeon({ ...c, gold: c.gold - cost }, { ...d, tiles: d.tiles.map((t, i) => (i === index ? { ...t, level: t.level + 1 } : t)) }), 'upgrades');
}
/** v0.7 careers: the gold price of upgrading a room or trap, after Foreman-type careers stationed there (capped at −50%). */
export function tileUpgradeCost(c: CompanyState, n: number, index: number): number {
  const d = dungeonOf(c, n), tile = d.tiles[index];
  if (!tile || (tile.kind !== 'minion_room' && tile.kind !== 'trap')) return Infinity;
  const base = upgradeCost(tile.kind, tile.level, n);
  const off = dungeonCareerPct(c, d, 'room_cost_pct');
  return Math.round(base * (1 - off / 100) * talentBonus(c).buildCostMult); // careers + Strategy Board
}
export const trapCount = (d: DungeonState) => d.tiles.filter(t => t.kind === 'trap').length;
/** Turn an empty corridor into a trap (gold). */
export function addTrap(c: CompanyState, n: number, index: number, trap: TrapId): CompanyState {
  const d = dungeonOf(c, n), tile = d.tiles[index];
  if (!tile || tile.kind !== 'corridor') fail('Traps can only be built on empty corridors.');
  if (!TRAP_IDS.includes(trap)) fail('Unknown trap.');
  if (trapBreaksFireCode(d, index)) fail(`${FIRE_CODE_TEXT} Build it on a corridor that isn’t between two traps.`); // v0.10 R-025
  const cost = addTrapPrice(c, n);
  if (c.gold < cost) fail(`Not enough gold (${cost} needed).`);
  return bump(replaceDungeon({ ...c, gold: c.gold - cost }, { ...d, tiles: d.tiles.map((t, i) => (i === index ? { kind: 'trap', trap, level: 1 } : t)) }), 'upgrades');
}

// ---------- managers & passive income ----------
export function hireManager(c: CompanyState, n: number, now: number): CompanyState {
  const d = dungeonOf(c, n);
  if (!d.cleared) fail('Clear this dungeon before hiring its manager.');
  // v0.8 WP-03: "Make it permanent" is free; the Interim Supervisor's pending pay is banked first, at its rate.
  if (isInterim(d)) {
    const paid = claimIncome(c, n, now, x => x);
    return replaceDungeon(paid, { ...dungeonOf(paid, n), manager: { level: EMPIRE_RULES.branches ? BRANCH.interimLevel : 1 }, lastClaim: now, staffAtClaim: stationedIn(d).filter(uid => c.monsters.some(m => m.uid === uid)).length });
  }
  // end v0.8 WP-03
  if (d.manager) fail('This dungeon already has a manager.');
  const cost = managerCost(n);
  if (c.gold < cost) fail(`Not enough gold (${cost} needed).`);
  return replaceDungeon({ ...c, gold: c.gold - cost }, { ...d, manager: { level: 1 }, lastClaim: now, staffAtClaim: stationedIn(d).filter(uid => c.monsters.some(m => m.uid === uid)).length });
}
/**
 * What a claim would bank. `gems` is the whole gems Collect banks now (including the company's carried `gemDust`);
 * `gemDust` is the fractional gems this dungeon earned in the period (0.125 per hour).
 */
export interface Income { hours: number; gold: number; souls: number; xp: number; gems: number; gemDust: number; items: number; itemDust: number;
  /** The fractions of gold, souls and XP left over once the whole amounts above are paid (kept on the dungeon). */
  dust?: IncomeDust }
export interface IncomeDust { gold: number; souls: number; xp: number }
/** Whole amount and leftover fraction of `carried + earned` (the epsilon absorbs float error, as for gems and items). */
const split = (carried: number, earned: number): [number, number] => { const total = carried + earned, whole = Math.floor(total + 1e-9); return [whole, Math.max(0, total - whole)]; };

/** v0.6 §16: raise a managed dungeon's supervisor one level (gold). Unclaimed income is paid at the new rate. */
export function levelUpManager(c: CompanyState, n: number): CompanyState {
  const d = dungeonOf(c, n);
  if (!d.manager) fail('Hire a manager for this dungeon first.');
  if (isInterim(d)) fail('Make the Interim Supervisor permanent first (free once the dungeon is cleared).'); // v0.8 WP-03
  const cost = managerLevelCost(n, d.manager!.level);
  if (!Number.isFinite(cost) || c.gold < cost) fail(`Not enough gold (${cost} needed).`);
  return replaceDungeon({ ...c, gold: c.gold - cost }, { ...d, manager: { ...d.manager!, level: d.manager!.level + 1 } });
}
/**
 * v0.8 exploit fix X-08: real time since the last claim that has not been paid before. A clock wound back past
 * `lastClaim` leaves a debt (`clockDebtMs`); time lived after that pays the debt off before it counts as new income,
 * so flipping the clock forward and back pays one offline cap, not one per flip.
 */
export function unpaidMs(d: Pick<DungeonState, 'lastClaim' | 'clockDebtMs'>, now: number): number {
  return Math.max(0, now - d.lastClaim - Math.max(0, d.clockDebtMs ?? 0));
}
/**
 * The clock debt a claim at `now` leaves on the dungeon: what elapsed time didn't pay off, plus any new rewind.
 * v0.8 review M-1: a rewind owes back only the hours that were paid. The part of the rewound span that the offline cap
 * forfeited (`clockForfeitMs`, the stretch just before `lastClaim`) adds nothing, so 120 h fast on an 8 h cap, once
 * corrected, owes 8 h rather than 120 h. Flipping forward again then only borrows hours an honest collector would earn
 * over the same span, and every borrowed hour is owed back.
 */
export function debtAfterClaim(d: Pick<DungeonState, 'lastClaim' | 'clockDebtMs' | 'clockForfeitMs'>, now: number): number {
  const debt = Math.max(0, d.clockDebtMs ?? 0);
  const stamp = Math.max(now, 0);
  if (stamp >= d.lastClaim) return Math.max(0, debt - (stamp - d.lastClaim));
  const back = d.lastClaim - stamp;
  return debt + back - Math.min(back, Math.max(0, d.clockForfeitMs ?? 0));
}
/**
 * v0.8 review M-1: the forfeited stretch a claim at `now` leaves just before its new stamp. Forward, it is the unpaid
 * time the claim did not pay (`paidHours` is what it paid, at most the cap); a rewind keeps whatever part of the old
 * stretch still lies before the new stamp.
 */
export function forfeitAfterClaim(d: Pick<DungeonState, 'lastClaim' | 'clockDebtMs' | 'clockForfeitMs'>, now: number, paidHours: number): number {
  const stamp = Math.max(now, 0);
  if (stamp < d.lastClaim) return Math.max(0, Math.max(0, d.clockForfeitMs ?? 0) - (d.lastClaim - stamp));
  return Math.max(0, unpaidMs(d, stamp) - paidHours * 3_600_000);
}
/**
 * v0.10 R-082 (VERA-05): the room and trap count the income milestone divides by: never fewer than the standard floor
 * plan had, so removing low tiles in Remodel can't lift the average level past a ×2 milestone.
 */
export function incomeTiles(d: DungeonState): number {
  const now = d.tiles.filter(t => t.kind === 'minion_room' || t.kind === 'trap').length;
  const standard = d.franchise?.standard;
  if (!standard) return now;
  const codes = [...standard].filter(ch => ch === 'M' || /[1-6]/.test(ch)).length; // minion rooms and the six trap codes (franchise.ts tileCode)
  return Math.max(now, codes);
}
/** v0.8 exploit fix X-04: the staff who worked the period being paid, when a station change banks it after the fact. */
export interface WorkedStaff { count: number; uids: string[] }
/** What a managed dungeon has earned since the last claim, capped; clock skew (now before lastClaim) earns nothing. */
export function pendingIncome(c: CompanyState, d: DungeonState, now: number, worked?: WorkedStaff): Income {
  if (!d.manager || !Number.isFinite(now) || interimWaiting(d)) return { hours: 0, gold: 0, souls: 0, xp: 0, gems: 0, gemDust: 0, items: 0, itemDust: 0 }; // v0.8 WP-03: an unstamped interim earns nothing yet
  const hours = Math.min(offlineCapHours(c.rank), unpaidMs(d, now) / 3_600_000); // v0.8 X-08: clock debt first
  // v1.0 readiness #1: full rate while the player was active (and `OFFLINE.fullHours` after), then a taper. `hours`
  // stays the time paid for; `pay` is the hours of income it buys.
  const present = Math.max(0, Math.min(hours, (Math.min(c.lastActive ?? -Infinity, now) - (now - unpaidMs(d, now))) / 3_600_000));
  const pay = EMPIRE_RULES.branches ? trayPayHours(present, hours) : present + offlinePayHours(hours - present); // Package C batch 1: the in-tray
  const staffNow = worked?.count ?? stationedIn(d).filter(uid => c.monsters.some(m => m.uid === uid)).length;
  const staff = Math.min(staffNow, d.staffAtClaim ?? staffNow); // A-07
  // v0.8 WP-03: the Interim Supervisor earns 25% of the gold and souls, and no gems, gear or XP.
  const interim = isInterim(d), share = interimMult(d);
  const level = interim && EMPIRE_RULES.branches ? BRANCH.interimLevel : d.manager.level ?? 1; // Package C batch 1: the Interim runs a level-25 branch
  const gemDust = interim ? 0 : gemDustPerManagerHour() * pay; // E5 Store: 0 with FEATURES.store on (doc 73 §9)
  const t = talentBonus(c);
  // A-04: fractions carry over, so collecting often pays the same as collecting rarely.
  const carried = d.incomeDust ?? { gold: 0, souls: 0, xp: 0 };
  const perk = perkPayMult(d); // Package A 05: +10% supervisor pay here (a review perk)
  const branches = EMPIRE_RULES.branches; // Package C batch 1: branch takings (no staff or tile terms); souls and gear at today's rates
  const rate = withAwayFloor(c, d, branches ? branchTakings(d.n, level, (d.manager as { grade?: number }).grade ?? 0) : incomePerHour(d.n, totalLevels(d), staff, incomeTiles(d), level)); // Q1-025: the v2 frontier floor (unchanged off)
  const [gold, goldDust] = split(carried.gold, rate * t.supervisorMult * synergyIncomeMult(d) * pay * share * perk); // v0.8 franchise: +2% per synergy; v0.10 R-082
  const soulLevel = branches ? legacyLevel(level) : level;
  const [souls, soulDust] = split(carried.souls, soulsPerHour(d.n, soulLevel) * pay * share * perk);
  const [xp, xpDust] = split(carried.xp, interim ? 0 : managerXpPerHour(d.n) * t.xpMult * pay);
  return {
    hours, gold, souls, xp, dust: { gold: goldDust, souls: soulDust, xp: xpDust },
    gems: Math.floor((c.gemDust ?? 0) + gemDust + 1e-9),
    gemDust,
    items: interim ? 0 : Math.floor((d.itemDust ?? 0) + gearPerManagerHour(soulLevel) * pay + 1e-9),
    itemDust: interim ? 0 : gearPerManagerHour(soulLevel) * pay,
  };
}
/**
 * v0.7.2 lead-dev ruling (Tommy's idle-training exploit): a supervisor trains its crew only up to the dungeon's level
 * band, so monsters parked in an early dungeon don't outgrow it and get yoinked to plough ahead. The band is the hero
 * level of the dungeon's last raid (`heroLevel(difficulty, partiesToClear)`) plus TRAINING_MARGIN. Raid XP is uncapped.
 */
export const TRAINING_MARGIN = 2;
export const trainingCap = (difficulty: number) => heroLevel(difficulty, partiesToClear(difficulty)) + TRAINING_MARGIN;
/** The training cap of dungeon n in the active division (divisions add their difficulty offset). */
export const trainingCapOf = (c: CompanyState, n: number) => trainingCap(difficultyOf(activeDivision(c), n));
/**
 * Bank a managed dungeon's earnings; XP goes to the monsters stationed there. v0.8 X-04: `worked` pays the period at
 * the staffing it had before a station change that has already been applied (XP to those monsters).
 */
export function claimIncome(c: CompanyState, n: number, now: number, addXp: (c: CompanyState, uids: string[], xp: number) => CompanyState, worked?: WorkedStaff): CompanyState {
  const d = dungeonOf(c, n);
  const income = pendingIncome(c, d, now, worked);
  const itemTotal = (d.itemDust ?? 0) + income.itemDust;
  const staffNow = stationedIn(d).filter(uid => c.monsters.some(m => m.uid === uid)).length;
  const claims = (d.claims ?? 0) + 1;
  // v0.8 exploit fix X-08: the backward re-stamp stays (a corrected fast clock keeps working), but the rewound time is
  // recorded as a debt that later accrual pays off first.
  const { clockDebtMs: _debt, clockForfeitMs: _forfeit, ...rest } = d;
  const debt = Number.isFinite(now) ? debtAfterClaim(d, now) : (d.clockDebtMs ?? 0);
  const forfeit = Number.isFinite(now) ? forfeitAfterClaim(d, now, income.hours) : (d.clockForfeitMs ?? 0); // v0.8 review M-1
  const base: DungeonState = { ...rest, ...(debt > 0 ? { clockDebtMs: debt } : {}), ...(forfeit > 0 ? { clockForfeitMs: forfeit } : {}) };
  const stamped0 = replaceDungeon(c, { ...base, lastClaim: Number.isFinite(now) ? Math.max(now, 0) : d.lastClaim, staffAtClaim: staffNow, claims, itemDust: Math.max(0, itemTotal - income.items), ...(income.dust ? { incomeDust: income.dust } : {}) });
  if (!income.hours) return replaceDungeon(c, { ...base, lastClaim: Number.isFinite(now) ? Math.max(now, 0) : d.lastClaim, staffAtClaim: staffNow });
  const stamped = grantManagerGear(stamped0, n, income.items, `c${claims}`);
  const dust = (c.gemDust ?? 0) + income.gemDust;
  const gems = Math.floor(dust + 1e-9);
  const banked: CompanyState = { ...bump(stamped, 'collects'), gold: stamped.gold + Math.round(income.gold * shareMult(c) * ladderGoldMult(c)), souls: stamped.souls + income.souls, gems: (c.gems ?? 0) + gems, gemDust: Math.max(0, dust - gems) };
  // v0.7.2 training cap, applied to whoever worked the period (v0.8 X-04 banking passes the staff from before a move).
  const cap = trainingCapOf(c, n);
  const trainees = (worked?.uids ?? stationedIn(d)).filter(uid => (c.monsters.find(m => m.uid === uid)?.level ?? cap) < cap);
  const trained = addXp(banked, trainees, income.xp);
  // Nobody passes the cap on supervisor XP: whoever reached it stops there (with no XP carried towards the next level).
  return { ...trained, monsters: trained.monsters.map(m => (trainees.includes(m.uid) && m.level >= cap ? { ...m, level: cap, xp: 0 } : m)) };
}

/** Put a new hire at the first open post of the newest dungeon (boss rooms first, then minion rooms). */
export function autoStation(c: CompanyState, uid: string): CompanyState {
  if (postOf(c, uid)) return c;
  const d = c.dungeons[c.dungeons.length - 1];
  if (!d || fightHere(c, d.n)) return c;
  const posts: Post[] = [
    { kind: 'boss', gate: 'final' }, { kind: 'boss', gate: 'mid' }, { kind: 'boss', gate: 'mini' },
    ...Object.keys(d.rooms).map(k => ({ kind: 'room' as const, tile: Number(k) })).sort((a, b) => a.tile - b.tile),
  ];
  for (const post of posts) {
    const current = post.kind === 'boss' ? d.bosses[post.gate] : d.rooms[String(post.tile)] ?? [];
    if (current.length < capacity(d, post, c)) return station(c, d.n, post, [...current, uid]);
  }
  return c;
}
