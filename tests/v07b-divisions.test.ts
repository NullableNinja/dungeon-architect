import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { layoutOf, newDungeon, station, stationedIn, type DungeonState } from '../src/v04/engine/dungeon';
import { walk } from '../src/v04/engine/board';
import { abandonRaid, chooseBuild, chooseMemo, choosePath, finishRaid, nextDie, pickOffer, resolveRaidBattle, rollDie, startRaid } from '../src/v04/engine/raid';
import { simulateBattle } from '../src/v04/engine/battle';
import { partiesToClear, heroLevel } from '../src/v04/engine/data05';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { deepestCleared, investorBuyout } from '../src/v04/engine/buyout';
import { tileText } from '../src/v04/engine/content05';
import {
  DIVISIONS, DIVISION_IDS, GRILL, HEAT, PARCELS, activeDivision, difficultyOf, divisionBattleMods, divisionBlock, divisionDungeons, divisionLanding, divisionPostOf,
  divisionTabs, hqDungeons, newDivisionDungeon, parcelsFor, switchDivision, type DivisionId,
} from '../src/v04/engine/divisions';
import { BOSS_GATES, DIVISION_TILE_IDS, type TileId } from '../src/v04/engine/types';
import { setFeature as pinIntro } from '../src/v04/engine/features';
// v0.36.1 put the docs/74 walkthrough (`intro`) live. It replaces the v0.8 first session for new companies and files the
// orientation as seen on loading an established save; these tests cover the switch-off path, so they pin it off.
beforeAll(() => pinIntro('intro', false));
afterAll(() => pinIntro('intro', null));

const unlocked = (seed = 'div'): CompanyState => ({ ...newCompany(seed), buyouts: 1 });
const count = (d: DungeonState, kind: TileId) => d.tiles.filter(t => t.kind === kind).length;
/** Switch to `id` and post the first starter at that division's Dungeon Heart. */
function openDivision(id: DivisionId, seed = 'div'): CompanyState {
  const c = switchDivision(unlocked(seed), id, 0);
  return station(c, 1, { kind: 'boss', gate: 'final' }, [c.monsters[0]!.uid]);
}
/** Every post of a monster across all divisions. */
function posts(c: CompanyState, uid: string): number {
  return DIVISION_IDS.flatMap(id => divisionDungeons(c, id)).flatMap(stationedIn).filter(u => u === uid).length;
}
/** Put the raid where the next roll lands exactly on tile `target` (no fork, no boss gate), setting its kind if given. */
function aimAt(c: CompanyState, target: number, kind?: TileId): CompanyState {
  const r = c.raid!, d = c.dungeons[0]!, die = nextDie(r), layout = layoutOf(d);
  const fromFor = (t: number) => layout.pos.findIndex((_, p) => { const w = walk(layout, p, die); return !w.stop && w.path.at(-1) === t && !w.path.includes(0); });
  // v0.12: division boards are twin loops and lanes, with forks every few slots; a slot the die can't reach without one
  // gives way to the nearest one it can (never a minion room, which the tests keep).
  if (fromFor(target) < 0 && !(d.tiles[target]?.kind === 'minion_room')) target = d.tiles.map((_, i) => i).filter(i => i > 3 && d.tiles[i]!.kind !== 'minion_room' && fromFor(i) >= 0).sort((a, b) => Math.abs(a - target) - Math.abs(b - target))[0] ?? target;
  const from = fromFor(target);
  if (from < 0) throw new Error('no start tile reaches the target');
  const tiles = kind ? d.tiles.map((t, i) => (i === target ? { kind, level: 1 } : t)) : d.tiles;
  return { ...c, dungeons: [{ ...d, tiles }], raid: { ...r, pos: from } };
}
const corridorish = (d: DungeonState) => d.tiles.findIndex((t, i) => i > 6 && t.kind !== 'minion_room');
/** Play a raid to the end with the first choice everywhere. */
function autoplay(c0: CompanyState): CompanyState {
  let c = c0;
  for (let guard = 0; c.raid && guard < 400; guard++) {
    const r = c.raid;
    if (r.stage === 'roll') c = rollDie(c);
    else if (r.stage === 'battle') c = resolveRaidBattle(c);
    else if (r.stage === 'pick') c = pickOffer(c, r.offer![0]!);
    else if (r.stage === 'build') c = chooseBuild(c, 0);
    else if (r.stage === 'memo') c = chooseMemo(c, 0);
    else c = choosePath(c, r.fork!.options[0]!);
  }
  return c;
}

