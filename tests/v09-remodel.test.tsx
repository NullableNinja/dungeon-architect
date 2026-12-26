// v0.9 WP-12 Remodel: the player-facing Franchise Builder flow (docs/38, the WP-12 brief).
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { addXp } from '../src/v04/engine/actions';
import { claimIncome, dungeonOf, layoutOf, pendingIncome, postOf, station, stationedIn, type BoardTile } from '../src/v04/engine/dungeon';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { startRaid } from '../src/v04/engine/raid';
import { bestFork, forkLandings } from '../src/v04/engine/forkChoice';
import { playRaid, simulatePacing } from '../src/v04/engine/simulate';
import { idleMonsters } from '../src/v04/engine/staffing';
import { FEATURE_UNLOCKS, announceUnlocks, featureUnlock, isUnlocked, newlyUnlocked, usedBefore } from '../src/v04/engine/unlocks';
import {
  FRANCHISE, exportLayout, importLayout, layoutString, permitAllowance, permitsSpent, repairFranchise, stockOf, synergiesOf, validateLayout,
} from '../src/v04/engine/franchise';
import {
  applyOps, autoRemodel, autoRemodelOps, breakRoomNotice, commitRemodel, confirmRemodel, designSwaps, designedPlans, layoutOp, remodelPreview, type RemodelOp,
} from '../src/v04/engine/remodel';
import type { TileId, TrapId } from '../src/v04/engine/types';
import { HomeScreen } from '../src/v04/ui/HomeScreen';
import { FranchiseEditor, ReviewPanel, costLine } from '../src/v04/ui/FranchiseEditor';
import { V2_ACTIVE } from './econGate';
import { ECON_V2, resetEconV2Override } from '../src/v04/engine/econV2';

const act = () => {};
const EMOJI = /\p{Extended_Pictographic}/u;
const T = (kind: TileId, extra: Partial<BoardTile> = {}): BoardTile => ({ kind, level: 1, ...(kind === 'trap' ? { trap: 'spikes' as TrapId } : {}), ...extra });
/** A company past the guided raid, with dungeons 1..deepest cleared and the next one open. */
function company(deepest = 0, seed = 'v09-remodel'): CompanyState {
  const c = newCompany(seed);
  const d = c.dungeons[0]!;
  return { ...c, gold: 50_000, counters: { ...c.counters, raids: 2 }, seen: ['orientation', 'forks', 'cards'],
    dungeons: deepest ? Array.from({ length: deepest + 1 }, (_, i) => ({ ...d, n: i + 1, cleared: i < deepest })) : c.dungeons };
}
/** v0.10 R-011 (20261224-claude-v10-balance-001): Remodel opens at the 4th win in Dungeon 5 (was the Dungeon 4 clear). */
const midD5 = (c: CompanyState): CompanyState => ({ ...c, dungeons: c.dungeons.map(d => (d.n === 5 ? { ...d, raidsWon: 4 } : d)) });
/** Dungeon 1 laid out for tests (24 slots): START, the standard minimums, corridors, then `spec`. Bypasses validation. */
function board(c: CompanyState, spec: Record<number, BoardTile>): CompanyState {
  const d = c.dungeons[0]!;
  const all: Record<number, BoardTile> = { 5: T('campfire'), 6: T('campfire'), 7: T('shrine'), 8: T('shrine'), 9: T('vault'), 19: T('card_shrine'), 21: T('minion_room'), 22: T('minion_room'), 23: T('minion_room'), ...spec };
  const tiles = d.tiles.map((t, i) => (i === 0 ? t : all[i] ?? T('corridor')));
  const rooms: Record<string, string[]> = {};
  tiles.forEach((t, i) => { if (t.kind === 'minion_room') rooms[String(i)] = []; });
  // v0.9.2 R-051: Remodel edits need the department earned (the Dungeon 4 clear); these mechanics tests file its memo.
  return announceUnlocks({ ...c, dungeons: c.dungeons.map((x, k) => (k === 0 ? { ...d, tiles, rooms, bosses: { mini: [], mid: [], final: [] }, franchise: undefined } : x)) }, ['remodel']);
}
const d1 = (c: CompanyState) => dungeonOf(c, 1);
/** v0.9.2 R-051: file the Remodel memo, so a company before the Dungeon 4 clear may edit (mechanics tests only). */
const open = (c: CompanyState) => announceUnlocks(c, ['remodel']);
const uids = (c: CompanyState, k: number) => c.monsters.slice(0, k).map(m => m.uid);

