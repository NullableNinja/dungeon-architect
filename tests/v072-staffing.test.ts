import { describe, expect, it } from 'vitest';
import { addXp, hire } from '../src/v04/engine/actions';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { capacity, claimIncome, dungeonOf, newDungeon, postOf, postsOf, stationedIn, trainingCap, trainingCapOf, type DungeonState } from '../src/v04/engine/dungeon';
import { walk } from '../src/v04/engine/board';
import { layoutOf } from '../src/v04/engine/dungeon';
import { bestFork, forkLandings } from '../src/v04/engine/forkChoice';
import { chooseBuild, chooseMemo, choosePath, pickOffer, resolveRaidBattle, rollDie, startRaid } from '../src/v04/engine/raid';
import { lockedByRaid, promoteFee } from '../src/v04/engine/roster';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { autoMergeMonsters, bossDesks, idleMonsters, mergeFees, monsterPower, promoteAndPlace, staffAll } from '../src/v04/engine/staffing';
import type { MonsterInstance, MonsterRarity } from '../src/v04/engine/types';

const H = 3_600_000;
const mk = (uid: string, level: number, rarity: MonsterRarity = 'common', extra: Partial<MonsterInstance> = {}): MonsterInstance =>
  ({ uid, type: 'goblin_grunt', level, xp: 0, gear: {}, name: uid, rarity, ...extra });
const empty = (d: DungeonState): DungeonState => ({ ...d, bosses: { mini: [], mid: [], final: [] }, rooms: Object.fromEntries(Object.keys(d.rooms).map(k => [k, []])) });
/** Dungeon 1 cleared and supervised, dungeon 2 the open frontier; nobody posted. */
function office(monsters: MonsterInstance[], gold = 1e9): CompanyState {
  const c = newCompany('v072');
  const d1 = { ...empty(newDungeon('v072', 1)), cleared: true, manager: { level: 1 } };
  return { ...c, gold, monsters, dungeons: [d1, empty(newDungeon('v072', 2))], nextUid: 500 };
}
const at = (c: CompanyState, uid: string) => postOf(c, uid);

