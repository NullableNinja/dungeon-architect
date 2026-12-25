/**
 * Staffing drag-and-drop (Package A prototype 04, change 20261225-claude-staffdrag-001): what dropping a monster on a
 * post (or on the break room) would do, in words and numbers, and doing it. Pure (no React). No staffing rule lives
 * here: every drop is the engine's own `station` / `unstation` (one post per monster, capacity, the fight lock, a real
 * hire sending a temp home), and the strength numbers are the Crew economy's `monsterPower` (the PWR the game shows).
 *
 * A drop on a post with an open desk posts (or moves) the monster there. A drop on a full post swaps it with that post's
 * weakest guard, who goes where the carried monster came from: its old post, or the break room. A drop on the break
 * room benches a posted monster. Everything stays inside the dungeon on screen.
 */
import type { CompanyState } from '../../engine/company';
import { capacity, dungeonOf, fitTemps, postKey, station, tempsAt, unstation, type DungeonState, type Post } from '../../engine/dungeon';
import { abbreviate } from '../../engine/format';
import { monsterText } from '../../engine/content';
import { roomName } from '../../engine/content07';
import { monsterPower } from '../../engine/staffing';

export type StaffAt = Post | 'bench';
/** What is carried: a monster, from a post of the dungeon on screen or from the break room (`from: null`). */
export interface StaffCarry { uid: string; from: Post | null; name: string; via: 'drag' | 'tap' }
export interface PostFit { cap: number; fillBefore: number; fillAfter: number; powerBefore: number; powerAfter: number }
export interface StaffVerdict {
  ok: boolean;
  /** Why a drop is refused (the engine's own message where it has one). */
  reason?: string;
  action: 'post' | 'move' | 'swap' | 'bench' | 'same';
  /** The guard a swap sends away, and where. */
  out?: { uid: string; name: string; to: 'bench' | 'post' };
  /** The target post's power and desks before and after (absent for the break room). */
  fit?: PostFit;
  /** The station calls, in order; `bench` unstations the carried monster. */
  ops: { post: Post; uids: string[] }[] | 'bench';
}

const GATE_NAME = { final: 'Dungeon Heart', mid: 'Mid-boss room', mini: 'Mini-boss room' } as const;
export const samePost = (a: Post | null, b: Post | null) => !!a && !!b && postKey(a) === postKey(b);
export const guardsAt = (d: DungeonState, post: Post): string[] => (post.kind === 'boss' ? d.bosses[post.gate] : d.rooms[String(post.tile)] ?? []).slice();
export const postName = (d: DungeonState, post: Post) => (post.kind === 'boss' ? GATE_NAME[post.gate] : roomName(d, post.tile));
export const monsterName = (c: CompanyState, uid: string) => { const m = c.monsters.find(x => x.uid === uid); return m ? m.name ?? monsterText(m.type).name : 'a monster'; };
const powerOf = (c: CompanyState, uid: string) => { const m = c.monsters.find(x => x.uid === uid); return m ? monsterPower(c, m) : 0; };
export const postPower = (c: CompanyState, uids: readonly string[]) => uids.reduce((t, uid) => t + powerOf(c, uid), 0);
const down = (c: CompanyState, uid: string) => !!c.raid && (c.raid.monsterHp[uid] ?? 1) <= 0;
/** Seats filled at a post: real monsters plus the temps still beside them. */
const fillOf = (c: CompanyState, d: DungeonState, post: Post, real: number) => real + Math.max(0, Math.min(tempsAt(d, post, c), capacity(d, post, c) - real));

/** The weakest guard at a post (the one a swap sends away): lowest PWR, the later-posted one on a tie. */
export function weakestAt(c: CompanyState, uids: readonly string[]): string | null {
  let pick: string | null = null, low = Infinity;
  for (const uid of uids) { const p = powerOf(c, uid); if (p <= low) { low = p; pick = uid; } }
  return pick;
}

