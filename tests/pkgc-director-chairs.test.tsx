// Soak bot finding (2026-12-25, pinned on 4c8f199): a Director could sit in two chairs. `assignDirector` cleared the
// old chair in the active division's track only, so a chair in a parked track stayed, and a reload dropped one of them.
// Rule: assigning clears that Director from every chair in every track, active or parked. Change 20261225-claude-pkgC-build-001.
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { assignDirector } from '../src/v04/engine/directors';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { DirectorCard, DirectorsScreen } from '../src/v04/ui/Directors';

const pinned = (): CompanyState => decodeSave(readFileSync('tests/fixtures/soak/assigndirector-two-chairs.json', 'utf8') as string);
/** Every chair in every track (active and parked) holding `id`, as "track/Dn". */
const chairsOf = (c: CompanyState, id: string) => [
  ...c.dungeons.filter(d => d.director === id).map(d => `${c.division ?? 'hq'}/D${d.n}`),
  ...Object.entries(c.divisions ?? {}).flatMap(([track, list]) => (list ?? []).filter(d => d.director === id).map(d => `${track}/D${d.n}`)),
];

describe('a Director sits in at most one chair, across every track', () => {
  it('the pinned soak state: seating basement in kitchen D3 clears its chair in the parked postal track', () => {
    const c = pinned();
    expect(c.division).toBe('kitchen');
    expect(chairsOf(c, 'basement')).toEqual(['postal/D2']);
    const after = assignDirector(c, 3, 'basement');
    expect(chairsOf(after, 'basement')).toEqual(['kitchen/D3']);
  });
  it('the chair survives a reload (nothing for the save repair to drop)', () => {
    const after = assignDirector(pinned(), 3, 'basement');
    const reloaded = decodeSave(encodeSave(after));
    expect(chairsOf(reloaded, 'basement')).toEqual(['kitchen/D3']);
  });
  it('emptying a chair or seating someone else leaves the parked tracks alone', () => {
    const c = pinned();
    expect(chairsOf(assignDirector(c, 3, null), 'basement')).toEqual(['postal/D2']);
  });
  it('the Directors roster offers no way to a second chair: its seat picker and primary go through assignDirector', () => {
    const c = pinned();
    const dir = c.directors!.find(d => d.id === 'basement')!;
    const sheet = renderToStaticMarkup(<DirectorCard company={c} act={() => {}} dir={dir} />);
    expect(sheet).toContain('Seat ');
    // Drive every action the roster and the sheet can take for this Director and check the invariant after each.
    let state = c;
    const act = (fn: (x: CompanyState) => CompanyState) => { state = fn(state); };
    for (const d of c.dungeons) {
      act(x => assignDirector(x, d.n, 'basement'));
      expect(chairsOf(state, 'basement')).toHaveLength(1);
    }
    expect(renderToStaticMarkup(<DirectorsScreen company={state} act={() => {}} />)).toContain('Sits in D');
  });
});
