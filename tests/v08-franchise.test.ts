import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { layoutOf, newDungeon, pendingIncome, station, type BoardTile, type DungeonState } from '../src/v04/engine/dungeon';
import { boardLayout, walk } from '../src/v04/engine/board';
import { chooseBuild, chooseMemo, choosePath, finishRaid, nextDie, pickOffer, resolveRaidBattle, rollDie, startRaid } from '../src/v04/engine/raid';
import { trapDamagePct } from '../src/v04/engine/data05';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { tileText } from '../src/v04/engine/content05';
import { newDivisionDungeon } from '../src/v04/engine/divisions';
import {
  COMPONENTS, FRANCHISE, SYNERGIES, SYNERGY_IDS, SYNERGY_TUNING, applyLayout, buyComponent, componentPrice, exportLayout, fitOut, franchiseFee, goldPerPermit,
  importLayout, isStandard, layoutString, permitAllowance, permitsLeft, permitsSpent, placeTile, planLayout, removeTile, repairFranchise, resetLayout,
  swapTiles, synergiesOf, synergyIncomeMult, validateLayout, type SynergyId,
} from '../src/v04/engine/franchise';
import { FRANCHISE_TILE_IDS, type TileId, type TrapId } from '../src/v04/engine/types';

const D = 1;
const dungeon = (c: CompanyState) => c.dungeons[0]!;
const rich = (seed = 'fr'): CompanyState => ({ ...newCompany(seed), gold: 100_000 });
const T = (kind: TileId, extra: Partial<BoardTile> = {}): BoardTile => ({ kind, level: 1, ...(kind === 'trap' ? { trap: 'spikes' as TrapId } : {}), ...extra });
/**
 * Test board for dungeon 1 (24 slots: ring 0-17, chords 18-20 (2→13) and 21-23 (4→11)): START, the standard minimums
 * parked far from the test slots, everything else an empty corridor, then `spec`. Bypasses validation on purpose.
 */
function board(c: CompanyState, spec: Record<number, BoardTile>): CompanyState {
  const d = dungeon(c);
  const parked: Record<number, BoardTile> = { 5: T('campfire'), 6: T('campfire'), 7: T('shrine'), 8: T('shrine'), 9: T('vault'), 19: T('card_shrine'), 21: T('minion_room'), 22: T('minion_room'), 23: T('minion_room') };
  const all = { ...parked, ...spec };
  const tiles = d.tiles.map((t, i) => (i === 0 ? t : all[i] ?? T('corridor')));
  const rooms: Record<string, string[]> = {};
  tiles.forEach((t, i) => { if (t.kind === 'minion_room') rooms[String(i)] = []; });
  return { ...c, dungeons: [{ ...d, tiles, rooms, franchise: undefined }] };
}
/** Start a raid (the crew guards the final boss) and put the party where the next roll lands exactly on `target`. */
function aimAt(c0: CompanyState, target: number): CompanyState {
  const c = c0.raid ? c0 : startRaid(c0, D);
  const r = c.raid!, layout = layoutOf(dungeon(c)), die = nextDie(r);
  const from = layout.pos.findIndex((_, p) => { const w = walk(layout, p, die); return !w.stop && w.path.at(-1) === target && !w.path.includes(0); });
  if (from < 0) throw new Error('no start tile reaches the target');
  return { ...c, raid: { ...r, pos: from } };
}
const land = (c: CompanyState, target: number) => rollDie(aimAt(c, target));
const ids = (d: DungeonState) => synergiesOf(d).map(s => s.id).sort();

describe('v0.8 Franchise Builder: allowance and prices', () => {
  it('grants a permit allowance that grows with the dungeon and caps; extra permits cost gold', () => {
    expect(permitAllowance(1)).toBe(FRANCHISE.permitsBase);
    expect(permitAllowance(2)).toBe(FRANCHISE.permitsBase + FRANCHISE.permitsPerDungeon);
    expect(permitAllowance(500)).toBe(FRANCHISE.permitsMax);
    expect(goldPerPermit(1)).toBe(FRANCHISE.goldPerPermitBase);
    expect(goldPerPermit(3)).toBeGreaterThan(goldPerPermit(2));
    expect(franchiseFee(2)).toBe(0); // the clear is the fee until FRANCHISE.feePotPct is set
    expect(COMPONENTS.map(x => x.id)).toEqual(expect.arrayContaining(['trap:spikes', 'trap:net', 'minion_room', 'vault', 'break_room', 'records', 'furnace']));
  });
  it('a dungeon nobody edited has no franchise record and is the standard plan', () => {
    const d = dungeon(newCompany('fr'));
    expect(d.franchise).toBeUndefined();
    expect(isStandard(d)).toBe(true);
    expect(validateLayout(d)).toEqual([]);
    expect(permitsLeft(d)).toBe(permitAllowance(1));
  });
});

