// 20261225-claude-remodel-drag-001 (soak bot finding, medium): a remodel kept the battle stances of posts that no longer
// exist (a minion room removed, or moved off its slot), and `repairStances` only checked the key's shape, so an old
// stance came back the day that slot became a room again. Now commitRemodel drops them and save repair does too.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { dungeonOf, postKey, postsOf, type BoardTile } from '../src/v04/engine/dungeon';
import { commitRemodel, designedPlans } from '../src/v04/engine/remodel';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { repairStances, setStance, stanceAt } from '../src/v04/engine/stances';
import { announceUnlocks } from '../src/v04/engine/unlocks';
import type { TileId, TrapId } from '../src/v04/engine/types';

const T = (kind: TileId, extra: Partial<BoardTile> = {}): BoardTile => ({ kind, level: 1, ...(kind === 'trap' ? { trap: 'spikes' as TrapId } : {}), ...extra });
/** Dungeon 1 laid out for tests with Remodel and stances open. */
function board(spec: Record<number, BoardTile> = {}): CompanyState {
  const c = newCompany('v13-stances');
  const d = c.dungeons[0]!;
  const all: Record<number, BoardTile> = { 5: T('campfire'), 6: T('campfire'), 7: T('shrine'), 8: T('shrine'), 9: T('vault'), 19: T('card_shrine'), 21: T('minion_room'), 22: T('minion_room'), 23: T('minion_room'), ...spec };
  const tiles = d.tiles.map((t, i) => (i === 0 ? t : all[i] ?? T('corridor')));
  const rooms: Record<string, string[]> = {};
  tiles.forEach((t, i) => { if (t.kind === 'minion_room') rooms[String(i)] = []; });
  return announceUnlocks({ ...c, gold: 50_000, counters: { ...c.counters, raids: 2 }, seen: ['orientation', 'forks', 'cards'], dungeons: [{ ...d, tiles, rooms, bosses: { mini: [], mid: [], final: [] }, franchise: undefined }] }, ['remodel', 'stances']);
}
const d1 = (c: CompanyState) => dungeonOf(c, 1);
const stale = (c: CompanyState) => c.dungeons.flatMap(d => { const posts = new Set(postsOf(d).map(postKey)); return Object.keys(d.stances ?? {}).filter(k => !posts.has(k)).map(k => `D${d.n} ${k}`); });

describe('commitRemodel drops the stances of posts that no longer exist', () => {
  it('a removed room loses its stance, and a room later built on that slot starts Balanced', () => {
    let c = setStance(setStance(board({ 12: T('minion_room') }), 1, { kind: 'room', tile: 12 }, 'hold'), 1, { kind: 'boss', gate: 'final' }, 'allout');
    expect(d1(c).stances).toEqual({ 'room:12': 'hold', 'boss:final': 'allout' });
    c = commitRemodel(c, 1, [{ op: 'remove', slot: 12 }], Number.NaN);
    expect(d1(c).stances).toEqual({ 'boss:final': 'allout' }); // the boss post always exists
    expect(stale(c)).toEqual([]);
    c = commitRemodel(c, 1, [{ op: 'buy', id: 'minion_room', slot: 12 }], Number.NaN);
    expect(stanceAt(d1(c), { kind: 'room', tile: 12 })).toBe('balanced');
  });
  it('a swap that moves a room off its slot drops the stance left on the old slot; rooms still there keep theirs', () => {
    let c = setStance(setStance(board({ 12: T('minion_room'), 14: T('trap') }), 1, { kind: 'room', tile: 12 }, 'hold'), 1, { kind: 'room', tile: 21 }, 'allout');
    c = commitRemodel(c, 1, [{ op: 'swap', a: 12, b: 14 }], Number.NaN);
    expect(d1(c).tiles[12]!.kind).toBe('trap');
    expect(d1(c).stances).toEqual({ 'room:21': 'allout' });
    expect(stale(c)).toEqual([]);
  });
  it('no stances: the dungeon keeps its shape (no empty stances record)', () => {
    const c = commitRemodel(board({ 12: T('minion_room') }), 1, [{ op: 'remove', slot: 12 }], Number.NaN);
    expect('stances' in d1(c)).toBe(false);
  });
  it('the soak bot\'s pinned state: commitRemodel(14, gauntlet) on the 20 h chaos run leaves no stance on a missing post', () => {
    const pin = JSON.parse(readFileSync('tests/fixtures/soak/remodel-stale-stance.json', 'utf8'));
    const c = decodeSave(pin.stateBefore);
    expect(stale(c)).toEqual([]);
    const plan = designedPlans(c, 14).find(p => p.id === 'gauntlet')!;
    expect(plan.ops.length).toBeGreaterThan(0);
    const after = commitRemodel(c, 14, plan.ops, pin.now);
    expect(stale(after)).toEqual([]);
    // Stances on posts that survived are kept.
    const kept = Object.keys(dungeonOf(after, 14).stances ?? {});
    expect(kept).toEqual(expect.arrayContaining(['boss:final', 'boss:mid', 'boss:mini']));
  }, 30_000);
});

describe('repairStances checks the post against the layout', () => {
  it('with the dungeon, a stance on a slot that is not a minion room is dropped', () => {
    const d = d1(board({ 12: T('minion_room') }));
    expect(repairStances({ 'room:12': 'hold', 'room:13': 'hold', 'room:99': 'allout', 'boss:mid': 'protect' }, d)).toEqual({ 'room:12': 'hold', 'boss:mid': 'protect' });
    expect(repairStances({ 'room:13': 'hold' }, d)).toBeUndefined();
    // Without a dungeon it keeps the old shape-only rules (callers that have no layout).
    expect(repairStances({ 'room:13': 'hold' })).toEqual({ 'room:13': 'hold' });
  });
  it('a save carrying a stale stance loads without it, and round-trips', () => {
    const c = board({ 12: T('minion_room') });
    const bad = { ...c, dungeons: c.dungeons.map(d => ({ ...d, stances: { 'room:13': 'hold' as const, 'room:12': 'allout' as const } })) };
    const loaded = decodeSave(encodeSave(bad));
    expect(d1(loaded).stances).toEqual({ 'room:12': 'allout' });
    expect(decodeSave(encodeSave(loaded))).toStrictEqual(loaded);
  });
});
