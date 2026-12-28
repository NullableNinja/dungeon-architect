import type { CompanyState } from './company';
import { addXp, hire, tavernOffers, tavernRarities } from './actions';
import { capacity, claimIncome, dungeonOf, emptyDesks, hireTemps, postKey, postOf, postsOf, station, stationedIn, tempsAt, type DungeonState, type Post } from './dungeon';
import { divisionPostOf } from './divisions';
import { endlessHolds } from './endless/hold'; // E2
import { monsterRarity, rarityIndex } from './recruit';
import { hireCostFor, lockedByRaid, recruitLevel, onAuditCrew, promoteDonors, promoteFee, promoteMonster, promotionTarget } from './roster';
import { monsterStats } from './stats';
import { isEarned } from './unlocks';
import { BOSS_GATES, COMMON_MONSTER_IDS, MONSTER_IDS, type BossGate, type MonsterId, type MonsterInstance, type MonsterRarity } from './types';
import { onTrial, trialOver } from './trialState'; // v1.0 S3
import { featureOn } from './features'; // H1 h1-051: Bring your stars ships with flatHires

/**
 * v0.8 WP-09 / WP-10 (designer brief 2026-12-23): one-tap staffing. Relocate a team to a newly opened dungeon, fill
 * empty desks from the break room (strongest first, Dungeon Heart first), and the free-hire step Auto-continue takes.
 * None of these spend gold.
 */
const fail = (message: string): never => { throw new Error(message); };

/** One number for "strongest": the same score the Crew tab and staff picker show as PWR. */
export const monsterPowerOf = (c: CompanyState, m: MonsterInstance) => { const s = monsterStats(c, m); return Math.round(s.hp / 4 + Math.max(s.atk, s.mag) + s.def + s.res); };
const strongestFirst = (c: CompanyState, uids: string[]) => {
  const power = new Map(uids.map(uid => { const m = c.monsters.find(x => x.uid === uid); return [uid, m ? monsterPowerOf(c, m) : -1]; }));
  return [...uids].sort((a, b) => power.get(b)! - power.get(a)! || a.localeCompare(b));
};
const atPost = (d: DungeonState, post: Post) => (post.kind === 'boss' ? d.bosses[post.gate] : d.rooms[String(post.tile)] ?? []);
const busy = (c: CompanyState, n: number) => !!c.raid && c.raid.dungeon === n;

/**
 * H1 (change 20261226-claude-h1-001, the lead's ruling): the order in which staffing covers boss rooms nobody guards:
 * route order, the order a party meets them (Mini-boss, Mid-boss, then the Heart). The advice's "Post someone in the …"
 * row checks the rooms in the same order, so it always names the room the next newcomer takes.
 */
export const COVER_ORDER: readonly BossGate[] = ['mini', 'mid', 'final'];
/**
 * H1: which `k` of one dungeon's open desks (one entry per desk, in priority order: Heart, mid, mini, then minion rooms)
 * newcomers take. When there are too few to fill them all, each boss room nobody guards (no monster, no temp) gets one
 * desk first, in `COVER_ORDER`, so a short crew never leaves a boss room empty while another holds two (a fresh
 * company's free hire guards the Mini-boss room, not a second Mid-boss desk); the rest follow in priority order. The
 * result keeps priority order, so of the newcomers placed the strongest takes the Heart's desk if it gets one. With
 * enough newcomers for every desk nothing changes.
 */
export function coverFirst<T extends { post: Post }>(c: CompanyState, d: DungeonState, desks: readonly T[], k: number): T[] {
  if (k >= desks.length) return [...desks];
  const pick = new Set<number>();
  for (const gate of COVER_ORDER) {
    if (pick.size >= k) break;
    if (d.bosses[gate].length || tempsAt(d, { kind: 'boss', gate }, c)) continue;
    const i = desks.findIndex(x => x.post.kind === 'boss' && x.post.gate === gate);
    if (i >= 0) pick.add(i);
  }
  for (let i = 0; i < desks.length && pick.size < k; i++) pick.add(i);
  return desks.filter((_, i) => pick.has(i));
}
/** One entry per free desk of dungeon d (a temp's desk counts as free), in priority order. */
const freeDesks = (c: CompanyState, d: DungeonState) =>
  postsOf(d).flatMap(post => Array.from({ length: Math.max(0, capacity(d, post, c) - atPost(d, post).length) }, () => ({ post })));

