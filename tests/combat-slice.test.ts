import { describe, expect, it } from 'vitest';
import { CONTENT } from '../src/engine/content';
import { createRun, generateHero, type Hero, type RoomInstance, type RunState } from '../src/engine/state';
import {
  assignMonster, attachSupport, buildRoom, chooseStarter, installTrap,
  moveRoom, recruitMonster, removeRoom,
} from '../src/engine/layout';
import { advanceBattle, beginBattle, type BattleKind, type BattleSession } from '../src/engine/combat';

const SEED = 'qa-p00-combat-001';

function fixture(starter = 'GOBLIN_BARRACKS'): RunState {
  return chooseStarter(createRun(SEED), starter);
}

function room(run: RunState, definitionId: string): RoomInstance {
  const found = run.rooms.find((r) => r.definitionId === definitionId);
  if (!found) throw new Error('Fixture missing room: ' + definitionId);
  return found;
}

function member(run: RunState, definitionId: string): string {
  const found = run.roster.find((m) => m.definitionId === definitionId);
  if (!found) throw new Error('Fixture missing roster member: ' + definitionId);
  return found.id;
}

/** Override stats deliberately but preserve the actual seed/incident identity. */
function warrior(run: RunState, overrides: Partial<Hero> = {}): Hero {
  return {
    ...generateHero(run.seed, run.incident),
    classId: 'WARRIOR', personalityId: 'GREEDY', hp: 18, maxHp: 18, attack: 4, defense: 2,
    ...overrides,
  };
}

function resolve(run: RunState, hero: Hero = warrior(run), kind: BattleKind = 'regular') {
  const started = beginBattle(run, hero, kind);
  return advanceBattle(started.run, started.battle, started.battle.events.length);
}

function drops(battle: BattleSession, field: 'heroHp' | 'coreHp'): number[] {
  let hp = battle.initial[field];
  const result: number[] = [];
  for (const event of battle.events) {
    if (event.snapshot[field] < hp) result.push(hp - event.snapshot[field]);
    hp = event.snapshot[field];
  }
  return result;
}

function roomHeroDrops(battle: BattleSession, roomId: string): number[] {
  let hp = battle.initial.heroHp;
  const result: number[] = [];
  for (const event of battle.events) {
    if (event.snapshot.roomId === roomId && event.snapshot.heroHp < hp) {
      result.push(hp - event.snapshot.heroHp);
    }
    hp = event.snapshot.heroHp;
  }
  return result;
}

function monsterDrops(battle: BattleSession, rosterId: string): number[] {
  let hp = battle.initial.monsterHp[rosterId];
  if (hp === undefined) throw new Error('Fixture missing monster in initial snapshot');
  const result: number[] = [];
  for (const event of battle.events) {
    const current = event.snapshot.monsterHp[rosterId];
    if (current === undefined) throw new Error('Timeline lost monster record');
    if (current < hp) result.push(hp - current);
    hp = current;
  }
  return result;
}

function atomicFailure(run: RunState, action: (state: RunState) => unknown): void {
  const before = structuredClone(run);
  expect(() => action(run)).toThrow();
  expect(run).toEqual(before);
}