describe('v0.7b Expansion Divisions: unlock and switching', () => {
  // v0.10 R-011 (20261224-claude-v10-balance-001, Decision 12): Divisions open at the Dungeon 10 clear (was the first buyout).
  it('stay locked until the Dungeon 10 clear (or a buyout); Headquarters is always open', () => {
    const c = newCompany('div');
    expect(activeDivision(c)).toBe('hq');
    expect(divisionBlock(c, 'postal')).toMatch(/Opens after Dungeon 10/);
    expect(divisionBlock(c, 'kitchen')).toMatch(/Opens after Dungeon 10/);
    expect(divisionBlock(c, 'hq')).toBeNull();
    expect(() => switchDivision(c, 'postal')).toThrow(/Opens after Dungeon 10/);
    expect(() => switchDivision(unlocked(), 'nowhere' as DivisionId)).toThrow(/Unknown division/);
    expect(divisionBlock(unlocked(), 'postal')).toBeNull();
    expect(divisionTabs(c).map(t => [t.id, t.active, t.block !== null])).toEqual([['hq', true, false], ['postal', false, true], ['kitchen', false, true]]);
  });
  it('switching swaps the Home dungeon list and parks the others intact', () => {
    const c = unlocked();
    const postal = switchDivision(c, 'postal', 0);
    expect(activeDivision(postal)).toBe('postal');
    expect(postal.dungeons).toHaveLength(1);
    expect(postal.dungeons[0]!.n).toBe(1);
    expect(postal.divisions?.hq).toEqual(c.dungeons);
    expect(hqDungeons(postal)).toEqual(c.dungeons);
    const kitchen = switchDivision(postal, 'kitchen', 0);
    expect(kitchen.divisions?.postal).toEqual(postal.dungeons);
    expect(Object.keys(kitchen.divisions!).sort()).toEqual(['hq', 'postal']);
    const back = switchDivision(kitchen, 'hq', 0);
    expect(back.dungeons).toEqual(c.dungeons);
    expect(back.divisions?.hq).toBeUndefined();
    expect(switchDivision(back, 'postal', 0).dungeons).toEqual(postal.dungeons);
    expect(switchDivision(back, 'hq')).toBe(back);
  });
  it('refuses to switch during a raid', () => {
    const c = startRaid(unlocked(), 1);
    expect(divisionBlock(c, 'postal')).toMatch(/raid/);
    expect(() => switchDivision(c, 'postal')).toThrow(/raid/);
  });
});

describe('v0.7b Expansion Divisions: one post across all divisions', () => {
  it('stationing in one division removes the monster from every other division', () => {
    const c = openDivision('postal');
    const uid = c.monsters[0]!.uid;
    expect(divisionPostOf(c, uid)).toEqual({ division: 'postal', n: 1, post: { kind: 'boss', gate: 'final' } });
    expect(c.divisions!.hq![0]!.bosses.final).not.toContain(uid);
    expect(posts(c, uid)).toBe(1);
    const hq = switchDivision(c, 'hq', 0);
    const room = Number(Object.keys(hq.dungeons[0]!.rooms)[0]);
    const moved = station(hq, 1, { kind: 'room', tile: room }, [uid]);
    expect(divisionPostOf(moved, uid)).toEqual({ division: 'hq', n: 1, post: { kind: 'room', tile: room } });
    expect(stationedIn(moved.divisions!.postal![0]!)).not.toContain(uid);
    for (const m of moved.monsters) expect(posts(moved, m.uid)).toBeLessThanOrEqual(1);
  });
  it('a switch clears stale double postings and Director chairs held elsewhere', () => {
    const c = openDivision('postal');
    const uid = c.monsters[0]!.uid;
    // Force a double posting (as a merge or a stale save could): the uid also sits in parked HQ, and a Director in both.
    const hqList = c.divisions!.hq!.map(d => ({ ...d, bosses: { ...d.bosses, final: [...d.bosses.final, uid] }, director: 'basement' }));
    const dirty: CompanyState = { ...c, directors: [{ id: 'basement', level: 1, tenure: 0 }], dungeons: c.dungeons.map(d => ({ ...d, director: 'basement' })), divisions: { hq: hqList } };
    const hq = switchDivision(dirty, 'hq', 0);
    expect(hq.dungeons[0]!.bosses.final).not.toContain(uid);
    expect(hq.dungeons[0]!.director).toBeUndefined();
    expect(hq.divisions!.postal![0]!.director).toBe('basement');
    expect(posts(hq, uid)).toBe(1);
  });
});

