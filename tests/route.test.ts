import { describe, expect, it } from 'vitest';
import { createRun, type Hero, type RunState, type RoomInstance } from '../src/engine/state';
import { SQUARES, branchLabel, chooseBranch, firstEmptySquare, heroDie, landingOdds, routeSquares, withSquares } from '../src/engine/route';

const hero = (classId: string, personalityId = 'LAZY'): Hero => ({
  id: `hero:test:${classId}:${personalityId}`, name: 'Test Hero', classId, personalityId,
  level: 1, hp: 20, maxHp: 20, attack: 4, defense: 1,
});
let nextId = 1;
const room = (definitionId: string, square?: RoomInstance['square'], occupants = 0, extra: Partial<RoomInstance> = {}): RoomInstance => ({
  id: `room:${nextId++}`, definitionId, occupantIds: Array.from({ length: occupants }, (_, i) => `m:${nextId}:${i}`),
  ...(square ? { square } : {}), ...extra,
});
const runWith = (rooms: RoomInstance[], seed = 'route-test'): RunState => ({
  ...createRun(seed), shiftPlan: { region: 'basement' } as RunState['shiftPlan'], rooms, phase: 'planning', incident: 3,
});

describe('route floor', () => {
  it('orders a branch route through the shared squares', () => {
    expect(routeSquares('a')).toEqual(['s1', 's2', 's3', 's4', 'a1', 'a2', 'a3', 's5', 's6', 's7', 's8']);
    expect(routeSquares('b')).toEqual(['s1', 's2', 's3', 's4', 'b1', 'b2', 'b3', 's5', 's6', 's7', 's8']);
    expect(SQUARES).toHaveLength(14);
  });

  it('gives each class its die and every champion a D4', () => {
    expect(heroDie(hero('PALADIN'), false)).toBe(4);
    expect(heroDie(hero('CLERIC'), false)).toBe(4);
    expect(heroDie(hero('MAGE'), false)).toBe(6);
    expect(heroDie(hero('WARRIOR'), false)).toBe(6);
    expect(heroDie(hero('RANGER'), false)).toBe(6);
    expect(heroDie(hero('ROGUE'), false)).toBe(8);
    expect(heroDie(hero('ROGUE'), true)).toBe(4);
  });

  it('computes exact landing odds along the chosen branch', () => {
    const odds = landingOdds(6, 'a');
    expect(odds.s1).toBeCloseTo(1 / 6, 9);
    expect(odds.s2).toBeCloseTo(7 / 36, 9);
    expect(odds.b1).toBe(0);
    expect(odds.b3).toBe(0);
    for (const value of Object.values(odds)) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(1);
    }
  });

  it('splits odds evenly between branches when the branch is unknown', () => {
    const odds = landingOdds(4, null);
    expect(odds.a1).toBeCloseTo(odds.b1, 12);
    expect(odds.a1).toBeCloseTo(landingOdds(4, 'a').a1 / 2, 12);
    expect(odds.s5).toBeCloseTo(landingOdds(4, 'a').s5, 12);
  });
});

describe('fork choice by personality', () => {
  it('sends a greedy hero toward the vault', () => {
    const run = runWith([room('GOBLIN_BARRACKS', 'a1', 2), room('VAULT_DESK', 'b2', 0)]);
    expect(chooseBranch(run, hero('WARRIOR', 'GREEDY')).branch).toBe('b');
  });

  it('sends a cautious hero down the branch with fewer guards', () => {
    const run = runWith([room('GOBLIN_BARRACKS', 'a1', 2), room('GOBLIN_BARRACKS', 'b1', 1)]);
    expect(chooseBranch(run, hero('WARRIOR', 'CAUTIOUS')).branch).toBe('b');
    expect(chooseBranch(run, hero('WARRIOR', 'RECKLESS')).branch).toBe('a');
  });

  it('always sends a lazy hero left, with a reason the player can read', () => {
    const run = runWith([room('GOBLIN_BARRACKS', 'a1', 2)]);
    const choice = chooseBranch(run, hero('WARRIOR', 'LAZY'));
    expect(choice.branch).toBe('a');
    expect(choice.reason).toMatch(/Lazy/);
  });

  it('breaks ties the same way every time for the same seed and incident', () => {
    const run = runWith([]);
    const first = chooseBranch(run, hero('WARRIOR', 'GULLIBLE'));
    for (let i = 0; i < 5; i++) expect(chooseBranch(run, hero('WARRIOR', 'GULLIBLE'))).toEqual(first);
  });
});

describe('auto-placement', () => {
  it('places square-less path rooms on the first empty squares and skips supports', () => {
    const run = runWith([room('GOBLIN_BARRACKS'), room('SPIKE_CORRIDOR'), room('BLACKSMITH'), room('MIMIC_NEST')]);
    const placed = withSquares(run);
    expect(placed.rooms.map(r => r.square)).toEqual(['s1', 's2', undefined, 's3']);
    expect(withSquares(placed)).toEqual(placed);
  });

  it('keeps existing squares and fills around them', () => {
    const run = runWith([room('GOBLIN_BARRACKS', 's1'), room('SPIKE_CORRIDOR')]);
    expect(firstEmptySquare(run.rooms)).toBe('s2');
    expect(withSquares(run).rooms[1]!.square).toBe('s2');
  });

  it('fills every square exactly once when there are fourteen path rooms', () => {
    const run = runWith(Array.from({ length: 14 }, () => room('SPIKE_CORRIDOR')));
    const squares = withSquares(run).rooms.map(r => r.square);
    expect(new Set(squares).size).toBe(14);
    expect(firstEmptySquare(withSquares(run).rooms)).toBeNull();
  });
});

describe('branch names match the floor drawing', () => {
  it('calls the a-branch upper and the b-branch lower', () => {
    expect(branchLabel('a')).toBe('upper');
    expect(branchLabel('b')).toBe('lower');
  });
});