describe('v0.7.2 auto-merge', () => {
  it('chains: three commons make an uncommon that joins two uncommons for a rare', () => {
    const c = office([mk('a', 3), mk('b', 2), mk('c', 1), mk('u1', 5, 'uncommon'), mk('u2', 4, 'uncommon')]);
    const { company, merges } = autoMergeMonsters(c);
    expect(merges.map(m => `${m.from}>${m.to}`)).toEqual(['common>uncommon', 'uncommon>rare']);
    expect(merges[0]!.keep.uid).toBe('a'); // highest level kept
    expect(merges[1]!.keep.uid).toBe('u1'); // Lv 5 beats the Lv 3 new uncommon
    expect(company.monsters.map(m => `${m.uid}:${m.rarity}`)).toEqual(['u1:rare']);
    expect(company.gold).toBe(c.gold - mergeFees(merges));
    expect(mergeFees(merges)).toBe(promoteFee(c, 'common') + promoteFee(c, 'uncommon'));
  });
  it('keeps the highest level, then the posted one; never merges past epic', () => {
    let c = office([mk('a', 4), mk('b', 4), mk('c', 1), mk('e1', 1, 'epic'), mk('e2', 1, 'epic'), mk('e3', 1, 'epic')]);
    c = { ...c, dungeons: c.dungeons.map(d => (d.n === 2 ? { ...d, bosses: { ...d.bosses, mini: ['b'] } } : d)) };
    const { merges } = autoMergeMonsters(c);
    expect(merges).toHaveLength(1);
    expect(merges[0]!.keep.uid).toBe('b');
  });
  it('never consumes pinned monsters unless asked', () => {
    const pinned = office([mk('a', 3), mk('b', 2, 'common', { keepLoadout: true }), mk('c', 1)]);
    expect(autoMergeMonsters(pinned).merges).toHaveLength(0);
    expect(autoMergeMonsters(pinned, { includePinned: true }).merges).toHaveLength(1);
    const four = office([mk('a', 3), mk('b', 9, 'common', { keepLoadout: true }), mk('c', 1), mk('d', 1)]);
    const r = autoMergeMonsters(four);
    expect(r.merges).toHaveLength(1);
    expect(r.company.monsters.find(m => m.uid === 'b')).toMatchObject({ rarity: 'common', level: 9 });
  });
  it('never consumes raid defenders', () => {
    let c = office([mk('a', 3), mk('b', 2), mk('c', 1), mk('d', 1)]);
    c = { ...c, dungeons: c.dungeons.map(d => (d.n === 2 ? { ...d, bosses: { ...d.bosses, final: ['a', 'b'] } } : d)) };
    const raiding = startRaid(c, 2);
    expect(lockedByRaid(raiding, 'a')).toBe(true);
    expect(autoMergeMonsters(raiding).merges).toHaveLength(0); // only c and d are free: not three
    expect(autoMergeMonsters(c).merges).toHaveLength(1);
  });
  it('stops when gold runs short of the next fee', () => {
    const base = office([mk('a', 3), mk('b', 2), mk('c', 1), mk('u1', 5, 'uncommon'), mk('u2', 4, 'uncommon')]);
    const c = { ...base, gold: promoteFee(base, 'common') + promoteFee(base, 'uncommon') - 1 };
    const r = autoMergeMonsters(c);
    expect(r.merges).toHaveLength(1);
    expect(r.stopped).toMatch(/gold/);
    expect(r.company.gold).toBe(promoteFee(base, 'uncommon') - 1);
    expect(autoMergeMonsters({ ...c, gold: 0 }).merges).toHaveLength(0);
  });
  it('a kept monster left in the break room goes to the best open desk', () => {
    const r = autoMergeMonsters(office([mk('a', 3), mk('b', 2), mk('c', 1)]));
    expect(at(r.company, 'a')).toEqual({ n: 2, post: { kind: 'boss', gate: 'mini' } }); // H1 ruling: an empty dungeon's first guard takes the Mini-boss room
    const manual = promoteAndPlace(office([mk('a', 3), mk('b', 2), mk('c', 1)]), 'a', ['b', 'c']);
    expect(at(manual, 'a')?.n).toBe(2);
  });
});

