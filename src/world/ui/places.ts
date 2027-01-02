/**
 * S7, M6 groundwork (docs/99 §M6; DA-055, DA-056): the world is the navigation. Each place on the map is one mode, and
 * shows what is true there right now: a shift in progress, a party away, the district's revenue. Nothing here ranks the
 * places, recommends one or counts down to one (DA-055: no universal GO, no recommended activity, no forced rotation).
 *
 * The place state and its facts come from H1's world engine (`placesOf(readFacts(kv))`, read-only). This file adds what
 * the map needs to draw them (each place's side of the road and its Town art) and a stub to build and test against.
 * Names are roles, not canon.
 */
import type { KV } from '../../shift/ui/store';
import { placesOf, readFacts, type PlaceState } from '../engine/world';
import { PLACES as WORLD_PLACES, UNLOCKS, type PlaceId, type WorldMode } from '../engine/content';

/** The modes, places and place state come from H1's world engine (src/world/engine; docs/108): one source of truth. */
export type { PlaceId, PlaceState, WorldMode };

/** What the map adds to each engine place: its side of the road (the map alternates, so the road winds) and its Town art. */
const DRAW: Record<PlaceId, { side: 'left' | 'right'; art: string; prop?: string }> = {
  guild: { side: 'left', art: 'tavern' },
  district: { side: 'right', art: 'headoffice' },
  forge: { side: 'left', art: 'forge' },
  road: { side: 'right', art: 'signpost-a', prop: 'cart' },
  gate: { side: 'left', art: 'elevator' },
};
export interface PlaceMeta { id: PlaceId; mode: WorldMode; name: string; idle: string; side: 'left' | 'right'; art: string; prop?: string }
/** Map order, top to bottom (the engine's order): the hall on the hill, the district, the forge, the road head, the gate. */
export const PLACES: readonly PlaceMeta[] = WORLD_PLACES.map(p => ({ ...p, ...DRAW[p.id] }));
export const placeMeta = (id: PlaceId): PlaceMeta => PLACES.find(p => p.id === id)!;

const base = (id: PlaceId): PlaceState => { const m = placeMeta(id); return { id, mode: m.mode, name: m.name, line: m.idle, busy: false }; };

/** Stand-in states for building and tests: `busy` gives every place a run in progress (and the Guild its flag);
 *  `early` is a new save's town: a first shift running, the Guild and the district locked (the engine's own reasons). */
export function stubPlaces(kind: 'idle' | 'busy' | 'early' = 'busy'): PlaceState[] {
  if (kind === 'idle') return PLACES.map(p => base(p.id));
  if (kind === 'early') {
    const early: Partial<Record<PlaceId, Partial<PlaceState>>> = {
      guild: { locked: UNLOCKS.guild.why },
      district: { locked: UNLOCKS.district.why },
      gate: { line: 'Shift in progress · lap 1 of 5', busy: true },
    };
    return PLACES.map(p => ({ ...base(p.id), ...early[p.id] }));
  }
  const busy: Record<PlaceId, Partial<PlaceState>> = {
    guild: { line: 'Party back from the grotto', flag: 'Party back' },
    district: { line: 'Revenue 3.2B · 4 businesses open', busy: true },
    forge: { line: '6 heroes · 5 monsters' },
    road: { line: 'Trip in progress · day 12 of 30', busy: true },
    gate: { line: 'Shift in progress · lap 3 of 5', busy: true },
  };
  return PLACES.map(p => ({ ...base(p.id), ...busy[p.id] }));
}

/** Each mode's save, read as it is, through H1's world engine (a broken save reads as absent; unlocks applied). */
export const readPlaces = (kv: Pick<KV, 'getItem'>): PlaceState[] => placesOf(readFacts(kv));