/** Seat `uids` (strongest first) at the free desks of dungeon n: Heart first, then mid, mini and minion rooms in route order (boss rooms covered first, `coverFirst`). */
export function seat(c: CompanyState, n: number, uids: string[]): CompanyState {
  const d = dungeonOf(c, n), desks = coverFirst(c, d, freeDesks(c, d), uids.length);
  const groups = new Map<string, { post: Post; uids: string[] }>();
  desks.forEach(({ post }, i) => { const g = groups.get(postKey(post)) ?? { post, uids: [] }; g.uids.push(uids[i]!); groups.set(postKey(post), g); });
  let next = c;
  for (const g of groups.values()) next = station(next, n, g.post, [...atPost(dungeonOf(next, n), g.post), ...g.uids]);
  return next;
}

/** Monsters in the break room (no post anywhere), strongest first. */
export const breakRoom = (c: CompanyState): string[] => strongestFirst(c, c.monsters.filter(m => !postOf(c, m.uid)).map(m => m.uid));

/** Fill dungeon n's empty desks from the break room, strongest first, Heart first. Never moves anyone already posted. */
export function autoStaff(c: CompanyState, n: number): CompanyState {
  if (busy(c, n)) return c;
  return seat(c, n, breakRoom(c));
}

/**
 * The dungeon whose team "Relocate team" would move into dungeon `to`: the previous dungeon, when `to` is a fresh
 * frontier (nobody posted) and the previous one has staff. Null otherwise.
 */
export function relocateSource(c: CompanyState, to: number): number | null {
  const target = c.dungeons.find(d => d.n === to), from = c.dungeons.find(d => d.n === to - 1);
  if (!target || !from || busy(c, to) || busy(c, from.n)) return null;
  if (stationedIn(target).some(uid => c.monsters.some(m => m.uid === uid))) return null;
  return stationedIn(from).some(uid => c.monsters.some(m => m.uid === uid)) ? from.n : null;
}

/**
 * One tap "Relocate team": the boss and room staff of dungeon `from` move to dungeon `to`, strongest first, filling
 * the Heart first. A supervised `from` banks its income first (A-07: the claim is counted at the old headcount), then
 * the Temp Agency backfills its emptied desks once that department is open (v0.8 review I-1: before that the old
 * desks stay empty). Anyone who doesn't fit stays where they were.
 */
export function relocateTeam(c: CompanyState, from: number, to: number, now: number): CompanyState {
  if (from === to) fail('Pick a different dungeon to move from.');
  if (busy(c, from) || busy(c, to)) fail('Finish the raid in progress first.');
  const source = dungeonOf(c, from);
  dungeonOf(c, to);
  const team = strongestFirst(c, stationedIn(source).filter(uid => c.monsters.some(m => m.uid === uid)));
  if (!team.length) fail('Nobody is posted there to move.');
  let next = source.manager ? claimIncome(c, from, now, addXp) : c;
  next = seat(next, to, team);
  const old = dungeonOf(next, from);
  if (isEarned(next, 'temp_agency') && emptyDesks(old, next) > 0) next = hireTemps(next, from); // v0.8 review I-1
  return next;
}

/**
 * Auto-continue's staffing step before the next raid: take every free tavern hire, then fill dungeon n's empty desks
 * from the break room, then put temps at whatever is still empty (once the Temp Agency is open). It never spends gold
 * (free hires cost 0; temps have no fee up front).
 */
export function autoContinuePrep(c: CompanyState, n: number): CompanyState {
  if (c.raid) return c;
  let next = c;
  // S3 flatHires: commons are always free, so a brand-new dungeon with nobody posted is left for Bring your stars (GO's
  // post-clear step reads it empty) rather than filled with free commons here.
  const fresh = featureOn('flatHires') && c.dungeons.some(d => d.n === n) && !stationedIn(dungeonOf(c, n)).some(uid => c.monsters.some(m => m.uid === uid));
  for (let guard = 0; guard < 10 && !fresh; guard++) {
    const free = next.tavern.candidates.findIndex((type, i) => hireCostFor(next, type, tavernRarities(next)[i]) === 0);
    if (free < 0) break;
    try { next = hire(next, free); } catch { break; } // S3 flatHires: a free common needs an open desk, so this stops there
  }
  if (!next.dungeons.some(d => d.n === n)) return next;
  next = autoStaff(next, n);
  const d = dungeonOf(next, n);
  // A brand-new dungeon with nobody posted stays empty: temps alone would lose; the player relocates a team instead.
  // v0.8 review I-1: no temps before the Temp Agency opens (calling them would also grandfather the department open).
  if (isEarned(next, 'temp_agency') && stationedIn(d).length > 0 && emptyDesks(d, next) > 0) next = hireTemps(next, n);
  return next;
}

