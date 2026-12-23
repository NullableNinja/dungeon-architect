import type { CompanyState } from './company';
import { addXp, hire, tavernRarities } from './actions';
import { capacity, claimIncome, dungeonOf, emptyDesks, hireTemps, postOf, postsOf, station, stationedIn, type DungeonState, type Post } from './dungeon';
import { hireCostFor } from './roster';
import { monsterStats } from './stats';
import type { MonsterInstance } from './types';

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

/** Seat `uids` (in order) at the free desks of dungeon n: boss rooms (Heart first), then minion rooms in route order. */
function seat(c: CompanyState, n: number, uids: string[]): CompanyState {
  let next = c, i = 0;
  for (const post of postsOf(dungeonOf(c, n))) {
    if (i >= uids.length) break;
    const d = dungeonOf(next, n), here = atPost(d, post), free = capacity(d, post, next) - here.length;
    if (free <= 0) continue;
    const chunk = uids.slice(i, i + free);
    i += chunk.length;
    next = station(next, n, post, [...here, ...chunk]);
  }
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
 * the Temp Agency backfills its emptied desks. Anyone who doesn't fit stays where they were.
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
  if (emptyDesks(old, next) > 0) next = hireTemps(next, from);
  return next;
}

/**
 * Auto-continue's staffing step before the next raid: take every free tavern hire, then fill dungeon n's empty desks
 * from the break room, then put temps at whatever is still empty. It never spends gold (free hires cost 0; temps have
 * no fee up front).
 */
export function autoContinuePrep(c: CompanyState, n: number): CompanyState {
  if (c.raid) return c;
  let next = c;
  for (let guard = 0; guard < 10; guard++) {
    const free = next.tavern.candidates.findIndex((type, i) => hireCostFor(next, type, tavernRarities(next)[i]) === 0);
    if (free < 0) break;
    next = hire(next, free);
  }
  if (!next.dungeons.some(d => d.n === n)) return next;
  next = autoStaff(next, n);
  const d = dungeonOf(next, n);
  // A brand-new dungeon with nobody posted stays empty: temps alone would lose; the player relocates a team instead.
  if (stationedIn(d).length > 0 && emptyDesks(d, next) > 0) next = hireTemps(next, n);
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
/**
 * Apply `fn` to `c` (once); for every supervised dungeon whose staff it changed, bank the period up to `now` at the
 * staffing before the change. The UI runs every action through this.
 */
export function withStaffBanking(c: CompanyState, fn: (c: CompanyState) => CompanyState, now: number): CompanyState {
  let after = fn(c);
  if (!Number.isFinite(now)) return after;
  for (const n of staffTouched(c, after)) {
    const worked = staffOf(c, dungeonOf(c, n));
    after = claimIncome(after, n, now, addXp, { count: worked.length, uids: worked.filter(uid => after.monsters.some(m => m.uid === uid)) });
  }
  return after;
}