describe('placement and swaps', () => {
  it('swaps two tiles; staff, levels and purchases move with them; the starting plan is recorded', () => {
    let c = rich();
    const d0 = dungeon(c);
    const room = d0.tiles.findIndex(t => t.kind === 'minion_room');
    const other = d0.tiles.findIndex((t, i) => i > 3 && t.kind !== 'minion_room' && t.kind !== 'campfire' && t.kind !== 'shrine');
    c = station(c, D, { kind: 'room', tile: room }, [c.monsters[0]!.uid]);
    c = { ...c, dungeons: [{ ...dungeon(c), tiles: dungeon(c).tiles.map((t, i) => (i === room ? { ...t, level: 4 } : t)) }] };
    const next = swapTiles(c, D, room, other);
    const d = dungeon(next);
    expect(d.tiles[other]).toEqual({ ...d0.tiles[room], level: 4 });
    expect(d.tiles[room]).toEqual(d0.tiles[other]);
    expect(d.rooms[String(other)]).toEqual([c.monsters[0]!.uid]);
    expect(d.rooms[String(room)]).toBeUndefined();
    expect(d.franchise).toEqual({ v: 1, standard: layoutString(d0.tiles) });
    expect(isStandard(d)).toBe(false);
    expect(swapTiles(next, D, room, other).dungeons[0]!.tiles).toEqual(d0.tiles.map((t, i) => (i === room ? { ...t, level: 4 } : t)));
    expect(next.gold).toBe(c.gold); // free
  });
  it('START never moves; bad slots are refused', () => {
    const c = rich();
    expect(() => swapTiles(c, D, 0, 5)).toThrow(/START/);
    expect(() => swapTiles(c, D, 5, 99)).toThrow(/no slot 99/);
    expect(() => swapTiles(c, 7, 1, 2)).toThrow(/not open/);
  });
  it('placeTile moves a tile onto an empty corridor only', () => {
    const c = board(rich(), { 14: T('trap'), 15: T('vault') });
    const moved = placeTile(c, D, 14, 16);
    expect(dungeon(moved).tiles[16]!.kind).toBe('trap');
    expect(dungeon(moved).tiles[14]!.kind).toBe('corridor');
    expect(() => placeTile(c, D, 14, 15)).toThrow(/empty corridor/);
    expect(() => placeTile(c, D, 16, 17)).toThrow(/already an empty corridor/);
  });
});

