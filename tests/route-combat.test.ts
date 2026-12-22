import { describe, expect, it } from 'vitest';
import { createRun, generateHero, type Hero, type RunState } from '../src/engine/state';
import { assignMonster, buildRoom, chooseStarter } from '../src/engine/layout';
import { beginBattle, type BattleEvent, type BattleKind } from '../src/engine/combat';
import type { SquareId } from '../src/engine/route';

/** Spike Corridor on s1, Goblin Barracks (1 guard) on s2, hero-route mode. */
function routeRun(seed: string, squares: [SquareId, SquareId] = ['s1', 's2']): RunState {
  let run = chooseStarter(createRun(seed), 'SPIKE_CORRIDOR');
  run = buildRoom(run, 'GOBLIN_BARRACKS');
  const barracks = run.rooms.find(r => r.definitionId === 'GOBLIN_BARRACKS')!;
  run = assignMonster(run, run.roster[0]!.id, barracks.id);
  return {
    ...run, heroRoute: true,
    rooms: run.rooms.map(r => ({ ...r, square: r.definitionId === 'SPIKE_CORRIDOR' ? squares[0] : squares[1] })),
  };
}
const hero = (run: RunState, overrides: Partial<Hero> = {}): Hero => ({
  ...generateHero(run.seed, run.incident), classId: 'WARRIOR', personalityId: 'LAZY',
  hp: 18, maxHp: 18, attack: 4, defense: 2, ...overrides,
});
const battle = (run: RunState, h: Hero = hero(run), kind: BattleKind = 'regular') => beginBattle(run, h, kind).battle;

/** Square the hero stops on after each roll. */
function landings(events: BattleEvent[]): string[] {
  const result: string[] = [];
  events.forEach((event, index) => {
    if (event.kind !== 'move') return;
    const next = events.slice(index + 1).find(e => e.kind === 'move' || e.kind === 'roll');
    if (!next || next.kind === 'roll') result.push(event.targetId!);
  });
  return result;
}

describe('hero walk', () => {
  it('fights guards only where the hero lands, and fires corridor traps on passing', () => {
    let checkedLanding = 0, checkedPass = 0;
    for (let i = 0; i < 60; i++) {
      const run = routeRun(`route-combat-${i}`);
      const b = battle(run);
      const corridor = run.rooms.find(r => r.square === 's1')!;
      const barracks = run.rooms.find(r => r.square === 's2')!;
      const stops = landings(b.events);
      const entries = b.events.filter(e => e.kind === 'entry').map(e => e.targetId);
      expect(entries.includes(corridor.id)).toBe(stops.includes('s1'));
      expect(entries.includes(barracks.id)).toBe(stops.includes('s2'));
      const visitedS1 = b.events.some(e => e.kind === 'move' && e.targetId === 's1');
      const corridorHit = b.events.some(e => e.kind === 'damage' && e.sourceId === corridor.id);
      if (visitedS1) { expect(corridorHit).toBe(true); checkedPass++; }
      if (stops.includes('s2')) checkedLanding++;
    }
    expect(checkedLanding).toBeGreaterThan(0);
    expect(checkedPass).toBeGreaterThan(0);
  });

  it('is deterministic for the same seed and layout', () => {
    const run = routeRun('route-deterministic');
    expect(battle(run).events).toEqual(battle(run).events);
  });

  it('marks every roll with the die value and announces the fork', () => {
    const run = routeRun('route-fork');
    const b = battle(run);
    const rolls = b.events.filter(e => e.kind === 'roll');
    expect(rolls.length).toBeGreaterThan(0);
    for (const roll of rolls) expect(roll.amount).toBeGreaterThanOrEqual(1);
    for (const roll of rolls) expect(roll.amount).toBeLessThanOrEqual(6);
    if (b.events.some(e => e.kind === 'move' && /^[ab]/.test(e.targetId ?? ''))) {
      expect(b.events.some(e => e.kind === 'status' && e.message.startsWith('Fork:'))).toBe(true);
    }
  });

  it('walks an empty floor to the King within eleven rolls', () => {
    let run = chooseStarter(createRun('route-empty'), 'GOBLIN_BARRACKS');
    run = { ...run, heroRoute: true, rooms: run.rooms.map(r => ({ ...r, occupantIds: [], square: 's8' as SquareId })) };
    const b = battle(run, hero(run, { classId: 'PALADIN' }));
    expect(b.events.filter(e => e.kind === 'roll').length).toBeLessThanOrEqual(11);
    expect(b.events.some(e => e.kind === 'move' && e.targetId === 'king')).toBe(true);
    expect(b.events.some(e => e.kind === 'entry' && e.targetId === 'GOBLIN_KING')).toBe(true);
  });

  it('always terminates with a settlement and at most eleven rolls', () => {
    const layouts: [SquareId, SquareId][] = [['s1', 's2'], ['s4', 'a2'], ['b1', 's8']];
    for (let i = 0; i < 200; i++) for (const layout of layouts) {
      const run = routeRun(`route-bound-${i}`, layout);
      const b = battle(run, hero(run, { classId: ['PALADIN', 'MAGE', 'WARRIOR'][i % 3]!, personalityId: ['GREEDY', 'CAUTIOUS', 'RECKLESS'][i % 3]! }));
      expect(b.events.at(-1)!.kind).toBe('settlement');
      expect(b.events.filter(e => e.kind === 'roll').length).toBeLessThanOrEqual(11);
    }
  });

  it('rolls a D4 for a champion whatever the class', () => {
    const run = { ...routeRun('route-champion'), incident: 15 };
    const b = battle(run, hero(run, { classId: 'WARRIOR' }), 'champion');
    for (const roll of b.events.filter(e => e.kind === 'roll')) expect(roll.amount).toBeLessThanOrEqual(4);
  });

  it('tracks the hero square in snapshots only in route mode', () => {
    const run = routeRun('route-snapshot');
    expect(battle(run).initial.square).toBe('entrance');
    const legacy = { ...run, heroRoute: undefined, rooms: run.rooms.map(({ square: _s, ...r }) => r) };
    expect('square' in battle(legacy).initial).toBe(false);
  });
});