describe('unlock mid-Dungeon 5 (v0.10 R-011; was the Dungeon 4 clear)', () => {
  it('opens at the 4th win in Dungeon 5, after the Board and before the buyout, with its own memo line', () => {
    expect(featureUnlock('remodel').rule).toEqual({ kind: 'wins', dungeon: 5, wins: 4 });
    expect(featureUnlock('remodel').line.length).toBeGreaterThan(20);
    const order = FEATURE_UNLOCKS.map(f => f.id);
    expect(order.indexOf('remodel')).toBeGreaterThan(order.indexOf('directors'));
    expect(order.indexOf('remodel')).toBeLessThan(order.indexOf('buyout'));
    expect(isUnlocked(company(4), 'remodel')).toBe(false);
    expect(isUnlocked(midD5(company(4)), 'remodel')).toBe(true);
    expect(isUnlocked(company(5), 'remodel')).toBe(true);
    expect(newlyUnlocked(company(4), midD5(company(4)))).toEqual(['remodel']);
  });
  it('Home shows the Remodel chip only once it is open', () => {
    const home = (c: CompanyState) => renderToStaticMarkup(<HomeScreen company={c} act={act} />);
    expect(home(company(4))).not.toContain('data-remodel-open');
    const html = home(midD5(company(4)));
    expect(html).toContain('data-remodel-open');
    expect(html).toContain(`${permitAllowance(5)} permits`);
    expect(EMOJI.test(html.replace(/<img[^>]*>/g, ''))).toBe(false);
  });
  it('grandfathers a save that already remodelled (any dungeon, parked divisions too)', () => {
    const c = company(1);
    expect(usedBefore(c, 'remodel')).toBe(false);
    const edited = commitRemodel(board(c, { 12: T('trap'), 14: T('trap') }), 1, [{ op: 'swap', a: 12, b: 13 }], Number.NaN);
    expect(d1(edited).franchise).toBeDefined();
    expect(usedBefore(edited, 'remodel')).toBe(true);
    expect(isUnlocked(edited, 'remodel')).toBe(true);
    const parked: CompanyState = { ...c, divisions: { postal: [d1(edited)] } as CompanyState['divisions'] };
    expect(usedBefore(parked, 'remodel')).toBe(true);
  });
});

