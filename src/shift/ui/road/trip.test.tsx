// M2 road from the trip engine (S2 on H1's fh-h1-014): a rolled day's road (start + roadLength tiles, a second lane on
// fork days), a fixed day's one step to its landmark, and the trip as the scene draws it: the next day's road before
// the roll, today's after it; a fork's exact landings and steps left; a choice walks that lane.
import { describe, expect, it } from 'vitest';
import { DESTINATIONS, rolledKind } from '../../../expedition/engine/content';
import { choose, newTrip, roll } from '../../../expedition/engine/trip';
import type { TripState } from '../../../expedition/engine/types';
import { regionLabel } from './layout';
import { LANDMARK, dayRoadDef, regionOf, roadSceneOf, stopOn } from './trip';

const D = DESTINATIONS.road!;
const trip = (day = 0): TripState => ({ ...newTrip({ destination: 'road', traveler: { id: 't1', classId: 'knight', level: 3 }, job: 'vanguard', seed: 'road-scene' }), day });
const ROLLED = 11, FORK = D.forkDays[0]!, FIXED = D.battleDays[0]!, BOSS = D.bossDays[0]!;

describe('a day’s road', () => {
  it('a rolled day: the start and roadLength tiles of the rolled kinds, one lane, in the day’s region', () => {
    const r = dayRoadDef(trip(), ROLLED);
    expect(r.stops).toHaveLength(1 + D.roadLength);
    expect(r.stops.slice(1).map(s => s.kind)).toEqual(Array.from({ length: D.roadLength }, (_, i) => { const k = rolledKind(i + 1); return k === 'battle' ? 'fight' : k; }));
    expect(new Set(r.stops.map(s => s.region))).toEqual(new Set([regionOf('road', ROLLED)]));
    expect(r.posts).toEqual(D.bossDays);
  });
  it('a fork day: a second lane beside the first, both starting at the day’s start', () => {
    const r = dayRoadDef(trip(), FORK), start = r.stops.find(s => s.id === r.start)!;
    expect(r.stops).toHaveLength(1 + D.roadLength * 2);
    expect(start.next).toEqual([stopOn(FORK, 'a1'), stopOn(FORK, 'b1')]);
    const a1 = r.stops.find(s => s.id === stopOn(FORK, 'a1'))!, b1 = r.stops.find(s => s.id === stopOn(FORK, 'b1'))!;
    expect(a1.y).toBe(b1.y); expect(b1.x - a1.x).toBeGreaterThan(2);
  });
  it('a fixed day: one step to its landmark; a boss day’s landmark is the guardian post with its day', () => {
    expect(dayRoadDef(trip(), FIXED).stops.map(s => s.kind)).toEqual(['start', 'fight']);
    const boss = dayRoadDef(trip(), BOSS).stops.find(s => s.id === stopOn(BOSS, LANDMARK))!;
    expect(boss).toMatchObject({ kind: 'boss', day: BOSS });
  });
  it('regions: the destination’s thirds, no invented names (kit roles)', () => {
    expect([1, 10, 11, 20, 21, 30].map(d => regionOf('road', d))).toEqual([0, 0, 1, 1, 2, 2]);
    expect(dayRoadDef(trip(), 1).regions.map(regionLabel)).toEqual(['Sewers', 'Foundry', 'Tower']);
  });
});

describe('the trip as the scene draws it', () => {
  it('before the roll: the next day’s road, the traveler at its start', () => {
    const sc = roadSceneOf(trip(ROLLED - 1));
    expect(sc.road.id).toBe(`road:${ROLLED}`); expect(sc.at).toBe(stopOn(ROLLED, 'start')); expect(sc.day).toBe(ROLLED);
  });
  it('a rolled day’s walk: the engine’s path on that day’s road, the traveler on the landing', () => {
    const s = roll(trip(ROLLED - 1), 4), sc = roadSceneOf(s);
    expect(sc.rolls).toBe(ROLLED);
    expect(sc.phase).toMatchObject({ t: 'travel', path: ['a1', 'a2', 'a3', 'a4'].map(n => stopOn(ROLLED, n)) });
    expect(sc.at).toBe(stopOn(ROLLED, 'a4'));
  });
  it('a fixed day walks one step to its landmark', () => {
    const sc = roadSceneOf(roll(trip(FIXED - 1), 5));
    expect(sc.phase).toMatchObject({ t: 'travel', path: [stopOn(FIXED, LANDMARK)] });
  });
  it('a fork: both exact landings, the steps left, the traveler at the start; a choice walks that lane', () => {
    const s = roll(trip(FORK - 1), 2), sc = roadSceneOf(s);
    if (sc.phase.t !== 'fork') throw new Error(`no fork: ${sc.phase.t}`);
    expect(sc.at).toBe(stopOn(FORK, 'start'));
    expect(sc.phase.stepsLeft).toBe(2);
    expect(sc.phase.landings).toEqual([stopOn(FORK, 'a2'), stopOn(FORK, 'b2')]);
    expect(sc.phase.pathA).toEqual([[], [stopOn(FORK, 'a1'), stopOn(FORK, 'a2')], [stopOn(FORK, 'b1'), stopOn(FORK, 'b2')]]);
    const b = roadSceneOf(choose(s, 1));
    expect(b.phase).toMatchObject({ t: 'travel', path: [stopOn(FORK, 'b1'), stopOn(FORK, 'b2')] });
  });
  it('the fork shape of fh-h1-016 (at, stepsLeft, landing ids, pathA, kinds) reads the same', () => {
    const s = { ...trip(FORK), phase: { t: 'fork', day: FORK, roll: 2, at: 'start', stepsLeft: 2, landings: ['a2', 'b2'], pathA: [[], ['a1', 'a2'], ['b1', 'b2']], kinds: ['battle', 'camp'] } } as unknown as TripState;
    const sc = roadSceneOf(s);
    expect(sc.phase).toEqual({ t: 'fork', day: FORK, roll: 2, at: stopOn(FORK, 'start'), stepsLeft: 2, landings: [stopOn(FORK, 'a2'), stopOn(FORK, 'b2')], pathA: [[], [stopOn(FORK, 'a1'), stopOn(FORK, 'a2')], [stopOn(FORK, 'b1'), stopOn(FORK, 'b2')]] });
  });
  it('after the walk (an offer or a fight), the traveler stays on the landing the scene was told', () => {
    const s = { ...trip(ROLLED), phase: { t: 'battle' as const, day: ROLLED, kind: 'battle' as const, foes: [], seed: 'x' } };
    expect(roadSceneOf(s, { landing: stopOn(ROLLED, 'a3') }).at).toBe(stopOn(ROLLED, 'a3'));
    expect(roadSceneOf(s).at).toBe(stopOn(ROLLED, 'start'));
  });
});
