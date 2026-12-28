// S6 (redesign C audit A35 and M-01; the lead, 2026-12-28): the Menu's search and the A to Z find dungeon Replay, say where
// each place really is, and list the preview places (Store, Bestiary, Events, Endless) only while their switch is on.
import { afterEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { newCompany } from '../src/v04/engine/company';
import { setFeature } from '../src/v04/engine/features';
import { SearchResults } from '../src/v04/ui/help/HubMore';
import { PLACES } from '../src/v04/ui/nav/places';
import { ROUTES } from '../src/v04/ui/nav/routes';
import { EVERYTHING, everythingShown, ROOM, ROOMS, type Room } from '../src/v04/ui/rooms';

afterEach(() => { for (const f of ['store', 'bestiary', 'liveEvents', 'endless'] as const) setFeature(f, null); });

const results = (q: string): string[] => {
  const html = renderToStaticMarkup(<SearchResults company={newCompany('s6-search')} q={q} onGo={() => {}} onRule={() => {}} />);
  return [...html.matchAll(/data-result="room"[^>]*><span><b>([^<]*)<\/b>/g)].map(m => m[1] ?? '');
};

describe('search finds dungeon Replay (A35)', () => {
  it('"replay" leads with Replay, ahead of Orientation replay', () => {
    expect(results('replay').slice(0, 2)).toEqual(['Replay', 'Orientation replay']);
  });
  it.each(['farm', 'redo', 'play again'])('"%s" finds Replay', q => {
    expect(results(q)).toContain('Replay');
  });
  it('Replay goes to Dungeons, and its route row is no longer a todo', () => {
    expect(PLACES.replay.go.room).toBe('dungeons');
    const row = ROUTES.find(r => r.id === 'replay')!;
    expect(row.taps).toBeLessThanOrEqual(2);
    expect(row.todo).toBeUndefined();
  });
});

describe('the preview places show only while their switch is on (M-01)', () => {
  it('off: search and the A to Z leave them out', () => {
    for (const f of ['store', 'bestiary', 'liveEvents', 'endless'] as const) setFeature(f, false);
    const names = everythingShown().map(e => e.name);
    for (const n of ['Store', 'Bestiary', 'Events', 'Endless Dungeon']) expect(names).not.toContain(n);
    expect(results('store')).toEqual([]);
  });
  it('on: "store", "shop", "bestiary", "field guide" and "event" find them', () => {
    for (const f of ['store', 'bestiary', 'liveEvents', 'endless'] as const) setFeature(f, true);
    expect(results('store')).toContain('Store');
    expect(results('shop')).toContain('Store');
    expect(results('bestiary')).toContain('Bestiary');
    expect(results('field guide')).toContain('Bestiary');
    expect(results('event')).toContain('Events');
    expect(results('endless')).toContain('Endless Dungeon');
  });
});

describe('each A to Z line says where its row goes (M-01)', () => {
  const roomNames = new Map<string, Room>(ROOMS.map(r => [ROOM[r].name, r]));
  it('a line that starts at a building names the building its row opens', () => {
    const wrong: string[] = [];
    for (const e of EVERYTHING) {
      const path = (e.where.split(',')[0] ?? '').split(' › ').map(s => s.trim());
      // "Menu › …", "Tap your rank …", "During a raid …": not a building path; "Town, or …" (a building's own row): reached from the Town
      if (!roomNames.has(path[0] ?? '') || path.length === 1) continue;
      const room = e.target.room as Room;
      if (!path.includes(ROOM[room]?.name ?? '')) wrong.push(`${e.name}: “${e.where}” but opens ${ROOM[room]?.name ?? room}`);
    }
    expect(wrong).toEqual([]);
  });
  it('Case Files and Competitor Analysis are in the Tavern; Trial shifts and Staffing plan in the Monster Mixer', () => {
    expect(PLACES.case_files.where).toMatch(/^Tavern › /);
    expect(PLACES.competitor.where).toMatch(/^Tavern › /);
    expect(PLACES.trial_shifts.where).toMatch(/^Monster Mixer › /);
    expect(PLACES.staffing.where).toMatch(/^Monster Mixer › /);
  });
});

it('the Menu search shows Replay as a button (it opens Dungeons), never a locked row', () => {
  const html = renderToStaticMarkup(<SearchResults company={newCompany('s6-search')} q="replay" onGo={() => {}} onRule={() => {}} />);
  expect(html).toMatch(/<button[^>]*data-result="room"[^>]*><span><b>Replay<\/b>/);
});