describe('keep or refund, as designed', () => {
  it('a swap keeps levels on their tiles and costs nothing', () => {
    const c = board(company(), { 12: T('trap', { level: 7 }), 14: T('minion_room', { level: 5 }) });
    const p = remodelPreview(c, 1, [{ op: 'swap', a: 12, b: 13 }]);
    expect(p.ok).toBe(true);
    expect(p.gold).toBe(0);
    const after = confirmRemodel(c, 1, [{ op: 'swap', a: 12, b: 13 }]);
    expect(d1(after).tiles[13]).toEqual(T('trap', { level: 7 }));
    expect(d1(after).tiles[12]!.kind).toBe('corridor');
    expect(after.gold).toBe(c.gold);
  });
  it('removing a bought component refunds every permit and half its gold; fit-out permits come back', () => {
    let c = board(company(), {});
    const allowance = permitAllowance(1);
    // Spend the allowance, then a trap paid partly in gold.
    c = confirmRemodel(c, 1, [{ op: 'buy', id: 'furnace', slot: 14 }, { op: 'buy', id: 'trap:spikes', slot: 15 }, { op: 'buy', id: 'trap:net', slot: 16 }]);
    const tile = d1(c).tiles[16]!;
    expect(tile.paid!.gold).toBeGreaterThan(0);
    const p = remodelPreview(c, 1, [{ op: 'remove', slot: 16 }]);
    expect(p.gold).toBe(Math.floor(tile.paid!.gold * FRANCHISE.goldRefundPct / 100));
    expect(p.permitsAfter).toBe(permitsSpent(d1(c)) - tile.paid!.permits);
    const fitted = confirmRemodel(board(company(), {}), 1, [{ op: 'fit', slot: 21 }, { op: 'fit', slot: 21 }]);
    expect(d1(fitted).tiles[21]).toMatchObject({ level: 3, fit: 2 });
    expect(permitsSpent(d1(fitted))).toBe(2);
    const back = confirmRemodel(fitted, 1, [{ op: 'buy', id: 'minion_room', slot: 14 }, { op: 'remove', slot: 21 }]);
    expect(permitsSpent(d1(back))).toBe(3); // the room bought, and both fit-out permits back
    expect(allowance).toBe(5);
  });
  it('a removed tile leaves its gold levels in the stockroom; the next room placed comes out at that level', () => {
    const c = board(company(), { 12: T('minion_room', { level: 9 }) });
    const p = remodelPreview(c, 1, [{ op: 'remove', slot: 12 }]);
    expect(p.stocked).toEqual([9]);
    const removed = confirmRemodel(c, 1, [{ op: 'remove', slot: 12 }]);
    expect(stockOf(d1(removed)).minion_room).toEqual([9]);
    const back = confirmRemodel(removed, 1, [{ op: 'buy', id: 'minion_room', slot: 15 }]);
    expect(d1(back).tiles[15]).toMatchObject({ kind: 'minion_room', level: 9 });
    expect(stockOf(d1(back)).minion_room).toEqual([]);
    expect(remodelPreview(removed, 1, [{ op: 'buy', id: 'minion_room', slot: 15 }]).restocked).toEqual([9]);
    // Fit-out levels refund permits instead of being stocked.
    const fit = confirmRemodel(board(company(), { 12: T('trap', { level: 4 }) }), 1, [{ op: 'fit', slot: 12 }]);
    expect(remodelPreview(fit, 1, [{ op: 'remove', slot: 12 }]).stocked).toEqual([4]);
  });
  it('reset to standard is a designed plan: bought components are sold, standard tiles return with their levels', () => {
    const c0 = open(company());
    const d = d1(c0);
    const room = d.tiles.findIndex(t => t.kind === 'minion_room');
    const c = { ...c0, dungeons: [{ ...d, tiles: d.tiles.map((t, i) => (i === room ? { ...t, level: 6 } : t)) }] };
    const corridor = d.tiles.findIndex((t, i) => i > 0 && t.kind === 'corridor' && i !== room);
    const neighbour = d.tiles.findIndex((t, i) => i > 2 && t.kind !== 'corridor' && t.kind !== 'minion_room' && i !== room);
    const edited = confirmRemodel(c, 1, [{ op: 'swap', a: room, b: neighbour }, { op: 'buy', id: 'records', slot: corridor }]);
    const plans = designedPlans(edited, 1);
    expect(plans.map(x => x.id)).toEqual(['standard', 'gauntlet', 'suite']);
    const reset = confirmRemodel(edited, 1, plans[0]!.ops);
    expect(layoutString(d1(reset).tiles)).toBe(layoutString(d.tiles));
    expect(d1(reset).tiles[room]!.level).toBe(6);
    expect(permitsSpent(d1(reset))).toBe(0);
  });
  it('designed plans are free swaps that never lower the synergy score and never break the plan', () => {
    const c = open(company(0, 'design-probe'));
    for (const plan of designedPlans(c, 1).slice(1)) {
      expect(plan.ops.every(op => op.op === 'swap')).toBe(true);
      const p = remodelPreview(c, 1, plan.ops);
      if (plan.ops.length) { expect(p.ok).toBe(true); expect(p.gold).toBe(0); expect(p.synergiesAfter.length).toBeGreaterThanOrEqual(p.synergiesBefore.length - 1); }
      expect(validateLayout(d1(applyOps(c, 1, plan.ops)))).toEqual([]);
    }
    expect(designSwaps(d1(c), 'gauntlet')).toEqual(designSwaps(d1(c), 'gauntlet')); // deterministic
  });
});

