/**
 * M2 road scene on today's trip engine (src/expedition, before H1's road movement): one step a day (K1's shell). The
 * trip's destination becomes a winding road of `days` stops after the trailhead, one per day, in three regions (the
 * destination's thirds), with the boss posts on its boss days. A fixed day's stop shows what the day holds (gift,
 * event, discovery, battle, elite, boss); a rolled day shows a plain stretch until it is rolled, then today's kind.
 * When H1's road movement lands, RoadState comes from the engine and this adapter goes.
 */
import { DESTINATIONS } from '../../../expedition/engine/content';
import type { DayKind, TripState } from '../../../expedition/engine/types';
import type { RoadDef, RoadPhase, RoadState, StopKind } from './types';

/** The board kit under each region (art only; names come from engine data, which has none yet). */
export const TRIP_KITS = ['sewer', 'foundry', 'tower'];

/** What a fixed day holds on a destination, or null for a rolled day (unknown until rolled). */
export function fixedKind(destination: string, day: number): DayKind | null {
  const d = DESTINATIONS[destination];
  if (!d) return null;
  return d.bossDays.includes(day) ? 'boss' : d.eliteDays.includes(day) ? 'elite' : d.giftDays.includes(day) ? 'gift' : d.eventDays.includes(day) ? 'event'
    : d.discoveryDays.includes(day) ? 'discovery' : d.battleDays.includes(day) ? 'battle' : null;
}

/** A day kind as a stop. */
export const stopKindOf = (k: DayKind): StopKind => (k === 'gift' ? 'shrine' : k === 'battle' ? 'fight' : k);
export const stopId = (day: number) => `d${day}`;

const roads = new Map<string, RoadDef>();
/** The destination's road: the trailhead (day 0) and one stop a day, winding up the screen. */
export function tripRoad(destination: string, days: number): RoadDef {
  const key = `${destination}:${days}`, hit = roads.get(key);
  if (hit) return hit;
  const thirds = DESTINATIONS[destination]?.pools.length ?? 3;
  const stops = Array.from({ length: days + 1 }, (_, day) => {
    const region = day === 0 ? 0 : Math.min(thirds - 1, Math.floor(((day - 1) * thirds) / days));
    const k = day === 0 ? null : fixedKind(destination, day);
    // One stop a day, swinging side to side up the screen; a gap between regions; a boss post on the centre line.
    const y = -day * 1.55 - region * 0.8 - (k === 'boss' ? 0.4 : 0);
    const x = k === 'boss' ? 2.4 : 2.4 + Math.round(Math.sin((day * Math.PI) / 4) * 1.6 * 10) / 10;
    return { id: stopId(day), kind: (day === 0 ? 'start' : k ? stopKindOf(k) : 'path') as StopKind, region, x, y, next: day < days ? [stopId(day + 1)] : [], ...(k === 'boss' ? { day } : {}) };
  });
  const road: RoadDef = { id: key, start: stopId(0), regions: TRIP_KITS.slice(0, thirds).map(kit => ({ kit })), stops };
  roads.set(key, road);
  return road;
}

/** The trip as the road scene reads it: the traveler on today's stop; a roll walks one stop. */
export function roadStateOf(s: TripState, look?: string): RoadState {
  const base = tripRoad(s.destination, s.days);
  const p = s.phase;
  // Today's stop shows the day's kind once it is known (a rolled day: at the roll).
  const todayKind = p.t === 'travel' ? p.kind : p.t === 'battle' ? p.kind : p.t === 'offer' ? (p.offer.kind === 'gift' ? 'gift' : 'event') : null;
  const road = todayKind && base.stops[s.day]?.kind !== stopKindOf(todayKind)
    ? { ...base, stops: base.stops.map((st, i) => (i === s.day ? { ...st, kind: stopKindOf(todayKind) } : st)) } : base;
  // K1 stop-gap for H1's M2 fork phase (S2 is drawing its tags): the traveler holds their stop until a road is chosen.
  const phase: RoadPhase = p.t === 'travel' ? { t: 'travel', day: p.day, roll: p.roll, kind: p.kind, path: [stopId(p.day)] } : p.t === 'fork' ? { t: 'ready' } : p;
  return { road, at: stopId(s.day), day: s.day, days: s.days, rolls: s.day, seq: s.seq, traveler: { ...s.traveler, ...(look ? { look } : {}) }, phase };
}