describe('v0.7.2 staffing plan', () => {
  const crew = (k: number) => Array.from({ length: k }, (_, i) => mk(`m${i}`, 1 + i * 3));
  it('fills the frontier first: strongest to the Dungeon Heart, then mid, mini and minion rooms in route order', () => {
    const c = office(crew(9));
    const { company, moves } = staffAll(c);
    const d2 = dungeonOf(c, 2);
    const order = postsOf(d2).flatMap(post => Array(capacity(d2, post, c)).fill(post));
    expect(moves.map(m => m.post)).toEqual(order.slice(0, 9));
    expect(moves.every(m => m.n === 2)).toBe(true);
    const powers = moves.map(m => m.power);
    expect(powers).toEqual([...powers].sort((a, b) => b - a));
    expect(moves[0]!.uid).toBe('m8'); // the strongest
    expect(dungeonOf(company, 2).bosses.final).toEqual(['m8', 'm7', 'm6']);
    expect(idleMonsters(company)).toHaveLength(0);
  });
  it('spills into older dungeons once the frontier is full, and reports leftovers', () => {
    const c = office(crew(40));
    const desks = (d: DungeonState) => postsOf(d).reduce((t, p) => t + capacity(d, p, c), 0);
    const total = desks(dungeonOf(c, 1)) + desks(dungeonOf(c, 2));
    const r = staffAll(c);
    expect(r.moves).toHaveLength(total);
    expect(r.leftovers).toHaveLength(40 - total);
    expect(r.moves.findIndex(m => m.n === 1)).toBe(desks(dungeonOf(c, 2)));
    expect(staffAll(c, { only: 1 }).moves.every(m => m.n === 1)).toBe(true);
  });
  it('rebalance pulls minion-room monsters from cleared, supervised dungeons, never below their boss desks', () => {
    let c = office([...crew(7)]);
    const d1 = dungeonOf(c, 1);
    const rooms = Object.keys(d1.rooms);
    // Dungeon 1: two in boss rooms, five in minion rooms = 7 staff vs 6 boss desks, so only one may leave.
    c = { ...c, dungeons: c.dungeons.map(d => (d.n === 1 ? { ...d, bosses: { final: ['m0'], mid: ['m1'], mini: [] }, rooms: Object.fromEntries(rooms.map((k, i) => [k, [`m${i + 2}`]])) } : d)) };
    expect(bossDesks(dungeonOf(c, 1), c)).toBe(6);
    expect(staffAll(c).moves).toHaveLength(0); // nobody idle, no rebalance
    const r = staffAll(c, { rebalance: true });
    expect(r.moves).toHaveLength(1);
    expect(r.moves[0]).toMatchObject({ uid: 'm6', n: 2, post: { kind: 'boss', gate: 'mini' } }); // H1 ruling: route order
    expect(r.moves[0]!.from?.post.kind).toBe('room');
    expect(stationedIn(dungeonOf(r.company, 1))).toHaveLength(6);
    expect(dungeonOf(r.company, 1).bosses).toEqual(dungeonOf(c, 1).bosses);
    // Fully staffed boss rooms: every minion-room monster may go.
    const full = { ...c, monsters: [...c.monsters, mk('x1', 1), mk('x2', 1), mk('x3', 1), mk('x4', 1)],
      dungeons: c.dungeons.map(d => (d.n === 1 ? { ...d, bosses: { final: ['m0', 'x1', 'x2'], mid: ['m1', 'x3'], mini: ['x4'] } } : d)) };
    const all = staffAll(full, { rebalance: true });
    expect(all.moves).toHaveLength(rooms.length);
    expect(stationedIn(dungeonOf(all.company, 1))).toHaveLength(6);
    // No supervisor, or not cleared: nothing moves.
    const unmanaged = { ...c, dungeons: c.dungeons.map(d => (d.n === 1 ? { ...d, manager: null } : d)) };
    expect(staffAll(unmanaged, { rebalance: true }).moves).toHaveLength(0);
  });
  it('rebalance swaps: the strong move up and the idle refill the vacated desks', () => {
    let c = office([mk('weak', 1), ...crew(7).map(m => ({ ...m, level: m.level + 30 }))]);
    const rooms = Object.keys(dungeonOf(c, 1).rooms);
    c = { ...c, monsters: [...c.monsters, mk('x1', 1), mk('x2', 1), mk('x3', 1), mk('x4', 1)],
      dungeons: c.dungeons.map(d => (d.n === 1 ? { ...d, bosses: { final: ['m0', 'x1', 'x2'], mid: ['m1', 'x3'], mini: ['x4'] }, rooms: Object.fromEntries(rooms.map((k, i) => [k, [`m${i + 2}`]])) } : d)) };
    const r = staffAll(c, { rebalance: true });
    expect(at(r.company, 'm6')?.n).toBe(2);
    expect(at(r.company, 'weak')?.n).toBe(2); // the frontier still has desks after the pulls
  });
  it('never touches a dungeon in a fight, and never rebalances during one', () => {
    let c = office(crew(8));
    c = { ...c, dungeons: c.dungeons.map(d => (d.n === 2 ? { ...d, bosses: { ...d.bosses, final: ['m0'] } } : d)) };
    const raiding = startRaid(c, 2);
    const fighting: CompanyState = { ...raiding, raid: { ...raiding.raid!, stage: 'battle' } };
    const r = staffAll(fighting, { rebalance: true });
    expect(r.moves.length).toBeGreaterThan(0);
    expect(r.moves.every(m => m.n === 1)).toBe(true);
    expect(dungeonOf(r.company, 2)).toEqual(dungeonOf(fighting, 2));
    // Between rolls the raided dungeon can be restaffed (as the per-room picker allows).
    expect(staffAll(raiding).moves.some(m => m.n === 2)).toBe(true);
  });
  it('is deterministic and leaves the input untouched', () => {
    const c = office(crew(20));
    const snapshot = JSON.stringify(c);
    const a = staffAll(c, { rebalance: true }), b = staffAll(c, { rebalance: true });
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(JSON.stringify(c)).toBe(snapshot);
    const m = autoMergeMonsters(office([mk('a', 3), mk('b', 3), mk('c', 3), mk('d', 3)]));
    expect(JSON.stringify(m)).toBe(JSON.stringify(autoMergeMonsters(office([mk('a', 3), mk('b', 3), mk('c', 3), mk('d', 3)]))));
  });
  it('monsterPower is the engine twin of the Crew PWR', () => {
    const c = office([mk('a', 1), mk('b', 20)]);
    expect(monsterPower(c, c.monsters[1]!)).toBeGreaterThan(monsterPower(c, c.monsters[0]!));
  });
  it('a new hire lands in the best open desk, falling back to older dungeons when the frontier is full', () => {
    const c = office([]);
    const hired = hire(c, 0);
    expect(at(hired, 'm:500')).toEqual({ n: 2, post: { kind: 'boss', gate: 'mini' } }); // H1 ruling: new hires guard the Mini-boss first
    const filled = staffAll(office(Array.from({ length: 60 }, (_, i) => mk(`f${i}`, 1)), 1e9)).company;
    const d2Full = { ...filled, monsters: filled.monsters.filter(m => at(filled, m.uid)?.n === 2), dungeons: filled.dungeons.map(d => (d.n === 1 ? empty(d) : d)) };
    expect(at(hire(d2Full, 0), 'm:500')?.n).toBe(1);
  });
});