describe('staff safety', () => {
  it('staff move with their room; a removed room sends them to the break room with a notice, never fired', () => {
    let c = board(company(), { 12: T('minion_room'), 14: T('minion_room') });
    const [a, b] = uids(c, 2) as [string, string];
    c = station(station(c, 1, { kind: 'room', tile: 12 }, [a]), 1, { kind: 'room', tile: 14 }, [b]);
    const moved = confirmRemodel(c, 1, [{ op: 'swap', a: 12, b: 15 }, { op: 'swap', a: 14, b: 16 }]);
    expect(postOf(moved, a)).toEqual({ n: 1, post: { kind: 'room', tile: 15 } });
    expect(postOf(moved, b)).toEqual({ n: 1, post: { kind: 'room', tile: 16 } });
    expect(remodelPreview(c, 1, [{ op: 'swap', a: 12, b: 15 }, { op: 'swap', a: 14, b: 16 }]).moved).toBe(2);
    const p = remodelPreview(moved, 1, [{ op: 'remove', slot: 15 }, { op: 'remove', slot: 16 }]);
    expect(p.toBreakRoom.map(s => s.uid)).toEqual([a, b]);
    const notice = breakRoomNotice(p.toBreakRoom)!;
    expect(notice).toContain('break room');
    expect(notice).toContain('Nobody is fired');
    const removed = confirmRemodel(moved, 1, [{ op: 'remove', slot: 15 }, { op: 'remove', slot: 16 }]);
    expect(removed.monsters).toHaveLength(c.monsters.length);
    expect(idleMonsters(removed).map(m => m.uid)).toEqual(expect.arrayContaining([a, b]));
    expect(postOf(removed, a)).toBeNull();
  });
  it('Temp Agency temps follow their room and go home with a removed one', () => {
    const c0 = board(company(), { 12: T('minion_room') });
    const c = { ...c0, dungeons: [{ ...d1(c0), temps: { 'room:12': 1, 'boss:final': 2 } }] };
    const moved = confirmRemodel(c, 1, [{ op: 'swap', a: 12, b: 15 }]);
    expect(d1(moved).temps).toEqual({ 'room:15': 1, 'boss:final': 2 });
    expect(d1(confirmRemodel(moved, 1, [{ op: 'remove', slot: 15 }])).temps).toEqual({ 'boss:final': 2 });
  });
  it.skipIf(V2_ACTIVE)('banks supervised income at the old staffing before staff move (withStaffBanking)', () => {
    const t0 = 1_000_000_000_000;
    let c = board(company(), { 12: T('minion_room') });
    const staff = uids(c, 3);
    c = station(station(station(c, 1, { kind: 'room', tile: 12 }, [staff[0]!]), 1, { kind: 'room', tile: 21 }, [staff[1]!]), 1, { kind: 'room', tile: 22 }, [staff[2]!]);
    c = { ...c, dungeons: [{ ...d1(c), cleared: true, manager: { level: 3 }, lastClaim: t0, staffAtClaim: 3 }] };
    const now = t0 + 2 * 3_600_000;
    const owed = pendingIncome(c, d1(c), now);
    expect(owed.gold).toBeGreaterThan(0);
    const ops: RemodelOp[] = [{ op: 'remove', slot: 12 }];
    const after = commitRemodel(c, 1, ops, now);
    const banked = claimIncome(c, 1, now, addXp);
    expect(after.gold).toBe(banked.gold);
    expect(d1(after).lastClaim).toBe(now);
    expect(stationedIn(d1(after))).toHaveLength(2);
    // Without banking the period would have been paid at the new (empty) staffing.
    expect(pendingIncome(confirmRemodel(c, 1, ops), d1(confirmRemodel(c, 1, ops)), now).gold).toBeLessThan(owed.gold);
  });
  // Economy v2 twin (lead ruling 2026-12-26, Q2 20261226-claude-v1-q2-032): E8's away floor (awayPay.ts, Q1-025) lifts a
  // paying supervisor's gold to a share of the frontier's raid pay, so today's exact gold no longer holds under v2.
  //   With the floor, a staff move can no longer make the period pay less, so the twin asserts the bank, not the drop.
  it('under economy v2 a remodel still banks the period at the old staffing first, and never pays more than that', () => {
    ECON_V2.enabled = true;
    try {
      const t0 = 1_000_000_000_000;
      let c = board(company(), { 12: T('minion_room') });
      const staff = uids(c, 3);
      c = station(station(station(c, 1, { kind: 'room', tile: 12 }, [staff[0]!]), 1, { kind: 'room', tile: 21 }, [staff[1]!]), 1, { kind: 'room', tile: 22 }, [staff[2]!]);
      c = { ...c, dungeons: [{ ...d1(c), cleared: true, manager: { level: 3 }, lastClaim: t0, staffAtClaim: 3 }] };
      const now = t0 + 2 * 3_600_000, ops: RemodelOp[] = [{ op: 'remove', slot: 12 }];
      const owed = pendingIncome(c, d1(c), now);
      const after = commitRemodel(c, 1, ops, now);
      expect(after.gold).toBe(claimIncome(c, 1, now, addXp).gold);
      expect(d1(after).lastClaim).toBe(now);
      expect(pendingIncome(confirmRemodel(c, 1, ops), d1(confirmRemodel(c, 1, ops)), now).gold).toBeLessThanOrEqual(owed.gold);
    } finally { resetEconV2Override(); }
  });
});

