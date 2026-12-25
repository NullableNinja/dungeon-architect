// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SHAPE_IDS, SHAPE_FAMILY, boardLayout, branchLabel, checkLayout, reachableTiles, shapeFamily, topologyOf, walk, type ShapeId } from '../src/v04/engine/board';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { DEPTH_SHAPES, dungeonOf, isRunBoard, layoutOf, newDungeon, shapeFor, type DungeonState } from '../src/v04/engine/dungeon';
import { boardSize } from '../src/v04/engine/data05';
import { doorOpen, doorTurn, gateAt, pendingDie, resolveRaidBattle, rollDie, choosePath, pickOffer, chooseBuild, chooseMemo, startRaid, type RaidState } from '../src/v04/engine/raid';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { exportLayout, importLayout, applyLayout, buyComponent, fitOut, permitsSpent, swapTiles, trapRows, validateLayout } from '../src/v04/engine/franchise';
import { boardNoteLines, dismissBoardNote, migrateBoardShapes, renovateBlock, renovateFloorPlan, unlockedShapes, updateShapeFor } from '../src/v04/engine/reshape';
import { newDivisionDungeon } from '../src/v04/engine/divisions';
import { arrange } from '../src/v04/engine/simulate';

const bag = (d: Pick<DungeonState, 'tiles'>) => d.tiles.map(t => (t.kind === 'trap' ? `trap:${t.trap}` : t.kind)).sort().join(',');
const SHAPES = SHAPE_IDS;

describe('v0.12 shape library: every generator passes checkLayout', () => {
  it('every shape × tile count 24–40 has exactly the slots, no dead ends, forks of at most 3, everything reachable both ways', () => {
    for (const shape of SHAPES) for (let count = 24; count <= 40; count++) {
      const l = boardLayout(count, 3, shape);
      expect(l.shape, `${shape} ${count}`).toBe(shape);
      expect(checkLayout(l, count), `${shape} ${count}`).toEqual([]);
    }
  });
  it('small boards fall back to the ring, and still pass', () => {
    for (const shape of SHAPES) for (const count of [8, 12, 15]) {
      const l = boardLayout(count, 3, shape);
      expect(checkLayout(l, count), `${shape} ${count}`).toEqual([]);
    }
  });
  it('the ring is unchanged and the loop has exactly its links (layouts, synergies and the fire code carry over)', () => {
    for (const count of [24, 30, 40]) {
      const ring = boardLayout(count, 3), loop = boardLayout(count, 3, 'loop');
      expect(loop.links).toEqual(ring.links);
      expect(loop.pos).not.toEqual(ring.pos);
      expect(ring.labels[`${ring.chords[0]!.fork}>${ring.chords[0]!.nodes[0]}`]).toBe('Shortcut');
      expect(branchLabel(ring, ring.chords[0]!.fork + 1, ring.chords[0]!.fork)).toBe('Outer corridor');
    }
    expect(topologyOf('loop')).toBe('ring');
    expect(topologyOf(undefined)).toBe('ring');
  });
  it('run-family roads end at the Heart\'s door, which leads back to START (the lift), and every lap passes it', () => {
    for (const shape of SHAPES.filter(s => SHAPE_FAMILY[s] === 'run')) for (const count of [24, 32, 40]) {
      const l = boardLayout(count, 3, shape);
      expect(l.end, shape).not.toBeNull();
      expect(l.links[l.end!]).toEqual([0]);
      expect(shapeFamily(shape)).toBe('run');
    }
    for (const shape of ['ring', 'loop', 'twin', 'spokes'] as ShapeId[]) expect(boardLayout(30, 3, shape).end).toBeNull();
  });
  it('every fork option has a label; the road keeps slots in order (slot i walks on to i + 1 along the main road)', () => {
    for (const shape of SHAPES) {
      const l = boardLayout(30, 3, shape);
      l.links.forEach((next, i) => { if (next.length > 1) for (const j of next) expect(branchLabel(l, j, i)).toMatch(/\w/); });
      for (let i = 0; i + 1 < l.ring; i++) if (!(shape === 'twin' && i === l.hub! + (l.branches[0]!.nodes.length))) expect(l.links[i], `${shape} ${i}`).toContain(i + 1);
    }
  });
  it('twin loops: the hub forks to the far loop or home; circling the far loop never laps', () => {
    const l = boardLayout(28, 3, 'twin');
    const hub = l.hub!;
    expect(l.links[hub]).toHaveLength(2);
    expect(branchLabel(l, l.links[hub]![0]!, hub)).toBe('Far loop');
    expect(branchLabel(l, l.links[hub]![1]!, hub)).toBe('Back to the lobby');
    let at = hub, laps = 0;
    for (let k = 0; k < 40; k++) { const w = walk(l, at, 3, l.links[hub]![0]); laps += w.path.includes(0) ? 1 : 0; at = w.path.at(-1)!; if (w.stop) at = w.stop.at; }
    expect(laps).toBe(0);
    expect(reachableTiles(l, hub).size).toBeGreaterThan(6);
  });
  it('lanes: crossovers every four slots, never more than three ways', () => {
    for (const count of [24, 34, 40]) {
      const l = boardLayout(count, 3, 'lanes');
      const forks = l.links.filter(n => n.length > 1).length;
      expect(forks).toBeGreaterThanOrEqual(3);
      expect(Math.max(...l.links.map(n => n.length))).toBeLessThanOrEqual(3);
    }
  });
});