/** The verdict for dropping `carry` on `at` in dungeon n. Never throws; a refused drop says why. */
export function staffVerdict(c: CompanyState, n: number, carry: Pick<StaffCarry, 'uid' | 'from'>, at: StaffAt): StaffVerdict {
  const d = dungeonOf(c, n);
  const refuse = (reason: string, action: StaffVerdict['action'] = 'post'): StaffVerdict => ({ ok: false, reason, action, ops: [] });
  if (c.raid?.dungeon === n && c.raid.stage === 'battle') return refuse('Stations are locked during a fight. Change them after the battle.');
  if (at === 'bench') {
    if (!carry.from) return { ok: true, action: 'same', ops: [] };
    return check(c, n, { ok: true, action: 'bench', ops: 'bench' });
  }
  if (samePost(carry.from, at)) return { ok: true, action: 'same', ops: [] };
  if (down(c, carry.uid)) return refuse('Knocked out this raid. They can post again after it.');
  const here = guardsAt(d, at), cap = capacity(d, at, c);
  const before = { cap, fillBefore: fillOf(c, d, at, here.length), powerBefore: postPower(c, here) };
  if (here.length < cap) {
    const uids = [...here, carry.uid];
    return check(c, n, { ok: true, action: carry.from ? 'move' : 'post', fit: { ...before, fillAfter: fillOf(c, d, at, uids.length), powerAfter: postPower(c, uids) }, ops: [{ post: at, uids }] });
  }
  const weak = weakestAt(c, here);
  if (!weak) return refuse('This post has no desk.');
  const uids = [...here.filter(u => u !== weak), carry.uid];
  const ops = [{ post: at, uids }];
  if (carry.from) ops.push({ post: carry.from, uids: [...guardsAt(d, carry.from).filter(u => u !== carry.uid), weak] });
  return check(c, n, { ok: true, action: 'swap', out: { uid: weak, name: monsterName(c, weak), to: carry.from ? 'post' : 'bench' }, fit: { ...before, fillAfter: fillOf(c, d, at, uids.length), powerAfter: postPower(c, uids) }, ops });
}
/** A verdict is only legal if the engine accepts it: run it once and keep the engine's reason when it refuses. */
function check(c: CompanyState, n: number, v: StaffVerdict): StaffVerdict {
  try { applyStaff(c, n, v, { uid: '' }); return v; } catch (e) { return { ...v, ok: false, reason: (e as Error).message }; }
}
/** Apply a legal verdict (the carried uid is only needed to bench). */
export function applyStaff(c: CompanyState, n: number, v: StaffVerdict, carry: Pick<StaffCarry, 'uid'>): CompanyState {
  if (!v.ok) throw new Error(v.reason ?? 'Not allowed here.');
  if (v.ops === 'bench') return carry.uid ? unstation(c, carry.uid) : c;
  return v.ops.reduce((x, op) => station(x, n, op.post, op.uids), c);
}

// ---------- words ----------
const signed = (k: number) => (k > 0 ? `+${abbreviate(k)}` : k < 0 ? `−${abbreviate(-k)}` : '±0');
/** The fit badge: a title ("Swap with Clobber", "Empty desk") and a line (PWR change and the desks). */
export function staffLines(v: StaffVerdict, carried: string, there: string): { title: string; line: string; chip: string } {
  if (!v.ok) return { title: v.reason ?? 'Not allowed here.', line: 'Not here', chip: 'no' };
  if (v.action === 'same') return { title: 'Put back', line: 'No change', chip: 'back' };
  if (v.action === 'bench') return { title: `Send ${carried} to the break room`, line: `Leaves ${there}`, chip: 'bench' };
  const f = v.fit!;
  const pwr = `PWR ${signed(f.powerAfter - f.powerBefore)}`, desks = `desks ${f.fillBefore}/${f.cap} → ${f.fillAfter}/${f.cap}`;
  const title = v.action === 'swap' ? `Swap with ${v.out!.name}` : f.fillAfter === f.fillBefore ? 'Sends a temp home' : 'Empty desk';
  const away = v.action === 'swap' ? (v.out!.to === 'bench' ? ` · ${v.out!.name} to the break room` : ` · ${v.out!.name} takes ${carried}'s desk`) : '';
  return { title, line: `${pwr} · ${desks}${away}`, chip: signed(f.powerAfter - f.powerBefore) };
}
/** The same verdict as one sentence, for a target's name and the announcer. */
export function staffSays(v: StaffVerdict, carried: string, there: string): string {
  const { title, line } = staffLines(v, carried, there);
  if (!v.ok) return `Not here: ${title.replace(/\.$/, '')}`;
  return `${there}: ${title}. ${line}.`;
}
export const staffTone = (v: StaffVerdict): 'ok' | 'warn' | 'bad' => (!v.ok ? 'bad' : v.fit && v.fit.powerAfter < v.fit.powerBefore ? 'warn' : 'ok');

/**
 * v1.0 (20261225-claude-staffdrag-001 open item): Undo of a drop. Each touched post gets its guards back, and the temps
 * it held before the drop come back too (a real monster arriving at a full post sends a temp home; hiring a temp is
 * free, so Undo simply recalls them). Temps never exceed the desks the restored guards leave free (`fitTemps`).
 */
export interface StaffUndoPost { post: Post; uids: string[]; temps: number }
export function undoStaff(c: CompanyState, n: number, posts: readonly StaffUndoPost[]): CompanyState {
  let next = posts.reduce((x, p) => station(x, n, p.post, p.uids.filter(uid => x.monsters.some(m => m.uid === uid))), c);
  const d = dungeonOf(next, n);
  const temps = { ...d.temps };
  let changed = false;
  for (const p of posts) {
    const key = postKey(p.post), want = Math.min(p.temps, capacity(d, p.post, next) - guardsAt(d, p.post).length);
    if (want > (temps[key] ?? 0)) { temps[key] = want; changed = true; }
  }
  if (changed) next = { ...next, dungeons: next.dungeons.map(x => (x.n === n ? fitTemps({ ...d, temps }, next) : x)) };
  return next;
}
