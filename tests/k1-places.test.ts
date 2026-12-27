// K1, navigation case study Phase 3 (the lead, 2026-12-27): "generate the A–Z from the route table, so names and routes
// have one source and the A–Z can never drift". nav/places.ts is that source: the route table takes its names from it and
// the Everything A to Z (rooms.ts EVERYTHING) is generated from it.
import { describe, expect, it } from 'vitest';
import { PLACES, type PlaceId } from '../src/v04/ui/nav/places';
import { ROUTES } from '../src/v04/ui/nav/routes';
import { EVERYTHING, ROOMS } from '../src/v04/ui/rooms';

describe('one source for place names: nav/places.ts', () => {
  const ids = Object.keys(PLACES) as PlaceId[];
  it('every place is a row of the route table, under the same name', () => {
    for (const id of ids) {
      const row = ROUTES.find(r => r.id === id);
      expect(row, id).toBeTruthy();
      expect(row!.name, id).toBe(PLACES[id].name);
    }
  });
  it('the A to Z is exactly the places: one entry each, by its one name, sorted, each going to a real room', () => {
    expect(EVERYTHING.map(e => e.name).sort()).toEqual(ids.map(id => PLACES[id].name).sort());
    expect(EVERYTHING.map(e => e.name)).toEqual([...EVERYTHING.map(e => e.name)].sort((a, b) => a.localeCompare(b)));
    expect(new Set(EVERYTHING.map(e => e.name)).size).toBe(EVERYTHING.length);
    for (const e of EVERYTHING) expect(ROOMS, e.name).toContain(e.target.room);
  });
  it('an older name is a search word, never a second entry', () => {
    const names = new Set(EVERYTHING.map(e => e.name));
    for (const e of EVERYTHING) for (const a of e.also ?? []) expect(names.has(a), `${e.name}: ${a}`).toBe(false);
  });
});
