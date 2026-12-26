/**
 * E2 · posting monsters in the Endless Dungeon, and the crew lock (doc 71 §3.5).
 *
 * > "Monsters posted here work only here. Moving one out takes an 8-hour notice."
 *
 * - A monster is in one main-dungeon post, or held by the Endless Dungeon, or on the bench; never two at once.
 * - **Moving in** is instant, from the bench or from a main post (it leaves that post). Temps are not allowed.
 * - **Moving out** starts an 8-hour **notice**. The monster keeps its desk and keeps working here during the notice,
 *   and can't be posted anywhere else; it returns to the bench when the notice ends (`settleNotices`). Withdrawing the
 *   notice keeps it here. No notice for the first 24 h after the Endless Dungeon opens.
 * - Within the Endless Dungeon a monster moves between desks freely. Desks never take a monster away: a post only adds
 *   to its free desks, so nobody leaves without notice. A removed room sends its staff to the break room (`spare`).
 * - Gear, level, career and stars move with the monster. Company upgrades are shared and never lock.
 * - Locked during an Overtime shift (like the raid lock), except giving or withdrawing notice, which changes no desk.
 */
import type { CompanyState } from '../company';
import { capacity, postOf, withoutMonsters, type DungeonState, type Post } from '../dungeon';
import { BOSS_GATES } from '../types';
import { featureOn } from '../features';
import { ENDLESS, endlessDungeon, type EndlessState } from './state';
import { heldUids } from './hold';

const fail = (message: string): never => { throw new Error(message); };
export const SHIFT_LOCK = 'The Endless Dungeon is locked during an Overtime shift. Clock out first.';
export const shiftOn = (c: CompanyState) => !!c.endless?.run && !c.endless.run.done;

/** The monsters posted at a desk here (break room excluded), in post order: the ones who fight. */
export function endlessCrew(c: CompanyState): string[] {
  const e = c.endless;
  if (!e) return [];
  const spare = new Set(e.spare ?? []);
  return heldUids(c).filter(uid => !spare.has(uid));
}
/** Where a held monster sits here: a post, the break room, or null (not held). */
export function endlessPostOf(c: CompanyState, uid: string): Post | 'spare' | null {
  const d = c.endless?.dungeon;
  if (!d) return null;
  if (c.endless!.spare?.includes(uid)) return 'spare';
  for (const [tile, uids] of Object.entries(d.rooms)) if (uids.includes(uid)) return { kind: 'room', tile: Number(tile) };
  for (const gate of BOSS_GATES) if (d.bosses[gate].includes(uid)) return { kind: 'boss', gate };
  return null;
}
export const inFreeSetup = (e: Pick<EndlessState, 'openedAt'>, now: number) => Number.isFinite(now) && now >= e.openedAt && now < e.openedAt + ENDLESS.freeSetupMs;
/** When a monster's notice ends (ms), or null when it is not on notice. */
export const noticeEnds = (c: CompanyState, uid: string): number | null => c.endless?.notice[uid] ?? null;

const atPost = (d: DungeonState, post: Post) => (post.kind === 'boss' ? d.bosses[post.gate] : d.rooms[String(post.tile)] ?? []);
const withEndless = (c: CompanyState, e: EndlessState): CompanyState => ({ ...c, endless: e });
const dropSpare = (e: EndlessState, uids: string[]): EndlessState => {
  const spare = (e.spare ?? []).filter(u => !uids.includes(u));
  const { spare: _s, ...rest } = e;
  return spare.length ? { ...rest, spare } : rest;
};

/** Why this monster can't be posted at this Endless desk now (null: it can). */
export function postBlock(c: CompanyState, uid: string, post: Post): string | null {
  if (!featureOn('endless') || !c.endless) return 'The Endless Dungeon is not open yet.';
  if (shiftOn(c)) return SHIFT_LOCK;
  if (uid.startsWith('temp:')) return 'Temps can’t work here. The showcase is your own crew.';
  if (!c.monsters.some(m => m.uid === uid)) return 'Unknown monster.';
  const d = endlessDungeon(c)!;
  if (post.kind === 'room' && d.tiles[post.tile]?.kind !== 'minion_room') return 'That slot is not a minion room.';
  const here = atPost(d, post);
  if (here.includes(uid)) return 'Already at that desk.';
  if (here.length >= capacity(d, post, c)) return 'Every desk there is taken.';
  const main = postOf(c, uid);
  if (main && c.raid && c.raid.dungeon === main.n) return 'That monster is defending a raid in progress.';
  return null;
}
/**
 * Post a monster at a free desk here. From the bench or a main post: instant (it leaves the main post, in every
 * division). From another Endless desk or the break room: it moves. A notice it was serving is withdrawn.
 */