// v0.8 exploit fix X-04 (ruling A-07, first option): a supervised dungeon's pending income is banked automatically
// whenever a station change touches it, so each period is paid at the staffing it really had. Rotating one crew
// through every supervised dungeon at Collect time then pays what honest staffing pays. The period is paid at the
// staff before the change, and its supervisor XP goes to them, so a per-dungeon XP cap in claimIncome applies as usual.
const staffOf = (c: CompanyState, d: DungeonState) => stationedIn(d).filter(uid => c.monsters.some(m => m.uid === uid));
const sameStaff = (a: string[], b: string[]) => a.length === b.length && [...a].sort().join() === [...b].sort().join();
/** Supervised dungeons whose stationed staff differs between `before` and `after` (same division only). */
export function staffTouched(before: CompanyState, after: CompanyState): number[] {
  if ((before.division ?? 'hq') !== (after.division ?? 'hq')) return [];
  return before.dungeons.filter(d => {
    if (!d.manager) return false;
    const a = after.dungeons.find(x => x.n === d.n);
    return !!a?.manager && !sameStaff(staffOf(before, d), staffOf(after, a));
  }).map(d => d.n);
}
/** v0.10 R-082: what supervised income reads off a board (tiles, levels, corridors, the supervisor's level). */
const boardKey = (d: DungeonState) => `${d.shape ?? 'ring'}|${d.chords ?? 0}|${d.manager?.level ?? 0}|${d.tiles.map(t => `${t.kind}:${t.trap ?? ''}:${t.level}:${t.fit ?? 0}`).join(',')}`;
/** v0.10 R-082 (VERA-05): supervised dungeons whose board or supervisor level differs between `before` and `after`. */
export function boardTouched(before: CompanyState, after: CompanyState): number[] {
  if ((before.division ?? 'hq') !== (after.division ?? 'hq')) return [];
  return before.dungeons.filter(d => {
    if (!d.manager) return false;
    const a = after.dungeons.find(x => x.n === d.n);
    return !!a?.manager && boardKey(d) !== boardKey(a);
  }).map(d => d.n);
}
/**
 * Apply `fn` to `c`; for every supervised dungeon whose staff it changed, bank the period up to `now` at the staffing
 * before the change. v0.10 R-082 "board banking": if `fn` changes a supervised board (an upgrade, a trap added, a build
 * site, a Remodel, a supervisor level), the period so far is banked on the old board first and `fn` runs again on the
 * banked company, so a Collect always pays each hour at the board it had. The UI runs every action through this.
 */
export function withStaffBanking(c: CompanyState, fn: (c: CompanyState) => CompanyState, now: number): CompanyState {
  let after = fn(c);
  if (!Number.isFinite(now)) return after;
  const boards = boardTouched(c, after);
  if (boards.length) {
    c = boards.reduce((x, n) => claimIncome(x, n, now, addXp), c);
    after = fn(c);
  }
  for (const n of staffTouched(c, after)) {
    const worked = staffOf(c, dungeonOf(c, n));
    after = claimIncome(after, n, now, addXp, { count: worked.length, uids: worked.filter(uid => after.monsters.some(m => m.uid === uid)) });
  }
  return after;
}

/**
 * v0.7.2 Staffing plan and monster auto-merge (Tommy: "a better system for filling rooms with monsters we own").
 * Pure engine: no UI, storage or clock. Every choice is ordered by power, then roster order, so it is deterministic.
 */

/** One number for "how strong is this monster" (the Crew screen's PWR): HP/4 + best attack stat + DEF + RES. */
export const monsterPower = (c: CompanyState, m: MonsterInstance) => { const s = monsterStats(c, m); return Math.round(s.hp / 4 + Math.max(s.atk, s.mag) + s.def + s.res); };

const fightIn = (c: CompanyState, n: number) => c.raid?.dungeon === n && c.raid.stage === 'battle';
const raidIn = (c: CompanyState, n: number) => c.raid?.dungeon === n;
const knockedOut = (c: CompanyState, uid: string) => !!c.raid && (c.raid.monsterHp[uid] ?? 1) <= 0;
const realAt = (d: DungeonState, post: Post) => (post.kind === 'boss' ? d.bosses[post.gate] : d.rooms[String(post.tile)] ?? []);
/** Desks in a dungeon's boss rooms (a rebalance never takes a dungeon's headcount below this). */
export const bossDesks = (d: DungeonState, c: CompanyState) => BOSS_GATES.reduce((t, gate) => t + capacity(d, { kind: 'boss', gate }, c), 0);
/** Desks (real monsters only; a temp's desk counts as open, because a real hire sends the temp home). */
export const deskCount = (d: DungeonState, c: CompanyState) => postsOf(d).reduce((t, post) => t + capacity(d, post, c), 0);

