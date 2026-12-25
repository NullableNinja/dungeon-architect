// 20261225-claude-remodel-drag-001: drag-and-drop Remodel (Package A prototype 02). The drop verdicts the drag layer and
// the tap-tap fallback light the board with: the same engine edits as the tap editor, no rule or price of their own.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SHAPE_IDS, checkLayout, type ShapeId } from '../src/v04/engine/board';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { dungeonOf, layoutOf, newDungeon, station, stationedIn, type BoardTile } from '../src/v04/engine/dungeon';
import { FIRE_CODE_TEXT, FRANCHISE, buyComponent, permitAllowance, permitsSpent, refundOf, validateLayout } from '../src/v04/engine/franchise';
import { REMODEL_LOCK, applyOps, confirmRemodel, dropOps, dropVerdict, dropVerdicts, remodelPreview, type RemodelOp } from '../src/v04/engine/remodel';
import { renovateFloorPlan } from '../src/v04/engine/reshape';
import { decodeSave } from '../src/v04/engine/save';
import { startRaid } from '../src/v04/engine/raid';
import { arrange } from '../src/v04/engine/simulate';
import { announceUnlocks } from '../src/v04/engine/unlocks';
import type { TileId, TrapId } from '../src/v04/engine/types';

const T = (kind: TileId, extra: Partial<BoardTile> = {}): BoardTile => ({ kind, level: 1, ...(kind === 'trap' ? { trap: 'spikes' as TrapId } : {}), ...extra });
/** Dungeon 1 laid out for tests (24 slots): START, the standard minimums, corridors, then `spec` (as v09-remodel.test). */
function board(spec: Record<number, BoardTile> = {}, gold = 50_000): CompanyState {
  const c = newCompany('v13-drag');
  const d = c.dungeons[0]!;
  const all: Record<number, BoardTile> = { 5: T('campfire'), 6: T('campfire'), 7: T('shrine'), 8: T('shrine'), 9: T('vault'), 19: T('card_shrine'), 21: T('minion_room'), 22: T('minion_room'), 23: T('minion_room'), ...spec };
  const tiles = d.tiles.map((t, i) => (i === 0 ? t : all[i] ?? T('corridor')));
  const rooms: Record<string, string[]> = {};
  tiles.forEach((t, i) => { if (t.kind === 'minion_room') rooms[String(i)] = []; });
  return announceUnlocks({ ...c, gold, counters: { ...c.counters, raids: 2 }, seen: ['orientation', 'forks', 'cards'], dungeons: [{ ...d, tiles, rooms, bosses: { mini: [], mid: [], final: [] }, franchise: undefined }] }, ['remodel']);
}
const d1 = (c: CompanyState) => dungeonOf(c, 1);
/** A company whose dungeon n is drawn as `shape` (as tests/v12-board-shapes), with Remodel open. */
function shaped(seed: string, n: number, shape: ShapeId): CompanyState {
  const c = newCompany(seed);
  const { firstSession: _f, ...first } = c.dungeons[0]!;
  const rest = Array.from({ length: n - 1 }, (_, i) => ({ ...newDungeon(c.seed, i + 2, 0, i + 2 === n ? shape : undefined), cleared: i + 2 < n }));
  return announceUnlocks({ ...arrange({ ...c, dungeons: [{ ...first, cleared: true }, ...rest], seen: ['orientation', 'forks', 'cards', 'unlocks:baseline'] }, n), gold: 1_000_000 }, ['remodel']);
}
/** The tap editor's own path: replay the ops on the draft, edit by edit. */
const tapEditor = (c: CompanyState, n: number, ops: readonly RemodelOp[]) => { try { return applyOps(c, n, ops); } catch (e) { return (e as Error).message; } };

