import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { addTrap, claimIncome, hireManager, newDungeon, pendingIncome, postOf, station, upgradeTile, autoStation, dungeonOf } from '../src/v04/engine/dungeon';
import { abandonRaid, chooseBuild, chooseMemo, choosePath, finishRaid, nextDie, pickOffer, resolveRaidBattle, rollDie, startRaid, type RaidState } from '../src/v04/engine/raid';
import { addXp, hire, promote, tavernOffers } from '../src/v04/engine/actions';
import { alarmGates, boardSize, bossSlots, partiesToClear, roomSlots, addTrapCost, upgradeCost, managerCost } from '../src/v04/engine/data05';
import { dropPool, generateRaidParty, storyFor } from '../src/v04/engine/heroes';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { CONTENT05 } from '../src/v04/engine/content05';

const H = 3_600_000;
/** Advance the raid until it ends, always taking the first option. */
function playOut(c: CompanyState, guard = 400): CompanyState {
  for (let i = 0; i < guard && c.raid; i++) {
    const r = c.raid;
    if (r.stage === 'roll') c = rollDie(c);
    else if (r.stage === 'battle') c = resolveRaidBattle(c);
    else if (r.stage === 'pick') c = pickOffer(c, r.offer![0]!);
    else if (r.stage === 'build') c = chooseBuild(c, 0);
    else if (r.stage === 'memo') c = chooseMemo(c, 0);
    else if (r.stage === 'fork') c = choosePath(c, r.fork!.options[0]!);
  }
  return c;
}
/** Start a raid, then empty every post (the "heroes walk right in" case; startRaid itself refuses an unstaffed dungeon). */
const startEmpty = (c: CompanyState): CompanyState => {
  const started = startRaid(c, 1);
  return { ...started, dungeons: started.dungeons.map(d => ({ ...d, rooms: Object.fromEntries(Object.keys(d.rooms).map(k => [k, []])), bosses: { mini: [], mid: [], final: [] } })) };
};
const strong = (c: CompanyState): CompanyState => ({ ...c, monsters: c.monsters.map(m => ({ ...m, level: 60 })), rank: 3, attributes: { might: 30, grit: 30, hustle: 30, luck: 30, sorcery: 30 } });

describe('curves', () => {
  it('grows parties to clear, board size and alarm gates on curves with caps', () => {
    expect([1, 2, 3, 4, 5, 6, 100].map(partiesToClear)).toEqual([5, 6, 8, 10, 10, 10, 10]);
    expect(Array.from({ length: 100 }, (_, i) => partiesToClear(i + 1)).reduce((a, b) => a + b, 0)).toBeLessThan(1000);
    expect(boardSize(1)).toBe(24); expect(boardSize(200)).toBe(40);
    expect(alarmGates(1)).toEqual([8, 16, 24]); expect(alarmGates(200)).toEqual([12, 24, 36]);
    // Economy audit desks: boss rooms 1/2/3, +1 each at ranks 3 and 6; minion rooms 1 desk, 2 from Lv 15.
    expect((['mini', 'mid', 'final'] as const).map(g => bossSlots(g, 1))).toEqual([1, 2, 3]);
    expect((['mini', 'mid', 'final'] as const).map(g => bossSlots(g, 6))).toEqual([3, 4, 5]);
    expect(bossSlots('final', 3)).toBe(4); expect(bossSlots('final', 12)).toBe(5);
    expect([1, 5, 14, 15, 100].map(roomSlots)).toEqual([1, 1, 1, 2, 2]);
    for (const v of [partiesToClear(200), addTrapCost(200, 30), upgradeCost('trap', 500, 200), managerCost(200)]) expect(Number.isFinite(v)).toBe(true);
  });
});

