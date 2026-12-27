// @vitest-environment jsdom
// The navigation depth test (navigation case study, approved by Tommy 2026-12-26; owner Q3). The route table is
// src/v04/ui/nav/routes.ts (one source: this test, the e2e, and later the A-to-Z and GO read it). The build fails if:
//   - a feature is more than 2 taps from Town;
//   - Town is more than 1 tap from any screen, sheet or full screen (the bar must be visible);
//   - two features share a name, or a place in the code is named differently from its row (one name, rule 7);
//   - a Town card has no one-tap action;
//   - a Town place, HQ directory row, room or A-to-Z entry in the code has no row in the table.
// Today's violations are rows with `todo` (owner and phase). They are listed as todo, and the test FAILS if a todo row
// starts passing, so the table always says where the game really stands: remove the `todo` in the commit that fixes it.
import { describe, expect, it } from 'vitest';
import { newCompany } from '../src/v04/engine/company';
import { EVERYTHING, hqGroups, ROOM, ROOMS } from '../src/v04/ui/rooms';
import { BUILDINGS } from '../src/v04/ui/town/buildings';
import { AUTO_OVERLAYS, BAR_ABOVE_SHEETS_LANDED, BAR_TODO, NOT_A_PLACE, ROUTES, TOWN_CARDS, type Route } from '../src/v04/ui/nav/routes';