describe('buying, fit-out and refunds', () => {
  it('pays from the allowance first, then gold, and refuses occupied slots or empty wallets', () => {
    let c = board(rich(), {});
    c = buyComponent(c, D, 'furnace', 14); // 3 of 5 permits
    expect(dungeon(c).tiles[14]).toEqual({ kind: 'furnace', level: 1, paid: { permits: 3, gold: 0 } });
    expect(permitsSpent(dungeon(c))).toBe(3);
    expect(c.gold).toBe(100_000);
    c = buyComponent(c, D, 'records', 15); // 2 permits left, 1 permit in gold
    expect(dungeon(c).tiles[15]!.paid).toEqual({ permits: 2, gold: goldPerPermit(1) });
    expect(c.gold).toBe(100_000 - goldPerPermit(1));
    expect(permitsLeft(dungeon(c))).toBe(0);
    expect(componentPrice(dungeon(c), 'trap:fire_jet')).toEqual({ permits: 0, gold: 2 * goldPerPermit(1) });
    c = buyComponent(c, D, 'trap:fire_jet', 16);
    expect(dungeon(c).tiles[16]).toMatchObject({ kind: 'trap', trap: 'fire_jet' });
    expect(() => buyComponent(c, D, 'memo', 14)).toThrow(/empty corridor/);
    expect(() => buyComponent({ ...c, gold: 0 }, D, 'memo', 17)).toThrow(/Not enough gold/);
    expect(() => buyComponent(c, D, 'dragon' as never, 17)).toThrow(/Unknown dungeon component/);
    const room = buyComponent(c, D, 'minion_room', 17);
    expect(dungeon(room).rooms['17']).toEqual([]);
  });
  it('removing a bought component refunds every permit and half the gold; standard tiles refund nothing', () => {
    let c = board(rich(), { 12: T('memo') });
    c = buyComponent(c, D, 'furnace', 14);
    c = buyComponent(c, D, 'furnace', 15); // 2 permits + 1 in gold
    const gold = c.gold;
    let r = removeTile(c, D, 15);
    expect(dungeon(r).tiles[15]).toEqual({ kind: 'corridor', level: 1 });
    expect(r.gold).toBe(gold + Math.floor(goldPerPermit(1) / 2));
    expect(permitsSpent(dungeon(r))).toBe(3);
    r = removeTile(r, D, 12); // the standard memo goes back to the supplier
    expect(r.gold).toBe(gold + Math.floor(goldPerPermit(1) / 2));
    expect(dungeon(r).tiles[12]!.kind).toBe('corridor');
    expect(() => removeTile(r, D, 12)).toThrow(/already an empty corridor/);
  });
  it('removing a staffed minion room takes its staff off shift', () => {
    let c = board(rich(), { 14: T('minion_room') });
    c = station(c, D, { kind: 'room', tile: 14 }, [c.monsters[0]!.uid]);
    const r = removeTile(c, D, 14);
    expect(dungeon(r).rooms['14']).toBeUndefined();
    expect(Object.values(dungeon(r).rooms).flat()).not.toContain(c.monsters[0]!.uid);
  });
  it('fit-out raises a room or trap a level per permit, up to the cap, and refunds with the tile', () => {
    let c = board(rich(), { 14: T('trap'), 15: T('vault') });
    for (let i = 0; i < FRANCHISE.fitCap; i++) c = fitOut(c, D, 14);
    expect(dungeon(c).tiles[14]).toMatchObject({ level: 1 + FRANCHISE.fitCap, fit: FRANCHISE.fitCap });
    expect(permitsSpent(dungeon(c))).toBe(FRANCHISE.fitCap * FRANCHISE.fitPermits);
    expect(() => fitOut(c, D, 14)).toThrow(/levels per tile/);
    expect(() => fitOut(c, D, 15)).toThrow(/Only minion rooms and traps/);
    expect(permitsSpent(dungeon(removeTile(c, D, 14)))).toBe(0);
  });
});

describe('validation', () => {
  it('generated boards (HQ and divisions) are valid', () => {
    for (let n = 1; n <= 9; n++) expect(validateLayout(newDungeon(`v${n}`, n)), `hq ${n}`).toEqual([]);
    expect(validateLayout(newDivisionDungeon('v', 'postal', 3))).toEqual([]);
    expect(validateLayout(newDivisionDungeon('v', 'kitchen', 4))).toEqual([]);
  });
  it('the fire code keeps campfires and shrines; minimum rooms, vaults and card shrines stay', () => {
    const c = rich();
    const d = dungeon(c);
    const at = (kind: TileId) => d.tiles.findIndex(t => t.kind === kind);
    expect(() => removeTile(c, D, at('campfire'))).toThrow(/fire code/);
    expect(() => removeTile(c, D, at('shrine'))).toThrow(/fire code/);
    let rooms = c;
    const roomSlots = d.tiles.map((t, i) => (t.kind === 'minion_room' ? i : -1)).filter(i => i >= 0);
    for (const slot of roomSlots.slice(0, roomSlots.length - FRANCHISE.minimum.minion_room!)) rooms = removeTile(rooms, D, slot);
    expect(() => removeTile(rooms, D, roomSlots.at(-1)!)).toThrow(/at least 3 minion rooms/);
    let vaults = c;
    vaults = removeTile(vaults, D, at('vault'));
    expect(() => removeTile(vaults, D, dungeon(vaults).tiles.findIndex(t => t.kind === 'vault'))).toThrow(/at least 1 vault/);
  });
  it('no campfire or shrine in the two slots after START', () => {
    const c = board(rich(), { 1: T('corridor'), 2: T('memo') });
    expect(() => swapTiles(c, D, 1, 5)).toThrow(/after START/);
    expect(() => swapTiles(c, D, 2, 7)).toThrow(/after START/);
    expect(validateLayout(dungeon(swapTiles(c, D, 3, 5)))).toEqual([]);
  });
  it('special rooms are capped per dungeon', () => {
    let c = board(rich(), {});
    c = buyComponent(c, D, 'furnace', 14);
    c = buyComponent(c, D, 'furnace', 15);
    expect(() => buyComponent(c, D, 'furnace', 16)).toThrow(/At most 2 Furnaces/);
  });
  it('reports unreachable slots and slots with no way back to START (the boss alarms could never be reached)', () => {
    const d = dungeon(rich());
    const good = boardLayout(24, 3);
    const cut = { ...good, links: good.links.map((next, i) => (i === 6 ? [] : next)) }; // slot 6 is a dead end
    const problems = validateLayout(d, cut);
    expect(problems.map(p => p.code)).toContain('route');
    expect(problems.find(p => /stranded/.test(p.message))!.slots).toContain(6);
    expect(problems.find(p => /never reach slot/.test(p.message))!.slots).toEqual(expect.arrayContaining([7, 8, 9, 10]));
    expect(validateLayout(d, good)).toEqual([]);
  });
  it('flags a wrong slot count, a moved START, unknown tiles and bought division tiles', () => {
    const d = { ...dungeon(rich()), franchise: { v: 1 as const, standard: layoutString(dungeon(rich()).tiles) } };
    expect(validateLayout({ ...d, tiles: d.tiles.slice(0, 20) }).map(p => p.code)).toContain('size');
    expect(validateLayout({ ...d, tiles: d.tiles.map((t, i) => (i === 0 ? T('corridor') : i === 5 ? T('start') : t)) }).map(p => p.code)).toContain('start');
    expect(validateLayout({ ...d, tiles: d.tiles.map((t, i) => (i === 5 ? T('dragon' as TileId) : t)) }).map(p => p.code)).toContain('tile');
    expect(validateLayout({ ...d, tiles: d.tiles.map((t, i) => (i === 5 ? T('grill') : t)) }).map(p => p.code)).toContain('division');
  });
  it('the floor plan is locked while that dungeon is raided', () => {
    const c = startRaid(rich(), D);
    expect(() => swapTiles(c, D, 3, 4)).toThrow(/locked during a raid/);
    expect(() => buyComponent(c, D, 'memo', 3)).toThrow(/locked during a raid/);
    expect(() => removeTile(c, D, 3)).toThrow(/locked during a raid/);
    expect(() => fitOut(c, D, 3)).toThrow(/locked during a raid/);
    expect(() => resetLayout(c, D)).toThrow(/locked during a raid/);
    expect(() => applyLayout(c, D, exportLayout(dungeon(c)))).toThrow(/locked during a raid/);
  });
});