/** Break-room monsters: hired, posted nowhere in any division, and not knocked out in the raid in progress. */
/** S3 (flatHires): a desk is open that the break room can't fill, so a free common has somewhere to go. */
export const deskWaiting = (c: CompanyState): boolean => openDeskTotal(c) > idleMonsters(c).length;
/** Desks with no real monster on them (a temp's desk counts as open), skipping a dungeon whose fight is on. */
export function openDeskTotal(c: CompanyState): number {
  const owned = new Set(c.monsters.map(m => m.uid)), fighting = c.raid?.stage === 'battle' ? c.raid.dungeon : null;
  return c.dungeons.reduce((t, d) => (d.n === fighting ? t : t + Math.max(0, deskCount(d, c) - stationedIn(d).filter(uid => owned.has(uid)).length)), 0);
}
export function idleMonsters(c: CompanyState): MonsterInstance[] {
  return c.monsters.filter(m => !divisionPostOf(c, m.uid) && !knockedOut(c, m.uid) && !endlessHolds(c, m.uid)); // E2: the Endless crew lock
}

export interface StaffMove { uid: string; n: number; post: Post; from: { n: number; post: Post } | null; power: number }
export interface StaffOptions {
  /** Also pull monsters out of older, cleared, supervised dungeons and move them to the frontier. */
  rebalance?: boolean;
  /** Fill only this dungeon (by number). */
  only?: number;
  /** Consider only these break-room monsters (e.g. one new hire). */
  uids?: readonly string[];
}
export interface StaffResult { company: CompanyState; moves: StaffMove[]; leftovers: string[] }

/** Open desks in priority order: newest (frontier) dungeon first; Dungeon Heart, mid, mini, then minion rooms in route order. */
function openDesks(c: CompanyState, only?: number): { n: number; post: Post }[] {
  const out: { n: number; post: Post }[] = [];
  for (const d of [...c.dungeons].reverse()) {
    if ((only !== undefined && d.n !== only) || fightIn(c, d.n)) continue;
    for (const post of postsOf(d)) for (let k = capacity(d, post, c) - realAt(d, post).length; k > 0; k--) out.push({ n: d.n, post });
  }
  return out;
}
/** H1: the first `k` open desks, dungeon by dungeon as `openDesks` orders them, each dungeon's share chosen by `coverFirst`. */
function takeDesks(c: CompanyState, desks: { n: number; post: Post }[], k: number): { n: number; post: Post }[] {
  const out: { n: number; post: Post }[] = [];
  for (let i = 0; i < desks.length && out.length < k;) {
    const n = desks[i]!.n;
    let j = i; while (j < desks.length && desks[j]!.n === n) j++;
    out.push(...coverFirst(c, dungeonOf(c, n), desks.slice(i, j), k - out.length));
    i = j;
  }
  return out;
}
/** Station every move (grouped per post, in order). Each post keeps its current monsters and adds the newcomers. */
function apply(c: CompanyState, moves: StaffMove[]): CompanyState {
  const groups = new Map<string, { n: number; post: Post; uids: string[] }>();
  for (const m of moves) {
    const key = `${m.n}:${postKey(m.post)}`;
    const g = groups.get(key) ?? { n: m.n, post: m.post, uids: [] };
    g.uids.push(m.uid); groups.set(key, g);
  }
  for (const g of groups.values()) c = station(c, g.n, g.post, [...realAt(dungeonOf(c, g.n), g.post), ...g.uids]);
  return c;
}
const byPower = (c: CompanyState, list: MonsterInstance[]) => {
  const order = new Map(c.monsters.map((m, i) => [m.uid, i]));
  return list.map(m => ({ m, power: monsterPower(c, m) })).sort((a, b) => b.power - a.power || order.get(a.m.uid)! - order.get(b.m.uid)!);
};

/**
 * Fill every empty desk of the active division from the break room: the strongest available monster goes to the
 * highest-priority desk. With `rebalance`, monsters in the minion rooms of older, cleared dungeons that have a supervisor
 * may move to the frontier too, but a dungeon keeps at least as many monsters as its boss rooms have desks, nobody leaves
 * a dungeon under raid, and nothing is pulled while a fight is on. A dungeon in a fight is never touched.
 * Never throws: with nothing to do it returns the company unchanged and no moves.
 */
