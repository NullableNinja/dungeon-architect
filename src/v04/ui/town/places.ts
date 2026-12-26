// Redesign v2 (town-d): which places the street shows, left to right. One function, so the Dungeon 1 walkthrough (E6)
// can feed it later. Rules (approved, LANGUAGE C8 exception, doc 74 R8):
// - during Dungeon 1 (not yet cleared) closed places are hidden, not greyed, and there is no lot;
// - after it, every open place in street order, then ONE empty lot for the next place to open, which says when.
import type { CompanyState } from '../../engine/company';
import { dungeonOf } from '../../engine/dungeon';
import { BUILDINGS, DISTRICTS, todoOf, type Building, type FacadeState } from './buildings';

export interface TownStop {
  /** 'place' opens a room; 'lot' is the next place to open (its card says when and offers the Directory). */
  kind: 'place' | 'lot';
  b: Building;
  f: FacadeState;
  todo: number;
}

/** During Dungeon 1 the Town shows only what is open (doc 74 R8). */
export const duringFirstDungeon = (c: CompanyState): boolean => !dungeonOf(c, 1).cleared;

/** The stops on the street, given every building's state (in BUILDINGS order). */
export function townStops(c: CompanyState, facades: readonly FacadeState[]): TownStop[] {
  const stops: TownStop[] = [];
  BUILDINGS.forEach((b, i) => { const f = facades[i]!; if (!f.locked) stops.push({ kind: 'place', b, f, todo: todoOf(f) }); });
  if (!duringFirstDungeon(c)) {
    // The next real department to open (a planned place with no unlock, the clinic, only when nothing else is closed).
    const closed = BUILDINGS.map((b, i) => ({ b, f: facades[i]! })).filter(x => x.f.locked);
    const next = closed.find(x => x.b.feature) ?? closed[0];
    if (next) stops.push({ kind: 'lot', b: next.b, f: next.f, todo: 0 });
  }
  return stops;
}

/** Where the street opens on a first visit: the first place with something free (takings, a free hire), else Dungeons. */
export function startStop(stops: readonly TownStop[]): number {
  const free = stops.findIndex(s => s.kind === 'place' && s.f.free);
  if (free >= 0) return free;
  const dungeons = stops.findIndex(s => s.b.id === 'elevator');
  return Math.max(0, dungeons);
}

/** To-dos to each side of stop `i` (the arrow counts). */
export function todoSides(stops: readonly TownStop[], i: number): { left: number; right: number; total: number } {
  let left = 0, right = 0;
  stops.forEach((s, j) => { if (j < i) left += s.todo; else if (j > i) right += s.todo; });
  return { left, right, total: left + right + (stops[i]?.todo ?? 0) };
}

export const districtName = (b: Building): string => DISTRICTS.find(d => d.id === b.district)!.name;