describe('synergies', () => {
  it('every synergy has a name, rule and effect, and is detected on the route graph', () => {
    for (const id of SYNERGY_IDS) expect(SYNERGIES[id].name && SYNERGIES[id].rule && SYNERGIES[id].effect, id).toBeTruthy();
    const c = board(rich(), {
      12: T('trap'), 13: T('trap'),                       // chain reaction (13 is also the chord join from 20)
      14: T('minion_room'), 15: T('vault'),               // security detail; 14 also touches 13 (no synergy)
      16: T('campfire'), 17: T('minion_room'),            // warm shift x2 (16 touches 15 vault and 17 room)
    });
    const d = dungeon(c);
    expect(ids(d)).toEqual(['chain_reaction', 'security_detail', 'warm_shift']);
    expect(synergiesOf(d).find(s => s.id === 'chain_reaction')!.tiles).toEqual([12, 13]);
    expect(synergiesOf(d).find(s => s.id === 'security_detail')!.tiles).toEqual([14, 15]);
    // Direction matters for the vault: a room after it is not a guard.
    expect(ids(dungeon(board(rich(), { 14: T('vault'), 15: T('minion_room') })))).toEqual([]);
    const more = dungeon(board(rich(), { 10: T('furnace'), 11: T('trap'), 12: T('build'), 14: T('break_room'), 15: T('minion_room'), 16: T('records'), 17: T('card_shrine') }));
    expect(ids(more)).toEqual(['forge_heated', 'research_library', 'rested_staff']);
    expect(ids(dungeon(board(rich(), { 13: T('furnace'), 14: T('build') })))).toEqual(['foundry_floor']);
    expect(ids(dungeon(board(rich(), { 14: T('trap'), 15: T('shrine'), 16: T('trap') })))).toEqual(['rigged_shrine']);
  });
  // v0.10 R-025 (20261224-claude-v10-balance-001, MARCUS-15): +2% per DISTINCT kind of synergy (two chain pairs are one kind).
  it('supervisor income rises 2% per kind of synergy, capped', () => {
    const plain = dungeon(board(rich(), {}));
    const syn = dungeon(board(rich(), { 12: T('trap'), 13: T('trap'), 14: T('trap') }));
    const spread = board(rich(), { 12: T('trap'), 14: T('trap'), 16: T('trap') });
    expect(synergyIncomeMult(plain)).toBe(1);
    expect(synergyIncomeMult(syn)).toBeCloseTo(1 + FRANCHISE.incomePctPerSynergy / 100);
    const c = { ...board(rich(), { 12: T('trap'), 13: T('trap'), 14: T('trap') }), rank: 1 };
    const managed = (x: CompanyState) => ({ ...dungeon(x), manager: { level: 1 }, lastClaim: 0 });
    expect(synergiesOf(dungeon(spread))).toEqual([]);
    const base = pendingIncome(c, managed(spread), 3_600_000).gold;
    const boosted = pendingIncome(c, managed(c), 3_600_000).gold;
    expect(boosted).toBeGreaterThan(base);
    expect(Math.abs(boosted - base * (1 + FRANCHISE.incomePctPerSynergy / 100))).toBeLessThanOrEqual(1);
  });
});