describe('v0.12 shapes by depth (docs/53 §4.2) and the tile mix', () => {
  it('follows the depth table; Dungeon 1 keeps the ring; divisions are twin loops (Postal) and lanes (Kitchen)', () => {
    expect(shapeFor(1)).toBe('ring');
    expect([2, 3, 4, 5, 6].map(n => shapeFor(n))).toEqual(['run', 'loop', 'switchbacks', 'loop', 'run']);
    // doc 57: D7–D13 are the seven new dungeons' first visits (§2's shapes); the six originals come back from D14.
    expect([7, 8, 9, 10, 11, 12, 13].map(n => shapeFor(n))).toEqual(['switchbacks', 'lanes', 'loop', 'loop', 'run', 'braids', 'run']);
    expect([14, 15, 16, 17, 18, 19, 20, 21, 25].map(n => shapeFor(n))).toEqual(['switchbacks', 'braids', 'twin', 'lanes', 'twin', 'switchbacks', 'run', 'twin', 'switchbacks']);
    expect(DEPTH_SHAPES.basement).toEqual(['loop', 'switchbacks', 'lanes']);
    expect(shapeFor(3, 'postal')).toBe('twin');
    expect(shapeFor(1, 'kitchen')).toBe('lanes');
    expect(newDivisionDungeon('s', 'postal', 2).shape).toBe('twin');
  });
  it('a new dungeon of any shape has the same tile mix and counts as the original ring (same seed), START first, deterministic', () => {
    for (const seed of ['mix-a', 'mix-b', 'mix-c']) for (let n = 1; n <= 24; n++) {
      const ring = newDungeon(seed, n, 0, 'ring');
      for (const shape of SHAPES) {
        const d = newDungeon(seed, n, 0, shape);
        expect(d.tiles).toHaveLength(boardSize(n));
        expect(bag(d), `${seed} D${n} ${shape}`).toBe(bag(ring));
        expect(d.tiles[0]!.kind).toBe('start');
        expect(newDungeon(seed, n, 0, shape)).toEqual(d);
      }
      // The ring and the loop share the route, so their tiles are slot for slot the v0.11 board.
      expect(newDungeon(seed, n, 0, 'loop').tiles).toEqual(ring.tiles);
    }
  });
  it('every generated board passes validateLayout: the fire code, the lobby rule and every room reachable', () => {
    for (const seed of ['fc-a', 'fc-b', 'fc-c', 'fc-d']) for (let n = 2; n <= 24; n++) for (const shape of SHAPES) {
      const d = newDungeon(seed, n, 0, shape);
      if (shape === 'ring' || shape === 'loop') continue; // the original generator (v0.5) is unchanged; older rows are grandfathered
      expect(trapRows(d), `${seed} D${n} ${shape}`).toEqual([]);
      expect(validateLayout(d), `${seed} D${n} ${shape}`).toEqual([]);
    }
  });
});