describe('v0.7.2 supervisor training cap', () => {
  const supervised = (n: number, levels: number[]) => {
    const monsters = levels.map((l, i) => mk(`t${i}`, l));
    let c = office(monsters);
    c = { ...c, dungeons: c.dungeons.map(d => (d.n === n ? { ...d, cleared: true, manager: { level: 5 }, lastClaim: 0, bosses: { ...d.bosses, final: monsters.map(m => m.uid) } } : d)) };
    return c;
  };
  it('a Dungeon 1 supervisor never trains a monster past the cap; those at the cap get nothing', () => {
    const cap = trainingCap(1);
    expect(trainingCapOf(office([]), 1)).toBe(cap);
    let c = supervised(1, [1, cap - 1, cap + 3]);
    for (let t = 1; t <= 60; t++) c = claimIncome(c, 1, t * 8 * H, addXp);
    const lv = c.monsters.map(m => [m.level, m.xp]);
    expect(lv[0]![0]).toBe(cap);
    expect(lv[1]).toEqual([cap, 0]);
    expect(lv[2]).toEqual([cap + 3, 0]); // above the band: untouched
    expect(Math.max(...c.monsters.map(m => m.level))).toBeLessThanOrEqual(cap + 3);
  });
  it('a frontier supervisor still trains beyond Dungeon 1\'s band', () => {
    let c = supervised(2, [trainingCap(1)]);
    for (let t = 1; t <= 30; t++) c = claimIncome(c, 2, t * 8 * H, addXp);
    expect(c.monsters[0]!.level).toBeGreaterThan(trainingCap(1));
    expect(c.monsters[0]!.level).toBeLessThanOrEqual(trainingCap(2));
  });
  it('survives a save round trip', () => {
    let c = supervised(1, [1, 2]);
    for (let t = 1; t <= 40; t++) c = claimIncome(c, 1, t * 8 * H, addXp);
    const back = decodeSave(encodeSave(c));
    expect(back.monsters.map(m => m.level)).toEqual(c.monsters.map(m => m.level));
    const again = claimIncome(back, 1, 41 * 8 * H, addXp);
    expect(Math.max(...again.monsters.map(m => m.level))).toBeLessThanOrEqual(trainingCap(1));
  });
});