describe('dropOps: what a drop means', () => {
  const c = board({ 12: T('trap'), 15: T('vault') });
  const d = d1(c);
  it('a tile onto a tile swaps, onto a corridor moves, onto the tray sells', () => {
    expect(dropOps(d, { from: 12 }, 15)).toEqual({ action: 'swap', ops: [{ op: 'swap', a: 12, b: 15 }] });
    expect(dropOps(d, { from: 12 }, 13)).toEqual({ action: 'move', ops: [{ op: 'swap', a: 12, b: 13 }] });
    expect(dropOps(d, { from: 12 }, 'tray')).toEqual({ action: 'sell', ops: [{ op: 'remove', slot: 12 }] });
  });
  it('a component onto a corridor buys, onto a tile replaces it (remove, then buy: one step)', () => {
    expect(dropOps(d, { component: 'furnace' }, 13)).toEqual({ action: 'buy', ops: [{ op: 'buy', id: 'furnace', slot: 13 }] });
    expect(dropOps(d, { component: 'furnace' }, 12)).toEqual({ action: 'replace', ops: [{ op: 'remove', slot: 12 }, { op: 'buy', id: 'furnace', slot: 12 }] });
  });
  it('no drop onto itself, onto START, from START or a corridor, or a component onto the tray', () => {
    expect(dropOps(d, { from: 12 }, 12)).toBeNull();
    expect(dropOps(d, { from: 12 }, 0)).toBeNull();
    expect(dropOps(d, { from: 0 }, 12)).toBeNull();
    expect(dropOps(d, { from: 13 }, 14)).toBeNull();
    expect(dropOps(d, { from: 13 }, 'tray')).toBeNull();
    expect(dropOps(d, { component: 'furnace' }, 'tray')).toBeNull();
    expect(dropOps(d, { component: 'furnace' }, 99)).toBeNull();
  });
});