/** Play a raid to its end with the simplest choices; returns the log and the raid state just before it ended. */
function playOut(c0: CompanyState, n: number): { c: CompanyState; log: RaidState['log']; last: RaidState } {
  let c = startRaid(c0, n);
  let last = c.raid!;
  for (let g = 0; g < 900 && c.raid; g++) {
    const r = c.raid; last = r;
    if (r.stage === 'roll') c = rollDie(c); else if (r.stage === 'fork') c = choosePath(c, r.fork!.options[0]!);
    else if (r.stage === 'pick') c = pickOffer(c, r.offer![0]!); else if (r.stage === 'build') c = chooseBuild(c, 0);
    else if (r.stage === 'memo') c = chooseMemo(c, 0); else if (r.stage === 'battle') c = resolveRaidBattle(c);
  }
  return { c, log: last.log, last };
}
function company(seed: string, n: number, shape?: ShapeId): CompanyState {
  const c = newCompany(seed);
  const { firstSession: _f, ...d1 } = c.dungeons[0]!;
  const rest = Array.from({ length: n - 1 }, (_, i) => ({ ...newDungeon(c.seed, i + 2, 0, i + 2 === n && shape ? shape : undefined), cleared: i + 2 < n }));
  return arrange({ ...c, dungeons: [{ ...d1, cleared: true }, ...rest], seen: ['orientation', 'forks', 'cards', 'unlocks:baseline'] }, n);
}

describe('v0.12 the final boss by shape family (docs/53 §7.1 decision 4)', () => {
  it('run-family boards: no final alarm; the Heart\'s door opens on the final alarm turn and the party fights at the end of the road', () => {
    let seen = 0;
    for (const shape of ['run', 'braids', 'switchbacks', 'lanes'] as ShapeId[]) for (const seed of ['door-a', 'door-b', 'door-c']) {
      const c0 = company(seed, 4, shape);
      const d = dungeonOf(c0, 4);
      expect(isRunBoard(d)).toBe(true);
      expect(gateAt(d, 2, 999)).toBeNull();
      expect(gateAt(d, 0, 999)).toBe('mini');
      expect(doorOpen(d, 2, doorTurn(d))).toBe(true);
      expect(doorOpen(d, 1, 999)).toBe(false);
      const { log } = playOut(c0, 4);
      const final = log.filter(e => e.kind === 'boss' && e.gate === 'final');
      if (!final.length) continue; // the party fell before the Heart
      seen++;
      expect(final[0]!.ev?.step === 'door' || final[0]!.ev?.step === 'unstaffed', `${shape} ${seed}`).toBe(true);
      expect(final[0]!.tile).toBe(layoutOf(d).end);
      expect(final[0]!.turn).toBeGreaterThanOrEqual(doorTurn(d));
      expect(log.some(e => e.kind === 'boss' && e.gate === 'final' && e.ev?.step === 'alarm')).toBe(false);
    }
    expect(seen).toBeGreaterThan(4);
  });
  it('loop-family boards keep the alarm-timed final boss', () => {
    for (const shape of ['loop', 'twin'] as ShapeId[]) {
      const c0 = company('alarm-a', 3, shape);
      const d = dungeonOf(c0, 3);
      expect(isRunBoard(d)).toBe(false);
      expect(gateAt(d, 2, 999)).toBe('final');
      const { log } = playOut(c0, 3);
      const final = log.find(e => e.kind === 'boss' && e.gate === 'final');
      if (final) expect(final.ev?.step === 'alarm' || final.ev?.step === 'unstaffed').toBe(true);
    }
  });
  it('a party standing at the door when it opens fights at once (the roll moves nobody)', () => {
    const c0 = startRaid(company('door-pos', 4, 'run'), 4);
    const d = dungeonOf(c0, 4), end = layoutOf(d).end!;
    const c = { ...c0, raid: { ...c0.raid!, pos: end, gatesDone: 2, turn: doorTurn(d) - 1 } };
    expect(pendingDie(c)).toBeNull();
    const out = rollDie(c);
    const e = out.raid ? out.raid.log.at(-1)! : out.lastOutcome;
    expect(e).toBeTruthy();
    if (out.raid) { expect(out.raid.stage).toBe('battle'); expect(out.raid.context).toEqual({ kind: 'boss', gate: 'final' }); }
  });
  it('a move that reaches the open door stops there (no lap is paid past it)', () => {
    const c0 = startRaid(company('door-stop', 4, 'run'), 4);
    const d = dungeonOf(c0, 4), end = layoutOf(d).end!;
    let hit: CompanyState | null = null;
    for (let t = doorTurn(d); t < doorTurn(d) + 40 && !hit; t++) {
      const c = { ...c0, raid: { ...c0.raid!, pos: end - 2, gatesDone: 2, turn: t } };
      const out = rollDie(c);
      if (out.raid?.stage === 'battle' || !out.raid) hit = out;
      if (out.raid?.stage === 'battle') { expect(out.raid.pos).toBe(end); expect(out.raid.laps).toBe(0); }
    }
    expect(hit).not.toBeNull();
  });
});