export function staffAll(c: CompanyState, opts: StaffOptions = {}): StaffResult {
  const only = opts.uids ? new Set(opts.uids) : null;
  const idle = () => idleMonsters(c).filter(m => (!only || only.has(m.uid)) && !trialOver(c, m.uid)); // v1.0 S3: an unkept trial is off duty
  const moves: StaffMove[] = [];
  const frontier = c.dungeons.at(-1);
  // Phase 1 (rebalance only): the frontier's desks, from the break room and the supervised dungeons' minion rooms.
  if (opts.rebalance && frontier && !(c.raid?.stage === 'battle') && (opts.only === undefined || opts.only === frontier.n)) {
    const allowance = new Map<string, number>();
    const pulled: { m: MonsterInstance; from: { n: number; post: Post }; key: string }[] = [];
    for (const d of c.dungeons) {
      if (d.n === frontier.n || !d.cleared || !d.manager || raidIn(c, d.n)) continue;
      const key = String(d.n);
      allowance.set(key, Math.max(0, stationedIn(d).length - bossDesks(d, c)));
      for (const [tile, uids] of Object.entries(d.rooms)) for (const uid of uids) {
        const m = c.monsters.find(x => x.uid === uid);
        if (m && !knockedOut(c, uid) && (!only || only.has(uid))) pulled.push({ m, from: { n: d.n, post: { kind: 'room', tile: Number(tile) } }, key });
      }
    }
    const fromOf = new Map(pulled.map(p => [p.m.uid, p]));
    const pool = byPower(c, [...idle(), ...pulled.map(p => p.m)]);
    const used = new Set<string>();
    const phase: StaffMove[] = [];
    const open = openDesks(c, frontier.n);
    const picks: { m: MonsterInstance; power: number; from: { n: number; post: Post } | null }[] = [];
    while (picks.length < open.length) {
      const pick = pool.find(({ m }) => !used.has(m.uid) && (!fromOf.has(m.uid) || allowance.get(fromOf.get(m.uid)!.key)! > 0));
      if (!pick) break;
      used.add(pick.m.uid);
      const src = fromOf.get(pick.m.uid);
      if (src) allowance.set(src.key, allowance.get(src.key)! - 1);
      picks.push({ m: pick.m, power: pick.power, from: src?.from ?? null });
    }
    takeDesks(c, open, picks.length).forEach((desk, i) => phase.push({ uid: picks[i]!.m.uid, n: desk.n, post: desk.post, from: picks[i]!.from, power: picks[i]!.power }));
    c = apply(c, phase);
    moves.push(...phase);
  }
  // Phase 2: every remaining open desk (vacated desks included), from the break room.
  const pool = byPower(c, idle());
  const phase = takeDesks(c, openDesks(c, opts.only), pool.length).map((desk, i) => ({ uid: pool[i]!.m.uid, n: desk.n, post: desk.post, from: null, power: pool[i]!.power }));
  c = apply(c, phase);
  moves.push(...phase);
  return { company: c, moves, leftovers: idle().map(m => m.uid) };
}
/** A new hire or a merge result: put this break-room monster at the best open desk (if any). */
export const stationBest = (c: CompanyState, uid: string): CompanyState => staffAll(c, { uids: [uid] }).company;

// ---------- auto-merge ----------
export interface AutoMerge {
  keep: MonsterInstance; donors: MonsterInstance[]; from: MonsterRarity; to: MonsterRarity; fee: number; level: number;
  /** Package B merge preview: PWR (monsterPower) of the keeper before and right after this Merger, and of each donor. */
  keepPower?: number; resultPower?: number; donorPowers?: number[];
  /** Donors that held a desk (a desk the keeper does not inherit goes empty). */
  postedDonors?: number;
}
export interface AutoMergeResult { company: CompanyState; merges: AutoMerge[]; /** Why the run stopped short, if it did (gold). */ stopped?: string }
const posted = (c: CompanyState, uid: string) => !!divisionPostOf(c, uid);

/**
 * Merge every set of three same-type, same-rarity monsters, up to epic, cheapest rarity first so merges chain (three
 * commons make an uncommon that can then join two uncommons). The kept monster is the strongest (PWR, Package B), then the
 * posted one, then the most invested; the two least-invested others are consumed. Pinned monsters (unless `includePinned`) and anyone
 * defending a raid are left alone. Stops at the first merge the gold can't pay for. Kept monsters left in the break room
 * go to the best open desk at the end.
 */
/** `order`: 'cheap' (default, unchanged) runs the cheapest merges first; 'best' (v1.0 S3, the Mixer's Merge all ready) the
 * rarest first, then the group with the strongest keeper, so a short purse spends on the merges that matter most. */
