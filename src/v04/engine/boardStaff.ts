import type { CompanyState } from './company';
import { type BulkSize } from './bulk';
import { capacity, dungeonOf, postKey, postsOf, station, stationedIn, unstation, type DungeonState, type Post } from './dungeon';
import { idleMonsters, monsterPower, staffAll } from './staffing';

/**
 * Package A prototype 03/04 (change 20261225-claude-dungeons-first-001): staffing on the Dungeons board. Two one-tap
 * plans, built only from the engine's own staffing calls, so no staffing rule lives here:
 *
 * - **Best team** (one dungeon): its guards step down to the break room (`unstation`), then the Crew team's
 *   `staffAll({ only })` fills the dungeon again from everyone available, strongest first, Dungeon Heart first. Nobody
 *   is taken from another dungeon. Knocked-out guards stay where they are; a dungeon in a fight is left alone. It is
 *   offered only when it raises the dungeon's posted PWR (a reshuffle of the same crew is not a change).
 * - **Upgrade posts** (every dungeon, frontier first; ×1, ×10 or Max with the bulk kit's sizes): one step at a time,
 *   the strongest idle monster takes an open desk (`staffAll({ uids: [it] })`), or else replaces the weakest guard it
 *   beats, frontier dungeon first (`station`), and the guard it replaces goes to the break room. Every step raises the
 *   company's posted PWR (the Crew economy's `monsterPower`), so Max always ends.
 *
 * Both return the company after the change and what changed (for the total shown before the tap, and Undo).
 */
export interface PostSnapshot { n: number; post: Post; uids: string[] }
export interface BestTeamPlan {
  company: CompanyState;
  /** Monsters whose post changed (posted, moved or benched). */
  moves: number;
  /** PWR posted in the dungeon before and after. */
  before: number; after: number;
  /** Why nothing can change (a fight, nobody to post), or null. */
  reason: string | null;
  /** The dungeon's posts as they were (Undo). */
  undo: PostSnapshot[];
}
export interface PostSwap { uid: string; out: string | null; n: number; post: Post; gain: number }
export interface UpgradePostsPlan {
  company: CompanyState;
  swaps: PostSwap[];
  gain: number;
  /** Every post the plan touches, as it was (Undo). */
  undo: PostSnapshot[];
}

const FIGHT = 'Stations are locked during a fight. Change them after the battle.';
const fightIn = (c: CompanyState, n: number) => c.raid?.dungeon === n && c.raid.stage === 'battle';
const knockedOut = (c: CompanyState, uid: string) => !!c.raid && (c.raid.monsterHp[uid] ?? 1) <= 0;
const guardsAt = (d: DungeonState, post: Post): string[] => (post.kind === 'boss' ? d.bosses[post.gate] : d.rooms[String(post.tile)] ?? []).slice();
const where = (d: DungeonState) => { const m = new Map<string, string>(); for (const p of postsOf(d)) for (const uid of guardsAt(d, p)) m.set(uid, postKey(p)); return m; };

/** PWR of every monster, read once from the company the plan starts from (the numbers the board shows). */
export function powerTable(c: CompanyState): Map<string, number> {
  return new Map(c.monsters.map(m => [m.uid, monsterPower(c, m)]));
}
const sum = (uids: readonly string[], power: Map<string, number>) => uids.reduce((t, uid) => t + (power.get(uid) ?? 0), 0);
const real = (c: CompanyState, uids: readonly string[]) => uids.filter(uid => c.monsters.some(m => m.uid === uid));