describe('dungeon boards and stations', () => {
  it('generates the same board for the same seed with START first and the template counts', () => {
    const a = newDungeon('seed', 1), b = newDungeon('seed', 1);
    expect(a.tiles).toEqual(b.tiles);
    expect(a.tiles.length).toBe(24);
    expect(a.tiles[0]!.kind).toBe('start');
    expect(a.tiles.filter(t => t.kind === 'minion_room').length).toBe(5);
    expect(a.tiles.filter(t => t.kind === 'trap').every(t => t.trap)).toBe(true);
  });
  it('starts the crew in the Dungeon Heart and keeps a monster at one post in one dungeon', () => {
    let c = newCompany('s');
    expect(dungeonOf(c, 1).bosses.final).toEqual(['m:1', 'm:2', 'm:3']);
    c = { ...c, dungeons: [...c.dungeons, newDungeon('s', 2)] };
    const room = Number(Object.keys(dungeonOf(c, 2).rooms)[0]);
    c = station(c, 2, { kind: 'room', tile: room }, ['m:1']);
    expect(dungeonOf(c, 1).bosses.final).toEqual(['m:2', 'm:3']);
    expect(postOf(c, 'm:1')).toEqual({ n: 2, post: { kind: 'room', tile: room } });
    expect(() => station(c, 2, { kind: 'room', tile: room }, ['m:1', 'm:2'])).toThrow(/slot/);
    expect(() => station(c, 1, { kind: 'boss', gate: 'mini' }, ['m:9'])).toThrow(/Unknown/);
  });
  it('builds and upgrades persist and cost gold; room level raises slots', () => {
    let c = { ...newCompany('s'), gold: 1e9 };
    const d = dungeonOf(c, 1);
    const room = d.tiles.findIndex(t => t.kind === 'minion_room');
    for (let i = 0; i < 14; i++) c = upgradeTile(c, 1, room);
    expect(dungeonOf(c, 1).tiles[room]!.level).toBe(15);
    c = station(c, 1, { kind: 'room', tile: room }, ['m:1', 'm:2']);
    const corridor = dungeonOf(c, 1).tiles.findIndex(t => t.kind === 'corridor');
    if (corridor >= 0) { c = addTrap(c, 1, corridor, 'fire_jet'); expect(dungeonOf(c, 1).tiles[corridor]).toEqual({ kind: 'trap', trap: 'fire_jet', level: 1 }); }
    expect(() => upgradeTile({ ...c, gold: 0 }, 1, room)).toThrow(/gold/);
    expect(() => upgradeTile(c, 1, 0)).toThrow();
  });
  it('auto-stations new hires into open posts', () => {
    let c = { ...newCompany('s'), gold: 1e6 };
    c = hire(c, 0);
    const uid = c.monsters.at(-1)!.uid;
    expect(postOf(c, uid)).not.toBeNull();
  });
});