describe('v0.7b Expansion Divisions: boards and difficulty', () => {
  it('division boards carry their own tile mix; HQ boards have none', () => {
    const postal = newDivisionDungeon('s', 'postal', 1), kitchen = newDivisionDungeon('s', 'kitchen', 1), hq = newDungeon('s', 1);
    expect(postal.tiles).toHaveLength(hq.tiles.length);
    expect([count(postal, 'dead_letter'), count(postal, 'sorting'), count(postal, 'grill'), count(postal, 'walk_in')]).toEqual([2, 2, 0, 0]);
    expect([count(kitchen, 'grill'), count(kitchen, 'walk_in'), count(kitchen, 'dead_letter'), count(kitchen, 'sorting')]).toEqual([2, 2, 0, 0]);
    for (const kind of DIVISION_TILE_IDS) expect(count(hq, kind)).toBe(0);
    for (const d of [postal, kitchen]) {
      expect(d.tiles[0]!.kind).toBe('start');
      expect(count(d, 'minion_room')).toBe(count(hq, 'minion_room'));
      for (const kind of ['memo', 'card_shrine', 'build', 'vault', 'campfire', 'shrine'] as const) expect(count(d, kind)).toBeGreaterThanOrEqual(1);
      expect(Object.keys(d.rooms).every(k => d.tiles[Number(k)]!.kind === 'minion_room')).toBe(true);
    }
    // Bigger boards get one more of each division tile every 8 extra tiles.
    const deep = newDivisionDungeon('s', 'postal', 9);
    expect(count(deep, 'dead_letter')).toBe(2 + Math.floor((deep.tiles.length - 24) / 8));
    for (const kind of DIVISION_TILE_IDS) expect(tileText(kind).name.length).toBeGreaterThan(0);
  });
  it('division parties are generated at the division difficulty (Postal +1, Kitchen +2), never HQ story parties', () => {
    expect(difficultyOf('postal', 1)).toBe(1 + DIVISIONS.postal.difficultyOffset);
    expect(difficultyOf('kitchen', 1)).toBe(1 + DIVISIONS.kitchen.difficultyOffset);
    const p = startRaid(openDivision('postal'), 1).raid!;
    const k = startRaid(openDivision('kitchen'), 1).raid!;
    const h = startRaid(newCompany('div'), 1).raid!;
    expect(p.heroes[0]!.level).toBe(heroLevel(difficultyOf('postal', 1), 1));
    expect(k.heroes[0]!.level).toBe(heroLevel(difficultyOf('kitchen', 1), 1));
    expect(p.info.story).toBeNull();
    expect(h.division).toBeUndefined();
    expect([p.division, p.parcels, p.parcelsStolen]).toEqual(['postal', parcelsFor(1, false), 0]);
    expect([k.division, k.heat]).toEqual(['kitchen', 0]);
    expect(parcelsFor(1, true)).toBe(PARCELS.replay);
    expect(parcelsFor(100, false)).toBe(PARCELS.max);
  });
});