export function autoMergeMonsters(c: CompanyState, opts: { includePinned?: boolean; order?: 'cheap' | 'best' } = {}): AutoMergeResult {
  const merges: AutoMerge[] = [];
  let stopped: string | undefined;
  // Soak fix B: the open Item Audit's crew sits out (as the raid crew does): never a keeper, never a donor.
  const eligible = (m: MonsterInstance) => !lockedByRaid(c, m.uid) && !onAuditCrew(c, m.uid) && (opts.includePinned || !m.keepLoadout) && !onTrial(c, m.uid) && !!promotionTarget(monsterRarity(m), c); // v1 E8: c = the caps; v1.0 S3: trial recruits sit out
  for (let guard = 0; guard < 500; guard++) {
    let group: MonsterInstance[] | null = null;
    // Cheapest first: rarity, then type in catalogue order.
    const groups = new Map<string, MonsterInstance[]>();
    const topPower = (k: string) => Math.max(...groups.get(k)!.map(m => monsterPower(c, m)));
    for (const m of c.monsters) if (eligible(m)) { const k = `${monsterRarity(m)}|${m.type}`; groups.set(k, [...(groups.get(k) ?? []), m]); }
    const keys = [...groups.keys()].filter(k => groups.get(k)!.length >= 3).sort((a, b) => {
      const [ra, ta] = a.split('|'), [rb, tb] = b.split('|');
      if (opts.order === 'best') return rarityIndex(rb as MonsterRarity) - rarityIndex(ra as MonsterRarity) || topPower(b) - topPower(a) || MONSTER_IDS.indexOf(ta as MonsterId) - MONSTER_IDS.indexOf(tb as MonsterId);
      return rarityIndex(ra as MonsterRarity) - rarityIndex(rb as MonsterRarity) || MONSTER_IDS.indexOf(ta as MonsterId) - MONSTER_IDS.indexOf(tb as MonsterId);
    });
    if (keys.length) group = groups.get(keys[0]!)!;
    if (!group) break;
    const order = new Map(c.monsters.map((m, i) => [m.uid, i]));
    const invest = (m: MonsterInstance) => (m.renewals ?? 0) * 1e6 + (m.career ? 1e4 : 0) + m.level;
    // Package B (lead-approved, docs/43): keep the strongest by the PWR the game shows, not the highest level; the
    // keeper still takes the highest level of the three (promotePreview). Ties: posted, then most invested, then roster order.
    const pwr = new Map(group.map(m => [m.uid, monsterPower(c, m)]));
    const keep = [...group].sort((a, b) => pwr.get(b.uid)! - pwr.get(a.uid)! || Number(posted(c, b.uid)) - Number(posted(c, a.uid)) || invest(b) - invest(a) || order.get(a.uid)! - order.get(b.uid)!)[0]!;
    const donors = promoteDonors(c, keep.uid, opts).filter(m => group!.some(g => g.uid === m.uid)).slice(0, 2);
    if (donors.length < 2) break;
    const from = monsterRarity(keep), fee = promoteFee(c, from);
    if (c.gold < fee) { stopped = `The next merger's paperwork costs ${fee} gold.`; break; }
    const keepPower = monsterPower(c, keep), donorPowers = donors.map(d => monsterPower(c, d)), postedDonors = donors.filter(d => posted(c, d.uid)).length;
    c = promoteMonster(c, keep.uid, donors.map(d => d.uid), opts);
    const result = c.monsters.find(m => m.uid === keep.uid)!;
    merges.push({ keep, donors, from, to: monsterRarity(result), fee, level: result.level, keepPower, resultPower: monsterPower(c, result), donorPowers, postedDonors });
  }
  for (const uid of new Set(merges.map(m => m.keep.uid))) if (c.monsters.some(m => m.uid === uid) && !posted(c, uid)) c = stationBest(c, uid);
  return { company: c, merges, ...(stopped ? { stopped } : {}) };
}
/** Manual promotion (Personnel file) plus the v0.7.2 rule: a kept monster left in the break room goes to the best open desk. */
export function promoteAndPlace(c: CompanyState, keepUid: string, donorUids: readonly string[], opts: { includePinned?: boolean } = {}): CompanyState {
  const next = promoteMonster(c, keepUid, donorUids, opts);
  return posted(next, keepUid) ? next : stationBest(next, keepUid);
}
/** Total gold an auto-merge would spend (a preview helper). */
export const mergeFees = (merges: readonly AutoMerge[]) => merges.reduce((t, m) => t + m.fee, 0);