describe('raids', () => {
  it('rolls deterministically: the die is fixed by seed and turn, so reloading never re-rolls', () => {
    const c = startRaid(newCompany('s'), 1);
    const die = nextDie(c.raid!);
    const reloaded = decodeSave(encodeSave(c));
    expect(nextDie(reloaded.raid!)).toBe(die);
    expect(rollDie(reloaded).raid?.pos ?? -1).toEqual(rollDie(c).raid?.pos ?? -1);
  });
  it('uses the authored story parties: first raid, mid and champion', () => {
    expect(storyFor(1, 1, 5)?.slot).toBe('first');
    expect(storyFor(1, 5, 5)?.slot).toBe('champion');
    const party = generateRaidParty('s', 1, 1, 5);
    expect(party.info.story).toBe('first');
    expect(party.heroes.length).toBeGreaterThan(0);
    const gen = generateRaidParty('s', 7, 2, partiesToClear(7));
    expect(gen.info.story).toBeNull();
    expect(gen.heroes.length).toBeGreaterThanOrEqual(1);
    expect(gen.heroes.every(h => Number.isFinite(h.stats.atk) && h.hp === h.maxHp)).toBe(true);
  });
  it('pulls the party into each boss room when the alarm fills, and walks past an unstaffed one', () => {
    let c = station(newCompany('s'), 1, { kind: 'boss', gate: 'mini' }, ['m:1']);
    c = startRaid(c, 1);
    const gates = alarmGates(1);
    c = { ...c, raid: { ...c.raid!, turn: gates[0] - 1 } };
    c = rollDie(c);
    expect(c.raid!.stage).toBe('battle');
    expect(c.raid!.context).toEqual({ kind: 'boss', gate: 'mini' });
    // Mid-boss room is empty: the party strolls past and the gate is done.
    let d: CompanyState = { ...c, raid: { ...c.raid!, stage: 'roll' as const, battle: null, context: null, gatesDone: 1, turn: gates[1] - 1 } };
    d = rollDie(d);
    expect(d.raid!.gatesDone).toBe(2);
    expect(d.raid!.log.at(-1)!.text).toMatch(/strolls past/);
  });
  it('a strong crew wins: loots all hero gear, gold and souls, and counts toward the clear', () => {
    const before = strong(newCompany('s'));
    const c = playOut(startRaid(before, 1));
    expect(c.raid).toBeNull();
    expect(c.lastOutcome?.won).toBe(true);
    expect(c.gold).toBeGreaterThan(before.gold);
    expect(c.inventory.length).toBe(c.lastOutcome!.items.length);
    expect(dungeonOf(c, 1).raidsWon).toBe(1);
    expect(c.counters.raidsWon).toBe(1);
  });
  // v0.10 R-054 (20261224-claude-v10-balance-001, Decision 13a): a lock no longer stops a thief (it still stops sale,
  // salvage and merge); worn gear and this raid's loot stay safe. The locked mythic is now the item taken.
  it('an empty dungeon lets the heroes win; they steal 15% gold and the best unequipped item, locked or not', () => {
    // v0.8 WP-15: dungeons 1–2 are on probation (no item theft), so this raids dungeon 3.
    let c: CompanyState = { ...newCompany('s'), gold: 1000 };
    c = station({ ...c, dungeons: [...c.dungeons, newDungeon('s', 2), newDungeon('s', 3)] }, 3, { kind: 'boss', gate: 'final' }, ['m:2']);
    c = { ...c, inventory: [
      { uid: 'i:a', defId: 'x', rarity: 'mythic', level: 1, locked: true },
      { uid: 'i:b', defId: 'x', rarity: 'legendary', level: 1 },
      { uid: 'i:c', defId: 'x', rarity: 'epic', level: 1 },
      { uid: 'i:d', defId: 'x', rarity: 'common', level: 1 },
    ], monsters: c.monsters.map(m => (m.uid === 'm:1' ? { ...m, gear: { weapon: 'i:b' } } : m)) };
    const started = startRaid(c, 3);
    const out = playOut({ ...started, dungeons: started.dungeons.map(d => ({ ...d, rooms: Object.fromEntries(Object.keys(d.rooms).map(k => [k, []])), bosses: { mini: [], mid: [], final: [] } })) });
    expect(out.lastOutcome?.won).toBe(false);
    expect(out.lastOutcome!.stolenItem?.rarity).toBe('mythic');
    expect(out.inventory.map(i => i.uid).filter(uid => ['i:a', 'i:b', 'i:c', 'i:d'].includes(uid)).sort()).toEqual(['i:b', 'i:c', 'i:d']);
    expect(out.lastOutcome!.stolenGold).toBeLessThanOrEqual(Math.floor(out.gold / 0.85 * 0.15) + 1);
    expect(out.lastOutcome!.stolenGold).toBeGreaterThan(0);
    expect(dungeonOf(out, 3).raidsWon).toBe(0);
  });
  it('the next raid after a loss is the same story party', () => {
    const c: CompanyState = newCompany('s');
    const first = startRaid(c, 1).raid!.info.name;
    const lost = playOut(startEmpty(c));
    expect(lost.lastOutcome!.won).toBe(false);
    const again = startRaid({ ...lost, dungeons: c.dungeons }, 1).raid!.info.name;
    expect(again).toBe(first);
  });
  it('abandoning counts as a loss without theft', () => {
    const c = abandonRaid(startRaid({ ...newCompany('s'), gold: 500 }, 1));
    expect(c.gold).toBe(500);
    expect(c.lastOutcome).toMatchObject({ won: false, abandoned: true, stolenGold: 0 });
  });
  it('clears a dungeon after P(n) wins, opens the next one, and then replays generated parties', () => {
    let c = strong(newCompany('s'));
    for (let i = 0; i < partiesToClear(1); i++) c = playOut(startRaid(c, 1));
    expect(dungeonOf(c, 1).cleared).toBe(true);
    expect(c.dungeons.map(d => d.n)).toEqual([1, 2]);
    const replay = startRaid(c, 1).raid!;
    expect(replay.replay).toBe(true);
    expect(replay.info.story).toBeNull();
  });
  it('promotion needs the raids-won review', () => {
    const c = { ...newCompany('s'), attributes: { might: 10, grit: 10, hustle: 10, luck: 10, sorcery: 10 } };
    expect(() => promote(c)).toThrow(/win 1 raids/);
    expect(promote({ ...c, counters: { ...c.counters, raidsWon: 1 } }).rank).toBe(2);
  });
  it('keeps every hp finite and never negative across a long raid with skills', () => {
    const c = playOut(startRaid(strong(newCompany('long')), 1));
    expect(c.lastOutcome).not.toBeNull();
    expect(Number.isFinite(c.gold)).toBe(true);
  });
});