describe('v0.7b Expansion Divisions: tiles', () => {
  it('sorting: the party loses its next turn', () => {
    let c = startRaid(openDivision('postal'), 1);
    c = aimAt(c, corridorish(c.dungeons[0]!), 'sorting');
    c = rollDie(c);
    const r = c.raid!;
    expect(r.log.at(-1)!.kind).toBe('sorting');
    expect(r.skipTurn).toBe('sorting');
    const skipped = rollDie(c).raid!;
    expect(skipped.pos).toBe(r.pos);
    expect(skipped.turn).toBe(r.turn + 1);
    expect(skipped.skipTurn).toBeNull();
    expect(skipped.log.at(-1)).toMatchObject({ kind: 'sorting', roll: null });
    expect(rollDie({ ...c, raid: skipped }).raid!.log.at(-1)!.roll).not.toBeNull();
  });
  it('dead letter: the crew steals a parcel; stolen parcels pay gems at raid end once the crew has fought (v0.8 X-01: not on a Leave)', () => {
    let c = startRaid(openDivision('postal'), 1);
    const before = c.raid!.parcels!;
    c = rollDie(aimAt(c, corridorish(c.dungeons[0]!), 'dead_letter'));
    expect(c.raid!.parcels).toBe(before - 1);
    expect(c.raid!.parcelsStolen).toBe(1);
    const empty = divisionLanding({ ...c.raid!, parcels: 0 }, 'dead_letter').raid;
    expect(empty.parcelsStolen).toBe(1);
    const gems = c.gems;
    const left = abandonRaid(c);
    expect(left.gems - gems).toBe(0);
    expect(left.lastOutcome!.parcelGems).toBeUndefined();
    const fought = { ...c, raid: { ...c.raid!, fought: [c.monsters[0]!.uid] } };
    expect(abandonRaid(fought).gems - gems, 'a Leave pays no parcels even after a fight').toBe(0);
    const lost = finishRaid(fought, false);
    expect(lost.gems - gems).toBe(PARCELS.gemsEach);
    expect(lost.lastOutcome!.parcelGems).toBe(PARCELS.gemsEach);
    expect(lost.lastOutcome!.gems).toBe(PARCELS.gemsEach);
    const twice = finishRaid({ ...fought, raid: { ...fought.raid!, parcelsStolen: 3 } }, true);
    expect(twice.lastOutcome!.parcelGems).toBe(3 * PARCELS.gemsEach);
    expect(finishRaid({ ...c, raid: { ...c.raid!, parcelsStolen: 3 } }, true).lastOutcome!.parcelGems, 'no fight, no parcels').toBeUndefined();
  });
  it('walk-in: the party is frozen and skips its next turn', () => {
    let c = startRaid(openDivision('kitchen'), 1);
    c = rollDie(aimAt(c, corridorish(c.dungeons[0]!), 'walk_in'));
    expect(c.raid!.skipTurn).toBe('walk_in');
    const next = rollDie(c).raid!;
    expect(next.pos).toBe(c.raid!.pos);
    expect(next.log.at(-1)!.kind).toBe('walk_in');
  });
  it('grill: every standing hero is seared (never below 1 HP) and burns in the next fight', () => {
    let c = startRaid(openDivision('kitchen'), 1);
    const heroes = c.raid!.heroes;
    c = rollDie(aimAt(c, corridorish(c.dungeons[0]!), 'grill'));
    c.raid!.heroes.forEach((h, i) => {
      expect(h.hp).toBe(Math.max(1, heroes[i]!.hp - Math.max(1, Math.round(heroes[i]!.maxHp * GRILL.scorchPct / 100))));
      expect(h.pending).toContain('burn');
    });
    const low = divisionLanding({ ...c.raid!, heroes: c.raid!.heroes.map(h => ({ ...h, hp: 1 })) }, 'grill').raid;
    expect(low.heroes.every(h => h.hp === 1)).toBe(true);
  });
});