describe('v0.7.2 landing-aware fork choice', () => {
  /** Every fork met while playing raids on many seeds, with the Auto-path choice taken each time. */
  function forks(seeds: number) {
    const out: { c: CompanyState; r: NonNullable<CompanyState['raid']>; pick: number }[] = [];
    for (let s = 0; s < seeds; s++) {
      let c: CompanyState = { ...newCompany(`fork-${s}`), gold: 1e6 };
      c = startRaid(c, 1);
      for (let i = 0; i < 400 && c.raid; i++) {
        const r = c.raid;
        if (r.stage === 'roll') c = rollDie(c);
        else if (r.stage === 'fork') { const pick = bestFork(c, r); out.push({ c, r, pick }); c = choosePath(c, pick); }
        else if (r.stage === 'battle') c = resolveRaidBattle(c);
        else if (r.stage === 'pick') c = pickOffer(c, r.offer![0]!);
        else if (r.stage === 'build') c = chooseBuild(c, 0);
        else if (r.stage === 'memo') c = chooseMemo(c, 0);
      }
    }
    return out;
  }
  const all = forks(40);
  it('meets forks and picks both branches across seeds', () => {
    expect(all.length).toBeGreaterThan(30);
    const firstPicked = all.filter(f => f.pick === f.r.fork!.options[0]).length;
    expect(firstPicked).toBeGreaterThan(0);
    expect(firstPicked).toBeLessThan(all.length);
  });
  it('never picks a campfire landing when the other branch lands on a trap', () => {
    let contrasts = 0;
    for (const { c, r, pick } of all) {
      const d = dungeonOf(c, r.dungeon);
      const land = forkLandings(c, r).map(o => ({ ...o, kind: o.landing === null ? 'fork' : d.tiles[o.landing]!.kind }));
      if (land.some(o => o.kind === 'trap') && land.some(o => o.kind === 'campfire')) {
        contrasts += 1;
        expect(land.find(o => o.option === pick)!.kind).not.toBe('campfire');
      }
      // The scorer uses the very walk the fork buttons use.
      for (const o of land) expect(o.path).toEqual(walk(layoutOf(d), r.fork!.at, r.fork!.steps, o.option).path);
    }
    expect(contrasts).toBeGreaterThan(5); // 40 seeds meet 300+ forks, about a dozen of them trap-versus-campfire
  });
  it('prefers a trap landing in a constructed fork', () => {
    const f = all.find(x => { const l = forkLandings(x.c, x.r); return l.length === 2 && l.every(o => o.landing) && l[0]!.landing !== l[1]!.landing; })!;
    expect(f).toBeTruthy();
    const { c, r } = f;
    const d = dungeonOf(c, r.dungeon);
    const [a, b] = forkLandings(c, r) as [ReturnType<typeof forkLandings>[number], ReturnType<typeof forkLandings>[number]];
    const tiles = d.tiles.map((t, i) => (i === a.landing ? { ...t, kind: 'campfire' as const, trap: undefined } : i === b.landing ? { kind: 'trap' as const, trap: 'spikes' as const, level: 1 } : t));
    const rigged = { ...c, dungeons: c.dungeons.map(x => (x.n === d.n ? { ...x, tiles } : x)) };
    expect(bestFork(rigged, r)).toBe(b.option);
    const flipped = { ...c, dungeons: c.dungeons.map(x => (x.n === d.n ? { ...x, tiles: d.tiles.map((t, i) => (i === b.landing ? { ...t, kind: 'campfire' as const, trap: undefined } : i === a.landing ? { kind: 'trap' as const, trap: 'spikes' as const, level: 1 } : t)) } : x)) };
    expect(bestFork(flipped, r)).toBe(a.option);
  });
});
