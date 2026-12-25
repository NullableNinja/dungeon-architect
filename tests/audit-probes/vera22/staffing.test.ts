// @ts-ignore -- Node built-in
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../../../src/v04/engine/company';
import { decodeSave } from '../../../src/v04/engine/save';
import { claimIncome, dungeonOf, postKey, postsOf, station, tempCount, type Post } from '../../../src/v04/engine/dungeon';
import { addXp } from '../../../src/v04/engine/actions';
import { idleMonsters, withStaffBanking } from '../../../src/v04/engine/staffing';
import { promoteMonster } from '../../../src/v04/engine/roster';
import { applyStaff, guardsAt, samePost, staffVerdict, type StaffCarry } from '../../../src/v04/ui/drag/staffDrop';
import { invariants } from '../rex-helpers';
import { markPresent } from '../../../src/v04/engine/away';

declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.VERA22_PROBES;
const log = (label: string, data: unknown) => console.log(`${label}: ${JSON.stringify(data)}`);
const load = (f: string) => decodeSave(readFileSync(`tests/fixtures/saves/${f}`, 'utf8') as string);
type Undo = { n: number; posts: { post: Post; uids: string[] }[] };

/** Exactly what StaffingBoard.drop does: verdict on the rendered company, the Undo snapshot, then the act. */
function drop(c: CompanyState, n: number, carry: Pick<StaffCarry, 'uid' | 'from'>, at: Post | 'bench', apply: (x: CompanyState, fn: (y: CompanyState) => CompanyState) => CompanyState = (x, fn) => fn(x)): { company: CompanyState; undo: Undo | null; ok: boolean; reason?: string } {
  const d = dungeonOf(c, n);
  const v = staffVerdict(c, n, carry, at);
  if (!v.ok || v.action === 'same') return { company: c, undo: null, ok: v.ok, reason: v.reason };
  const touched = [...(at === 'bench' ? [] : [at]), ...(carry.from && !samePost(carry.from, at === 'bench' ? null : at) ? [carry.from] : [])];
  const prev = touched.map(post => ({ post, uids: guardsAt(d, post) }));
  return { company: apply(c, x => applyStaff(x, n, v, carry)), undo: { n, posts: prev }, ok: true };
}
/** Exactly what StaffingBoard.undoLast does. */
const undoLast = (c: CompanyState, u: Undo) => u.posts.reduce((x, p) => station(x, u.n, p.post, p.uids.filter(uid => x.monsters.some(m => m.uid === uid))), c);