export function postToEndless(c: CompanyState, uid: string, post: Post): CompanyState {
  const block = postBlock(c, uid, post); if (block) fail(block);
  let next: CompanyState = { ...c, dungeons: c.dungeons.map(d => withoutMonsters(d, [uid])) };
  if (c.divisions) next = { ...next, divisions: Object.fromEntries(Object.entries(c.divisions).map(([id, list]) => [id, list?.map(d => withoutMonsters(d, [uid]))])) };
  const e0 = c.endless!;
  const freed = withoutMonsters(e0.dungeon, [uid]);
  const placed: DungeonState = post.kind === 'boss' ? { ...freed, bosses: { ...freed.bosses, [post.gate]: [...freed.bosses[post.gate], uid] } } : { ...freed, rooms: { ...freed.rooms, [String(post.tile)]: [...(freed.rooms[String(post.tile)] ?? []), uid] } };
  const { [uid]: _n, ...notice } = e0.notice;
  return withEndless(next, dropSpare({ ...e0, dungeon: placed, notice }, [uid]));
}
/** Why notice can't be given now (null: it can). */
export function noticeBlock(c: CompanyState, uid: string): string | null {
  if (!c.endless) return 'The Endless Dungeon is not open yet.';
  if (!endlessPostOf(c, uid)) return 'That monster does not work here.';
  if (c.endless.notice[uid] !== undefined) return 'Already on notice.';
  return null;
}
/**
 * Give notice: the monster leaves after `noticeMs` (8 h), keeping its desk until then. In the free set-up day it
 * leaves at once. Allowed during a shift (it changes no desk; it still fights this shift).
 */
export function giveNotice(c: CompanyState, uid: string, now: number): CompanyState {
  const block = noticeBlock(c, uid); if (block) fail(block);
  const e = c.endless!;
  if (inFreeSetup(e, now) && !shiftOn(c)) return release(c, [uid]);
  const t = Number.isFinite(now) ? Math.max(0, now) : 0;
  return withEndless(c, { ...e, notice: { ...e.notice, [uid]: t + ENDLESS.noticeMs } });
}
/** Withdraw a notice: the monster stays. */
export function withdrawNotice(c: CompanyState, uid: string): CompanyState {
  const e = c.endless;
  if (!e || e.notice[uid] === undefined) return c;
  const { [uid]: _n, ...notice } = e.notice;
  return withEndless(c, { ...e, notice });
}
/** Hours left on a notice (0 when none or done). */
export const noticeHoursLeft = (c: CompanyState, uid: string, now: number) => { const end = noticeEnds(c, uid); return end === null ? 0 : Math.max(0, (end - now) / 3_600_000); };
function release(c: CompanyState, uids: string[]): CompanyState {
  const e = c.endless!;
  const notice = Object.fromEntries(Object.entries(e.notice).filter(([u]) => !uids.includes(u)));
  return withEndless(c, dropSpare({ ...e, dungeon: withoutMonsters(e.dungeon, uids), notice }, uids));
}
/**
 * Send every monster whose notice has ended back to the bench. Call it on load, on the tick and before any staffing.
 * Never during a shift (they finish it first; the next call after Clock out releases them). A clock wound back
 * releases nobody early.
 */
export function settleNotices(c: CompanyState, now: number): CompanyState {
  const e = c.endless;
  if (!e || shiftOn(c) || !Number.isFinite(now)) return c;
  const done = Object.entries(e.notice).filter(([, end]) => now >= end).map(([u]) => u);
  return done.length ? release(c, done) : c;
}
/**
 * After an edit of the floor plan: anyone who was held before and has no desk now goes to the break room (still held).
 * So no edit, board change or removed room ever lets a monster skip its notice.
 */
export function keepHeld(before: EndlessState, after: EndlessState): EndlessState {
  const was = heldUids({ endless: before });
  const now = new Set(heldUids({ endless: after }));
  const lost = was.filter(u => !now.has(u));
  return lost.length ? { ...after, spare: [...(after.spare ?? []), ...lost] } : after;
}