const MAX_FEATURE_TAPS = 2;
const MAX_TOWN_TAPS = 1;
const norm = (s: string) => s.trim().toLowerCase().replace(/[’']/g, "'");

/** Names the code gives to places (a player reads these as the place's name): Town signs, HQ directory rows, room titles. */
const c = newCompany('nav-depth');
const placeNames = [...new Set([
  ...BUILDINGS.map(b => b.name),
  ...hqGroups(c, Date.now(), '2026-12-27').flatMap(g => g.rows.map(r => r.name)),
  ...ROOMS.map(r => ROOM[r].name),
])];
/** Everything the code names that a player can find: the places plus the A-to-Z index entries. */
const codeNames = [...new Set([...placeNames, ...EVERYTHING.map(e => e.name)])];
const rowOf = (name: string): Route[] => ROUTES.filter(f => norm(f.name) === norm(name) || (f.aka ?? []).some(a => norm(a) === norm(name)));

/** Does this row pass every rule today? (depth, its place opens the right thing, and each code place that maps to it uses its name) */
function breaks(f: Route): string[] {
  const out: string[] = [];
  if (f.taps !== null && f.taps > MAX_FEATURE_TAPS) out.push(`${f.taps} taps from Town (${f.today})`);
  if (f.wrong) out.push(f.wrong);
  for (const p of placeNames) if (rowOf(p).includes(f) && norm(p) !== norm(f.name)) out.push(`the code names it “${p}”`);
  return out;
}

describe('the route table itself', () => {
  const live = ROUTES.filter(f => !f.preview);
  it(`lists every place once, with a unique id and a unique name (${ROUTES.length} rows)`, () => {
    const dup = (xs: string[]) => xs.filter((x, i) => xs.indexOf(x) !== i);
    expect(dup(ROUTES.map(f => f.id)), 'duplicate ids').toEqual([]);
    expect(dup(ROUTES.map(f => norm(f.name))), 'two places share a name').toEqual([]);
  });
  it('covers the 72-feature inventory exactly (docs/qa/v1/nav-inventory-2026-12-26.md §3, rows 1–72)', () => {
    const inv = live.map(f => f.inv).filter((n): n is number => n !== undefined).sort((a, b) => a - b);
    expect(inv).toEqual(Array.from({ length: 72 }, (_, i) => i + 1));
    expect(live.filter(f => f.inv === undefined && !f.hub).map(f => f.id), 'a live row without its inventory number (only a building hub may have none)').toEqual([]);
  });
  it('the approved structure obeys its own rules: every planned path is 2 taps or fewer', () => {
    expect(ROUTES.filter(f => f.target > MAX_FEATURE_TAPS || f.target < 0).map(f => `${f.name}: ${f.target}`)).toEqual([]);
  });
  it('a todo names who fixes it and in which phase', () => {
    for (const r of [...ROUTES, ...TOWN_CARDS]) if (r.todo) expect(r.todo, JSON.stringify(r)).toMatch(/^[A-Z][\w +]*\d? .*phase \d/);
  });
});

describe('tied to the code: every place and index entry has a row', () => {
  it('every Town place, HQ directory row, room and A-to-Z entry maps to exactly one row', () => {
    const missing = codeNames.filter(n => !NOT_A_PLACE.includes(n) && rowOf(n).length === 0);
    const ambiguous = codeNames.filter(n => rowOf(n).length > 1).map(n => `${n} → ${rowOf(n).map(f => f.id).join(', ')}`);
    expect(missing, 'add these to src/v04/ui/nav/routes.ts (a new place needs its route)').toEqual([]);
    expect(ambiguous, 'a code name may map to one row only').toEqual([]);
  });
  it('no row names a place the code no longer has (aliases stay current)', () => {
    const stale = ROUTES.flatMap(f => (f.aka ?? []).filter(a => !codeNames.some(n => norm(n) === norm(a))).map(a => `${f.id}: ${a}`));
    expect(stale, 'remove these aliases from src/v04/ui/nav/routes.ts').toEqual([]);
  });
});

describe(`every feature is at most ${MAX_FEATURE_TAPS} taps from Town, under one name`, () => {
  for (const f of ROUTES) {
    const broken = breaks(f);
    if (f.preview) { it.todo(`${f.name}: preview, not reachable in the live game (plan: ${f.plan})`); continue; }
    if (!f.todo) it(`#${f.inv} ${f.name}: ${f.taps ?? 'auto'} tap${f.taps === 1 ? '' : 's'} (${f.today})`, () => { expect(broken).toEqual([]); });
    else {
      it.todo(`${f.name}: ${broken.join('; ') || 'fixed: remove the todo'} → ${f.plan} (${f.todo})`);
      it(`${f.name} is still marked todo only while it is still broken`, () => {
        expect(broken.length, `${f.name} passes now: remove its todo in src/v04/ui/nav/routes.ts`).toBeGreaterThan(0);
      });
    }
  }
});

describe(`Town is at most ${MAX_TOWN_TAPS} tap from every screen, sheet and full screen (the bar stays visible)`, () => {
  const live = ROUTES.filter(f => !f.preview);
  const covered = [...live.filter(f => !f.bar && !f.barException).map(f => f.id), ...(AUTO_OVERLAYS.bar ? [] : ['automatic overlays'])];
  if (BAR_ABOVE_SHEETS_LANDED) {
    it('every live place keeps the bar tappable, except a place with a ruling', () => { expect(covered, 'rows that cover the bar').toEqual([]); });
    it('an exception names its ruling, and only covers the bar where it must', () => {
      for (const f of live.filter(r => r.barException)) { expect(f.bar, f.id).toBe(false); expect(f.barException, f.id).toMatch(/ruling/); }
    });
  } else {
    it.todo(`${covered.length} surfaces cover the bar (2+ taps to Town): ${covered.join(', ')} (${BAR_TODO})`);
    it('rooms and inline places keep the bar (only sheets, full screens and what sits in them may cover it until K1 lands)', () => {
      expect(ROUTES.filter(f => !f.bar && (f.kind === 'R' || f.kind === 'D')).map(f => f.id)).toEqual([]);
    });
  }
});

describe('every Town card carries its one-tap action', () => {
  it('there is a card for each of the six buildings and the Store', () => {
    expect(TOWN_CARDS.map(t => t.building).sort()).toEqual(['blacksmith', 'dungeons', 'headoffice', 'mixer', 'noticeboard', 'store', 'tavern']);
  });
  for (const t of TOWN_CARDS) {
    if (!t.todo) it(`${t.building}: ${t.action}`, () => { expect(t.action ?? '').not.toBe(''); });
    else {
      it.todo(`${t.building}: no card action yet (${t.todo})`);
      it(`${t.building} card is still marked todo only while its action is missing`, () => { expect(t.action, `${t.building} has an action now: remove its todo`).toBeNull(); });
    }
  }
});
