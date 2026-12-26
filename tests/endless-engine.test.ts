// E2 · the Endless Dungeon engine, phase 1 (doc 71, doc 78 E2): the 50-board × 10-layout catalogue, the slice and its
// gate, the builder on the Remodel engine, the crew lock with its 8-hour notice, tickets, and the save repair.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { checkLayout } from '../src/v04/engine/board';
import { postOf, station, stationedIn } from '../src/v04/engine/dungeon';
import { permitAllowance, permitsLeft, validateLayout } from '../src/v04/engine/franchise';
import { setFeature } from '../src/v04/engine/features';
const resetFeatures = () => setFeature('endless', null);
import { deepestCleared } from '../src/v04/engine/projects';
import {
  BOARDS, ENDLESS, LAYOUTS, catalogueLayout, boardsEarned, chooseBoard, choosePreview, earnedBoards, endlessCrew, endlessDungeon, endlessHolds, endlessOpen,
  endlessPostOf, endlessPreview, endlessRemodel, endlessUpgrade, endlessUpgradeCost, giveNotice, maxSizeFor, mirrorLayout, openEndless, postBlock, postToEndless,
  repairEndless, settleNotices, spendTicket, standardBoard, ticketsNow, tierOf, withdrawNotice, buildLocked, emptyBank, endlessCode,
} from '../src/v04/engine/endless';