// ---------- Package B merge preview (docs/proposals/pkg-B §7) ----------
/** Desks held by real monsters across the active division's dungeons (temps don't count). */
export const filledDesks = (c: CompanyState) => {
  const owned = new Set(c.monsters.map(m => m.uid));
  return c.dungeons.reduce((t, d) => t + stationedIn(d).filter(uid => owned.has(uid)).length, 0);
};
/** Sum of every monster's PWR: the "crew power" the merge preview compares before and after. */
export const crewPower = (c: CompanyState) => c.monsters.reduce((t, m) => t + monsterPower(c, m), 0);
export interface MergeLedger {
  merges: AutoMerge[];
  staffBefore: number; staffAfter: number; leave: number;
  filledBefore: number; filledAfter: number; emptied: number;
  powerBefore: number; powerAfter: number;
  fees: number; vouchersBefore: number; vouchersAfter: number;
  nextHireBefore: number; nextHireAfter: number;
  /** Mergers in which a donor out-powers the keeper (0 under "keep the strongest"). */
  strongerLeave: number;
  stopped?: string; company: CompanyState;
}
/** Everything the Auto-merge sheet shows before the tap, from the engine's own auto-merge (so the totals can't drift). */
export function mergeLedger(c: CompanyState, opts: { includePinned?: boolean; order?: 'cheap' | 'best' } = {}): MergeLedger {
  const r = autoMergeMonsters(c, opts);
  const after = r.company;
  return {
    merges: r.merges, company: after, ...(r.stopped ? { stopped: r.stopped } : {}),
    staffBefore: c.monsters.length, staffAfter: after.monsters.length, leave: c.monsters.length - after.monsters.length,
    filledBefore: filledDesks(c), filledAfter: filledDesks(after), emptied: Math.max(0, filledDesks(c) - filledDesks(after)),
    powerBefore: crewPower(c), powerAfter: crewPower(after), fees: mergeFees(r.merges),
    vouchersBefore: c.exitVouchers ?? 0, vouchersAfter: after.exitVouchers ?? 0,
    nextHireBefore: hirePriceOf(c), nextHireAfter: hirePriceOf(after),
    strongerLeave: r.merges.filter(m => (m.donorPowers ?? []).some(p => p > (m.keepPower ?? 0))).length,
  };
}
const hirePriceOf = (c: CompanyState) => { const r = tavernRarities(c); const offers = c.tavern.candidates.map((t, i) => hireCostFor(c, t, r[i])); return offers.length ? Math.min(...offers) : 0; };

/**
 * H1 h1-046 (the lead's ruling, from Tommy's Basement clear): who one tap may move into dungeon `n`'s empty boss room
 * when nobody is idle: the strongest guard of one of `n`'s own minion rooms; else the weakest of one of its boss rooms
 * that has company; else a room guard of another dungeon that has no supervisor. A supervised branch keeps its crew:
 * it is never a source (the player can still move one there by hand). Knocked-out monsters (`raidHp` 0) never move.
 */
export function bossMoveCandidate(c: CompanyState, n: number, raidHp: Record<string, number> = {}): string | null {
  const up = (uid: string) => (raidHp[uid] ?? 1) > 0 && c.monsters.some(m => m.uid === uid);
  const power = (uid: string) => { const m = c.monsters.find(x => x.uid === uid); return m ? monsterPower(c, m) : 0; };
  const d = dungeonOf(c, n);
  const busy = c.raid && c.raid.dungeon !== n ? c.raid.dungeon : null; // a monster defending another raid can't move
  const rooms = Object.values(d.rooms).flat().filter(up).sort((a, b) => power(b) - power(a));
  if (rooms[0]) return rooms[0];
  for (const g of BOSS_GATES) {
    const here = d.bosses[g].filter(up);
    if (here.length > 1) return [...here].sort((a, b) => power(a) - power(b))[0]!;
  }
  if (busy === null) for (const x of c.dungeons) {
    if (x.n === n || x.manager) continue; // a supervised branch keeps its crew
    const spare = Object.values(x.rooms).flat().filter(up).sort((a, b) => power(b) - power(a))[0];
    if (spare) return spare;
  }
  return null;
}

/**
 * H1 h1-050 (Q2-087, the lead's "best forward" ruling): after a clear, the company's best monsters move to the new
 * dungeon ("Bring your stars"); every other dungeon keeps as full a crew as the rest of the company allows.
 * - The stars: the strongest monsters by `monsterPower` (merged and geared ones rank by their power), as many as `to`
 *   has desks. Endless-held monsters and ended trials never move.
 * - `to` keeps the stars it already has; anyone else posted there steps off, and the stars are seated, boss rooms first.
 * - The desks the stars left are refilled from the break room (those who stepped off, then anyone idle), deepest
 *   dungeon first, then by S3's refill hook (`registerStarRefill`: free commons), so the dungeon they left stays staffed.
 * - A supervised dungeon banks its income before it changes (as `relocateTeam` does).
 * The lead (Tommy's core ask, "keep the Basement staffed"): it ships with S3's free hires and refill, behind
 * `flatHires`. With the switch off it changes nothing, and GO keeps the h1-045 post-clear steps.
 */