describe('v0.7b Expansion Divisions: Hell’s Kitchen heat', () => {
  it('rises every turn (skipped turns too) and caps at 100', () => {
    let c = startRaid(openDivision('kitchen'), 1);
    c = rollDie(c);
    expect(c.raid!.heat).toBe(HEAT.perTurn);
    c = rollDie({ ...c, raid: { ...c.raid!, stage: 'roll', battle: null, skipTurn: 'walk_in', heat: 98 } });
    expect(c.raid!.heat).toBe(HEAT.max);
    expect(rollDie(startRaid(openDivision('postal'), 1)).raid!.heat).toBeUndefined();
  });
  it('at 100 every battle starts in Overtime', () => {
    expect(divisionBattleMods({ ...startRaid(openDivision('kitchen'), 1).raid!, heat: 99 })).toEqual({});
    expect(divisionBattleMods({ ...startRaid(openDivision('kitchen'), 1).raid!, heat: 100 })).toEqual({ overtimeFrom: 0 });
    expect(divisionBattleMods({ ...startRaid(openDivision('postal'), 1).raid!, heat: 100 })).toEqual({});
    const fightAt = (heat: number) => {
      const c0 = openDivision('kitchen');
      // v0.12: the Kitchen is a lanes board; take the first minion room the die reaches without a fork on the way.
      const tries = Object.keys(c0.dungeons[0]!.rooms).map(Number).slice(1).map(room => { try { return aimAt(startRaid(station(c0, 1, { kind: 'room', tile: room }, [c0.monsters[1]!.uid]), 1), room); } catch { return null; } });
      let c = tries.find(x => x !== null)!;
      c = rollDie({ ...c, raid: { ...c.raid!, heat } });
      expect(c.raid!.stage).toBe('battle');
      return c.raid!.battle!;
    };
    const hot = fightAt(HEAT.max - HEAT.perTurn), cool = fightAt(0);
    expect(hot.events[1]).toMatchObject({ kind: 'status', special: 'overtime' });
    expect(cool.events.slice(0, 2).some(e => e.special === 'overtime')).toBe(false);
  });
  it('the battle mod starts Overtime from the first action, and the default is unchanged', () => {
    const c = startRaid(newCompany('ot'), 1);
    const base = { lifesteal: 0, thorns: 0, doubleStrike: 0, shieldStart: 0, executeBelow: 0, reviveCharges: 0, reviveHpPct: 30 };
    const unit = (id: string, side: 'crew' | 'enemy') => ({ id, side, name: id, kind: 'knight' as const, slot: 0, role: 'tank' as const, attack: 'physical' as const, special: 'none',
      stats: { hp: 100, atk: 10, def: 5, mag: 0, res: 5, spd: 10, crit: 0, critdmg: 0, dodge: 0 }, hp: 100 });
    const plain = simulateBattle({ crew: [unit('a', 'crew')], enemies: [unit('b', 'enemy')], seed: c.seed, mods: base });
    const hot = simulateBattle({ crew: [unit('a', 'crew')], enemies: [unit('b', 'enemy')], seed: c.seed, mods: { ...base, overtimeFrom: 0 } });
    const firstHit = (b: typeof plain) => b.events.find(e => e.kind === 'damage')!.amount!;
    expect(firstHit(hot)).toBe(Math.round(firstHit(plain) * 1.5));
    expect(plain.events[1]!.special).not.toBe('overtime');
  });
});

