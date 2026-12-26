// @ts-ignore -- Node-only audit output; the game has no Node types.
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore -- Node-only audit switch; the game has no Node types.
import { env } from 'node:process';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setFeature } from '../../src/v04/engine/features';
import { branchLabel, walk, type BoardLayout } from '../../src/v04/engine/board';
import { newCompany, type CompanyState } from '../../src/v04/engine/company';
import { ticketGold, trapDamagePct } from '../../src/v04/engine/data05';
import { addTrap, dungeonOf, gatesFor, layoutOf, newDungeon, station, type DungeonState } from '../../src/v04/engine/dungeon';
import {
  after, applyLayout, before, buyComponent, chainedTraps, exportLayout, removeTile, swapTiles,
  SYNERGY_TUNING, trapBreaksFireCode, trapMultAt, trapRows, validateLayout,
} from '../../src/v04/engine/franchise';
import {
  abandonRaid, chooseBuild, chooseMemo, choosePath, doorTurn, goldFind, nudgeChoices, pendingDie,
  pickOffer, resolveRaidBattle, rollDie, startRaid, type RaidState,
} from '../../src/v04/engine/raid';
import { redTapeTokens } from '../../src/v04/engine/redTape';
import { renovateBlock, renovateFloorPlan } from '../../src/v04/engine/reshape';
import { exportCode, readCode } from '../../src/v04/engine/saveTransfer';
import type { TrapId } from '../../src/v04/engine/types';
import { V2_ACTIVE } from '../econGate';
// This file guards the switch-off (bones-era) rule, so it runs with the E9 currency merge off (E9, lead-approved).
beforeEach(() => { setFeature('currencyMerge', false); });
afterEach(() => { setFeature('currencyMerge', null); });

const SHAPES = ['twin', 'lanes', 'spokes'] as const;
type AuditShape = typeof SHAPES[number];
const DUNGEON = 4;
const AUDIT_OUT = env.BOARD_PROBE_OUT;

function report(key: string, data: object): void {
  console.info(`[board-shape-review] ${key} ${JSON.stringify(data)}`);
  if (!AUDIT_OUT) return;
  mkdirSync(AUDIT_OUT, { recursive: true });
  writeFileSync(`${AUDIT_OUT}/${key}.json`, JSON.stringify(data, null, 2) + '\n');
}

function saveAndReload(key: string, c: CompanyState): CompanyState {
  const save = exportCode(c, { at: 0, build: 'doc63-board-probe' });
  const imported = readCode(save);
  if (!imported.ok) throw new Error(imported.message);
  if (AUDIT_OUT) {
    mkdirSync(AUDIT_OUT, { recursive: true });
    writeFileSync(`${AUDIT_OUT}/${key}.da-save.txt`, save + '\n');
  }
  return imported.company;
}

const dungeon = (c: CompanyState): DungeonState => dungeonOf(c, DUNGEON);

/**
 * Seed a synthetic HQ with all boards through D20 open so the real Renovate
 * menu offers Twin Loops and Lanes on D4. Spokes is event-only, so its saved
 * test board comes from the public shape generator. Raids and edits are
 * played from these boards through the engine, with no injected raid state.
 */
function company(seed: string, shape: AuditShape): CompanyState {
  const fresh = newCompany(seed);
  const dungeons = [
    { ...fresh.dungeons[0]!, cleared: true },
    ...Array.from({ length: 19 }, (_, i) => {
      const n = i + 2;
      const suppliedShape = n === DUNGEON && shape === 'spokes' ? shape : undefined;
      return { ...newDungeon(seed, n, 0, suppliedShape), cleared: n < DUNGEON };
    }),
  ];
  const base: CompanyState = { ...fresh, dungeons, gold: 1_000_000 };
  if (shape === 'spokes') expect(renovateBlock(base, DUNGEON, shape)).toMatch(/not unlocked/);
  const laid = shape === 'spokes' ? base : renovateFloorPlan(base, DUNGEON, shape);
  return station(laid, DUNGEON, { kind: 'boss', gate: 'final' }, [fresh.monsters[0]!.uid]);
}