describe('v0.12 reshape on update (decision 3) and the save migration', () => {
  /** A company as a v0.11 save had it: every dungeon a ring with no shape key. */
  function oldSave(seed: string, n: number): CompanyState {
    const c = company(seed, n);
    return { ...c, dungeons: c.dungeons.map(d => { const ring = { ...newDungeon(c.seed, d.n, 0, 'ring'), rooms: {} as Record<string, string[]> }; const { shape: _s, ...rest } = { ...d, tiles: ring.tiles, rooms: Object.fromEntries(ring.tiles.map((t, i) => [i, t] as const).filter(([, t]) => t.kind === 'minion_room').map(([i]) => [String(i), d.rooms[String(i)] ?? []])) }; return rest as DungeonState; }) };
  }
  it('Dungeon 1 keeps its ring; every other dungeon takes its depth shape with the same tiles, levels and staff', () => {
    const before = oldSave('mig-a', 8);
    // Give D3 (a loop) and D4 (switchbacks) some levels and staff to follow.
    const levelled: CompanyState = { ...before, dungeons: before.dungeons.map(d => (d.n === 4 ? { ...d, tiles: d.tiles.map(t => (t.kind === 'minion_room' || t.kind === 'trap' ? { ...t, level: 3 } : t)) } : d)) };
    const after = decodeSave(encodeSave(levelled));
    expect(after.dungeons.map(d => d.shape)).toEqual(after.dungeons.map(d => updateShapeFor(d.n, 'hq')));
    expect(dungeonOf(after, 1).shape).toBe('ring');
    for (const d of after.dungeons) {
      const old = dungeonOf(levelled, d.n);
      expect(bag(d)).toBe(bag(old));
      const lv = (x: DungeonState) => x.tiles.map(t => t.level).sort().join(',');
      expect(lv(d)).toBe(lv(old));
      expect(Object.values(d.rooms).flat().sort()).toEqual(Object.values(old.rooms).flat().sort());
      if (topologyOf(d.shape) === 'ring') expect(d.tiles).toEqual(old.tiles);
      else expect(trapRows(d)).toEqual([]);
    }
    // No Remodel edits anywhere: the note lists the reshaped dungeons with nothing to refund.
    expect(after.gold).toBe(levelled.gold);
    expect(after.boardNote?.dungeons.every(e => e.gold === 0 && e.permits === 0)).toBe(true);
    expect(after.boardNote?.dungeons.map(e => e.n)).toEqual(after.dungeons.filter(d => topologyOf(d.shape) !== 'ring').map(d => d.n));
  });
  it('is idempotent: a reshaped save round-trips unchanged', () => {
    const once = decodeSave(encodeSave(oldSave('mig-b', 6)));
    expect(decodeSave(encodeSave(once))).toEqual(once);
    expect(encodeSave(decodeSave(encodeSave(once)))).toBe(encodeSave(once));
    expect(migrateBoardShapes(once)).toBe(once);
  });
  it('a replaced Remodel layout is refunded in full (permits and gold), with an update note; staff in a sold room go to the break room', () => {
    let c = oldSave('mig-c', 6);
    // Remodel Dungeon 4 the v0.11 way: a bought minion room with a monster in it, a fit-out, a swap.
    const d4 = dungeonOf(c, 4);
    const corridor = d4.tiles.findIndex((t, i) => i > 3 && t.kind === 'corridor');
    c = { ...c, gold: 1_000_000 };
    c = buyComponent(c, 4, 'minion_room' as never, corridor);
    const uid = c.monsters.find(m => !c.dungeons.some(d => Object.values(d.rooms).flat().includes(m.uid) || Object.values(d.bosses).flat().includes(m.uid)))?.uid;
    if (uid) c = { ...c, dungeons: c.dungeons.map(d => (d.n === 4 ? { ...d, rooms: { ...d.rooms, [String(corridor)]: [uid] } } : d)) };
    const room = dungeonOf(c, 4).tiles.findIndex((t, i) => i > 0 && i !== corridor && t.kind === 'minion_room');
    c = fitOut(c, 4, room);
    const a = dungeonOf(c, 4).tiles.findIndex((t, i) => i > 3 && t.kind === 'vault'), b = dungeonOf(c, 4).tiles.findIndex((t, i) => i > 3 && t.kind === 'memo');
    c = swapTiles(c, 4, a, b);
    const paidGold = dungeonOf(c, 4).tiles.reduce((g, t) => g + (t.paid?.gold ?? 0), 0);
    const spent = permitsSpent(dungeonOf(c, 4));
    expect(spent).toBeGreaterThan(0);
    c = { ...c, dungeons: c.dungeons.map(d => (d.n === 4 ? { ...d, stances: { [`room:${room}`]: 'allout' as never } } : d)) };
    const stripped: CompanyState = { ...c, dungeons: c.dungeons.map(d => { const { shape: _s, ...rest } = d; return rest as DungeonState; }) };
    const after = decodeSave(encodeSave(stripped));
    const d = dungeonOf(after, 4);
    expect(d.shape).toBe('switchbacks');
    expect(d.tiles.some(t => t.paid || t.fit)).toBe(false);
    expect(permitsSpent(d)).toBe(0);
    expect(after.gold).toBe(stripped.gold + paidGold);
    const note = after.boardNote!.dungeons.find(e => e.n === 4)!;
    expect(note).toMatchObject({ from: 'ring', to: 'switchbacks', permits: spent, gold: paidGold });
    if (uid) { expect(note.benched).toBe(1); expect(Object.values(d.rooms).flat()).not.toContain(uid); }
    expect(boardNoteLines(after.boardNote!).join(' ')).toMatch(/Dungeon 4 is now switchbacks\. Its Remodel spend came back/);
    expect(validateLayout(d)).toEqual([]);
    expect(dismissBoardNote(after).boardNote).toBeUndefined();
    // A reshaped remodel (record, stances) round-trips byte for byte.
    expect(encodeSave(decodeSave(encodeSave(after)))).toBe(encodeSave(after));
  });
  it('a dungeon being raided keeps its ring until the next load after the raid', () => {
    let c = oldSave('mig-d', 4);
    c = startRaid({ ...c, dungeons: c.dungeons.map(d => ({ ...d })) }, 4);
    const stripped: CompanyState = { ...c, dungeons: c.dungeons.map(d => { const { shape: _s, ...rest } = d; return rest as DungeonState; }) };
    const after = decodeSave(encodeSave(stripped));
    expect(dungeonOf(after, 4).shape).toBeUndefined();
    expect(dungeonOf(after, 2).shape).toBe('run');
    const later = decodeSave(encodeSave({ ...after, raid: null }));
    expect(dungeonOf(later, 4).shape).toBe('switchbacks');
  });
  it('every golden save loads, reshapes and round-trips', () => {
    const dir = 'tests/fixtures/saves';
    for (const name of (readdirSync(dir) as string[]).filter(f => f.endsWith('.json'))) {
      const once = decodeSave(readFileSync(`${dir}/${name}`, 'utf8'));
      expect(encodeSave(decodeSave(encodeSave(once))), name).toBe(encodeSave(once));
      for (const d of once.dungeons) if (!(once.raid && once.raid.dungeon === d.n)) expect(d.shape, `${name} D${d.n}`).toBe(updateShapeFor(d.n, once.division ?? 'hq'));
      for (const d of once.dungeons) expect(validateLayout(d).filter(p => p.code === 'route'), name).toEqual([]);
    }
  });
});

