import type { CompanyState } from './company';
import { capacity, dungeonOf, postKey, postsOf, station, stationedIn, type DungeonState, type Post } from './dungeon';
import { divisionPostOf } from './divisions';
import { monsterRarity, rarityIndex } from './recruit';
import { lockedByRaid, promoteDonors, promoteFee, promoteMonster, promotionTarget } from './roster';
import { monsterStats } from './stats';
import { BOSS_GATES, MONSTER_IDS, type MonsterId, type MonsterInstance, type MonsterRarity } from './types';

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
export function idleMonsters(c: CompanyState): MonsterInstance[] {
  return c.monsters.filter(m => !divisionPostOf(c, m.uid) && !knockedOut(c, m.uid));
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
  const idle = () => idleMonsters(c).filter(m => !only || only.has(m.uid));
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
    for (const desk of openDesks(c, frontier.n)) {
      const pick = pool.find(({ m }) => !used.has(m.uid) && (!fromOf.has(m.uid) || allowance.get(fromOf.get(m.uid)!.key)! > 0));
      if (!pick) break;
      used.add(pick.m.uid);
      const src = fromOf.get(pick.m.uid);
      if (src) allowance.set(src.key, allowance.get(src.key)! - 1);
      phase.push({ uid: pick.m.uid, n: desk.n, post: desk.post, from: src?.from ?? null, power: pick.power });
    }
    c = apply(c, phase);
    moves.push(...phase);
  }
  // Phase 2: every remaining open desk (vacated desks included), from the break room.
  const pool = byPower(c, idle());
  const phase = openDesks(c, opts.only).slice(0, pool.length).map((desk, i) => ({ uid: pool[i]!.m.uid, n: desk.n, post: desk.post, from: null, power: pool[i]!.power }));
  c = apply(c, phase);
  moves.push(...phase);
  return { company: c, moves, leftovers: idle().map(m => m.uid) };
}
/** A new hire or a merge result: put this break-room monster at the best open desk (if any). */
export const stationBest = (c: CompanyState, uid: string): CompanyState => staffAll(c, { uids: [uid] }).company;

// ---------- auto-merge ----------
export interface AutoMerge { keep: MonsterInstance; donors: MonsterInstance[]; from: MonsterRarity; to: MonsterRarity; fee: number; level: number }
export interface AutoMergeResult { company: CompanyState; merges: AutoMerge[]; /** Why the run stopped short, if it did (gold). */ stopped?: string }
const posted = (c: CompanyState, uid: string) => !!divisionPostOf(c, uid);

/**
 * Merge every set of three same-type, same-rarity monsters, up to epic, cheapest rarity first so merges chain (three
 * commons make an uncommon that can then join two uncommons). The kept monster is the highest level, then the posted one,
 * then the most invested; the two least-invested others are consumed. Pinned monsters (unless `includePinned`) and anyone
 * defending a raid are left alone. Stops at the first merge the gold can't pay for. Kept monsters left in the break room
 * go to the best open desk at the end.
 */
export function autoMergeMonsters(c: CompanyState, opts: { includePinned?: boolean } = {}): AutoMergeResult {
  const merges: AutoMerge[] = [];
  let stopped: string | undefined;
  const eligible = (m: MonsterInstance) => !lockedByRaid(c, m.uid) && (opts.includePinned || !m.keepLoadout) && !!promotionTarget(monsterRarity(m));
  for (let guard = 0; guard < 500; guard++) {
    let group: MonsterInstance[] | null = null;
    // Cheapest first: rarity, then type in catalogue order.
    const groups = new Map<string, MonsterInstance[]>();
    for (const m of c.monsters) if (eligible(m)) { const k = `${monsterRarity(m)}|${m.type}`; groups.set(k, [...(groups.get(k) ?? []), m]); }
    const keys = [...groups.keys()].filter(k => groups.get(k)!.length >= 3).sort((a, b) => {
      const [ra, ta] = a.split('|'), [rb, tb] = b.split('|');
      return rarityIndex(ra as MonsterRarity) - rarityIndex(rb as MonsterRarity) || MONSTER_IDS.indexOf(ta as MonsterId) - MONSTER_IDS.indexOf(tb as MonsterId);
    });
    if (keys.length) group = groups.get(keys[0]!)!;
    if (!group) break;
    const order = new Map(c.monsters.map((m, i) => [m.uid, i]));
    const invest = (m: MonsterInstance) => (m.renewals ?? 0) * 1e6 + (m.career ? 1e4 : 0) + m.level;
    const keep = [...group].sort((a, b) => b.level - a.level || Number(posted(c, b.uid)) - Number(posted(c, a.uid)) || invest(b) - invest(a) || order.get(a.uid)! - order.get(b.uid)!)[0]!;
    const donors = promoteDonors(c, keep.uid, opts).filter(m => group!.some(g => g.uid === m.uid)).slice(0, 2);
    if (donors.length < 2) break;
    const from = monsterRarity(keep), fee = promoteFee(c, from);
    if (c.gold < fee) { stopped = `The next merger's paperwork costs ${fee} gold.`; break; }
    c = promoteMonster(c, keep.uid, donors.map(d => d.uid), opts);
    const result = c.monsters.find(m => m.uid === keep.uid)!;
    merges.push({ keep, donors, from, to: monsterRarity(result), fee, level: result.level });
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