function active(c: CompanyState): RaidState {
  if (!c.raid) throw new Error('Probe expected an active raid');
  return c.raid;
}

function choose(c: CompanyState, policy: 'short' | 'closed'): number {
  const fork = active(c).fork!;
  const layout = layoutOf(dungeon(c));
  const wanted = policy === 'closed'
    ? ['Up to the hub', 'Far loop', 'West spoke']
    : ['Bridge', 'Back to the lobby', 'Right lane', 'Cross to the left lane', 'Cross to the right lane'];
  return fork.options.find(option => wanted.includes(branchLabel(layout, option, fork.at))) ?? fork.options[0]!;
}

function advance(c: CompanyState, policy: 'short' | 'closed'): CompanyState {
  const raid = active(c);
  switch (raid.stage) {
    case 'roll': return rollDie(c);
    case 'fork': return choosePath(c, choose(c, policy));
    case 'battle': return resolveRaidBattle(c);
    case 'build': return chooseBuild(c, 0);
    case 'memo': return chooseMemo(c, 0);
    case 'pick': return pickOffer(c, raid.offer![0]!);
  }
}

function junction(layout: BoardLayout): number {
  return layout.hub ?? layout.links.findIndex(options => options.length > 1);
}

function clearSlots(c: CompanyState, slots: number[]): CompanyState {
  for (const slot of slots) {
    const d = dungeon(c);
    if (d.tiles[slot]?.kind === 'corridor') continue;
    const spare = d.tiles.findIndex((tile, index) => index > 2 && !slots.includes(index) && tile.kind === 'corridor');
    expect(spare).toBeGreaterThan(0);
    c = swapTiles(c, DUNGEON, slot, spare);
  }
  return c;
}

function trapProfile(seed: string, shape: AuditShape) {
  let c = company(seed, shape);
  const hub = junction(layoutOf(dungeon(c)));
  const outgoing = after(dungeon(c), hub);
  const incoming = before(dungeon(c), hub);
  // Attacker-controlled edits only: recover existing trap stock and create a
  // junction that can legally chain in two or three directions.
  for (const [slot, tile] of dungeon(c).tiles.entries()) if (tile.kind === 'trap') c = removeTile(c, DUNGEON, slot);
  c = clearSlots(c, [hub, ...outgoing, ...incoming]);
  const traps: TrapId[] = ['spikes', 'fire_jet', 'net', 'ice_floor'];
  [hub, ...outgoing].forEach((slot, index) => {
    c = buyComponent(c, DUNGEON, `trap:${traps[index]!}`, slot);
  });
  return { c, hub, outgoing, incoming };
}

