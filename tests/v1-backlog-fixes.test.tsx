/**
 * v1.0 deferred small fixes (change 20261225-claude-v1-backlog-005):
 * - Remodel, lead decision 3: changing a trap's kind keeps its permit (and its gold paid, fit-out and level);
 * - the Remodel Review screen shows before/after floor plan thumbnails;
 * - Arrange posts: Undo brings back a temp that a drop sent home (20261225-claude-staffdrag-001's open item).
 */
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { capacity, dungeonOf, hireTemps, postKey, postsOf, tempsAt, unstation, type BoardTile } from '../src/v04/engine/dungeon';
import { buyComponent, permitsSpent, retrapTile } from '../src/v04/engine/franchise';
import { applyOps, dropOps, dropVerdict, remodelPreview } from '../src/v04/engine/remodel';
import { decodeSave } from '../src/v04/engine/save';
import { idleMonsters } from '../src/v04/engine/staffing';
import { announceUnlocks } from '../src/v04/engine/unlocks';
import type { TileId, TrapId } from '../src/v04/engine/types';
import { ReviewPanel } from '../src/v04/ui/FranchiseEditor';
import { applyStaff, guardsAt, staffVerdict, undoStaff } from '../src/v04/ui/drag/staffDrop';

const T = (kind: TileId, extra: Partial<BoardTile> = {}): BoardTile => ({ kind, level: 1, ...(kind === 'trap' ? { trap: 'spikes' as TrapId } : {}), ...extra });
/** Dungeon 1 with the standard minimums and Remodel open (as tests/v13-remodel-drag). */
function board(spec: Record<number, BoardTile> = {}, gold = 50_000): CompanyState {
  const c = newCompany('v1-fixes');
  const d = c.dungeons[0]!;
  const all: Record<number, BoardTile> = { 5: T('campfire'), 6: T('campfire'), 7: T('shrine'), 8: T('shrine'), 9: T('vault'), 19: T('card_shrine'), 21: T('minion_room'), 22: T('minion_room'), 23: T('minion_room'), ...spec };
  const tiles = d.tiles.map((t, i) => (i === 0 ? t : all[i] ?? T('corridor')));
  const rooms: Record<string, string[]> = {};
  tiles.forEach((t, i) => { if (t.kind === 'minion_room') rooms[String(i)] = []; });
  return announceUnlocks({ ...c, gold, counters: { ...c.counters, raids: 2 }, seen: ['orientation', 'forks', 'cards'], dungeons: [{ ...d, tiles, rooms, bosses: { mini: [], mid: [], final: [] }, franchise: undefined }] }, ['remodel']);
}

describe('lead decision 3: a trap changes kind and keeps its permit', () => {
  it('a standard trap swapped for another kind costs no permits and no gold, and keeps its level', () => {
    const c = board({ 12: T('trap', { level: 4 }) });
    const plan = dropOps(dungeonOf(c, 1), { component: 'trap:fire_jet' as never }, 12);
    expect(plan).toEqual({ action: 'replace', ops: [{ op: 'retrap', slot: 12, trap: 'fire_jet' }] });
    const v = dropVerdict(c, 1, { component: 'trap:fire_jet' as never }, 12)!;
    expect(v.ok).toBe(true);
    expect(v.permits).toBe(0);
    expect(v.gold).toBe(0);
    const after = applyOps(c, 1, plan!.ops);
    expect(dungeonOf(after, 1).tiles[12]).toEqual({ kind: 'trap', trap: 'fire_jet', level: 4 });
    expect(permitsSpent(dungeonOf(after, 1))).toBe(permitsSpent(dungeonOf(c, 1)));
  });
  it('a bought trap keeps what it cost (a later sale refunds it as before)', () => {
    const bought = buyComponent(board(), 1, 'trap:spikes' as never, 14);
    const paid = dungeonOf(bought, 1).tiles[14]!.paid;
    const changed = retrapTile(bought, 1, 14, 'fire_jet' as TrapId);
    expect(dungeonOf(changed, 1).tiles[14]).toMatchObject({ kind: 'trap', trap: 'fire_jet', paid });
    expect(changed.gold).toBe(bought.gold);
  });
  it('refuses a non-trap, the same kind, and an unknown trap; another component on a trap is still a remove and a buy', () => {
    const c = board({ 12: T('trap') });
    expect(() => retrapTile(c, 1, 9, 'fire_jet' as TrapId)).toThrow('Only a trap can change its kind.');
    expect(() => retrapTile(c, 1, 12, 'spikes' as TrapId)).toThrow('Already here.');
    expect(() => retrapTile(c, 1, 12, 'nope' as TrapId)).toThrow('Unknown trap.');
    expect(dropOps(dungeonOf(c, 1), { component: 'vault' as never }, 12)!.ops.map(o => o.op)).toEqual(['remove', 'buy']);
  });
});