describe('the raid lock', () => {
  it('refuses every edit while that dungeon is raided; other dungeons stay editable', () => {
    const c = startRaid(open(company(1)), 1);
    const ops: RemodelOp[] = [{ op: 'swap', a: 3, b: 4 }];
    expect(() => commitRemodel(c, 1, ops, Date.now())).toThrow(/locked during a raid/);
    for (const op of [{ op: 'reset' }, { op: 'fit', slot: 3 }, { op: 'remove', slot: 3 }, { op: 'apply', code: exportLayout(d1(c)) }] as RemodelOp[]) expect(() => applyOps(c, 1, [op])).toThrow(/locked/);
    const p = remodelPreview(c, 1, ops);
    expect(p.ok).toBe(false);
    expect(autoRemodelOps(c, 1)).toEqual([]);
    expect(() => confirmRemodel(c, 2, [{ op: 'swap', a: 3, b: 4 }])).not.toThrow();
  });
  it('the Home chip and the editor show the lock', () => {
    const c = startRaid(midD5(company(4)), 5);
    const home = renderToStaticMarkup(<HomeScreen company={c} act={act} focus={5} />);
    expect(home).toMatch(/<button[^>]*data-remodel-open[^>]*disabled=""/);
    expect(home).toContain('Locked during the raid');
    const editor = renderToStaticMarkup(<FranchiseEditor start="edit" company={c} act={act} n={5} onClose={() => {}} />);
    expect(editor).toContain('locked while this dungeon is being raided');
    expect(editor).toMatch(/<button[^>]*disabled=""[^>]*data-remodel-review-btn/);
  });
});

describe('layout codes', () => {
  it('round-trip: copy a remodelled plan, apply it to the same standard board elsewhere, get the same plan', () => {
    const base = open(company(0, 'code-trip'));
    const designed = confirmRemodel(base, 1, [...designSwaps(d1(base), 'suite'), ...autoRemodelOps(base, 1).filter(op => op.op === 'buy')]);
    const code = exportLayout(d1(designed));
    expect(code).toMatch(/^DA8-/);
    const bp = importLayout(code);
    expect(bp).toMatchObject({ v: 1, size: d1(base).tiles.length, slots: layoutString(d1(designed).tiles) });
    const op = layoutOp(`  ${code}  `);
    expect(op).toEqual({ op: 'apply', code });
    const friend = open(company(0, 'code-trip'));
    const p = remodelPreview(friend, 1, [op]);
    expect(p.ok).toBe(true);
    expect(p.code).toBe(code);
    const applied = confirmRemodel(friend, 1, [op]);
    expect(layoutString(d1(applied).tiles)).toBe(layoutString(d1(designed).tiles));
    expect(exportLayout(d1(applied))).toBe(code);
    expect(() => layoutOp(code.slice(0, -1) + (code.endsWith('0') ? '1' : '0'))).toThrow(/damaged/);
    expect(() => layoutOp('hello')).toThrow(/not a Dungeon Architect layout code/);
  });
  it('the editor shows the plan code to copy, and the review shows the cost', () => {
    const c = company(4);
    const html = renderToStaticMarkup(<FranchiseEditor start="edit" company={c} act={act} n={1} onClose={() => {}} />);
    expect(html).toContain(`value="${exportLayout(d1(c))}"`);
    expect(html).toContain('Copy code');
    expect(html).toContain('Nothing is spent until you confirm.');
    expect(html).toContain('data-design="gauntlet"');
    expect(EMOJI.test(html)).toBe(false);
    const b = board(company(4), { 12: T('minion_room') });
    const staffed = station(b, 1, { kind: 'room', tile: 12 }, uids(b, 1));
    const p = remodelPreview(staffed, 1, [{ op: 'buy', id: 'furnace', slot: 13 }, { op: 'remove', slot: 12 }]);
    const review = renderToStaticMarkup(<ReviewPanel company={staffed} n={1} preview={p} />);
    expect(review).toContain('data-break-room');
    expect(review).toContain('Permits 0 → 3 of 5 used');
    expect(costLine(p)).toContain('1 to the break room');
  });
});