describe.skipIf(!ON)('vera22 drag Staffing board', () => {
  it('S1 Undo of a drop that sent a temp home does not bring the temp back', () => {
    const c = load('state-temps.json');
    const d = dungeonOf(c, 1);
    const from: Post = { kind: 'boss', gate: 'final' }, to: Post = { kind: 'room', tile: 1 };
    const uid = d.bosses.final[0]!;
    const r = drop(c, 1, { uid, from }, to);
    const back = undoLast(r.company, r.undo!);
    log('S1', { tempsBefore: tempCount(d, c), tempsAfterDrop: tempCount(dungeonOf(r.company, 1), r.company), tempsAfterUndo: tempCount(dungeonOf(back, 1), back), finalBefore: d.bosses.final, finalAfterUndo: dungeonOf(back, 1).bosses.final, room1Before: d.temps?.['room:1'], room1AfterUndo: dungeonOf(back, 1).temps?.['room:1'] ?? 0, inv: invariants(back) });
    expect(invariants(back)).toEqual([]);
  });
  it('S2 a double drop (second click on the stale verdict) is idempotent, and so is a double Undo', () => {
    const c = load('20h.json');
    const n = c.dungeons.at(-1)!.n, d = dungeonOf(c, n);
    const posts = postsOf(d).filter(p => guardsAt(d, p).length > 0);
    const [a, b] = [posts[0]!, posts.at(-1)!];
    const uid = guardsAt(d, b)[0]!;
    const once = drop(c, n, { uid, from: b }, a);
    // second click: the verdict was computed on the stale company `c`, applied to the moved-on state
    const twice = drop(c, n, { uid, from: b }, a, (_x, fn) => fn(once.company));
    const sig = (x: CompanyState) => JSON.stringify(dungeonOf(x, n).bosses) + JSON.stringify(dungeonOf(x, n).rooms);
    const u1 = undoLast(twice.company, once.undo!), u2 = undoLast(u1, once.undo!);
    log('S2', { sameAfterDouble: sig(once.company) === sig(twice.company), undoRestores: sig(u1) === sig(c), doubleUndoSame: sig(u2) === sig(c), gold: [c.gold, twice.company.gold, u2.gold], inv: invariants(u2) });
    expect(sig(once.company)).toBe(sig(twice.company));
    expect(sig(u2)).toBe(sig(c));
  });
  it('S3 Undo after a Merger consumed the moved guard, and Undo with a raid fight on', () => {
    const c = load('20h.json');
    const n = c.dungeons.at(-1)!.n, d = dungeonOf(c, n);
    const post = postsOf(d).find(p => guardsAt(d, p).length > 0)!;
    const uid = guardsAt(d, post)[0]!;
    const r = drop({ ...c, gold: 1e9 }, n, { uid, from: post }, 'bench');
    // merge the benched monster away (as a donor) with two same-type copies we add
    const m = c.monsters.find(x => x.uid === uid)!;
    const twin = (k: string) => ({ ...m, uid: k, gear: {}, name: k });
    let x: CompanyState = { ...r.company, monsters: [...r.company.monsters, twin('m:t1'), twin('m:t2')] };
    let merged: CompanyState | string;
    try { merged = promoteMonster(x, 'm:t1', [uid, 'm:t2']); } catch (e) { merged = (e as Error).message; }
    if (typeof merged === 'string') { log('S3 merge refused', merged); return; }
    const back = undoLast(merged, r.undo!);
    log('S3', { ghost: back.monsters.some(y => y.uid === uid), postNow: guardsAt(dungeonOf(back, n), post), inv: invariants(back) });
    expect(invariants(back)).toEqual([]);
    const fight = load('raid-battle.json');
    const fd = dungeonOf(fight, fight.raid!.dungeon), fp = postsOf(fd).find(p => guardsAt(fd, p).length > 0)!;
    let msg = 'no throw';
    try { undoLast(fight, { n: fd.n, posts: [{ post: fp, uids: [] }] }); } catch (e) { msg = (e as Error).message; }
    log('S3 fight', msg);
  });
  it('S4 swap + Undo spam on a supervised dungeon (each one banks): pays the same as one Collect', () => {
    for (const shares of [0, 25]) {
      const raw = { ...load('20h.json'), shares, lastActive: 0 };
      const n = 1, fr = dungeonOf(raw, raw.dungeons.at(-1)!.n);
      const crew = postsOf(fr).flatMap(p => guardsAt(fr, p)).slice(0, 3);
      const c0 = station(raw, n, { kind: 'boss', gate: 'final' }, crew.slice(0, Math.min(crew.length, 2)));
      const t0 = dungeonOf(c0, n).lastClaim + 1000;
      let base = claimIncome(c0, n, t0, addXp);
      // someone idle to swap in
      const idle = idleMonsters(base)[0];
      const d = dungeonOf(base, n), post = postsOf(d).find(p => guardsAt(d, p).length > 0)!;
      const honest = claimIncome({ ...base, lastActive: t0 + 3_600_000 }, n, t0 + 3_600_000, addXp);
      let spam = markPresent(base, t0), swaps = 0;
      for (let s = 10; s <= 3600; s += 10) {
        const now = t0 + s * 1000;
        if (idle) {
          const dd = dungeonOf(spam, n), full = guardsAt(dd, post);
          const r = drop(spam, n, { uid: idle.uid, from: null }, post, (x, fn) => withStaffBanking(x, fn, now));
          if (r.ok && r.undo) { spam = withStaffBanking(r.company, y => undoLast(y, r.undo!), now); swaps++; }
          void full;
        } else {
          const uid = guardsAt(dungeonOf(spam, n), post)[0]!;
          const r = drop(spam, n, { uid, from: post }, 'bench', (x, fn) => markPresent(withStaffBanking(x, fn, now), now));
          spam = markPresent(withStaffBanking(r.company, y => undoLast(y, r.undo!), now), now); swaps++;
        }
      }
      spam = claimIncome(spam, n, t0 + 3_600_000, addXp);
      const xp = (x: CompanyState) => x.monsters.reduce((t, m) => t + m.level * 1e6 + m.xp, 0);
      log(`S4 shares=${shares}`, { n, swaps, idle: !!idle, honest: { gold: honest.gold - base.gold, souls: honest.souls - base.souls, gems: honest.gems - base.gems, items: honest.inventory.length - base.inventory.length }, spam: { gold: spam.gold - base.gold, souls: spam.souls - base.souls, gems: spam.gems - base.gems, items: spam.inventory.length - base.inventory.length }, xpDiff: xp(spam) - xp(honest) });
    }
  });
});