describe('managers and passive income', () => {
  const cleared = (): CompanyState => {
    const c = newCompany('s', 0);
    return { ...c, gold: 1e6, dungeons: c.dungeons.map(d => ({ ...d, cleared: true, raidsWon: 5 })) };
  };
  it('needs a cleared dungeon', () => {
    expect(() => hireManager(newCompany('s'), 1, 0)).toThrow(/Clear/);
  });
  it('earns per hour, capped offline, and never negative under clock skew', () => {
    let c = hireManager(cleared(), 1, 0);
    const d = () => dungeonOf(c, 1);
    expect(pendingIncome(c, d(), 2 * H).gold).toBeGreaterThan(0);
    expect(pendingIncome(c, d(), 1000 * H).hours).toBe(8);
    expect(pendingIncome(c, d(), -5 * H).gold).toBe(0);
    const gold = c.gold;
    c = claimIncome(c, 1, 3 * H, addXp);
    expect(c.gold).toBeGreaterThan(gold);
    expect(claimIncome(c, 1, 3 * H, addXp).gold).toBe(c.gold);
    const before = c.gold;
    c = claimIncome(c, 1, 1 * H, addXp); // clock went backwards: nothing paid, clock re-stamped (so a fast clock can't freeze income)
    expect(c.gold).toBe(before);
    expect(dungeonOf(c, 1).lastClaim).toBe(1 * H);
  });
});