function play(c: CompanyState, policy: 'short' | 'closed', leaveAfterLap = false) {
  const started = c;
  let state = startRaid(c, DUNGEON);
  const d = dungeon(state);
  const layout = layoutOf(d);
  const ticket = Math.round(ticketGold(DUNGEON) * (1 + goldFind(state, d) / 100));
  const route: { turn: number; at: number; option: number; name: string }[] = [];
  const firstLobbyTicks: number[] = [];
  let steps = 0;
  let turn = 0;
  let heart: { turn: number; slot: number; step: string | undefined } | undefined;
  let goldAtLeave: number | undefined;
  let memoNet = 0;
  let memoPaid = 0;
  while (state.raid && steps++ < 240) {
    const raid = state.raid;
    turn = raid.turn;
    const landing = raid.log.at(-1);
    if (raid.stage === 'battle' && raid.context?.kind === 'boss' && raid.context.gate === 'final') {
      heart = { turn, slot: raid.pos, step: landing?.ev?.step };
    }
    if (leaveAfterLap && raid.laps > 0 && raid.stage !== 'battle') {
      goldAtLeave = raid.paid;
      state = abandonRaid(state);
      break;
    }
    if (raid.fork) {
      const option = choose(state, policy);
      route.push({ turn, at: raid.fork.at, option, name: branchLabel(layout, option, raid.fork.at) });
    }
    const next = advance(state, policy);
    if (next.raid) {
      const fresh = next.raid.log.filter(entry => !raid.log.includes(entry));
      const visited = fresh.reduce((count, entry) => count + (entry.path?.filter(slot => slot === 0).length ?? 0), 0);
      expect(fresh.filter(entry => entry.lap)).toHaveLength(visited);
      expect(next.raid.laps - raid.laps).toBe(visited);
      expect(next.counters.laps - state.counters.laps).toBe(visited);
      const memoGold = fresh.reduce((gold, entry) => gold + (entry.ev?.memo ? entry.ev.gold ?? 0 : 0), 0);
      memoNet += memoGold;
      memoPaid += Math.max(0, memoGold);
      expect(next.raid.paid - raid.paid).toBe(visited * ticket + Math.max(0, memoGold));
      if (visited) firstLobbyTicks.push(next.raid.turn);
    }
    state = next;
  }
  expect(steps).toBeLessThan(240);
  expect(state.raid).toBeNull();
  expect(state.lastOutcome).toBeTruthy();
  return {
    turn, steps, route, lobbyTurns: firstLobbyTicks, heart, ticket, goldAtLeave, memoNet, memoPaid,
    lapCount: state.counters.laps - started.counters.laps, netGold: state.gold - started.gold,
    resultGold: state.lastOutcome!.gold, stolenGold: state.lastOutcome!.stolenGold,
    abandoned: state.lastOutcome!.abandoned, won: state.lastOutcome!.won,
  };
}

function forkWindow(shape: AuditShape) {
  for (let i = 0; i < 16; i++) {
    const seed = `doc63-${shape}-fork-${i}`;
    let c = startRaid(company(seed, shape), DUNGEON);
    const layout = layoutOf(dungeon(c));
    const hub = junction(layout);
    for (let steps = 0; c.raid && steps < 180; steps++) {
      const die = pendingDie(c);
      if (die !== null && nudgeChoices(c).includes(1)) {
        const pos = c.raid.pos;
        const bent = walk(layout, pos, die + 1);
        if (!walk(layout, pos, die).stop && bent.stop?.at === hub) return { c, seed, die, layout, hub, steps };
      }
      c = advance(c, 'closed');
    }
  }
  throw new Error(`No organically reached ${shape} Red Tape fork window in 16 seeds`);
}