/** Best team for dungeon n: the strongest available crew, Heart first (see the file note). */
export function planBestTeam(c: CompanyState, n: number, power: Map<string, number> = powerTable(c)): BestTeamPlan {
  const d = dungeonOf(c, n);
  const undo = postsOf(d).map(post => ({ n, post, uids: guardsAt(d, post) }));
  const before = sum(real(c, stationedIn(d)), power);
  const none = (reason: string | null): BestTeamPlan => ({ company: c, moves: 0, before, after: before, reason, undo });
  if (fightIn(c, n)) return none(FIGHT);
  let x = c;
  try {
    for (const uid of real(c, stationedIn(d))) if (!knockedOut(c, uid)) x = unstation(x, uid);
  } catch (e) { return none((e as Error).message); }
  const next = staffAll(x, { only: n }).company;
  const was = where(d), now = where(dungeonOf(next, n));
  let moves = 0;
  for (const uid of new Set([...was.keys(), ...now.keys()])) if (c.monsters.some(m => m.uid === uid) && was.get(uid) !== now.get(uid)) moves++;
  const after = sum(real(next, stationedIn(dungeonOf(next, n))), power);
  // Only a real gain counts: a reshuffle of the same crew (same PWR, new seats) is not offered.
  if (!moves || after <= before) return none(idleMonsters(c).length || stationedIn(d).length ? 'Already the best team for this dungeon.' : 'Nobody to post: hire at the Monster Mixer.');
  return { company: next, moves, before, after, reason: null, undo };
}

/** How many steps a bulk size allows (Max: until no step helps). */
export const STEP_CAP: Record<BulkSize, number> = { 1: 1, 10: 10, max: 400, all: 400 };

/** One Upgrade posts step: the strongest idle monster that helps somewhere, or null when none does. */
function upgradeStep(c: CompanyState, power: Map<string, number>): { company: CompanyState; swap: PostSwap } | null {
  const idle = idleMonsters(c).map(m => m.uid).sort((a, b) => (power.get(b) ?? 0) - (power.get(a) ?? 0) || a.localeCompare(b));
  if (!idle.length) return null;
  // An open desk first: the Crew team's placement (frontier first, Heart first) for the strongest idle monster.
  const first = staffAll(c, { uids: [idle[0]!] });
  const move = first.moves[0];
  if (move) return { company: first.company, swap: { uid: move.uid, out: null, n: move.n, post: move.post, gain: power.get(move.uid) ?? 0 } };
  // Every desk is full: the strongest idle monster replaces the weakest guard it beats, frontier dungeon first.
  for (const uid of idle) {
    const mine = power.get(uid) ?? 0;
    for (const d of [...c.dungeons].reverse()) {
      if (fightIn(c, d.n)) continue;
      let pick: { post: Post; out: string; p: number } | null = null;
      for (const post of postsOf(d)) {
        if (guardsAt(d, post).length < capacity(d, post, c)) continue;
        for (const g of real(c, guardsAt(d, post))) {
          if (knockedOut(c, g)) continue;
          const p = power.get(g) ?? 0;
          if (p < mine && (!pick || p < pick.p)) pick = { post, out: g, p };
        }
      }
      if (!pick) continue;
      try {
        const company = station(c, d.n, pick.post, [...guardsAt(d, pick.post).filter(g => g !== pick!.out), uid]);
        return { company, swap: { uid, out: pick.out, n: d.n, post: pick.post, gain: mine - pick.p } };
      } catch { /* the engine refused this post (a raid lock): try the next dungeon */ }
    }
  }
  return null;
}

/** Upgrade posts for a bulk size: ×1 one step, ×10 ten, Max until no idle monster helps anywhere. */
export function planUpgradePosts(c: CompanyState, size: BulkSize, power: Map<string, number> = powerTable(c)): UpgradePostsPlan {
  const swaps: PostSwap[] = [], seen = new Set<string>(), undo: PostSnapshot[] = [];
  let x = c;
  for (let k = 0; k < STEP_CAP[size]; k++) {
    const step = upgradeStep(x, power);
    if (!step) break;
    const key = `${step.swap.n}:${postKey(step.swap.post)}`;
    if (!seen.has(key)) { seen.add(key); undo.push({ n: step.swap.n, post: step.swap.post, uids: guardsAt(dungeonOf(c, step.swap.n), step.swap.post) }); }
    swaps.push(step.swap);
    x = step.company;
  }
  return { company: x, swaps, gain: swaps.reduce((t, s) => t + s.gain, 0), undo };
}

/** Put posts back as they were (Undo for Best team and Upgrade posts): each post gets its old guards again. */
export function restorePosts(c: CompanyState, snap: readonly PostSnapshot[]): CompanyState {
  return snap.reduce((x, s) => station(x, s.n, s.post, real(x, s.uids)), c);
}