describe('P00-02 layout — independent transaction fixtures', () => {
  it.each([
    ['SPIKE_CORRIDOR', 'GOBLIN_GUARD', false],
    ['GOBLIN_BARRACKS', 'GOBLIN_GUARD', true],
    ['MIMIC_NEST', 'MIMIC', true],
  ] as const)('consumes starter %s once, for free, with exactly its disclosed recruit', (definitionId, monsterId, assigned) => {
    const start = createRun(SEED);
    const before = structuredClone(start);
    expect(start.phase).toBe('starter');
    expect(start.nextRoomId).toBe(1);
    expect(start.nextRosterId).toBe(1);
    const selected = chooseStarter(start, definitionId);
    expect(start).toEqual(before);
    expect(selected).not.toBe(start);
    expect(selected).toMatchObject({ phase: 'planning', incident: 2, shift: 1, gold: 25, roomOffer: [] });
    expect(selected.rooms).toHaveLength(1);
    expect(selected.roster).toHaveLength(1);
    expect(room(selected, definitionId).occupantIds)
      .toEqual(assigned ? [member(selected, monsterId)] : []);
    expect(selected.nextRoomId).toBeGreaterThan(start.nextRoomId);
    expect(selected.nextRosterId).toBeGreaterThan(start.nextRosterId);
    atomicFailure(selected, (r) => chooseStarter(r, definitionId));
  });

  it('rejects non-offered/unknown starter and paid requests before starter selection', () => {
    const start = createRun(SEED);
    atomicFailure(start, (r) => chooseStarter(r, 'BLACKSMITH'));
    atomicFailure(start, (r) => chooseStarter(r, 'NO_SUCH_ROOM'));
    const limited = { ...start, roomOffer: ['SPIKE_CORRIDOR'] };
    atomicFailure(limited, (r) => chooseStarter(r, 'MIMIC_NEST'));
    atomicFailure(start, (r) => buildRoom(r, 'SPIKE_CORRIDOR'));
    atomicFailure(start, (r) => recruitMonster(r, 'MIMIC'));
  });

  it('charges exact authored costs, prevents hidden recruits and negative gold', () => {
    const start = fixture();
    const state = buildRoom(start, 'MIMIC_NEST');
    expect(start.gold).toBe(25);
    expect(start.rooms).toHaveLength(1);
    expect(state.gold).toBe(9);
    expect(state.roster).toEqual(start.roster);
    expect(room(state, 'MIMIC_NEST').occupantIds).toEqual([]);
    const paid = recruitMonster(state, 'SPIDER');
    expect(paid.gold).toBe(1);
    expect(paid.roster).toHaveLength(2);
    expect(state.roster).toHaveLength(1);
    atomicFailure(paid, (r) => recruitMonster(r, 'GOBLIN_GUARD'));
    atomicFailure(paid, (r) => buildRoom(r, 'SPIKE_CORRIDOR'));
    atomicFailure(paid, (r) => installTrap(r, room(r, 'MIMIC_NEST').id, 'NET'));
    atomicFailure(paid, (r) => recruitMonster(r, 'NO_SUCH_MONSTER'));
  });

  it('enforces path capacity and roster capacity atomically', () => {
    let run = { ...fixture(), gold: 100 };
    run = buildRoom(run, 'SPIKE_CORRIDOR');
    run = buildRoom(run, 'MIMIC_NEST');
    expect(run.rooms.filter((r) => r.definitionId !== 'BLACKSMITH')).toHaveLength(3);
    atomicFailure(run, (r) => buildRoom(r, 'SPIKE_CORRIDOR'));
    for (const monster of ['GOBLIN_GUARD', 'SPIDER', 'MIMIC']) run = recruitMonster(run, monster);
    expect(run.roster).toHaveLength(4);
    atomicFailure(run, (r) => recruitMonster(r, 'MIMIC'));
  });

  it('moves and unassigns uniquely; rejects overflow, spike occupants and invalid ID', () => {
    let run = { ...fixture(), gold: 100 };
    run = buildRoom(run, 'MIMIC_NEST');
    run = buildRoom(run, 'SPIKE_CORRIDOR');
    run = recruitMonster(run, 'MIMIC');
    const guard = member(run, 'GOBLIN_GUARD');
    const mimic = member(run, 'MIMIC');
    const nest = room(run, 'MIMIC_NEST').id;
    const barracks = room(run, 'GOBLIN_BARRACKS').id;
    const before = structuredClone(run);
    run = assignMonster(run, guard, nest);
    expect(run.rooms.find((r) => r.id === barracks)?.occupantIds).toEqual([]);
    expect(run.rooms.find((r) => r.id === nest)?.occupantIds).toEqual([guard]);
    expect(before.rooms.find((r) => r.id === barracks)?.occupantIds).toEqual([guard]);
    atomicFailure(run, (r) => assignMonster(r, mimic, nest));
    atomicFailure(run, (r) => assignMonster(r, mimic, room(r, 'SPIKE_CORRIDOR').id));
    atomicFailure(run, (r) => assignMonster(r, 'not-a-member', barracks));
    atomicFailure(run, (r) => assignMonster(r, mimic, 'not-a-room'));
    run = assignMonster(run, guard, null);
    expect(run.rooms.every((r) => !r.occupantIds.includes(guard))).toBe(true);
    expect(run.roster.some((m) => m.id === guard)).toBe(true);
    run = assignMonster(run, mimic, nest);
    expect(run.rooms.flatMap((r) => r.occupantIds)).toEqual([mimic]);
    expect(run.gold).toBe(before.gold);
  });

  it('pays for exactly one trap and never replaces an existing one', () => {
    const original = fixture('SPIKE_CORRIDOR');
    const id = room(original, 'SPIKE_CORRIDOR').id;
    const run = installTrap(original, id, 'DARTS');
    expect(run.gold).toBe(19);
    expect(room(run, 'SPIKE_CORRIDOR').trapId).toBe('DARTS');
    expect(room(original, 'SPIKE_CORRIDOR').trapId).toBeUndefined();
    atomicFailure(run, (r) => installTrap(r, id, 'NET'));
    atomicFailure(original, (r) => installTrap(r, id, 'NO_SUCH_TRAP'));
    atomicFailure(original, (r) => installTrap(r, 'NO_SUCH_ROOM', 'NET'));
  });

  it('keeps instance IDs monotonic; removes without refund or destroying roster', () => {
    const original = fixture();
    const originalRoom = room(original, 'GOBLIN_BARRACKS');
    const removed = removeRoom(original, originalRoom.id);
    expect(removed.rooms).toEqual([]);
    expect(removed.roster).toEqual(original.roster);
    expect(removed.gold).toBe(original.gold);
    const rebuilt = buildRoom(removed, 'GOBLIN_BARRACKS');
    expect(room(rebuilt, 'GOBLIN_BARRACKS').id).not.toBe(originalRoom.id);
    expect(room(rebuilt, 'GOBLIN_BARRACKS').occupantIds).toEqual([]);
    expect(rebuilt.nextRoomId).toBeGreaterThan(removed.nextRoomId);
    expect(rebuilt.gold).toBe(9);
    atomicFailure(rebuilt, (r) => removeRoom(r, originalRoom.id));
  });

  it('requires support unlock, occupied path target and one slot; preserves attachment on reorder', () => {
    let run = { ...fixture(), gold: 100 };
    const barracksId = room(run, 'GOBLIN_BARRACKS').id;
    atomicFailure({ ...run, incident: 5 }, (r) => buildRoom(r, 'BLACKSMITH', barracksId));
    run = { ...run, incident: 6, shift: 2 };
    run = buildRoom(run, 'MIMIC_NEST');
    const nestId = room(run, 'MIMIC_NEST').id;
    atomicFailure(run, (r) => buildRoom(r, 'BLACKSMITH', nestId));
    atomicFailure(run, (r) => buildRoom(r, 'BLACKSMITH', 'missing-room'));
    const before = run.gold;
    run = buildRoom(run, 'BLACKSMITH', barracksId);
    const smith = room(run, 'BLACKSMITH').id;
    expect(run.gold).toBe(before - 14);
    expect(room(run, 'BLACKSMITH').attachedPathId).toBe(barracksId);
    atomicFailure(run, (r) => buildRoom(r, 'BLACKSMITH', barracksId));
    atomicFailure(run, (r) => attachSupport(r, smith, nestId));
    atomicFailure(run, (r) => installTrap(r, smith, 'NET'));
    atomicFailure(run, (r) => assignMonster(r, member(r, 'GOBLIN_GUARD'), smith));
    run = moveRoom(run, nestId, -1);
    expect(run.rooms.filter((r) => r.definitionId !== 'BLACKSMITH').map((r) => r.id)).toEqual([nestId, barracksId]);
    expect(room(run, 'BLACKSMITH').attachedPathId).toBe(barracksId);
    atomicFailure(run, (r) => moveRoom(r, smith, -1));
    atomicFailure(run, (r) => moveRoom(r, nestId, -1));
    run = removeRoom(run, barracksId);
    expect(room(run, 'BLACKSMITH').attachedPathId).toBeUndefined();
    expect(run.roster).toHaveLength(1);
    run = assignMonster(run, member(run, 'GOBLIN_GUARD'), nestId);
    run = attachSupport(run, smith, nestId);
    expect(room(run, 'BLACKSMITH').attachedPathId).toBe(nestId);
    run = assignMonster(run, member(run, 'GOBLIN_GUARD'), null);
    expect(room(run, 'BLACKSMITH').attachedPathId).toBeUndefined();
  });

  it('rejects changes after battle starts or settles, without modifying state', () => {
    const start = fixture();
    const started = beginBattle(start, warrior(start));
    const settled = advanceBattle(started.run, started.battle, started.battle.events.length);
    for (const locked of [started.run, settled.run, { ...settled.run, phase: 'lost' as const }]) {
      const id = room(locked, 'GOBLIN_BARRACKS').id;
      const guard = member(locked, 'GOBLIN_GUARD');
      const mutations: ((r: RunState) => unknown)[] = [
        (r) => chooseStarter(r, 'MIMIC_NEST'),
        (r) => buildRoom(r, 'SPIKE_CORRIDOR'),
        (r) => recruitMonster(r, 'SPIDER'),
        (r) => assignMonster(r, guard, null),
        (r) => removeRoom(r, id),
        (r) => moveRoom(r, id, -1),
        (r) => installTrap(r, id, 'NET'),
      ];
      for (const mutate of mutations) atomicFailure(locked, mutate);
    }
  });
});