describe.skipIf(env.PROBES !== '1')('Doc 63 §3 board shape abuse probes', () => {
  it.each(SHAPES)('%s: Remodel rejects incoming trap chains even with several legal outgoing neighbors', shape => {
    const seed = `doc63-${shape}-trap`;
    const setup = trapProfile(seed, shape);
    const c = saveAndReload(`${shape}-trap-setup`, setup.c);
    const d = dungeon(c);
    const { hub, outgoing, incoming } = setup;
    expect(d.shape).toBe(shape);
    expect(incoming.length).toBeGreaterThan(0);
    expect(outgoing.length).toBeGreaterThanOrEqual(2);
    expect(trapRows(d)).toEqual([]);
    expect(validateLayout(d)).toEqual([]);
    expect(chainedTraps(d, hub)).toEqual([...outgoing].sort((a, b) => a - b));

    const damage = (tile: number) => trapDamagePct(d.tiles[tile]!.trap!, d.tiles[tile]!.level);
    const strongest = Math.max(...outgoing.map(damage));
    const expected = 1 + SYNERGY_TUNING.chainPct / 100 * strongest / damage(hub);
    expect(trapMultAt(d, hub)).toBeCloseTo(expected, 12);
    expect(trapMultAt(d, hub)).toBeLessThan(1 + SYNERGY_TUNING.chainPct / 100 * outgoing.reduce((sum, slot) => sum + damage(slot), 0) / damage(hub));

    for (const slot of incoming) {
      expect(() => buyComponent(c, DUNGEON, 'trap:spikes', slot)).toThrow(/fire code/i);
      const wanted = { ...d, tiles: d.tiles.map((tile, i) => i === slot ? { kind: 'trap', trap: 'spikes', level: 1 } as const : tile) };
      expect(() => applyLayout(c, DUNGEON, exportLayout(wanted))).toThrow(/fire code/i);
    }
    if (shape !== 'spokes') {
      const changed = renovateFloorPlan(c, DUNGEON, 'ring');
      const back = renovateFloorPlan(changed, DUNGEON, shape);
      expect(trapRows(dungeon(back))).toEqual([]);
      expect(dungeon(back).tiles.some(tile => tile.paid)).toBe(false);
      expect(back.gold).toBeGreaterThanOrEqual(c.gold);
    }
    report(`${shape}-trap`, { seed, hub, outgoing, incoming, strongest, multiplier: trapMultAt(d, hub), layoutCode: exportLayout(d) });
  });

  it.each(SHAPES)('%s: Red Tape forces a real Big Call but cannot reroll or change the floor plan', shape => {
    const { c: beforeNudge, seed, die, layout, hub, steps } = forkWindow(shape);
    const c = saveAndReload(`${shape}-fork-before-nudge`, beforeNudge);
    expect(dungeon(c).shape).toBe(shape);
    expect(pendingDie(c)).toBe(die);
    const original = active(c);
    expect(active(rollDie(c)).stage).not.toBe('fork');
    const bent = rollDie(c, 1);
    const forced = saveAndReload(`${shape}-big-call`, bent);
    const raid = active(forced);
    expect(raid.stage).toBe('fork');
    expect(raid.pos).toBe(hub);
    expect(raid.turn).toBe(original.turn + 1);
    expect(redTapeTokens(raid)).toBe(redTapeTokens(original) - 1);
    expect(raid.fork).toMatchObject({ at: hub, steps: 1, die: die + 1, options: layout.links[hub] });
    expect(forced.counters.laps).toBe(c.counters.laps);
    expect(() => rollDie(forced)).toThrow(/not waiting.*fork/i);
    expect(() => choosePath(forced, hub)).toThrow(/not an option/i);
    expect(() => renovateFloorPlan(forced, DUNGEON, 'ring')).toThrow(/locked during a raid/i);
    expect(() => swapTiles(forced, DUNGEON, 3, 4)).toThrow(/locked during a raid/i);
    const outcomes = raid.fork!.options.map(option => {
      const next = active(choosePath(forced, option));
      expect(next.pos).toBe(option);
      expect(next.turn).toBe(raid.turn);
      expect(redTapeTokens(next)).toBe(redTapeTokens(raid));
      expect(next.log.at(-1)?.path).toEqual([option]);
      return { option, name: branchLabel(layout, option, hub), tile: next.log.at(-1)?.kind };
    });
    report(`${shape}-big-call`, { seed, steps, die, at: original.pos, turn: raid.turn, hub, outcomes });
  });

  it.each(SHAPES)('%s: real laps pay once at START and a chosen cycle cannot postpone the Heart indefinitely', shape => {
    const seed = `doc63-${shape}-laps`;
    const c = saveAndReload(`${shape}-laps-start`, company(seed, shape));
    const d = dungeon(c);
    const short = play(c, 'short');
    const closed = play(c, 'closed');

    expect(short.lobbyTurns.length).toBeGreaterThan(0);
    expect(short.lapCount).toBe(short.lobbyTurns.length);
    expect(short.heart).toBeTruthy();
    expect(closed.heart).toBeTruthy();
    if (shape === 'lanes') {
      const door = layoutOf(d).end;
      expect(short.heart).toMatchObject({ slot: door, step: 'door' });
      expect(closed.heart).toMatchObject({ slot: door, step: 'door' });
      expect(short.heart!.turn).toBeGreaterThanOrEqual(doorTurn(d));
      expect(closed.heart!.turn).toBeLessThanOrEqual(gatesFor(d)[2] + 15);
      expect(short.route.length + closed.route.length).toBeGreaterThan(4);
    } else {
      expect(short.heart).toMatchObject({ turn: gatesFor(d)[2], step: 'alarm' });
      expect(closed.heart).toMatchObject({ turn: gatesFor(d)[2], step: 'alarm' });
      expect(closed.route.filter(choice => choice.name === (shape === 'twin' ? 'Far loop' : 'West spoke')).length).toBeGreaterThan(1);
      expect(closed.lapCount).toBe(0);
    }

    const leave = play(c, 'short', true);
    expect(leave.abandoned).toBe(true);
    expect(leave.goldAtLeave).toBe(leave.ticket + leave.memoPaid);
    expect(leave.resultGold).toBe(0);
    expect(leave.netGold).toBe(leave.ticket + leave.memoNet - leave.stolenGold);
    report(`${shape}-laps`, { seed, gates: gatesFor(d), short, closed, leave });
  });
});