describe('synergy effects in a raid', () => {
  const hpLoss = (before: CompanyState, after: CompanyState) => before.raid!.heroes.map((h, i) => h.hp - after.raid!.heroes[i]!.hp);
  const pctLoss = (c: CompanyState, pct: number) => c.raid!.heroes.map(h => (h.hp > 0 ? Math.min(h.hp, Math.max(1, Math.round(h.maxHp * pct / 100))) : 0));
  // v0.10 R-025: one neighbour (the strongest) fires (was every neighbour at 50%); v0.10.3 (docs/44 §5): at 50% (was 25%).
  it('chain reaction: the strongest neighbouring trap fires too at the chain percent, and the log says so', () => {
    const solo = aimAt(board(rich(), { 15: T('trap') }), 15);
    expect(hpLoss(solo, rollDie(solo))).toEqual(pctLoss(solo, trapDamagePct('spikes', 1)));
    const chain = aimAt(board(rich(), { 14: T('trap'), 15: T('trap'), 16: T('trap', { trap: 'fire_jet' }) }), 15);
    const after = rollDie(chain);
    const expected = trapDamagePct('spikes', 1) + SYNERGY_TUNING.chainPct / 100 * Math.max(trapDamagePct('spikes', 1), trapDamagePct('fire_jet', 1));
    expect(hpLoss(chain, after)).toEqual(pctLoss(chain, expected));
    expect(after.raid!.log.at(-1)!.text).toMatch(/Chain reaction: the trap next door fires too/);
  });
  it('forge-heated: a Furnace beside a trap adds 30% damage', () => {
    const c = aimAt(board(rich(), { 15: T('trap'), 16: T('furnace') }), 15);
    expect(hpLoss(c, rollDie(c))).toEqual(pctLoss(c, trapDamagePct('spikes', 1) * (1 + SYNERGY_TUNING.forgePct / 100)));
  });
  it('security detail: heroes who win steal half as much gold', () => {
    const theft = (spec: Record<number, BoardTile>) => {
      const c = startRaid({ ...board(rich(), spec), gold: 10_000 }, D);
      return finishRaid(c, false).lastOutcome!.stolenGold;
    };
    const open = theft({ 15: T('vault') }), guarded = theft({ 14: T('minion_room'), 15: T('vault') });
    expect(open).toBeGreaterThan(0);
    expect(guarded).toBe(Math.floor(open * SYNERGY_TUNING.theftMult));
  });
  it('rigged shrine: traps on both sides cancel the blessing', () => {
    const plain = rollDie(aimAt(board(rich(), { 15: T('shrine') }), 15)).raid!.buffs;
    expect(Object.values(plain).reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
    const rigged = rollDie(aimAt(board(rich(), { 14: T('trap'), 15: T('shrine'), 16: T('trap') }), 15));
    expect(rigged.raid!.buffs).toEqual({ attack: 0, defence: 0, speed: 0, luck: 0 });
    expect(rigged.raid!.log.at(-1)!.text).toMatch(/Rigged Shrine/);
  });
  it('research library: a Records Room beside a card shrine adds a card to the offer', () => {
    const plain = rollDie(aimAt(board(rich(), { 15: T('card_shrine') }), 15)).raid!;
    const library = rollDie(aimAt(board(rich(), { 15: T('card_shrine'), 16: T('records') }), 15)).raid!;
    expect(plain.stage).toBe('pick');
    expect(library.offer!.length).toBe(plain.offer!.length + SYNERGY_TUNING.libraryCards);
  });
  it('foundry floor: a Furnace beside a build site adds a build option', () => {
    const spec = { 12: T('trap'), 15: T('build') };
    const plain = rollDie(aimAt(board(rich(), spec), 15)).raid!;
    const foundry = rollDie(aimAt(board(rich(), { ...spec, 16: T('furnace') }), 15)).raid!;
    expect(plain.stage).toBe('build');
    expect(foundry.build!.length).toBe(plain.build!.length + SYNERGY_TUNING.foundryOptions);
  });
  /** Station the first starter alone in the room at 15 and land there: the battle. */
  const roomFight = (spec: Record<number, BoardTile>) => {
    let c = board(rich(), { 15: T('minion_room'), ...spec });
    c = station(c, D, { kind: 'room', tile: 15 }, [c.monsters[0]!.uid]);
    c = station(c, D, { kind: 'boss', gate: 'final' }, [c.monsters[1]!.uid]);
    return rollDie(aimAt(c, 15));
  };
  it('rested staff: a Break Room beside a minion room gives its staff +10% stats', () => {
    const plain = roomFight({}).raid!.battle!, rested = roomFight({ 16: T('break_room') }).raid!.battle!;
    const hp = (b: typeof plain) => b.units.find(u => u.side === 'crew')!.maxHp;
    expect(hp(rested) / hp(plain)).toBeCloseTo(1 + SYNERGY_TUNING.restedPct / 100, 1);
  });
  it('warm shift: a campfire beside a minion room heals its standing staff after the fight', () => {
    /** The crew retreats from the fight at half HP (an Overtime retreat), every hero still standing. */
    const retreat = (c: CompanyState) => {
      const b = c.raid!.battle!;
      const finalHp = Object.fromEntries(b.units.map(u => [u.id, u.side === 'crew' ? Math.floor(u.maxHp / 2) : c.raid!.heroes.find(h => h.id === u.id)!.hp]));
      return resolveRaidBattle({ ...c, raid: { ...c.raid!, battle: { ...b, finalHp, winner: 'enemy', retreat: true } } });
    };
    const fight = roomFight({});
    const unit = fight.raid!.battle!.units.find(u => u.side === 'crew')!;
    expect(retreat(fight).raid!.monsterHp[unit.id]).toBe(Math.floor(unit.maxHp / 2));
    expect(retreat(roomFight({ 16: T('campfire') })).raid!.monsterHp[unit.id]).toBe(Math.min(unit.maxHp, Math.round(Math.floor(unit.maxHp / 2) + unit.maxHp * SYNERGY_TUNING.warmHealPct / 100)));
  });
});

describe('special rooms', () => {
  it('have text and land: Furnace scorches (never below 1 HP) and burns, Records drains blessings, Break Room is harmless', () => {
    for (const id of FRANCHISE_TILE_IDS) expect(tileText(id).name.length).toBeGreaterThan(3);
    const furnace = aimAt(board(rich(), { 15: T('furnace') }), 15);
    const scorched = rollDie(furnace).raid!;
    scorched.heroes.forEach((h, i) => { const was = furnace.raid!.heroes[i]!; expect(h.hp).toBe(Math.max(1, was.hp - Math.max(1, Math.round(was.maxHp * SYNERGY_TUNING.furnaceScorchPct / 100)))); expect(h.pending).toContain('burn'); });
    const records = aimAt(board(rich(), { 15: T('records') }), 15);
    const buffed = { ...records, raid: { ...records.raid!, buffs: { attack: 12, defence: 3, speed: 0, luck: 5 } } };
    expect(rollDie(buffed).raid!.buffs).toEqual({ attack: 7, defence: 0, speed: 0, luck: 0 });
    const lounge = aimAt(board(rich(), { 15: T('break_room') }), 15);
    const after = rollDie(lounge).raid!;
    expect(after.heroes).toEqual(lounge.raid!.heroes);
    expect(after.log.at(-1)!.text).toMatch(/Break Room/);
  });
});

describe('reset to standard', () => {
  it('sells bought components, returns standard tiles home with their levels, restores removed ones and keeps built traps', () => {
    let c = rich();
    const d0 = dungeon(c);
    const memo = d0.tiles.findIndex(t => t.kind === 'memo');
    const room = d0.tiles.findIndex(t => t.kind === 'minion_room');
    const corridor = d0.tiles.findIndex(t => t.kind === 'corridor');
    c = station(c, D, { kind: 'room', tile: room }, [c.monsters[0]!.uid]);
    c = fitOut(c, D, room);
    c = removeTile(c, D, memo);
    c = buyComponent(c, D, 'furnace', memo);
    const other = dungeon(c).tiles.findIndex((t, i) => i > 3 && t.kind === 'vault');
    c = swapTiles(c, D, room, other);
    // A trap built later on the plan's corridor (gold or a build site): not part of the standard plan.
    c = { ...c, dungeons: [{ ...dungeon(c), tiles: dungeon(c).tiles.map((t, i) => (i === corridor ? { kind: 'trap', trap: 'net', level: 2 } : t)) }] };
    const reset = resetLayout(c, D);
    const d = dungeon(reset);
    expect(d.tiles.map(t => t.kind)).toEqual(d0.tiles.map((t, i) => (i === corridor ? 'trap' : t.kind)));
    expect(d.tiles[room]).toMatchObject({ kind: 'minion_room', level: 2, fit: 1 });
    expect(d.tiles[memo]).toEqual({ kind: 'memo', level: 1 });
    expect(d.tiles[corridor]).toEqual({ kind: 'trap', trap: 'net', level: 2 });
    expect(d.rooms[String(room)]).toEqual([c.monsters[0]!.uid]);
    expect(permitsSpent(d)).toBe(1);
    expect(validateLayout(d)).toEqual([]);
  });
});

describe('layout codes', () => {
  it('export and import round-trip, and applying your own code changes nothing', () => {
    const c = rich();
    const code = exportLayout(dungeon(c));
    expect(code).toMatch(/^DA8-[A-Za-z0-9_-]+-[0-9a-f]{8}$/);
    expect(code.length).toBeLessThan(140);
    const bp = importLayout(code);
    expect(bp).toEqual({ v: 1, n: 1, size: 24, chords: 3, slots: layoutString(dungeon(c).tiles) });
    const same = applyLayout(c, D, code);
    expect(dungeon(same).tiles).toEqual(dungeon(c).tiles);
    expect(same.gold).toBe(c.gold);
  });
  it('applying another layout keeps your matching tiles, buys the missing ones and sells the rest', () => {
    const mine = board(rich(), { 12: T('trap', { level: 3 }), 13: T('memo') });
    const theirs = board(rich(), { 14: T('trap'), 15: T('furnace'), 16: T('trap', { trap: 'ice_floor' }) });
    const plan = planLayout(mine, D, importLayout(exportLayout(dungeon(theirs))));
    expect(plan.buy.sort()).toEqual(['furnace', 'trap:ice_floor']);
    expect(plan.remove).toEqual([13]);
    const applied = applyLayout(mine, D, exportLayout(dungeon(theirs)));
    const d = dungeon(applied);
    expect(layoutString(d.tiles)).toBe(layoutString(dungeon(theirs).tiles));
    expect(d.tiles[14]).toMatchObject({ kind: 'trap', trap: 'spikes', level: 3 }); // your levelled spikes moved there
    expect(d.tiles[15]!.paid).toEqual({ permits: 3, gold: 0 });
    expect(d.tiles[16]!.paid).toEqual({ permits: 2, gold: 0 });
    expect(applied.gold).toBe(mine.gold);
  });
  it('rejects damaged, foreign, newer and mismatched codes with readable errors', () => {
    const c = rich();
    const code = exportLayout(dungeon(c));
    const [, body, sum] = code.split('-');
    expect(() => importLayout('hello')).toThrow(/not a Dungeon Architect layout code/);
    expect(() => importLayout('')).toThrow(/not a Dungeon Architect layout code/);
    expect(() => importLayout(`DA8-${body}-00000000`)).toThrow(/checksum/);
    expect(() => importLayout(`DA8-${body!.slice(0, -4)}AAAA-${sum}`)).toThrow(/damaged/);
    const forge = (json: string) => { let h = 0x811c9dc5; for (let i = 0; i < json.length; i++) { h ^= json.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return `DA8-${btoa(json).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}-${h.toString(16).padStart(8, '0')}`; };
    expect(() => importLayout(forge('{"v":9,"size":2,"chords":0,"slots":"S."}'))).toThrow(/newer version/);
    expect(() => importLayout(forge('{"v":1,"size":3,"chords":0,"slots":"S."}'))).toThrow(/incomplete/);
    expect(() => importLayout(forge('{"v":1,"size":2,"chords":0,"slots":"S!"}'))).toThrow(/unknown tile/);
    expect(() => importLayout(forge('not json'))).toThrow(/damaged/);
    const big = exportLayout(newDungeon('x', 3));
    expect(() => applyLayout(c, D, big)).toThrow(/28-slot floor plan; this dungeon has 24/);
    const grill = forge(JSON.stringify({ v: 1, size: 24, chords: 3, slots: 'S' + 'G' + layoutString(dungeon(c).tiles).slice(2) }));
    expect(() => applyLayout(c, D, grill)).toThrow(/Grill Station/);
    const lobby = layoutString(dungeon(c).tiles).split('');
    const fire = lobby.findIndex(ch => ch === 'F'); [lobby[1], lobby[fire]] = [lobby[fire]!, lobby[1]!];
    expect(() => applyLayout(c, D, forge(JSON.stringify({ v: 1, size: 24, chords: 3, slots: lobby.join('') })))).toThrow(/after START/);
  });
});

describe('save repair', () => {
  it('keeps a valid franchise through a save round trip; old saves have none', () => {
    let c = board(rich(), {});
    c = buyComponent(c, D, 'furnace', 14);
    c = fitOut(swapTiles(c, D, 14, 16), D, 21);
    const back = decodeSave(encodeSave(c));
    expect(dungeon(back).franchise).toEqual(dungeon(c).franchise);
    expect(dungeon(back).tiles).toEqual(dungeon(c).tiles);
    expect(dungeon(decodeSave(encodeSave(newCompany('old')))).franchise).toBeUndefined();
  });
  it('drops malformed records and purchase data, clamps fit-out, and turns unknown tiles into corridors', () => {
    const d = dungeon(rich());
    const broken = {
      ...d,
      franchise: { v: 1, standard: 'S..' },
      tiles: d.tiles.map((t, i) => (i === 3 ? { kind: 'trap', trap: 'lava', level: 2, fit: 9, paid: { permits: -1, gold: 'x' } } : i === 4 ? { kind: 'portal', level: 1 } : i === 5 ? { ...t, paid: { permits: 2, gold: 10 } } : t)),
    } as unknown as DungeonState;
    const fixed = repairFranchise(broken);
    expect(fixed.franchise).toBeUndefined();
    expect(fixed.tiles[3]).toEqual({ kind: 'trap', trap: 'spikes', level: 2, fit: 1 });
    expect(fixed.tiles[4]).toEqual({ kind: 'corridor', level: 1 });
    expect(fixed.tiles[5]!.paid ?? null).toEqual(d.tiles[5]!.kind === 'corridor' ? null : { permits: 2, gold: 10 });
    const loaded = decodeSave(encodeSave({ ...rich(), dungeons: [broken] }));
    expect(dungeon(loaded).tiles[4]!.kind).toBe('corridor');
    expect(validateLayout(repairFranchise(d))).toEqual([]);
    expect(repairFranchise(d)).toEqual(d);
  });
});

describe('raids still run on designed layouts', () => {
  it('a heavily remodelled dungeon plays a full raid to the end', () => {
    let c = board(rich('play'), { 12: T('trap'), 13: T('trap'), 14: T('furnace'), 15: T('minion_room'), 16: T('break_room'), 17: T('records'), 18: T('card_shrine'), 10: T('build') });
    c = station(c, D, { kind: 'room', tile: 15 }, [c.monsters[0]!.uid]);
    c = startRaid(c, D);
    for (let guard = 0; c.raid && guard < 400; guard++) {
      const r = c.raid;
      if (r.stage === 'roll') c = rollDie(c);
      else if (r.stage === 'battle') c = resolveRaidBattle(c);
      else if (r.stage === 'pick') c = pickOffer(c, r.offer![0]!);
      else if (r.stage === 'build') c = chooseBuild(c, 0);
      else if (r.stage === 'memo') c = chooseMemo(c, 0);
      else c = choosePath(c, r.fork!.options[0]!);
    }
    expect(c.raid).toBeNull();
    expect(c.lastOutcome).not.toBeNull();
  });
  it('every synergy id is reachable from the tile kinds a player can buy or keep', () => {
    const kinds = new Set<TileId>([...COMPONENTS.map(x => x.kind), 'campfire', 'shrine']);
    const needs: Record<SynergyId, TileId[]> = { chain_reaction: ['trap'], security_detail: ['minion_room', 'vault'], warm_shift: ['campfire', 'minion_room'], rigged_shrine: ['shrine', 'trap'],
      forge_heated: ['furnace', 'trap'], rested_staff: ['break_room', 'minion_room'], research_library: ['records', 'card_shrine'], foundry_floor: ['furnace', 'build'] };
    for (const id of SYNERGY_IDS) for (const k of needs[id]) expect(kinds.has(k), `${id} needs ${k}`).toBe(true);
  });
});