describe('dropVerdict: the same engine edits as the tap editor', () => {
  it('every verdict agrees with replaying its ops in the tap editor, slot by slot, for a lifted tile and for a tray component', () => {
    const c = board({ 3: T('trap'), 12: T('trap'), 13: T('trap'), 15: T('vault'), 16: T('minion_room') });
    for (const carry of [{ from: 12 }, { from: 15 }, { from: 16 }, { from: 5 }, { component: 'trap:spikes' as const }, { component: 'furnace' as const }, { component: 'vault' as const }]) {
      const all = dropVerdicts(c, 1, carry);
      expect(all.length).toBeGreaterThan(5);
      for (const v of all) {
        const out = tapEditor(c, 1, v.ops);
        if (v.reason === 'Already here.') continue;
        expect(v.ok, `${JSON.stringify(carry)} at ${v.at}: ${v.reason}`).toBe(typeof out !== 'string');
        if (typeof out === 'string') expect(v.reason).toBe(out);
        else {
          expect(v.gold).toBe(c.gold - out.gold);
          expect(v.permits).toBe(permitsSpent(d1(out)) - permitsSpent(d1(c)));
          expect(checkLayout(layoutOf(d1(out)), d1(out).tiles.length)).toEqual([]);
        }
      }
    }
  });
  it('the fire code lights red before the drop: a third trap in a row is refused with the rule', () => {
    const c = board({ 12: T('trap'), 13: T('trap') });
    const third = dropVerdict(c, 1, { component: 'trap:spikes' }, 14)!;
    expect(third).toMatchObject({ ok: false, action: 'buy', reason: FIRE_CODE_TEXT });
    expect(dropVerdict(c, 1, { component: 'trap:spikes' }, 16)).toMatchObject({ ok: true, action: 'buy' });
    // Moving a trap into the row is refused too; moving it out of the row is fine.
    const c2 = board({ 12: T('trap'), 13: T('trap'), 17: T('trap') });
    expect(dropVerdict(c2, 1, { from: 17 }, 14)).toMatchObject({ ok: false, reason: FIRE_CODE_TEXT });
    expect(dropVerdict(c2, 1, { from: 13 }, 15)).toMatchObject({ ok: true, action: 'move' });
  });
  it('the lobby rule, caps and gold say why at the slot', () => {
    const c = board();
    expect(dropVerdict(c, 1, { from: 5 }, 1)!.reason).toMatch(/No campfire or shrine in the 2 slots after START/);
    const full = board({ 10: T('vault'), 11: T('vault'), 12: T('vault') }); // the cap is 4 vaults
    expect(dropVerdict(full, 1, { component: 'vault' }, 14)!.reason).toMatch(/At most 4 vaults/);
    const poor = { ...buyComponent(buyComponent(board(), 1, 'furnace', 12), 1, 'memo', 14), gold: 0 };
    expect(permitsSpent(d1(poor))).toBe(permitAllowance(1) - 1);
    expect(dropVerdict(poor, 1, { component: 'furnace' }, 16)!.reason).toMatch(/Not enough gold/);
  });
  it('a buy past the allowance is legal but amber: it says the gold', () => {
    const c = buyComponent(buyComponent(board(), 1, 'furnace', 12), 1, 'memo', 14); // 4 of 5 permits used
    const v = dropVerdict(c, 1, { component: 'furnace' }, 16)!;
    expect(v.ok).toBe(true);
    expect(v.pastAllowance).toBe(true);
    expect(v.permits).toBe(1);
    expect(v.gold).toBeGreaterThan(0);
    expect(dropVerdict(board(), 1, { component: 'furnace' }, 16)).toMatchObject({ ok: true, pastAllowance: false, permits: 3, gold: 0 });
  });
  it('selling a tile gives back the usual Remodel rate: every permit and half the gold; staff go to the break room', () => {
    let c = buyComponent(buyComponent(buyComponent(board(), 1, 'furnace', 14), 1, 'memo', 16), 1, 'minion_room', 12); // past the allowance: gold paid
    const paid = d1(c).tiles[12]!;
    expect(paid.paid!.gold).toBeGreaterThan(0);
    c = station(c, 1, { kind: 'room', tile: 12 }, c.monsters.slice(0, 1).map(m => m.uid));
    expect(stationedIn(d1(c))).toHaveLength(1);
    const v = dropVerdict(c, 1, { from: 12 }, 'tray')!;
    expect(v).toMatchObject({ ok: true, action: 'sell', permits: -refundOf(paid).permits, gold: -refundOf(paid).gold, toBreakRoom: 1 });
    expect(v.gold).toBeLessThan(0);
    expect(refundOf(paid).gold).toBe(Math.floor((paid.paid?.gold ?? 0) * FRANCHISE.goldRefundPct / 100));
    // A standard tile goes back to the supplier for nothing.
    expect(dropVerdict(board(), 1, { from: 9 }, 'tray')).toMatchObject({ ok: false });
    expect(dropVerdict(board({ 12: T('vault') }), 1, { from: 12 }, 'tray')).toMatchObject({ ok: true, permits: 0, gold: 0 });
  });
  it('a replace is a remove and a buy at their usual prices; the same kind is "Already here"', () => {
    const c = buyComponent(board(), 1, 'trap:spikes', 12);
    const v = dropVerdict(c, 1, { component: 'trap:fire_jet' as never }, 12);
    const p = remodelPreview(c, 1, v!.ops);
    expect(v).toMatchObject({ ok: true, action: 'replace', permits: p.permitsAfter - p.permitsBefore, gold: 0 - p.gold || 0 });
    expect(dropVerdict(c, 1, { component: 'trap:spikes' }, 12)).toMatchObject({ ok: false, reason: 'Already here.' });
  });
  it('synergies gained and lost are named on the verdict', () => {
    const c = board({ 12: T('trap') });
    expect(dropVerdict(c, 1, { component: 'trap:spikes' }, 13)!.gained).toContain('chain_reaction');
    const chained = board({ 12: T('trap'), 13: T('trap') });
    expect(dropVerdict(chained, 1, { from: 13 }, 'tray')!.lost).toContain('chain_reaction');
  });
  it('locked during a raid in that dungeon, and before Remodel opens', () => {
    const c = shaped('drag-lock', 4, 'run');
    const raided = startRaid(c, 4);
    const room = dungeonOf(c, 4).tiles.findIndex((t, i) => i > 2 && t.kind === 'minion_room');
    expect(dropVerdicts(c, 4, { from: room }).some(v => v.ok)).toBe(true);
    const locked = dropVerdicts(raided, 4, { from: room });
    expect(locked.length).toBeGreaterThan(0);
    for (const v of locked) expect(v).toMatchObject({ ok: false, reason: REMODEL_LOCK });
    expect(dropVerdicts(raided, 1, { from: 9 }).some(v => v.ok)).toBe(true); // other dungeons stay editable
    const closed = { ...board(), seen: ['orientation'] };
    expect(dropVerdicts(closed, 1, { component: 'vault' }).every(v => !v.ok)).toBe(true);
  });
  it('a verdict chain replays: drops recorded one after another confirm as a remodel', () => {
    let draft = board({ 12: T('trap'), 15: T('vault') });
    const live = draft;
    const steps: RemodelOp[][] = [];
    for (const [carry, at] of [[{ from: 12 }, 15], [{ component: 'furnace' }, 16], [{ from: 9 }, 13], [{ from: 15 }, 'tray']] as const) {
      const v = dropVerdict(draft, 1, carry as never, at)!;
      expect(v.ok, v.reason ?? '').toBe(true);
      steps.push(v.ops);
      draft = applyOps(draft, 1, v.ops);
    }
    const ops = steps.flat();
    expect(remodelPreview(live, 1, ops).ok).toBe(true);
    expect(d1(confirmRemodel(live, 1, ops)).tiles).toEqual(d1(draft).tiles);
  });
});