// Doc 63 (PR #88) regressions, always on: the two game-rule findings, fixed by the lead (reshape.ts, raid.ts).
describe('Doc 63 fixes: Renovate keeps the fire code; Leave forfeits first-lap tickets', () => {
  it.skipIf(V2_ACTIVE)('reproduces Renovate creating illegal trap rows from a legal Twin layout', () => {
    const seed = 'doc63-twin-renovate-8';
    let c = company(seed, 'twin');
    c = swapTiles(swapTiles(c, DUNGEON, 3, 4), DUNGEON, 3, 4);
    const added = [1, 27, 28];
    for (const slot of added) {
      expect(trapBreaksFireCode(dungeon(c), slot)).toBe(false);
      c = addTrap(c, DUNGEON, slot, 'spikes');
    }
    c = saveAndReload('renovate-fire-code-before', c);
    expect(validateLayout(dungeon(c))).toEqual([]);

    const renovated = renovateFloorPlan(c, DUNGEON, 'ring');
    const restored = saveAndReload('renovate-fire-code-after', renovated);
    const d = dungeon(restored);
    const rows = trapRows(d);
    expect(d.shape).toBe('ring');
    expect(rows).toEqual([]); // fixed: Renovate never adds a row over the fire code (a trap with no legal corridor goes to stock)
    expect(validateLayout(d).find(problem => problem.code === 'firecode')).toBeUndefined();
    expect(active(startRaid(restored, DUNGEON)).dungeon).toBe(DUNGEON);
    report('renovate-fire-code', { seed, from: 'twin', target: 'ring', added, rows, layoutCode: exportLayout(d) });
  });

  it('measures repeat first-lap abandonment with an empty Twin Loops treasury', () => {
    const seed = 'doc63-twin-laps';
    let c = saveAndReload('twin-wallet-empty', { ...company(seed, 'twin'), gold: 0 });
    const records: { raid: number; turn: number; before: number; after: number; paid: number; stolen: number }[] = [];
    for (let attempt = 1; attempt <= 12; attempt++) {
      const before = c.gold;
      c = startRaid(c, DUNGEON);
      let actions = 0;
      while (c.raid && (c.raid.laps === 0 || c.raid.stage === 'battle') && actions++ < 100) c = advance(c, 'short');
      const raid = active(c);
      expect(raid.laps).toBe(1);
      expect(raid.turn).toBeLessThan(gatesFor(dungeon(c))[0]);
      c = abandonRaid(c);
      expect(c.lastOutcome).toMatchObject({ abandoned: true, gold: 0 });
      records.push({ raid: attempt, turn: raid.turn, before, after: c.gold, paid: raid.paid, stolen: c.lastOutcome!.stolenGold });
    }
    expect(records.every(row => row.after === 0)).toBe(true); // fixed: a Leave forfeits at least the lap tickets it was paid
    expect(records.every(row => row.stolen > 0)).toBe(true);
    report('twin-wallet-empty', { seed, records });
  });
});