const HOUR = 3_600_000;
const T0 = 1_000 * HOUR;
const load = (name: string): CompanyState => { const c = decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8')); return { ...c, raid: null, lastOutcome: null }; };
/** The 8 h golden company (D1–D5 cleared), opened at T0. */
const opened = (now = T0) => openEndless(load('8h'), now);
const bench = (c: CompanyState) => c.monsters.filter(m => !postOf(c, m.uid) && !endlessHolds(c, m.uid)).map(m => m.uid);
const firstRoom = (c: CompanyState) => Number(Object.keys(endlessDungeon(c)!.rooms)[0]);

beforeEach(() => setFeature('endless', true));
afterEach(() => resetFeatures());

describe('the catalogue: 50 boards × 10 layouts', () => {
  it('50 boards with unique ids: 36 HQ biome boards, 4 Basement, 3 Postal, 3 Kitchen, 4 spokes showcases', () => {
    expect(BOARDS).toHaveLength(50);
    expect(new Set(BOARDS.map(b => b.id)).size).toBe(50);
    const count = (g: string) => BOARDS.filter(b => b.group === g).length;
    expect([count('hq'), count('basement'), count('postal'), count('kitchen'), count('spokes')]).toEqual([36, 4, 3, 3, 4]);
  });
  it('10 layouts a board (5 sizes × mirror); all 500 floor plans pass checkLayout', () => {
    expect(LAYOUTS).toHaveLength(10);
    for (const b of BOARDS) for (const l of LAYOUTS) {
      const layout = catalogueLayout(b.id, l.id);
      expect(checkLayout(layout, l.size), `${b.id} ${l.id}`).toEqual([]);
      expect(layout.shape).toBe(b.shape);
    }
  });
  it('the mirror flips the drawing only: the route graph is the same', () => {
    const plain = catalogueLayout('crypt:run', '32'), flip = catalogueLayout('crypt:run', '32m');
    expect(flip.links).toEqual(plain.links);
    flip.pos.forEach((p, i) => { expect(p.x).toBeCloseTo(1 - plain.pos[i]!.x); expect(p.y).toBe(plain.pos[i]!.y); });
    mirrorLayout(mirrorLayout(plain)).pos.forEach((p, i) => expect(p.x).toBeCloseTo(plain.pos[i]!.x));
  });
  it('every board’s standard kit is a legal floor plan at every size (Remodel rules and the fire code)', () => {
    for (const b of BOARDS) for (const size of [24, 28, 32, 36, 40] as const) {
      const d = standardBoard('cat', b.id, `${size}`, 5);
      expect(d.tiles).toHaveLength(size);
      expect(validateLayout(d), `${b.id} ${size}`).toEqual([]);
    }
  });
  it('boards are earned by playing: the ring and loop at the open, biomes by their visits, milestone boards by the best floor', () => {
    const early = boardsEarned({ cleared: 3, bestFloor: 0 }).map(b => b.id);
    expect(early).toEqual(['basement:ring', 'basement:loop', 'crypt:run', 'vault:loop']);
    expect(boardsEarned({ cleared: 13, bestFloor: 0 })).toHaveLength(2 + 12);
    expect(boardsEarned({ cleared: 39, bestFloor: 0 })).toHaveLength(40);
    expect(boardsEarned({ cleared: 39, bestFloor: 100 })).toHaveLength(50);
    expect(boardsEarned({ cleared: 3, bestFloor: 10 }).map(b => b.id)).toContain('postal:twin');
  });
  it('sizes open with the tier: 28 at D3, 40 at D9', () => {
    expect(maxSizeFor(3)).toBe(28);
    expect(maxSizeFor(5)).toBe(32);
    expect(maxSizeFor(9)).toBe(40);
    expect(maxSizeFor(60)).toBe(40);
  });
});

describe('the gate and the slice', () => {
  it('behind the switch: off, nothing opens; on, it opens at the Dungeon 3 clear', () => {
    resetFeatures();
    expect(endlessOpen(load('8h'))).toBe(false);
    setFeature('endless', true);
    expect(endlessOpen(newCompany('e-new'))).toBe(false);
    expect(() => openEndless(newCompany('e-new'), T0)).toThrow(/Dungeon 3 clear/);
    expect(endlessOpen(load('3h'))).toBe(deepestCleared(load('3h')) >= 3);
    expect(endlessOpen(load('8h'))).toBe(true);
  });
  it('golden saves load unchanged: no slice until the player opens it', () => {
    for (const name of ['fresh', '0.5h', '1h', '3h', '8h', '20h', 'v022-40h']) {
      const c = load(name);
      expect(c.endless).toBeUndefined();
      expect(repairEndless(c)).toBe(c);
    }
  });
  it('opening: the original ring at 24 tiles, no crew, one ticket, the tier is the deepest clear', () => {
    const c = opened();
    expect(c.endless).toMatchObject({ board: 'basement:ring', layout: '24', best: 0, notice: {}, tickets: { count: 1 } });
    expect(endlessDungeon(c)!.n).toBe(tierOf(c));
    expect(endlessCrew(c)).toEqual([]);
    expect(earnedBoards(c)).toEqual(c.endless!.earned);
    expect(openEndless(c, T0 + HOUR)).toBe(c); // idempotent
  });
  it('the floor plan lives in the slice: main dungeons are not touched by opening or editing', () => {
    const base = load('8h');
    const c = opened();
    expect(c.dungeons).toEqual(base.dungeons);
    expect(c.dungeons.some(d => d === endlessDungeon(c))).toBe(false);
  });
});

describe('the builder: the Remodel engine on the Endless floor plan', () => {
  it('permits are the tier’s allowance (+1 per 25 best floors, at most +4)', () => {
    const c = opened();
    const p = endlessPreview(c, []);
    expect(p.allowance).toBe(permitAllowance(tierOf(c)));
    const best = { ...c, endless: { ...c.endless!, best: 60 } };
    expect(endlessPreview(best, []).allowance).toBe(permitAllowance(tierOf(c)) + 2);
    const most = { ...c, endless: { ...c.endless!, best: 200 } };
    expect(endlessPreview(most, []).allowance).toBe(permitAllowance(tierOf(c)) + 4);
  });
  it('buys a trap on a corridor with permits, then gold; the main dungeons and the raid never change', () => {
    const c = opened();
    const d = endlessDungeon(c)!;
    const slot = d.tiles.findIndex((t, i) => i > 2 && t.kind === 'corridor' && endlessPreview(c, [{ op: 'buy', id: 'trap:spikes', slot: i }]).ok);
    expect(slot).toBeGreaterThan(0);
    const next = endlessRemodel(c, [{ op: 'buy', id: 'trap:spikes', slot }]);
    expect(endlessDungeon(next)!.tiles[slot]).toMatchObject({ kind: 'trap', trap: 'spikes' });
    expect(permitsLeft({ ...endlessDungeon(next)!, perks: [] })).toBeLessThan(permitsLeft({ ...d, perks: [] }));
    expect(next.dungeons).toBe(c.dungeons);
    expect(next.raid).toBe(c.raid);
    expect(next.endless!.dungeon.perks).toBeUndefined(); // the shim's permit perks are never stored
  });
  it('the fire code and the lobby rule refuse as in Remodel', () => {
    const c = opened();
    const d = endlessDungeon(c)!;
    const lobby = endlessPreview(c, [{ op: 'swap', a: 1, b: d.tiles.findIndex(t => t.kind === 'campfire') }]);
    expect(lobby.ok).toBe(false);
    expect(() => endlessRemodel(c, [{ op: 'swap', a: 1, b: d.tiles.findIndex(t => t.kind === 'campfire') }])).toThrow();
  });
  it('gold upgrades of a room cost today’s price at the tier', () => {
    const c = { ...opened(), gold: 1e12 };
    const i = firstRoom(c);
    const cost = endlessUpgradeCost(c, i);
    const next = endlessUpgrade(c, i);
    expect(next.gold).toBe(c.gold - cost);
    expect(endlessDungeon(next)!.tiles[i]!.level).toBe(2);
  });
  it('the layout code carries the board and layout ids', () => {
    expect(endlessCode(opened())).toMatchObject({ board: 'basement:ring', layout: '24', code: expect.stringMatching(/^DA8-/) });
  });
  it('choosing a board resets to its standard kit; refunds, and the crew stays held', () => {
    let c = { ...opened(), gold: 1e9 };
    const [a, b] = bench(c);
    c = postToEndless(c, a!, { kind: 'room', tile: firstRoom(c) });
    c = postToEndless(c, b!, { kind: 'boss', gate: 'final' });
    const preview = choosePreview(c, 'crypt:run', '28m');
    expect(preview.resets).toBe(true);
    const next = chooseBoard(c, 'crypt:run', '28m');
    expect(next.endless).toMatchObject({ board: 'crypt:run', layout: '28m' });
    expect(endlessDungeon(next)!.tiles).toHaveLength(28);
    expect(endlessHolds(next, a!)).toBe(true);
    expect(endlessHolds(next, b!)).toBe(true);
    expect(endlessDungeon(next)!.bosses.final).toEqual([b]);
    expect(() => chooseBoard(c, 'kitchen:run', '24')).toThrow(/earned/);
    expect(() => chooseBoard(c, 'basement:loop', '40')).toThrow(/deeper clear/);
  });
});

describe('the crew lock: monsters posted here work only here', () => {
  it('moving in is instant, from the bench or from a main post; the main post loses it', () => {
    let c = opened();
    const fromMain = stationedIn(c.dungeons.find(d => stationedIn(d).length)!)[0]!;
    c = postToEndless(c, fromMain, { kind: 'boss', gate: 'mini' });
    expect(postOf(c, fromMain)).toBeNull();
    expect(endlessPostOf(c, fromMain)).toEqual({ kind: 'boss', gate: 'mini' });
    expect(endlessCrew(c)).toEqual([fromMain]);
  });
  it('a held monster can’t be stationed in a main dungeon', () => {
    let c = opened();
    const uid = bench(c)[0]!;
    c = postToEndless(c, uid, { kind: 'boss', gate: 'mid' });
    const n = c.dungeons[0]!.n;
    expect(() => station(c, n, { kind: 'boss', gate: 'mini' }, [uid])).toThrow(/Endless Dungeon/);
  });
  it('temps, unknown monsters and full desks are refused', () => {
    const c = opened();
    expect(postBlock(c, 'temp:1:boss:mini:0', { kind: 'boss', gate: 'mini' })).toMatch(/Temps/);
    expect(postBlock(c, 'nobody', { kind: 'boss', gate: 'mini' })).toMatch(/Unknown/);
    let full = c;
    const free = bench(c);
    const room = firstRoom(c);
    full = postToEndless(full, free[0]!, { kind: 'room', tile: room });
    expect(postBlock(full, free[1]!, { kind: 'room', tile: room })).toMatch(/taken/);
  });
  it('the first day is free set-up: notice releases at once', () => {
    let c = opened();
    const uid = bench(c)[0]!;
    c = postToEndless(c, uid, { kind: 'boss', gate: 'final' });
    const out = giveNotice(c, uid, T0 + HOUR);
    expect(endlessHolds(out, uid)).toBe(false);
  });
  it('after it: an 8-hour notice; the monster keeps its desk and works until it ends; a clock wound back releases nobody', () => {
    let c = opened();
    const uid = bench(c)[0]!;
    c = postToEndless(c, uid, { kind: 'boss', gate: 'final' });
    const now = T0 + 30 * HOUR;
    c = giveNotice(c, uid, now);
    expect(c.endless!.notice[uid]).toBe(now + ENDLESS.noticeMs);
    expect(endlessCrew(c)).toContain(uid);
    expect(() => station(c, c.dungeons[0]!.n, { kind: 'boss', gate: 'mini' }, [uid])).toThrow();
    expect(settleNotices(c, now + 7 * HOUR)).toBe(c);
    expect(settleNotices(c, now - 100 * HOUR)).toBe(c);
    const done = settleNotices(c, now + 8 * HOUR);
    expect(endlessHolds(done, uid)).toBe(false);
    expect(done.endless!.notice).toEqual({});
    expect(withdrawNotice(c, uid).endless!.notice).toEqual({});
  });
  it('a Remodel that removes a staffed room sends its staff to the break room, still held', () => {
    let c = { ...opened(), gold: 1e9 };
    const uid = bench(c)[0]!;
    const room = firstRoom(c);
    c = postToEndless(c, uid, { kind: 'room', tile: room });
    const ok = endlessPreview(c, [{ op: 'remove', slot: room }]);
    expect(ok.reason).toBeNull();
    const next = endlessRemodel(c, [{ op: 'remove', slot: room }]);
    expect(endlessPostOf(next, uid)).toBe('spare');
    expect(endlessHolds(next, uid)).toBe(true);
    expect(endlessCrew(next)).not.toContain(uid);
  });
  it('the builder and the desks lock during a shift; notice can still be given', () => {
    let c = opened();
    const uid = bench(c)[0]!;
    c = postToEndless(c, uid, { kind: 'boss', gate: 'final' });
    const shift = { ...c, endless: { ...c.endless!, run: { run: 1, seed: 's', tier: 5, floor: 1, crew: [uid], crewHp: {}, bank: emptyBank() } } };
    expect(buildLocked(shift)).toMatch(/Overtime shift/);
    expect(postBlock(shift, bench(shift)[0]!, { kind: 'boss', gate: 'mini' })).toMatch(/Overtime shift/);
    expect(() => endlessRemodel(shift, [])).toThrow(/Overtime shift/);
    const noticed = giveNotice(shift, uid, T0 + HOUR); // in the free day, but a shift is on: a real notice
    expect(noticed.endless!.notice[uid]).toBeGreaterThan(0);
    expect(settleNotices({ ...noticed }, T0 + 100 * HOUR)).toEqual(noticed);
  });
  it('with the switch off nothing is held', () => {
    let c = opened();
    const uid = bench(c)[0]!;
    c = postToEndless(c, uid, { kind: 'boss', gate: 'final' });
    resetFeatures();
    expect(endlessHolds(c, uid)).toBe(false);
  });
});

describe('tickets: 3 at most, one every 8 h', () => {
  it('start with one, refill every 8 h to 3, never more; a clock wound back adds nothing', () => {
    let c = opened();
    expect(ticketsNow(c, T0).count).toBe(1);
    c = spendTicket(c, T0);
    expect(ticketsNow(c, T0).count).toBe(0);
    expect(() => spendTicket(c, T0 + HOUR)).toThrow(/next one comes in 7 h/);
    expect(ticketsNow(c, T0 + 8 * HOUR).count).toBe(1);
    expect(ticketsNow(c, T0 + 100 * HOUR).count).toBe(3);
    expect(ticketsNow(c, T0 - 50 * HOUR).count).toBe(0);
  });
});

describe('save repair', () => {
  it('a sound slice round-trips; junk is fixed, never thrown', () => {
    let c = opened();
    const uid = bench(c)[0]!;
    c = postToEndless(c, uid, { kind: 'boss', gate: 'final' });
    expect(repairEndless(c).endless).toEqual(c.endless);
    const junk = { ...c, endless: { ...c.endless!, board: 'nope', layout: 99, tickets: { count: 9, at: -5 }, best: 1e9, notice: { ghost: 5 } } } as unknown as CompanyState;
    const fixed = repairEndless(junk).endless!;
    expect(fixed).toMatchObject({ board: 'basement:ring', layout: '24', tickets: { count: 3, at: 0 }, best: 200, notice: {} });
    expect(endlessHolds({ ...c, endless: fixed }, uid)).toBe(true); // nobody skips a notice through a broken save
    expect(repairEndless({ ...c, endless: 'x' } as unknown as CompanyState).endless).toBeUndefined();
  });
  it('a monster posted both here and in a main dungeon stays in the main dungeon', () => {
    const c = opened();
    const main = stationedIn(c.dungeons.find(d => stationedIn(d).length)!)[0]!;
    const both = { ...c, endless: { ...c.endless!, dungeon: { ...c.endless!.dungeon, bosses: { mini: [main], mid: [], final: [] } } } };
    const fixed = repairEndless(both);
    expect(endlessHolds(fixed, main)).toBe(false);
    expect(postOf(fixed, main)).not.toBeNull();
  });
  it('unknown monsters leave; a monster on two desks keeps the first', () => {
    const c = opened();
    const uid = bench(c)[0]!;
    const twice = { ...c, endless: { ...c.endless!, dungeon: { ...c.endless!.dungeon, bosses: { mini: [uid, 'ghost'], mid: [uid], final: [] } } } };
    expect(endlessDungeon(repairEndless(twice))!.bosses).toEqual({ mini: [uid], mid: [], final: [] });
  });
});
