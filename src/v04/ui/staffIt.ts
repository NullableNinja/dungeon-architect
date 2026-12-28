/**
 * v1.0 W7 R-057 "Staff it" (docs/43 W7, change 20261225-claude-v1-backlog-002): the one-tap fix on a threat row that
 * says a boss room is empty or weak. Pure: the engine's `station`, `monsterPower` and the Crew team's `staffAll`, for
 * that one dungeon only (posts in other dungeons are never read for monsters or changed).
 *
 * - Open seats at the gate take the strongest break-room monsters.
 * - A full but weak gate swaps its weakest monster for a stronger break-room one, while one is stronger.
 * - A monster swapped out is offered the dungeon's other open desks (`staffAll` with `only`), else it waits in the
 *   break room.
 * Nothing moves while that dungeon is in a fight; `staffGatePlan` then says why.
 */
import type { CompanyState } from '../engine/company';
import { capacity, station } from '../engine/dungeon';
import { idleMonsters, monsterPower, staffAll } from '../engine/staffing';
import type { BossGate, MonsterInstance } from '../engine/types';

export interface StaffGatePlan {
  /** The company after the fix (unchanged when `moves` is 0). */
  company: CompanyState;
  /** Monsters newly seated at the gate. */
  seated: string[];
  /** Monsters the gate sent back (to another open desk in the dungeon, or the break room). */
  benched: string[];
  /** Why nothing can move (shown on the disabled button), or null. */
  blocked: string | null;
}

const NOBODY = 'Nobody stronger is free. Hire at the Monster Mixer or train your crew.';

/** What "Staff it" would do at dungeon n's `gate`, without doing it. */
export function staffGatePlan(c: CompanyState, n: number, gate: BossGate): StaffGatePlan {
  const none = (blocked: string): StaffGatePlan => ({ company: c, seated: [], benched: [], blocked });
  const d = c.dungeons.find(x => x.n === n);
  if (!d) return none('That dungeon is not open.');
  if (c.raid?.dungeon === n && c.raid.stage === 'battle') return none('Stations are locked during a fight.');
  const post = { kind: 'boss', gate } as const;
  const cap = capacity(d, post, c);
  const power = (m: MonsterInstance) => monsterPower(c, m);
  const byId = new Map(c.monsters.map(m => [m.uid, m]));
  const order = new Map(c.monsters.map((m, i) => [m.uid, i]));
  const strongest = (a: MonsterInstance, b: MonsterInstance) => power(b) - power(a) || order.get(a.uid)! - order.get(b.uid)!;
  const pool = [...idleMonsters(c)].sort(strongest);
  const at = d.bosses[gate].map(uid => byId.get(uid)).filter((m): m is MonsterInstance => !!m);
  const seated: string[] = [], benched: string[] = [];
  // Fill the open seats first, strongest first.
  while (at.length + seated.length < cap && pool.length) seated.push(pool.shift()!.uid);
  // Then swap the weakest seat for a stronger free monster, while there is one.
  const keep = [...at].sort(strongest);
  while (pool.length && keep.length && power(pool[0]!) > power(keep.at(-1)!)) {
    benched.push(keep.pop()!.uid);
    seated.push(pool.shift()!.uid);
  }
  if (!seated.length) return none(NOBODY);
  let next = station(c, n, post, [...keep.map(m => m.uid), ...seated]);
  if (benched.length) next = staffAll(next, { only: n, uids: benched }).company;
  return { company: next, seated, benched, blocked: null };
}

/** The `act` updater for the button: re-plans against the state it is given (a double tap is a no-op). */
export const staffGate = (n: number, gate: BossGate) => (c: CompanyState): CompanyState => staffGatePlan(c, n, gate).company;