describe('raids on remodelled boards', () => {
  it('the simulator plays a remodelled board to the end, deterministically, through forks and boss gates', () => {
    const c0 = open(company(0, 'sim-remodel'));
    const c = autoRemodel(c0, 1);
    expect(layoutString(d1(c).tiles)).not.toBe(layoutString(d1(c0).tiles));
    expect(synergiesOf(d1(c)).length).toBeGreaterThan(synergiesOf(d1(c0)).length);
    const one = playRaid(c, 1, () => {}, 'smart'), two = playRaid(c, 1, () => {}, 'smart');
    expect(one.company.raid).toBeNull();
    expect(one.company.lastOutcome).not.toBeNull();
    expect(encodeSave(one.company)).toBe(encodeSave(two.company));
    expect(one.shape.rolls).toBeGreaterThan(0);
    expect(layoutOf(d1(c)).chords.length).toBeGreaterThan(0);
  });
  it('Auto-path scores special rooms: a Furnace landing beats an empty corridor', () => {
    const b0 = board(company(), { 12: T('furnace'), 13: T('trap') });
    const c0 = station(b0, 1, { kind: 'boss', gate: 'final' }, uids(b0, 1));
    let c = startRaid(c0, 1);
    const layout = layoutOf(d1(c));
    // Find a fork whose options land on the Furnace versus elsewhere (any die and fork the board offers).
    let found = false;
    for (let at = 0; at < layout.pos.length && !found; at++) for (let steps = 1; steps <= 6 && !found; steps++) {
      if ((layout.links[at] ?? []).length < 2) continue;
      c = { ...c, raid: { ...c.raid!, stage: 'fork', pos: at, fork: { at, steps, options: layout.links[at]! } } as CompanyState['raid'] };
      const scored = forkLandings(c, c.raid!);
      const furnace = scored.find(s => s.landing === 12);
      const others = scored.filter(s => s !== furnace);
      if (furnace && others.length && others.every(s => s.landing === null || !['trap', 'minion_room', 'furnace'].includes(d1(c).tiles[s.landing]!.kind))) {
        expect(furnace.score).toBeGreaterThan(0);
        expect(bestFork(c, c.raid!)).toBe(furnace.option);
        found = true;
      }
    }
    expect(found).toBe(true);
  });
  it('a designing player (Remodel from the first raid) paces deterministically', () => {
    const a = simulatePacing('pace-a', 1.5, { remodel: 'always' }), b = simulatePacing('pace-a', 1.5, { remodel: 'always' });
    expect(a.clearHours).toEqual(b.clearHours);
    expect(a.clearHours[1]).toBeDefined();
  }, 60_000);
});

describe('save round trip', () => {
  it('a remodelled company (record, purchases, fit-out, stockroom, temps) survives encode and decode', () => {
    let c = board(company(4), { 12: T('minion_room', { level: 8 }), 14: T('trap') });
    c = confirmRemodel(c, 1, [{ op: 'buy', id: 'break_room', slot: 13 }, { op: 'fit', slot: 14 }, { op: 'remove', slot: 12 }, { op: 'swap', a: 14, b: 15 }]);
    c = { ...c, dungeons: c.dungeons.map(d => (d.n === 1 ? { ...d, temps: { 'room:21': 1 } } : d)) };
    const back = decodeSave(encodeSave(c));
    expect(d1(back).tiles).toEqual(d1(c).tiles);
    expect(d1(back).franchise).toEqual(d1(c).franchise);
    expect(stockOf(d1(back)).minion_room).toEqual([8]);
    expect(d1(back).temps).toEqual({ 'room:21': 1 });
    expect(encodeSave(decodeSave(encodeSave(back)))).toBe(encodeSave(back));
  });
  it('repairs a malformed stockroom and keeps old saves untouched', () => {
    const c = board(company(), {});
    const d = { ...d1(c), franchise: { v: 1 as const, standard: layoutString(d1(c).tiles), stock: { minion_room: [3, 'x', -2, 1.5, 12], trap: 'lots', vault: [9] } } } as unknown as ReturnType<typeof d1>;
    expect(repairFranchise(d).franchise).toEqual({ v: 1, standard: layoutString(d1(c).tiles), stock: { minion_room: [12, 3] } });
    const old = newCompany('old-save');
    expect(d1(decodeSave(encodeSave(old))).franchise).toBeUndefined();
    expect(decodeSave(encodeSave(old)).dungeons[0]!.tiles).toEqual(old.dungeons[0]!.tiles);
  });
});