describe('v0.7b Expansion Divisions: progress, buyout, determinism and saves', () => {
  it('clearing a division dungeon opens the next one with the division mix; no Case Files from division raids', () => {
    let c = openDivision('postal');
    c = { ...c, dungeons: [{ ...c.dungeons[0]!, raidsWon: partiesToClear(1) - 1 }] };
    const album = c.album;
    const won = finishRaid(startRaid(c, 1), true);
    expect(won.dungeons[0]!.cleared).toBe(true);
    expect(won.dungeons[1]!.n).toBe(2);
    expect(count(won.dungeons[1]!, 'dead_letter')).toBeGreaterThanOrEqual(2);
    expect(won.divisions!.hq).toHaveLength(1);
    expect(won.album).toEqual(album);
  });
  it('a buyout counts Headquarters, restarts every division and returns to Headquarters', () => {
    const base = unlocked('bo');
    const hq = Array.from({ length: 6 }, (_, i) => ({ ...(i === 0 ? base.dungeons[0]! : newDungeon('bo', i + 1, 0)), cleared: true }));
    const inPostal = switchDivision({ ...base, dungeons: hq }, 'postal', 0);
    expect(deepestCleared(inPostal)).toBe(6);
    const after = investorBuyout(inPostal, 0);
    expect(activeDivision(after)).toBe('hq');
    expect(after.divisions).toEqual({});
    expect(after.dungeons).toHaveLength(1);
    expect(count(after.dungeons[0]!, 'dead_letter')).toBe(0);
    expect(switchDivision(after, 'postal', 0).dungeons).toHaveLength(1);
  });
  it('boards and whole raids are deterministic', () => {
    expect(newDivisionDungeon('x', 'kitchen', 3)).toEqual(newDivisionDungeon('x', 'kitchen', 3));
    expect(newDivisionDungeon('x', 'kitchen', 3).tiles).not.toEqual(newDivisionDungeon('x', 'postal', 3).tiles);
    for (const id of ['postal', 'kitchen'] as const) {
      const c = startRaid(openDivision(id, 'det'), 1);
      const a = autoplay(c), b = autoplay(c);
      expect(a.raid).toBeNull();
      expect(a).toEqual(b);
      expect(a.lastOutcome).not.toBeNull();
    }
  });
  it('save round trip keeps every division field; old saves load into Headquarters', () => {
    let c = startRaid(openDivision('postal'), 1);
    c = rollDie(aimAt(c, corridorish(c.dungeons[0]!), 'sorting'));
    expect(decodeSave(encodeSave(c))).toEqual(c);
    const twoParked = switchDivision(switchDivision(openDivision('postal'), 'hq', 0), 'kitchen', 0);
    const kitchen = rollDie(startRaid(station(twoParked, 1, { kind: 'boss', gate: 'final' }, [twoParked.monsters[1]!.uid]), 1));
    expect(Object.keys(kitchen.divisions!).sort()).toEqual(['hq', 'postal']);
    expect(decodeSave(encodeSave(kitchen))).toEqual(kitchen);
    const old = newCompany('old');
    const loaded = decodeSave(encodeSave(old));
    expect(loaded).toEqual(old);
    expect(activeDivision(loaded)).toBe('hq');
    expect(loaded.division).toBeUndefined();
  });
  it('save repair drops bad divisions, double postings, foreign chairs and clamps raid fields', () => {
    const c = startRaid(openDivision('postal'), 1);
    const uid = c.monsters[0]!.uid;
    const hqList = c.divisions!.hq!.map(d => ({ ...d, bosses: { ...d.bosses, final: [...d.bosses.final, uid, 'm:ghost'] }, director: 'crypt' }));
    const dirty = { ...c, divisions: { hq: hqList, postal: c.dungeons, kitchen: 'junk' }, raid: { ...c.raid!, heat: 999, parcels: -4, skipTurn: 'nap' } } as unknown as CompanyState;
    const fixed = decodeSave(encodeSave(dirty));
    expect(fixed.divisions!.hq![0]!.bosses.final).not.toContain(uid);
    expect(fixed.divisions!.hq![0]!.bosses.final).not.toContain('m:ghost');
    expect(fixed.divisions!.hq![0]!.director).toBeUndefined();
    expect(fixed.divisions!.postal).toBeUndefined();
    expect(fixed.divisions!.kitchen).toBeUndefined();
    expect(fixed.raid!.heat).toBe(HEAT.max);
    expect(fixed.raid!.parcels).toBe(0);
    expect(fixed.raid!.skipTurn).toBeUndefined();
    for (const m of fixed.monsters) expect(posts(fixed, m.uid)).toBeLessThanOrEqual(1);
    const bogus = decodeSave(encodeSave({ ...newCompany('b'), division: 'mars' } as unknown as CompanyState));
    expect(bogus.division).toBeUndefined();
    const mismatch = decodeSave(encodeSave({ ...c, division: 'kitchen' }));
    expect(mismatch.raid).toBeNull();
    for (const gate of BOSS_GATES) expect(Array.isArray(fixed.dungeons[0]!.bosses[gate])).toBe(true);
  });
});
