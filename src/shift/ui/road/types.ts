/**
 * M2 Expedition road scene (docs/103 §M2 q10): the scene's own view of a trip, built from the engine's TripState by
 * ./trip (the public component is `<Road state={TripState} />`, ./TripRoad). A road of stops in regions, where the
 * traveler stands, and the movement in the Defense shift's shape (DA-067): a roll walks a path; at a fork the traveler
 * waits with both exact landings and the steps left. Internal to src/shift/ui/road.
 */
import type { DayKind, Foe, Offer, TravelerState } from '../../../expedition/engine/types';

/** What a stop on the road is (its tile). `path` is a plain stretch; `boss` stops are the region's guardian post. */
export type StopKind = 'start' | 'path' | 'shrine' | 'event' | 'camp' | 'treasure' | 'fight' | 'elite' | 'boss' | 'discovery';

export interface RoadStop {
  id: string;
  kind: StopKind;
  /** Which third of the road (0, 1, 2). */
  region: number;
  /** Road units (one stop = 1). */
  x: number; y: number;
  next: string[];
  /** A boss post's day (10, 20, 30). */
  day?: number;
}

export interface RoadDef {
  id: string;
  start: string;
  /** The three regions: the production board kit drawn under each, and a name only when the engine's data has one
   *  (handoff: no unapproved canon). `provisional` marks a placeholder name in data; the UI never says so. With no
   *  name the scene shows the kit's plain role ("Sewers"). */
  regions: { kit: string; name?: string; provisional?: boolean }[];
  stops: RoadStop[];
  /** The trip's boss days (the day marker's track), when the stops don't hold them all. */
  posts?: number[];
}

export type RoadPhase =
  | { t: 'ready' }
  | { t: 'travel'; day: number; roll: number; kind: DayKind; path: string[] }
  | { t: 'fork'; day: number; roll: number; at: string; stepsLeft: number; landings: [string, string]; pathA: string[][] }
  | { t: 'offer'; day: number; offer: Offer }
  | { t: 'battle'; day: number; kind: 'battle' | 'elite' | 'boss'; foes: Foe[]; seed: string }
  | { t: 'report'; result: 'clear' | 'loss' | 'leave' };

/** What the road scene draws (built from the trip by ./trip). */
export interface RoadScene {
  road: RoadDef;
  at: string;
  day: number;
  days: number;
  /** Bumps on every roll (the die plays once per roll). */
  rolls: number;
  seq: number;
  traveler: TravelerState & { look?: string };
  phase: RoadPhase;
}