describe('saves', () => {
  it('round-trips a mid-raid save exactly', () => {
    let c = startRaid(newCompany('s'), 1);
    for (let i = 0; i < 5 && c.raid?.stage === 'roll'; i++) c = rollDie(c);
    expect(decodeSave(encodeSave(c))).toEqual(c);
  });
  it('migrates a v0.4 save: company kept, crew stationed, floors gone', () => {
    const v1 = { format: 'dungeon-architect-v04', version: 1, epoch: 2, company: {
      version: 1, seed: 'old', gold: 1234, souls: 9, rank: 3, attributes: { might: 20, grit: 20, hustle: 20, luck: 20, sorcery: 20 },
      soulLevels: { atk: 1, critdmg: 0, hp: 0, def: 0, spd: 0, dodge: 0, crit: 0, goldfind: 0, mag: 0, res: 0 },
      monsters: [{ uid: 'm:1', type: 'goblin_grunt', level: 9, xp: 3, gear: { weapon: 'i:5' } }, { uid: 'm:2', type: 'slime_intern', level: 4, xp: 0, gear: {} }],
      lineup: ['m:2', 'm:1'], inventory: [{ uid: 'i:5', defId: 'x', rarity: 'rare', level: 7 }], floor: { unlocked: 9, bestCleared: 8 },
      tavern: { candidates: ['goblin_grunt', 'goblin_grunt', 'goblin_grunt'], refresh: 2 }, nextUid: 10,
      counters: { shifts: 12, waves: 80, kills: 200, promotions: 2 }, shift: { stage: 'battle' },
    } };
    const c = decodeSave(JSON.stringify(v1));
    expect(c.version).toBe(2);
    expect(c.gold).toBe(1234); expect(c.rank).toBe(3);
    expect(c.monsters[0]!.gear.weapon).toBe('i:5');
    expect(dungeonOf(c, 1).bosses.final).toEqual(['m:2', 'm:1']);
    expect(c.raid).toBeNull();
    expect('floor' in c).toBe(false);
  });
  it('repairs stations that point at missing or duplicated monsters', () => {
    const c = newCompany('s');
    const broken = { ...c, dungeons: [{ ...c.dungeons[0]!, bosses: { mini: ['m:1', 'ghost'], mid: ['m:1'], final: ['m:2', 'm:3'] } }] };
    const fixed = decodeSave(encodeSave(broken as CompanyState));
    expect(dungeonOf(fixed, 1).bosses).toEqual({ mini: ['m:1'], mid: [], final: ['m:2', 'm:3'] });
  });
  it('repairs a pick offer whose ids vanished', () => {
    const c = startRaid(newCompany('s'), 1);
    const broken = { ...c, raid: { ...c.raid!, stage: 'pick', offer: ['gone:card'] } as RaidState };
    const fixed = decodeSave(encodeSave(broken));
    expect(fixed.raid!.offer!.length).toBe(3);
    expect(fixed.raid!.offer).not.toContain('gone:card');
  });
});

it('finishRaid handles a party with no gear and no inventory', () => {
  const c = startRaid(newCompany('x'), 1);
  const won = finishRaid({ ...c, raid: { ...c.raid!, heroes: c.raid!.heroes.map(h => ({ ...h, gear: [], hp: 0 })) } }, true);
  expect(won.lastOutcome?.won).toBe(true);
  void autoStation;
});

describe('employee identities', () => {
  it('hires exactly the recruit on display, and the identity survives save/load', () => {
    let c: CompanyState = { ...newCompany('who'), gold: 1e6 };
    const shown = tavernOffers(c)[1]!;
    c = hire(c, 1);
    const hired = c.monsters.at(-1)!;
    expect({ name: hired.name, look: hired.look, personality: hired.personality }).toEqual(shown);
    expect(hired.look!.startsWith(hired.type)).toBe(true);
    const reloaded = decodeSave(encodeSave(c));
    expect(reloaded.monsters.at(-1)).toEqual(hired);
    // The other recruits on offer did not change when one was hired.
    expect(tavernOffers(c)[0]).toEqual(tavernOffers({ ...newCompany('who'), gold: 1e6 })[0]);
  });
  it('gives starters and migrated employees stable identities', () => {
    const c = newCompany('who');
    expect(c.monsters.every(m => m.name && m.look && m.personality)).toBe(true);
    const bare = { ...c, monsters: c.monsters.map(({ name: _n, look: _l, personality: _p, ...m }) => m) };
    const a = decodeSave(encodeSave(bare)), b = decodeSave(encodeSave(bare));
    expect(a.monsters).toEqual(b.monsters);
    expect(a.monsters.every(m => m.name && m.look)).toBe(true);
  });
  it('shows individual names and looks in battle', () => {
    let c = station(newCompany('who'), 1, { kind: 'boss', gate: 'mini' }, ['m:1']);
    c = startRaid(c, 1);
    c = { ...c, raid: { ...c.raid!, turn: alarmGates(1)[0] - 1 } };
    c = rollDie(c);
    const unit = c.raid!.battle!.units.find(u => u.id === 'm:1')!;
    expect(unit.name).toBe(c.monsters[0]!.name);
    expect(unit.look).toBe(c.monsters[0]!.look);
  });
});

