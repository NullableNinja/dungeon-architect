/**
 * M2 road scene from the trip engine (H1 fh-h1-014, docs/103 M2 §10). A rolled day is a short road the roll walks
 * (`dayRoad`: a start, then `roadLength` tiles; on a fork day a second branch, both landings shown, DA-067); a fixed day
 * (boss, elite, shrine, event, discovery, set fight) is one step to its landmark. The scene draws the day's road ahead
 * of the traveler: before the roll, the next day's road (what the die can reach); after it, today's, with the traveler
 * on the landing. Region names are engine data only (there are none yet), so regions show their kit's plain role.
 */
import { DESTINATIONS } from '../../../expedition/engine/content';
import { dayKind, dayRoad, fixedDay } from '../../../expedition/engine/trip';
import type { DayKind, TripState } from '../../../expedition/engine/types';
import type { RoadDef, RoadPhase, RoadScene, RoadStop, StopKind } from './types';

/** The board kit under each region (art only). */
export const TRIP_KITS = ['sewer', 'foundry', 'tower'];

/** A day kind as a stop. */
export const stopKindOf = (k: DayKind): StopKind => (k === 'gift' ? 'shrine' : k === 'battle' ? 'fight' : k);

/** The region (third of the trip) a day is in. */
export function regionOf(destination: string, day: number): number {
  const d = DESTINATIONS[destination]!, n = d.pools.length;
  return Math.max(0, Math.min(n - 1, Math.floor(((Math.max(1, day) - 1) * n) / d.days)));
}

/** A stop id on day `day`'s road (the engine's node id, prefixed so two days never share one). */
export const stopOn = (day: number, node: string) => `d${day}:${node}`;
/** A fixed day's landmark node. */
export const LANDMARK = 'landmark';

const cache = new Map<string, RoadDef>();
/** Day `day`'s road as the scene draws it. */
export function dayRoadDef(s: Pick<TripState, 'destination' | 'days'>, day: number): RoadDef {
  const key = `${s.destination}:${day}`, hit = cache.get(key);
  if (hit) return hit;
  const d = DESTINATIONS[s.destination]!, region = regionOf(s.destination, day);
  const regions = TRIP_KITS.slice(0, d.pools.length).map(kit => ({ kit }));
  let stops: RoadStop[];
  if (fixedDay(d, day)) {
    const kind = stopKindOf(dayKind(d, day, 1));
    stops = [
      { id: stopOn(day, 'start'), kind: 'start', region, x: 2.4, y: 0, next: [stopOn(day, LANDMARK)] },
      { id: stopOn(day, LANDMARK), kind, region, x: 2.4, y: -2.4, next: [], ...(kind === 'boss' ? { day } : {}) },
    ];
  } else {
    const road = dayRoad(s, day), fork = (road.nodes.find(n => n.id === road.start)?.next.length ?? 0) > 1;
    stops = road.nodes.map(n => {
      const lane = n.id === road.start ? 0 : n.id.startsWith('b') ? 1 : 0, i = n.id === road.start ? 0 : Number(n.id.slice(1));
      // One lane winds up the screen; on a fork day the two lanes run side by side.
      const x = n.id === road.start ? 2.4 : fork ? (lane ? 3.7 : 1.1) : 2.4 + Math.round(Math.sin((i * Math.PI) / 3) * 1.2 * 10) / 10;
      return { id: stopOn(day, n.id), kind: n.kind ? stopKindOf(n.kind) : 'start', region, x, y: -i * (fork ? 1.0 : 1.2), next: n.next.map(x => stopOn(day, x)) };
    });
  }
  const def: RoadDef = { id: key, start: stopOn(day, 'start'), regions, stops, posts: d.bossDays };
  cache.set(key, def);
  return def;
}

/** The days the scene shows: the next day's road before the roll (or the last day's once the trip is over). */
export const viewDay = (s: TripState): number =>
  s.phase.t === 'ready' ? Math.min(s.days, s.day + 1) : s.phase.t === 'report' ? Math.max(1, s.day) : s.phase.day;

/** The trip as the road scene draws it. `landing`: where today's walk ended (the phase after the walk no longer says). */
export function roadSceneOf(s: TripState, opts: { look?: string; landing?: string } = {}): RoadScene {
  const day = viewDay(s), road = dayRoadDef(s, day), p = s.phase;
  const ids = (path: readonly string[]) => path.map(n => stopOn(day, n));
  const landmark = stopOn(day, LANDMARK);
  let phase: RoadPhase, at = road.start;
  if (p.t === 'travel') {
    const path = p.path ? ids(p.path) : [landmark];
    phase = { t: 'travel', day: p.day, roll: p.roll, kind: p.kind, path }; at = path.at(-1) ?? road.start;
  } else if (p.t === 'fork') {
    // Two engine shapes: fh-h1-014's `paths` (each branch's whole walk) and fh-h1-016's (`at`, `stepsLeft`, the landing
    // ids and `pathA`, the scene's own). Both are read until the integration branch settles on one.
    const f = p as unknown as { paths?: string[][]; at?: string; pathA?: string[][] };
    let before: string[], previews: string[][];
    if (f.pathA) { before = ids(f.pathA[0] ?? []); previews = f.pathA.slice(1).map(ids); }
    else {
      const paths = (f.paths ?? []).map(ids);
      let common = 0; // the walk before the fork (the engine's roads fork at the start: none)
      while (paths.every(x => x[common] !== undefined && x[common] === paths[0]![common])) common++;
      before = paths[0]!.slice(0, common); previews = paths.map(x => x.slice(common));
    }
    at = before.at(-1) ?? road.start;
    phase = { t: 'fork', day: p.day, roll: p.roll, at, stepsLeft: previews[0]!.length, landings: [previews[0]!.at(-1)!, previews[1]!.at(-1)!], pathA: [before, ...previews] };
  } else {
    phase = p;
    if (p.t !== 'ready') at = opts.landing && road.stops.some(x => x.id === opts.landing) ? opts.landing : fixedDay(DESTINATIONS[s.destination]!, day) ? landmark : road.start;
  }
  return { road, at, day, days: s.days, rolls: s.day, seq: s.seq, traveler: { ...s.traveler, ...(opts.look ? { look: opts.look } : {}) }, phase };
}