describe('Remodel Review: before/after thumbnails', () => {
  it('draws both plans with the changed slots ringed, and an accessible summary', () => {
    const c = board({ 12: T('trap') });
    const ops = [{ op: 'retrap' as const, slot: 12, trap: 'fire_jet' as TrapId }, { op: 'buy' as const, id: 'trap:spikes' as never, slot: 14 }];
    const draft = applyOps(c, 1, ops);
    const preview = remodelPreview(c, 1, ops);
    const html = renderToStaticMarkup(<ReviewPanel company={c} n={1} preview={preview} draft={draft} />);
    expect(html).toContain('data-review-thumbs');
    expect((html.match(/data-plan-thumb/g) ?? []).length).toBe(2);
    expect(html).toMatch(/aria-label="Before: 24 slots, 1 trap, 3 minion rooms, 2 changed"/);
    expect(html).toMatch(/aria-label="After: 24 slots, 2 traps, 3 minion rooms, 2 changed"/);
    expect((html.match(/data-changed="true"/g) ?? []).length).toBe(4);
    expect(renderToStaticMarkup(<ReviewPanel company={c} n={1} preview={preview} />)).not.toContain('data-review-thumbs'); // older callers
  });
});

describe('Arrange posts: Undo recalls a temp the drop sent home', () => {
  it('a monster dropped on a temp-held desk sends the temp home; Undo brings the temp back', () => {
    const c0 = decodeSave(readFileSync('tests/fixtures/saves/8h.json', 'utf8'));
    const n = c0.dungeons.at(-1)!.n;
    const full = postsOf(dungeonOf(c0, n)).find(p => guardsAt(dungeonOf(c0, n), p).length > 0)!;
    let c = hireTemps(unstation(c0, guardsAt(dungeonOf(c0, n), full)[0]!), n); // free a desk, then let a temp take it
    const d = dungeonOf(c, n);
    const post = postsOf(d).find(p => tempsAt(d, p, c) > 0)!;
    expect(post).toBeTruthy();
    const before = { post, uids: guardsAt(d, post), temps: tempsAt(d, post, c) };
    const idle = idleMonsters(c)[0]!;
    const v = staffVerdict(c, n, { uid: idle.uid, from: null }, post);
    expect(v.ok).toBe(true);
    const dropped = applyStaff(c, n, v, { uid: idle.uid });
    const dd = dungeonOf(dropped, n);
    expect(tempsAt(dd, post, dropped)).toBe(before.temps - 1);
    c = undoStaff(dropped, n, [before]);
    const back = dungeonOf(c, n);
    expect(guardsAt(back, post)).toEqual(before.uids);
    expect(tempsAt(back, post, c)).toBe(before.temps);
    expect(back.temps?.[postKey(post)]).toBe(before.temps);
    expect(guardsAt(back, post).length + tempsAt(back, post, c)).toBeLessThanOrEqual(capacity(back, post, c));
  });
});