describe('every board shape, and after Renovate', () => {
  it('on all eight shapes a lifted tile and a tray trap find legal and illegal places, and every legal drop passes the validators', () => {
    for (const shape of SHAPE_IDS) {
      let c = shaped(`drag-${shape}`, 4, shape);
      const d = dungeonOf(c, 4);
      expect(d.shape).toBe(shape);
      const room = d.tiles.findIndex((t, i) => i > 2 && t.kind === 'minion_room');
      for (const carry of [{ from: room }, { component: 'trap:spikes' as const }]) {
        const all = dropVerdicts(c, 4, carry);
        expect(all.filter(v => v.ok).length, `${shape} ${JSON.stringify(carry)}`).toBeGreaterThan(0);
        for (const v of all.filter(x => x.ok)) {
          const out = applyOps(c, 4, v.ops);
          expect(validateLayout(dungeonOf(out, 4)).filter(p => p.code !== 'maximum')).toEqual([]);
          expect(checkLayout(layoutOf(dungeonOf(out, 4)), d.tiles.length)).toEqual([]);
        }
      }
      // Renovate to another shape, then drag on the new plan.
      const to: ShapeId = shape === 'loop' ? 'run' : 'loop';
      c = renovateFloorPlan(c, 4, to);
      expect(dungeonOf(c, 4).shape).toBe(to);
      expect(dropVerdicts(c, 4, { component: 'trap:spikes' }).some(v => v.ok)).toBe(true);
    }
  }, 30_000); // eight shapes × every slot through the engine: slow on a loaded runner
  it('the 20 h golden save: the frontier dungeon (40 slots) lights every slot from the tray', () => {
    const c = announceUnlocks(decodeSave(readFileSync('tests/fixtures/saves/20h.json', 'utf8')), ['remodel']);
    const n = 13;
    const d = dungeonOf(c, n);
    expect(d.tiles).toHaveLength(40);
    const all = dropVerdicts(c, n, { component: 'trap:spikes' });
    expect(all).toHaveLength(39);
    expect(all.some(v => v.ok)).toBe(true);
  }, 30_000); // decodes the 20 h save: slow on a loaded runner
});