describe('P00-02 combat — independently calculated numeric fixtures', () => {
  it.each([
    ['RECKLESS', [5, 4]],
    ['CAUTIOUS', [3, 2]],
    ['LAZY', [4, 3]],
    ['GREEDY', [4, 3]],
  ] as const)('%s applies direct entry modifier to spike and darts independently', (personalityId, expected) => {
    let run = fixture('SPIKE_CORRIDOR');
    const id = room(run, 'SPIKE_CORRIDOR').id;
    run = installTrap(run, id, 'DARTS');
    const { battle } = beginBattle(run, warrior(run, { personalityId }));
    expect(roomHeroDrops(battle, id)).toEqual(expected);
    expect(battle.events.some((e) => e.kind === 'trap' && e.snapshot.roomId === id)).toBe(true);
  });

  it('checks defeat immediately after entry and cannot strike or fire another trap after KO', () => {
    let run = fixture('SPIKE_CORRIDOR');
    const id = room(run, 'SPIKE_CORRIDOR').id;
    run = installTrap(run, id, 'DARTS');
    const result = resolve(run, warrior(run, { hp: 3, maxHp: 3, personalityId: 'RECKLESS' }));
    expect(result.battle.outcome).toBe('win');
    expect(result.run.core.hp).toBe(40);
    expect(result.run.gold).toBe(27); // 25 − 6 + 8
    expect(roomHeroDrops(result.battle, id)).toEqual([3]); // capped at 0 HP
    expect(result.battle.events.some((e) => e.kind === 'attack')).toBe(false);
    const ko = result.battle.events.findIndex((e) => e.kind === 'ko');
    expect(ko).toBeGreaterThanOrEqual(0);
    expect(result.battle.events.slice(ko + 1).some((e) => e.kind === 'trap' || e.kind === 'attack' || e.kind === 'damage')).toBe(false);
  });

  it('uses minimum normal damage of 1 and bypasses DEF only on direct effects', () => {
    const run = fixture('GOBLIN_BARRACKS');
    const { battle } = beginBattle(run, warrior(run, { hp: 30, maxHp: 30, defense: 100, attack: 1 }));
    const id = room(run, 'GOBLIN_BARRACKS').id;
    expect(roomHeroDrops(battle, id).slice(0, 3)).toEqual([1, 1, 1]);
    expect(monsterDrops(battle, member(run, 'GOBLIN_GUARD')).slice(0, 3)).toEqual([1, 1, 1]);
  });

  it('adds Mimic bonus only on first hit against Greedy; not on subsequent or other trait hits', () => {
    const run = fixture('MIMIC_NEST');
    const id = room(run, 'MIMIC_NEST').id;
    const greedy = beginBattle(run, warrior(run)).battle;
    expect(roomHeroDrops(greedy, id).slice(0, 2)).toEqual([5, 3]); // 5+2−2 then 5−2
    const notGreedy = beginBattle(run, warrior(run, { personalityId: 'CAUTIOUS' })).battle;
    expect(roomHeroDrops(notGreedy, id).slice(0, 2)).toEqual([3, 3]);
  });

  it('applies Mage penetration and Lazy penalty to first normal hero attack only', () => {
    const run = fixture();
    const guard = member(run, 'GOBLIN_GUARD');
    const ordinary = beginBattle(run, warrior(run, { attack: 6 })).battle;
    expect(monsterDrops(ordinary, guard).slice(0, 2)).toEqual([4, 4]);
    const mage = beginBattle(run, warrior(run, {
      classId: 'MAGE', personalityId: 'LAZY', attack: 6, hp: 14, maxHp: 14, defense: 0,
    })).battle;
    expect(monsterDrops(mage, guard).slice(0, 2)).toEqual([4, 5]); // 6−1−(2−1), then 6−(2−1)
  });

  it('activates Paladin bonus at exactly half HP after the monster acts first', () => {
    const run = fixture();
    const guard = member(run, 'GOBLIN_GUARD');
    const threshold = beginBattle(run, warrior(run, {
      classId: 'PALADIN', hp: 11, maxHp: 20, defense: 3,
    })).battle;
    expect(roomHeroDrops(threshold, room(run, 'GOBLIN_BARRACKS').id)[0]).toBe(1);
    expect(monsterDrops(threshold, guard)[0]).toBe(3); // (4+1)−2
    const above = beginBattle(run, warrior(run, {
      classId: 'PALADIN', hp: 12, maxHp: 20, defense: 3,
    })).battle;
    expect(monsterDrops(above, guard).slice(0, 2)).toEqual([2, 3]);
  });

  it('ticks Spider poison on two hero turns even with NET, but NET preserves Lazy until actual normal attack', () => {
    let run = fixture();
    const barracks = room(run, 'GOBLIN_BARRACKS').id;
    run = assignMonster(run, member(run, 'GOBLIN_GUARD'), null);
    run = recruitMonster(run, 'SPIDER');
    const spider = member(run, 'SPIDER');
    run = assignMonster(run, spider, barracks);
    run = installTrap(run, barracks, 'NET');
    const { battle } = beginBattle(run, warrior(run, { personalityId: 'LAZY' }));
    expect(roomHeroDrops(battle, barracks).slice(0, 5)).toEqual([1, 2, 1, 2, 1]);
    expect(monsterDrops(battle, spider).slice(0, 2)).toEqual([3, 4]); // NET skips first turn, then 4−1, then 4
    const firstHeroNormal = battle.events.find((e) => e.kind === 'attack' && e.sourceId === battle.hero.id);
    expect(firstHeroNormal?.snapshot.heroHp).toBe(12); // 18−1−2−1−2 before valid action
    expect(battle.events.filter((e) => e.snapshot.roomId === barracks && e.kind === 'damage'
      && e.targetId === battle.hero.id && e.amount === 2)).toHaveLength(2);
  });

  it('poison dart and Spider poison refresh, never stack; poison bypasses hero DEF', () => {
    let run = fixture();
    const barracks = room(run, 'GOBLIN_BARRACKS').id;
    run = assignMonster(run, member(run, 'GOBLIN_GUARD'), null);
    run = recruitMonster(run, 'SPIDER');
    const spider = member(run, 'SPIDER');
    run = assignMonster(run, spider, barracks);
    run = installTrap(run, barracks, 'POISON_DART');
    const { battle } = beginBattle(run, warrior(run, { defense: 100 }));
    expect(roomHeroDrops(battle, barracks).slice(0, 4)).toEqual([1, 2, 1, 2]);
    const tickAmounts = battle.events.filter((e) => e.snapshot.roomId === barracks && e.kind === 'damage'
      && e.targetId === battle.hero.id && e.amount !== 1).map((e) => e.amount);
    expect(tickAmounts).toEqual([2, 2]);
  });

  it('carries poison from a vacant spike room into the next occupied room; stops ticking after lethal poison', () => {
    let run = { ...fixture('SPIKE_CORRIDOR'), gold: 100 };
    const spike = room(run, 'SPIKE_CORRIDOR').id;
    run = installTrap(run, spike, 'POISON_DART');
    run = buildRoom(run, 'GOBLIN_BARRACKS');
    const barracks = room(run, 'GOBLIN_BARRACKS').id;
    run = assignMonster(run, member(run, 'GOBLIN_GUARD'), barracks);
    run = installTrap(run, barracks, 'NET');
    const result = resolve(run, warrior(run, { hp: 8, maxHp: 8 }));
    expect(roomHeroDrops(result.battle, spike)).toEqual([4]);
    // 8−4 spike−2 guard−2 poison -> KO before the net or a normal hero action.
    expect(roomHeroDrops(result.battle, barracks)).toEqual([2, 2]);
    expect(result.battle.outcome).toBe('win');
    expect(result.battle.events.some((e) => e.kind === 'attack' && e.sourceId === result.battle.hero.id)).toBe(false);
    const ko = result.battle.events.findIndex((e) => e.kind === 'ko' && e.targetId === result.battle.hero.id);
    expect(ko).toBeGreaterThanOrEqual(0);
    expect(result.battle.events.slice(ko + 1).some((e) => e.kind === 'damage')).toBe(false);
    expect(monsterDrops(result.battle, member(run, 'GOBLIN_GUARD'))).toEqual([]);
  });

  it('moves through rooms in instance order; rearrangement changes actual monster exposure', () => {
    let run = fixture();
    run = buildRoom(run, 'SPIKE_CORRIDOR');
    const barracks = room(run, 'GOBLIN_BARRACKS').id;
    const spike = room(run, 'SPIKE_CORRIDOR').id;
    const guard = member(run, 'GOBLIN_GUARD');
    const hero = warrior(run, { hp: 3, maxHp: 3, attack: 20 });
    const original = resolve(run, hero);
    expect(original.battle.outcome).toBe('win');
    expect(monsterDrops(original.battle, guard)).toEqual([14]);
    expect(original.battle.events.filter((e) => e.kind === 'entry'
      && [barracks, spike].includes(e.snapshot.roomId ?? '')).map((e) => e.snapshot.roomId)).toEqual([barracks, spike]);
    const rearrangedRun = moveRoom(run, spike, -1);
    const rearranged = resolve(rearrangedRun, warrior(rearrangedRun, { hp: 3, maxHp: 3, attack: 20 }));
    expect(rearranged.battle.outcome).toBe('win');
    expect(monsterDrops(rearranged.battle, guard)).toEqual([]);
    expect(rearranged.battle.events.filter((e) => e.kind === 'entry'
      && [barracks, spike].includes(e.snapshot.roomId ?? '')).map((e) => e.snapshot.roomId)).toEqual([spike]);
  });

  it('Blacksmith support changes known loss into win, adds +2 ATK and is never traversed', () => {
    const baseline = { ...fixture(), incident: 6, shift: 2, core: { hp: 1, maxHp: 40 } };
    // 7 guard rounds with 2 damage each -> hero 4 HP; lord deals 3 then hero deals 2, core dies at 1 prior HP.
    const without = resolve(baseline, warrior(baseline));
    expect(without.battle.outcome).toBe('loss');
    expect(without.run).toMatchObject({ phase: 'lost', gold: 25, core: { hp: 0, maxHp: 40 } });
    expect(drops(without.battle, 'coreHp')).toEqual([1]);
    const withSmith = buildRoom(baseline, 'BLACKSMITH', room(baseline, 'GOBLIN_BARRACKS').id);
    const supported = resolve(withSmith, warrior(withSmith));
    // Guard's 4+2−2 damage defeats 18 HP in five rounds, no core visit.
    expect(supported.battle.outcome).toBe('win');
    expect(supported.run).toMatchObject({ phase: 'settled', gold: 19, core: { hp: 1, maxHp: 40 } });
    expect(roomHeroDrops(supported.battle, room(withSmith, 'GOBLIN_BARRACKS').id)).toEqual([4, 4, 4, 4, 2]);
    expect(supported.battle.events.some((e) => e.snapshot.roomId === room(withSmith, 'BLACKSMITH').id)).toBe(false);
  });

  it('uses roster order even if occupant assignment order differs and KO units do not act again', () => {
    let run = fixture();
    const guard = member(run, 'GOBLIN_GUARD');
    const barracks = room(run, 'GOBLIN_BARRACKS').id;
    run = assignMonster(run, guard, null);
    run = recruitMonster(run, 'SPIDER');
    const spider = member(run, 'SPIDER');
    run = assignMonster(run, spider, barracks);
    run = assignMonster(run, guard, barracks);
    const { battle } = beginBattle(run, warrior(run, { hp: 100, maxHp: 100, attack: 100, defense: 100 }));
    const attacks = battle.events.filter((e) => e.kind === 'attack' && e.snapshot.roomId === barracks);
    expect(attacks.slice(0, 3).map((e) => e.sourceId)).toEqual([guard, spider, battle.hero.id]);
    expect(attacks.filter((e) => e.sourceId === battle.hero.id).map((e) => e.targetId)).toEqual([guard, spider]);
    expect(attacks.filter((e) => e.sourceId === guard)).toHaveLength(1);
    expect(attacks.filter((e) => e.sourceId === spider)).toHaveLength(2);
  });
});