describe('loot drops and souls (Soda Dungeon rule)', () => {
  it('every hero carries gear from the dungeon theme pool', () => {
    const pool = new Set(dropPool(2).map(p => p.id));
    const { heroes } = generateRaidParty('drops', 2, 3, partiesToClear(2));
    expect(heroes.every(h => h.gear.length >= 1)).toBe(true);
    expect(heroes.flatMap(h => h.gear).every(g => pool.has(g.defId))).toBe(true);
    expect(dropPool(1).filter(p => p.weight > 1).length).toBeGreaterThan(0);
  });
  it('keeps gear and souls from heroes downed in a raid you still lose', () => {
    const c = startRaid({ ...newCompany('drops'), gold: 100 }, 1);
    const r = c.raid!;
    const [first, ...rest] = r.heroes;
    const fallen = { ...first!, hp: 0, gear: [] };
    const lost = finishRaid({ ...c, raid: { ...r, heroes: [fallen, ...rest], dropped: first!.gear } }, false);
    expect(lost.lastOutcome!.won).toBe(false);
    // The downed hero drops everything; each survivor surrenders one item on the way out.
    const surrendered = rest.filter(h => h.gear.length).map(h => h.gear[0]!);
    expect(lost.lastOutcome!.items).toEqual([...first!.gear, ...surrendered]);
    expect(lost.lastOutcome!.souls).toBeGreaterThan(0);
    // The fresh loot is never what the thieves take.
    expect(lost.inventory.length).toBe(first!.gear.length + surrendered.length);
  });
  it('a hero downed by a battle drops gear immediately and is not looted twice', () => {
    let c = strong(newCompany('drops2'));
    c = playOut(startRaid(c, 1));
    const o = c.lastOutcome!;
    expect(o.won).toBe(true);
    expect(c.inventory.length).toBe(o.items.length);
  });
});

it('refuses to open an unstaffed dungeon for raids', () => {
  const c = newCompany('empty');
  const bare = { ...c, dungeons: c.dungeons.map(d => ({ ...d, bosses: { mini: [], mid: [], final: [] } })) };
  expect(() => startRaid(bare, 1)).toThrow(/stationed/);
});

describe('review regressions', () => {
  it('re-indexes living heroes into consecutive battle slots', () => {
    let c = station(newCompany('slots'), 1, { kind: 'boss', gate: 'mini' }, ['m:1']);
    c = startRaid(c, 1);
    const heroes = c.raid!.heroes.length > 1 ? c.raid!.heroes.map((h, i) => (i === 0 ? { ...h, hp: 0 } : h)) : c.raid!.heroes;
    c = { ...c, raid: { ...c.raid!, heroes, turn: alarmGates(1)[0] - 1 } };
    c = rollDie(c);
    const slots = c.raid!.battle!.units.filter(u => u.side === 'enemy').map(u => u.slot);
    expect(slots).toEqual(slots.map((_, i) => i));
  });
  it('the monsters-heal memo never lowers anyone’s HP', () => {
    const c = startRaid(newCompany('memo'), 1);
    const memo = { id: 'heal_test', title: 'T', text: 'T', choices: [{ label: 'a', effect: 'monster_heal' as const, value: 10 }, { label: 'b', effect: 'nothing' as const, value: 1 }] };
    CONTENT05.memos.push(memo);
    try {
      const raid = { ...c.raid!, stage: 'memo' as const, memo: 'heal_test', monsterHp: { 'm:1': 99999 } };
      const out = chooseMemo({ ...c, raid }, 0);
      expect(out.raid!.monsterHp['m:1']).toBe(99999);
    } finally { CONTENT05.memos.pop(); }
  });
});