export function bringStars(c: CompanyState, to: number, now: number): CompanyState {
  if (!starsOn() || busy(c, to)) return c;
  const stars = starsFor(c, to);
  if (!stars) return c;
  const sources = [...new Set(stars.map(uid => postOf(c, uid)?.n).filter((n): n is number => n !== undefined && n !== to))];
  let next = c;
  for (const n of sources) if (dungeonOf(next, n).manager && !busy(next, n)) next = claimIncome(next, n, now, addXp);
  // Make room in `to` for the incoming stars: the weakest non-stars step off, only as many as the stars need (h1-053:
  // a monster weaker than a free common stays where it is). Then seat the stars, boss rooms first.
  const here = stationedIn(dungeonOf(next, to)), incoming = stars.filter(uid => !here.includes(uid));
  const desks = postsOf(dungeonOf(next, to)).reduce((t, post) => t + capacity(dungeonOf(next, to), post, next), 0);
  const need = Math.max(0, incoming.length - (desks - here.length));
  const drop = new Set(need ? strongestFirst(next, here.filter(uid => !stars.includes(uid))).slice(-need) : []);
  if (need) for (const post of postsOf(dungeonOf(next, to))) next = station(next, to, post, atPost(dungeonOf(next, to), post).filter(uid => !drop.has(uid)));
  next = seat(next, to, incoming);
  for (const n of [...sources].sort((a, b) => b - a)) if (!busy(next, n)) next = autoStaff(next, n);
  if (!starRefill) return next;
  // The dungeons the stars left refill first (keep the Basement staffed), then `to`'s remaining desks: free commons.
  if (sources.length) next = starRefill(next, sources);
  return busy(next, to) ? next : starRefill(next, [to]);
}
/** S3's `flatHires` refill: fills the desks still empty in `dungeons` with free commons. Registered while it is on
 *  (main.tsx loads it lazily), so refill.ts stays out of the entry bundle. */
let starRefill: ((c: CompanyState, dungeons: number[]) => CompanyState) | null = null;
export function registerStarRefill(fn: ((c: CompanyState, dungeons: number[]) => CompanyState) | null): void { starRefill = fn; }
/** Whether the free-commons refill is registered (GO's "Staff <dungeon> · Free" needs it to do anything). */
export const starRefillOn = (): boolean => starRefill !== null;
/**
 * The lead (h1-053): a star is a monster stronger than "the best monster you could get free right now". H1 h1-056
 * (S3's s3-068): the strongest of the board's free seats and every common type at today's recruit level, the same
 * choice S3's refill makes for each hire. It is probed without hiring, so full desks (a free hire needs an open desk)
 * never zero it. Cached per company.
 */
export function freeCommonPower(c: CompanyState): number {
  const hit = floorCache.get(c);
  if (hit !== undefined) return hit;
  const level = recruitLevel(c, 'tavern'), r = tavernRarities(c), offers = tavernOffers(c);
  const probe = (m: MonsterInstance) => monsterPower({ ...c, monsters: [...c.monsters, m] }, m);
  const base = { uid: 'm:probe', level, xp: 0, gear: {} };
  let power = 0;
  c.tavern.candidates.forEach((type, i) => { if (hireCostFor(c, type, r[i]) === 0) power = Math.max(power, probe({ ...base, ...offers[i], type, rarity: r[i] })); });
  for (const type of COMMON_MONSTER_IDS) power = Math.max(power, probe({ ...base, type, rarity: 'common' }));
  floorCache.set(c, power);
  return power;
}
const floorCache = new WeakMap<CompanyState, number>();
/** The stars for `to`: movable monsters above the free-common power, strongest first, as many as `to` has desks.
 *  null when `to` has no desks. */
function starsFor(c: CompanyState, to: number): string[] | null {
  const target = dungeonOf(c, to);
  const desks = postsOf(target).reduce((t, post) => t + capacity(target, post, c), 0);
  if (desks <= 0) return null;
  const floor = freeCommonPower(c);
  const movable = c.monsters.filter(m => !endlessHolds(c, m.uid) && !trialOver(c, m.uid) && !lockedByRaid(c, m.uid) && monsterPower(c, m) > floor);
  return strongestFirst(c, movable.map(m => m.uid)).slice(0, desks);
}
/** "Bring your stars" is on: it ships with S3's flat-price free hires and refill (the lead). */
export const starsOn = (): boolean => featureOn('flatHires');
/** What `bringStars` would move: the stars that are not in `to` yet (none: nothing to bring, or the switch is off). */
export function starsToBring(c: CompanyState, to: number): string[] {
  if (!starsOn() || busy(c, to)) return [];
  const here = new Set(stationedIn(dungeonOf(c, to)));
  return (starsFor(c, to) ?? []).filter(uid => !here.has(uid));
}