describe('P00-02 battle replay and settlement', () => {
  it('requires correct hero identity, live core, planning and at least one path room', () => {
    const run = fixture();
    atomicFailure(createRun(SEED), (r) => beginBattle(r));
    atomicFailure({ ...run, core: { hp: 0, maxHp: 40 } }, (r) => beginBattle(r));
    atomicFailure(removeRoom(run, room(run, 'GOBLIN_BARRACKS').id), (r) => beginBattle(r));
    atomicFailure(run, (r) => beginBattle(r, generateHero('wrong-seed', r.incident)));
    const started = beginBattle(run);
    atomicFailure(started.run, (r) => beginBattle(r));
  });

  it('replays deterministic events with unique IDs and independent snapshots, without mutating inputs', () => {
    const run = fixture();
    const before = structuredClone(run);
    const hero = warrior(run);
    const heroBefore = structuredClone(hero);
    const first = beginBattle(run, hero);
    const second = beginBattle(run, hero);
    expect(first).toEqual(second);
    expect(run).toEqual(before);
    expect(hero).toEqual(heroBefore);
    const renamed = beginBattle(run, { ...hero, name: 'Cosmetic rename only' });
    expect(renamed.battle.id).toBe(first.battle.id);
    expect(renamed.battle.events.map(({ message, ...mechanical }) => mechanical)).toEqual(
      first.battle.events.map(({ message, ...mechanical }) => mechanical),
    );
    expect(first.run.phase).toBe('combat');
    expect(first.battle.cursor).toBe(0);
    expect(first.battle.events.length).toBeGreaterThan(0);
    expect(new Set(first.battle.events.map((e) => e.id)).size).toBe(first.battle.events.length);
    expect(first.battle.events.at(-1)?.kind).toBe('settlement');
    const snapObjects = [first.battle.initial, ...first.battle.events.map((e) => e.snapshot)];
    expect(new Set(snapObjects).size).toBe(snapObjects.length);
    expect(new Set(snapObjects.map((s) => s.monsterHp)).size).toBe(snapObjects.length);
    const maxMonsters = first.battle.initial.monsterHp;
    for (const snap of snapObjects) {
      expect(snap.heroHp).toBeGreaterThanOrEqual(0);
      expect(snap.heroHp).toBeLessThanOrEqual(hero.maxHp);
      expect(snap.coreHp).toBeGreaterThanOrEqual(0);
      expect(snap.coreHp).toBeLessThanOrEqual(run.core.maxHp);
      for (const [id, hp] of Object.entries(snap.monsterHp)) {
        expect(hp).toBeGreaterThanOrEqual(0);
        expect(hp).toBeLessThanOrEqual(maxMonsters[id]!);
      }
    }
  });

  it.each([['regular', 8], ['elite', 12], ['champion', 20]] as const)('applies %s reward +%i only when final event is consumed; rejects or no-ops repeated settlement', (kind, reward) => {
    const run = fixture();
    const hero = warrior(run, { hp: 1, maxHp: 1 });
    const started = beginBattle(run, hero, kind);
    expect(started.battle.reward).toBe(reward);
    const before = structuredClone(started);
    const partial = advanceBattle(started.run, started.battle, started.battle.events.length - 1);
    expect(partial.run.phase).toBe('combat');
    expect(partial.run.gold).toBe(run.gold);
    expect(partial.run.core).toEqual(run.core);
    expect(started).toEqual(before);
    const done = advanceBattle(partial.run, partial.battle, 100_000);
    expect(done.battle.cursor).toBe(started.battle.events.length);
    expect(done.run.phase).toBe('settled');
    expect(done.run.gold).toBe(run.gold + reward);
    const saved = structuredClone(done);
    try {
      const repeated = advanceBattle(done.run, done.battle, 1);
      expect(repeated).toEqual(saved);
    } catch (error) {
      // Contract permits rejecting a repeat instead of returning identical settled state.
      if (!(error instanceof Error)) throw error;
      if (error.name === 'AssertionError') throw error;
    }
    expect(done).toEqual(saved);
    atomicFailure(done.run, (r) => advanceBattle(r, partial.battle, 1));
  });

  it('applies core damage only at settlement even though timeline shows damage before settlement', () => {
    const run = fixture();
    const started = beginBattle(run, warrior(run));
    const coreDamageEvent = started.battle.events.findIndex((e) => e.snapshot.coreHp === 38);
    expect(coreDamageEvent).toBeGreaterThanOrEqual(0);
    expect(coreDamageEvent).toBeLessThan(started.battle.events.length - 1);
    const partial = advanceBattle(started.run, started.battle, coreDamageEvent + 1);
    expect(partial.battle.events[partial.battle.cursor - 1]?.snapshot.coreHp).toBe(38);
    expect(partial.run.core.hp).toBe(40);
    expect(partial.run.gold).toBe(25);
    const done = advanceBattle(partial.run, partial.battle, 1000);
    expect(done.run.core.hp).toBe(38);
    expect(done.run.gold).toBe(33);
  });

  it('produces identical settlement at 1, 2, 4 and instant-step replay; core damage persists', () => {
    const state = fixture();
    const hero = warrior(state);
    const replay = (speed: number) => {
      let current = beginBattle(state, hero);
      const max = current.battle.events.length;
      for (let pass = 0; current.run.phase === 'combat' && pass <= max; pass++) {
        const previous = current;
        current = advanceBattle(current.run, current.battle, speed);
        expect(current.battle.cursor).toBe(Math.min(max, previous.battle.cursor + speed));
      }
      return current;
    };
    const one = replay(1);
    expect(one.battle.outcome).toBe('win');
    // Seven guard rounds leave hero at 4 HP; lord attack leaves 1; hero attacks core for 2; lord defeats hero.
    expect(one.run).toMatchObject({ phase: 'settled', gold: 33, core: { hp: 38, maxHp: 40 } });
    expect(one.battle.events.at(-1)?.snapshot.heroHp).toBe(0);
    expect(one.battle.events.at(-1)?.snapshot.coreHp).toBe(38);
    expect(one.run.roster).toEqual(state.roster);
    expect(one.run.rooms).toEqual(state.rooms);
    for (const speed of [2, 4, 100_000]) expect(replay(speed)).toEqual(one);
  });

  it('rejects invalid playback steps and mismatched battle identities without mutation', () => {
    const run = fixture();
    const started = beginBattle(run);
    for (const steps of [0, -1, 1.5, NaN, Infinity]) {
      const previous = structuredClone(started);
      expect(() => advanceBattle(started.run, started.battle, steps)).toThrow();
      expect(started).toEqual(previous);
    }
    atomicFailure(started.run, (r) => advanceBattle(r, { ...started.battle, id: 'spoofed-id' }, 1));
    const other = beginBattle(chooseStarter(createRun('different-seed'), 'GOBLIN_BARRACKS'));
    atomicFailure(started.run, (r) => advanceBattle(r, other.battle, 1));
    const sameSeedDifferentKind = beginBattle(run, started.battle.hero, 'elite');
    const sameSeedDifferentFixture = beginBattle(run, warrior(run, { hp: 3, maxHp: 3 }), 'regular');
    for (const mismatch of [sameSeedDifferentFixture, sameSeedDifferentKind]) {
      expect(mismatch.battle.id).not.toBe(started.battle.id);
      atomicFailure(started.run, (r) => advanceBattle(r, mismatch.battle, 1));
    }
  });

  it('bounds synthetic 100-HP core encounter at 50 rounds and visibly records hero retreat', () => {
    // Authored core is 40 HP; this coherent synthetic fixture exercises the otherwise
    // unreachable timeout fallback without changing authored game data.
    const run = { ...fixture('SPIKE_CORRIDOR'), core: { hp: 100, maxHp: 100 } };
    const hero = warrior(run, { hp: 1000, maxHp: 1000, attack: 1, defense: 100 });
    const result = resolve(run, hero);
    expect(result.battle.outcome).toBe('retreat');
    expect(result.battle.events.some((e) => e.kind === 'timeout')).toBe(true);
    expect(result.run).toMatchObject({ phase: 'settled', core: { hp: 50, maxHp: 100 }, gold: 33 });
    expect(result.battle.events.filter((e) => e.kind === 'attack' && e.sourceId === 'GOBLIN_KING')).toHaveLength(50);
    expect(result.battle.events.at(-1)?.snapshot.heroHp).toBe(946); // 1000−4 spikes−50 lord hits.
  });

  it('keeps authored fixtures bounded, all HP finite and no rewards on defeated core', () => {
    const seeds = Array.from({ length: 24 }, (_, i) => 'qa-bounded-' + i);
    for (const seed of seeds) {
      const run = chooseStarter(createRun(seed), 'GOBLIN_BARRACKS');
      const started = beginBattle(run);
      // 50 rounds * each of 3 path rooms and core; conservative event count budget.
      expect(started.battle.events.length).toBeLessThanOrEqual(CONTENT.rules.maxRoundsPerRoom * 4 * 15);
      const result = advanceBattle(started.run, started.battle, started.battle.events.length);
      expect(Number.isFinite(result.run.core.hp)).toBe(true);
      expect(result.run.core.hp).toBeGreaterThanOrEqual(0);
      expect(result.run.gold).toBe(run.gold + (result.battle.outcome === 'loss' ? 0 : result.battle.reward));
      expect(result.run.phase).toBe(result.battle.outcome === 'loss' ? 'lost' : 'settled');
    }
  });
});