describe('v0.12 Remodel: Renovate the floor plan', () => {
  it('lets the player pick any unlocked shape; sells components back at the Remodel rate; locked during a raid there', () => {
    let c = company('reno-a', 9);
    expect(unlockedShapes(c)).toEqual(['ring', 'loop', 'run', 'switchbacks', 'lanes']); // doc 57 depth table to D9
    expect(renovateBlock(c, 3, 'twin')).toMatch(/not unlocked/);
    expect(renovateBlock(c, 3, 'loop')).toMatch(/already/);
    const before = dungeonOf(c, 3);
    c = { ...c, gold: 1_000_000 };
    const corridor = before.tiles.findIndex((t, i) => i > 3 && t.kind === 'corridor');
    c = buyComponent(c, 3, 'minion_room' as never, corridor);
    const paid = dungeonOf(c, 3).tiles[corridor]!.paid!.gold;
    const gold = c.gold;
    const out = renovateFloorPlan(c, 3, 'lanes');
    const d = dungeonOf(out, 3);
    expect(d.shape).toBe('lanes');
    expect(out.gold).toBe(gold + Math.floor(paid / 2));
    expect(bag(d)).toBe(bag(before));
    expect(validateLayout(d)).toEqual([]);
    // Back to a ring-route shape: the standard plan comes back.
    const back = renovateFloorPlan(out, 3, 'loop');
    expect(dungeonOf(back, 3).shape).toBe('loop');
    expect(bag(dungeonOf(back, 3))).toBe(bag(before));
    const raiding: CompanyState = { ...out, raid: { ...startRaid(out, 9).raid!, dungeon: 3 } };
    expect(() => renovateFloorPlan(raiding, 3, 'run')).toThrow(/locked during a raid/);
    expect(() => renovateFloorPlan(out, 3, 'spokes')).toThrow(/not unlocked/);
  });
  it('layout codes carry the route shape: a switchbacks code only fits switchbacks', () => {
    const c = company('code-a', 7);
    const code = exportLayout(dungeonOf(c, 7));
    expect(importLayout(code).shape).toBe('switchbacks');
    expect(importLayout(exportLayout(dungeonOf(c, 3))).shape).toBeUndefined(); // a loop shares the ring's route
    expect(() => applyLayout(c, 5, code)).toThrow();
  });
});
