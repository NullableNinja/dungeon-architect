// @vitest-environment jsdom
// Home is the Town (Redesign v2, town-d, Tommy's street mock-up): the place table (13 places in three districts, LANGUAGE
// names, doc 59's art), places from the real company state, the street's stops (D1 hides closed places; after it one
// empty lot), and the screen: one place per screen, ‹ › with to-do counts, the arrow keys, the place card's Go in and
// Collect, and the Directory.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
// @ts-ignore -- Node built-ins for the fixtures; the browser project has no Node types.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { decodeSave } from '../src/v04/engine/save';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { setShowAllFeatures } from '../src/v04/engine/unlocks';
import type { CompanyState } from '../src/v04/engine/company';
import { raidsToClear } from '../src/v04/engine/dungeon';
import { awaySummary } from '../src/v04/engine/away';
import { artIdOf, standsIn, BUILDINGS, buildingLabel, DISTRICTS, facadeOf, partMotion, todoOf, townArtUrl, townFile, townPiece } from '../src/v04/ui/town/buildings';
import { duringFirstDungeon, startStop, todoSides, townStops } from '../src/v04/ui/town/places';
import { resetTownMemory, TownScreen } from '../src/v04/ui/town/TownScreen';
import { overlays } from '../src/v04/ui/shell/overlay';
import { inTray } from '../src/v04/ui/hq/inTray';
import type { NavTarget } from '../src/v04/ui/rooms';
import type { Act } from '../src/v04/ui/act';
import { setFeature } from '../src/v04/engine/features';
import { takeCrewRequest, takeRemodelRequest, takeTempAgencyRequest, tempAgencyRequested } from '../src/v04/ui/town/requests';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const load = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const TODAY = '2026-12-25';
const stopsOf = (c: CompanyState, now = 0) => townStops(c, BUILDINGS.map(b => facadeOf(b, c, now, TODAY)));
const ids = (c: CompanyState, now = 0) => stopsOf(c, now).map(s => (s.kind === 'lot' ? `lot:${s.b.id}` : s.b.id));

describe('the place table (town-d, LANGUAGE §2)', () => {
  it('13 places, the 4 feature places and Competitor Analysis in three districts, in street order, with one name each', () => {
    expect(BUILDINGS).toHaveLength(18);
    expect(DISTRICTS.map(d => d.name)).toEqual(['Main Street', 'Industrial Park', 'Uptown']);
    expect(BUILDINGS.map(b => `${b.district}:${b.name}`)).toEqual([
      'main:Dungeons', 'main:Tavern', 'main:Branch Offices', 'main:Endless Dungeon', 'main:Competitor Analysis', 'main:Head Office', 'main:Events', 'main:Notice Board', 'main:HR',
      'industrial:Forge', 'industrial:Treasury', 'industrial:Store', 'industrial:Temp Agency', 'industrial:Occupational Health',
      'uptown:Bestiary', 'uptown:Boardroom', 'uptown:Careers', 'uptown:Investor Buyout',
    ]);
  });
  it('every place opens an existing screen (the planned clinic has none yet)', () => {
    const t = Object.fromEntries(BUILDINGS.map(b => [b.id, b.target]));
    expect(t.tavern).toEqual({ room: 'hire' });
    expect(t.forge).toEqual({ room: 'gear', gear: 'forge' });
    expect(t.treasury).toEqual({ room: 'gear', gear: 'treasury' });
    expect(t.headoffice).toEqual({ room: 'hq' }); // Package D: HQ's building opens the HQ desk
    expect(t.boardroom).toEqual({ room: 'company', company: 'strategy_board' });
    expect(t.shareholders).toEqual({ room: 'company', company: 'buyout' });
    expect(t.elevator).toEqual({ room: 'dungeons' });
    expect(t.noticeboard).toEqual({ room: 'notices' }); // S6: the Notice Board page (six buildings)
    expect(t.clinic).toBeNull();
    expect(t.branches).toEqual({ room: 'branches' }); // S5: Branch Offices is its own room
  });
  it('Branch Offices (Tommy: front door): third on the street; supervisors and gold/h; a to-do only when a level-up pays', () => {
    expect(BUILDINGS.slice(0, 3).map(b => b.id)).toEqual(['elevator', 'tavern', 'branches']);
    const fresh = facadeOf(BUILDINGS.find(b => b.id === 'branches')!, newPlayerCompany('bo-fresh'), 0, TODAY);
    expect(fresh.locked).toBe('Opens after Dungeon 1'); // hidden during D1
    const c = load('3h'); const f = facadeOf(BUILDINGS.find(b => b.id === 'branches')!, c, Date.now(), TODAY);
    expect(f.locked).toBeUndefined();
    expect(f.status).toMatch(/^\d+ of \d+ supervised · .+ gold\/h$/);
    expect(f.count === undefined || f.count === 'Level-up ready').toBe(true);
  });
  it('the art comes from the art library (T today, the S repaint later): every facade, lit layer and part frame is in the build', () => {
    for (const b of BUILDINGS) {
      const id = artIdOf(b.id);
      const piece = townPiece(id)!;
      expect(piece, `${id} processed`).toBeTruthy();
      expect(piece.w > 0 && piece.h > 0, `${id} canvas`).toBe(true);
      expect(piece.baked, `${id}: the Town has no die-cut edge`).toBeFalsy();
      expect(townArtUrl(id), `${id} facade`).toBeTruthy();
      if (piece.lit) expect(townArtUrl(id, 'lit'), `${id} lit overlay`).toBeTruthy();
      // every part the library lists has every frame file; the motion is looked up by name
      for (const [name, box] of Object.entries(piece.parts ?? {})) {
        expect(['cycle', 'busy', 'smoke', 'state']).toContain(partMotion(name).motion);
        for (let n = 1; n <= box.frames; n++) expect(townFile(`${id}-${name}-${n}`), `${id}-${name}-${n}`).toBeTruthy();
      }
    }
    // the street kit: the lot, the strips and the lamp
    for (const stem of ['lot-base', 'road-base', 'bunting-base', 'lamp-base']) expect(townFile(stem), stem).toBeTruthy();
  });
  it('state parts follow the company: the Treasury’s crates, the Boardroom’s envelope, the Memo’s notes', () => {
    const c = setShowAllFeatures(newPlayerCompany('town-frames'), true);
    const by = (id: string) => facadeOf(BUILDINGS.find(b => b.id === id)!, c, 0, TODAY);
    expect(by('treasury').frames?.crates).toBe(0); // no gold: no crates on the stall
    expect(by('boardroom').frames?.envelope).toBe(2); // nothing sealed waiting: the open envelope
    expect(by('training').frames?.desks).toBe(1);
    expect(by('shareholders').frames?.frames).toBe(1);
    const rich = { ...c, gold: 1e15 } as CompanyState;
    expect(facadeOf(BUILDINGS.find(b => b.id === 'treasury')!, rich, 0, TODAY).frames?.crates).toBe(3);
  });
});

describe('places from the real state', () => {
  it('a fresh company: closed places say when they open; the first hire is free (a to-do)', () => {
    const c = newPlayerCompany('town-fresh');
    const f = Object.fromEntries(BUILDINGS.map(b => [b.id, facadeOf(b, c, 0, TODAY)]));
    expect(f.forge!.locked).toBe('Opens after Dungeon 1');
    expect(f.treasury!.locked).toBe('Opens after Dungeon 1');
    expect(f.branches!.locked).toMatch(/^Opens after/);
    expect(f.tavern!.locked).toBeUndefined();
    expect(f.tavern!.free).toBe('Free hire');
    expect(f.tavern!.status).toMatch(/^\d+ candidates · next hire free$/);
    expect(todoOf(f.tavern!)).toBe(1);
    expect(todoOf(f.forge!)).toBe(0); // a closed place has no to-do
    expect(f.elevator!.meter).toEqual({ label: `0 of ${raidsToClear(c, 1)} raids`, value: 0 });
    expect(buildingLabel(BUILDINGS.find(b => b.id === 'tavern')!, f.tavern!)).toMatch(/^Tavern\. \d+ candidates · next hire free\. Free hire$/);
    expect(buildingLabel(BUILDINGS.find(b => b.id === 'forge')!, f.forge!)).toBe('Forge: Opens after Dungeon 1');
  });
  it('the town fills in: every department open shows nothing closed but the planned clinic', () => {
    const c = setShowAllFeatures(load('8h'), true);
    const locked = BUILDINGS.filter(b => facadeOf(b, c, Date.now(), TODAY).locked).map(b => b.id);
    expect(locked).toEqual(['clinic']);
  });
  it('the copy follows LANGUAGE §2: no bones, no desks, no shares on a place card', () => {
    for (const name of ['fresh', '3h', '8h', '20h']) {
      const c = setShowAllFeatures(load(name), true);
      for (const b of BUILDINGS) {
        const f = facadeOf(b, c, Date.now(), TODAY);
        const words = [f.status, f.sub, f.free, f.count, f.locked].filter(Boolean).join(' · ');
        expect(words, `${name} ${b.id}`).not.toMatch(/\bbones?\b|\bdesks?\b|\bshares?\b|\bElevator\b/i);
      }
    }
  });
  it('Package D: Head Office carries the HQ in-tray count (and nothing when the tray is empty)', () => {
    const c = load('8h'), now = Date.now();
    const n = inTray(c, now, TODAY).length;
    const f = facadeOf(BUILDINGS.find(b => b.id === 'headoffice')!, c, now, TODAY);
    expect(f.free).toBe(n ? `${n} in the in-tray` : undefined);
    const fresh = newPlayerCompany('tray-empty', 0);
    const g = facadeOf(BUILDINGS.find(b => b.id === 'headoffice')!, fresh, 0, TODAY);
    expect(g.free).toBe(inTray(fresh, 0, TODAY).length ? `${inTray(fresh, 0, TODAY).length} in the in-tray` : undefined);
  });
});

describe('the stops on the street', () => {
  it('during Dungeon 1 closed places are hidden, and there is no lot (doc 74 R8)', () => {
    const c = newPlayerCompany('town-d1');
    expect(duringFirstDungeon(c)).toBe(true);
    const list = ids(c);
    expect(list.some(id => id.startsWith('lot:'))).toBe(false);
    expect(list).toContain('tavern');
    expect(list).not.toContain('forge');
    expect(startStop(stopsOf(c))).toBe(list.indexOf('tavern')); // the free hire is the next step
  });
  it('after Dungeon 1: every open place, then one empty lot for the next to open', () => {
    const c = load('3h');
    expect(duringFirstDungeon(c)).toBe(false);
    const list = ids(c);
    const lots = list.filter(id => id.startsWith('lot:'));
    expect(lots).toHaveLength(1);
    expect(list.at(-1)).toBe(lots[0]);
    expect(lots[0]).not.toBe('lot:clinic'); // a real department opens before the planned clinic
    const s = stopsOf(c);
    const t = todoSides(s, 0);
    expect(t.left).toBe(0);
    expect(t.total).toBe(s.reduce((n, x) => n + x.todo, 0));
  });
});

describe('E6: the Dungeon 1 walkthrough gates the Town (introAllows)', () => {
  it('while the walkthrough runs, only the Tavern (from its beat) or Dungeons alone; the street is never empty', () => {
    setFeature('intro', true);
    try {
      const c = newPlayerCompany('town-intro');
      const early = ids({ ...c, intro: { beat: 'b0' } } as CompanyState);
      expect(early).toEqual(['elevator']); // before the Tavern beat: Dungeons stands alone
      const b4 = ids({ ...c, intro: { beat: 'b4' } } as CompanyState);
      expect(b4).toContain('tavern');
      expect(b4.filter(id => id !== 'tavern')).toEqual([]); // every other place waits for the end
      expect(ids({ ...c, intro: { beat: 'b4', done: true } } as CompanyState).length).toBeGreaterThan(1);
    } finally { setFeature('intro', null); }
  });
});

describe('the Town screen', () => {
  let host: HTMLDivElement, root: Root;
  beforeEach(() => { overlays.reset(); resetTownMemory(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; });
  const render = (c: CompanyState, onGo: (t: NavTarget) => void, act?: Act, now = 0) =>
    reactAct(() => root.render(<TownScreen company={c} now={now} today={TODAY} onGo={onGo} act={act} />));
  const card = () => document.querySelector('.tw-ticket b')!.textContent;
  const key = (k: string) => reactAct(() => { document.querySelector('.tw-scene')!.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); });

  it('one stop per open place, one in the tab order; it opens on the next step; the arrow keys and ‹ › walk; Go in opens it', () => {
    const went: NavTarget[] = [];
    const c = newPlayerCompany('town-ui');
    render(c, t => went.push(t));
    expect(document.querySelector('section[aria-label="Town"]')).toBeTruthy();
    const n = ids(c).length;
    expect(document.querySelectorAll('.tw-slot')).toHaveLength(n);
    expect([...document.querySelectorAll<HTMLButtonElement>('.tw-b')].filter(b => b.tabIndex === 0)).toHaveLength(1); // roving focus
    expect(card()).toBe('Tavern'); // the free hire
    expect(document.querySelector('.tw-ticket .tw-go')!.getAttribute('data-intro')).toBe('town-tavern'); // E6's coach mark anchors here
    expect(document.querySelector('.tw-line')!.textContent).toMatch(new RegExp(`^${ids(c).indexOf('tavern') + 1} of ${n} · `));
    key('Home');
    expect(card()).toBe('Dungeons');
    const prev = document.querySelector<HTMLButtonElement>('.k-arrow[data-dir="prev"]')!;
    expect(prev.getAttribute('aria-disabled')).toBe('true'); // the kit's StreetArrow: dimmed, a tap does nothing
    reactAct(() => { prev.click(); });
    expect(card()).toBe('Dungeons');
    reactAct(() => { document.querySelector<HTMLButtonElement>('.k-arrow[data-dir="next"]')!.click(); });
    expect(card()).toBe('Tavern');
    reactAct(() => { document.querySelector<HTMLButtonElement>('.tw-go')!.click(); });
    expect(went).toEqual([{ room: 'hire' }]);
    reactAct(() => { document.querySelector<HTMLButtonElement>('.tw-b[data-b="tavern"]')!.click(); }); // the place in the middle goes in too
    expect(went).toEqual([{ room: 'hire' }, { room: 'hire' }]);
    reactAct(() => { document.querySelector<HTMLButtonElement>('.tw-b[data-b="elevator"]')!.click(); }); // a neighbour: walk to it
    expect(card()).toBe('Dungeons');
    expect(went).toHaveLength(2);
  });
  it('the arrows count the to-dos that way; the head counts them all', () => {
    const c = newPlayerCompany('town-todo');
    render(c, () => {});
    key('Home');
    const s = stopsOf(c); const t = todoSides(s, 0);
    const pip = document.querySelector('.k-arrow[data-dir="next"] .k-arrow-count');
    expect(pip?.textContent ?? '0').toBe(String(t.right));
    expect(document.querySelector('.tw-line')!.textContent).toMatch(t.total ? new RegExp(`${t.total} to do$`) : /All caught up$/);
  });
  it('the Town remembers where you left it; the Directory lists open places and walks to one', () => {
    const c = load('3h');
    render(c, () => {});
    key('End'); // the empty lot
    expect(card()).toBe('Empty lot');
    expect(document.querySelector('.tw-ticket .tw-go')!.textContent).toBe('Directory');
    key('Home');
    reactAct(() => root.unmount()); root = createRoot(host);
    render(c, () => {});
    expect(card()).toBe('Dungeons'); // back where the player left the street
    reactAct(() => { document.querySelector<HTMLButtonElement>('.tw-district')!.click(); });
    const dir = document.querySelector('[role="dialog"][aria-label="Town directory"]')!;
    const open = stopsOf(c).filter(s => s.kind === 'place');
    expect(dir.querySelectorAll('[data-go]')).toHaveLength(open.length);
    expect(dir.querySelectorAll('[data-closed]').length).toBeGreaterThan(0); // after D1, closed places say when they open
  });
  it('during Dungeon 1 the Directory hides closed places', () => {
    render(newPlayerCompany('town-dir-d1'), () => {});
    reactAct(() => { document.querySelector<HTMLButtonElement>('.tw-district')!.click(); });
    const dir = document.querySelector('[role="dialog"][aria-label="Town directory"]')!;
    expect(dir.querySelectorAll('[data-closed]')).toHaveLength(0);
    expect(dir.textContent).toMatch(/More places open as you clear dungeons/);
  });
  it('Dungeons with takings waiting: the card shows them with Collect, which banks them', () => {
    const c = load('3h'); const now = Date.now();
    const away = awaySummary(c, now);
    expect(away.meaningful).toBe(true); // the 3 h save comes back to takings
    const acts: unknown[] = [];
    render(c, () => {}, (fn => { acts.push(fn); }) as Act, now);
    key('Home');
    expect(card()).toBe('Dungeons');
    const collect = document.querySelector<HTMLButtonElement>('[data-town-collect]');
    if (!away.meaningful) { expect(collect).toBeNull(); return; }
    expect(document.querySelector('.tw-take')!.textContent).toMatch(/gold/);
    reactAct(() => { collect!.click(); });
    expect(acts).toHaveLength(1);
  });
  it('Tommy: every feature two taps from the Town. Switched-on features have a Directory row that opens them in the Town', () => {
    setFeature('store', true); setFeature('endless', false); setFeature('bestiary', false); setFeature('liveEvents', false);
    try {
      const c = setShowAllFeatures(load('3h'), true);
      const went: NavTarget[] = [];
      render(c, t => went.push(t), (() => {}) as Act);
      reactAct(() => { document.querySelector<HTMLButtonElement>('.tw-district')!.click(); });
      const dir = document.querySelector('[role="dialog"][aria-label="Town directory"]')!;
      expect(dir.querySelector('[data-extra="store"]')).toBeTruthy();
      expect(dir.querySelector('[data-extra="endless"]')).toBeNull(); // its switch is off: no row
      reactAct(() => { dir.querySelector<HTMLButtonElement>('[data-extra="store"]')!.click(); });
      expect(document.querySelector('.tw-feature[role="dialog"][aria-label="Store"]')).toBeTruthy(); // full screen, in the Town
      reactAct(() => { document.querySelector<HTMLButtonElement>('.tw-feature .ds-back')!.click(); });
      expect(document.querySelector('.tw-feature')).toBeNull();
      // Remodel: Dungeons opens with Remodel already open
      reactAct(() => { document.querySelector<HTMLButtonElement>('.tw-district')!.click(); });
      const dir2 = document.querySelector('[role="dialog"][aria-label="Town directory"]')!;
      reactAct(() => { dir2.querySelector<HTMLButtonElement>('[data-extra="remodel"]')!.click(); });
      expect(went.at(-1)).toEqual({ room: 'dungeons' });
      expect(takeRemodelRequest()).toBe(true);
    } finally { for (const f of ['store', 'endless', 'bestiary', 'liveEvents'] as const) setFeature(f, null); }
  });
  it('Tommy: the feature places are on the street only while their switches are on; Go in opens them in the Town', async () => {
    setFeature('store', true); setFeature('endless', false); setFeature('bestiary', false); setFeature('liveEvents', false);
    try {
      const c = load('3h');
      expect(ids(c)).toContain('store');
      expect(ids(c)).not.toContain('endless');
      expect(standsIn('store')).toBe(!townPiece('store')); // the lot stands in until A1's facade lands
      render(c, () => {}, (() => {}) as Act);
      reactAct(() => { document.querySelector<HTMLButtonElement>('.tw-district')!.click(); });
      reactAct(() => { document.querySelector<HTMLButtonElement>('[role="dialog"] [data-go="store"]')!.click(); });
      expect(document.querySelector('.tw-feature[aria-label="Store"]')).toBeTruthy(); // the case study: the row opens it in one tap
      reactAct(() => { document.querySelector<HTMLButtonElement>('.tw-feature .ds-back')!.click(); });
      await reactAct(async () => { await new Promise(r => setTimeout(r, 0)); });
      key('End'); key('Home');
      for (let i = 0; i < 20 && card() !== 'Store'; i++) key('ArrowRight');
      reactAct(() => { document.querySelector<HTMLButtonElement>('.tw-ticket .tw-go')!.click(); }); // Go in does the same
      expect(document.querySelector('.tw-feature[aria-label="Store"]')).toBeTruthy();
    } finally { for (const f of ['store', 'endless', 'bestiary', 'liveEvents'] as const) setFeature(f, null); }
  });
  it('the lead (DEMO-1): with a raid statement up, Remodel and Temp Agency close it first; the Dungeons place keeps it', () => {
    const c = { ...setShowAllFeatures(load('3h'), true), lastOutcome: { dungeon: 1 } } as unknown as CompanyState;
    const acted: unknown[] = []; const went: NavTarget[] = [];
    render(c, t => went.push(t), (fn => { acted.push(fn); }) as Act);
    reactAct(() => { document.querySelector<HTMLButtonElement>('.tw-district')!.click(); });
    reactAct(() => { document.querySelector<HTMLButtonElement>('[role="dialog"] [data-extra="remodel"]')!.click(); });
    expect(acted).toHaveLength(1); // the statement closed
    expect(went.at(-1)).toEqual({ room: 'dungeons' });
    takeRemodelRequest();
    const n = acted.length;
    reactAct(() => { document.querySelector<HTMLButtonElement>('.tw-b[data-b="elevator"]')?.click(); }); // walk or go in: never closes it
    reactAct(() => { document.querySelector<HTMLButtonElement>('.tw-b[data-b="elevator"]')?.click(); });
    expect(acted).toHaveLength(n);
  });
  it('E6: a place that opens with something free while the Town is up takes the street to it (the Tavern at b4)', () => {
    setFeature('intro', true);
    try {
      const c = newPlayerCompany('town-b4');
      render({ ...c, intro: { beat: 'b0' } } as CompanyState, () => {});
      expect(card()).toBe('Dungeons'); // before the Tavern beat, Dungeons stands alone
      render({ ...c, intro: { beat: 'b4' } } as CompanyState, () => {}); // the walkthrough opens the Tavern (free hire)
      expect(card()).toBe('Tavern');
    } finally { setFeature('intro', null); }
  });
  it('Tommy: "Why can\'t I do competitor analysis?" Its own place: the visit or the vouchers, a to-do when a report waits or a visit can start', () => {
    const b = BUILDINGS.find(x => x.id === 'competitor')!;
    expect(b.target).toEqual({ room: 'competitor' }); // S5: Competitor Analysis is its own room (the lead: the Town place opens it)
    expect(facadeOf(b, newPlayerCompany('ca-fresh'), 0, TODAY).locked).toMatch(/^Opens after/); // D4's 3rd win
    const open = setShowAllFeatures(load('3h'), true);
    const idle = facadeOf(b, { ...open, siteVisit: undefined } as CompanyState, Date.now(), TODAY);
    expect(idle.status).toMatch(/travel voucher|No travel vouchers/);
    const over = facadeOf(b, { ...open, siteVisit: { stage: 'over', day: 30 } } as unknown as CompanyState, Date.now(), TODAY);
    expect(over.free).toBe('Report to file'); expect(todoOf(over)).toBe(1);
    const mid = facadeOf(b, { ...open, siteVisit: { stage: 'walk', day: 12 } } as unknown as CompanyState, Date.now(), TODAY);
    expect(mid.status).toBe('Day 12 on the Site Visit'); expect(todoOf(mid)).toBe(0);
  });
  it('the case study, Phase 1: a Directory row opens its place in one tap; HR, Careers and Temp Agency open their own thing', () => {
    const c = setShowAllFeatures(load('3h'), true);
    const went: NavTarget[] = [];
    render(c, t => went.push(t), (() => {}) as Act);
    const row = (id: string) => { reactAct(() => { document.querySelector<HTMLButtonElement>('.tw-district')!.click(); });
      reactAct(() => { document.querySelector<HTMLButtonElement>(`[role="dialog"] [data-go="${id}"]`)!.click(); }); };
    row('tavern'); expect(went.at(-1)).toEqual({ room: 'hire' });
    row('mergers'); expect(went.at(-1)).toEqual({ room: 'crew' }); expect(takeCrewRequest('merge')).toBe(true);
    row('training'); expect(went.at(-1)).toEqual({ room: 'crew' }); expect(takeCrewRequest('careers')).toBe(true);
    row('tempagency'); expect(went.at(-1)).toEqual({ room: 'dungeons' }); expect(tempAgencyRequested()).toBe(true); expect(takeTempAgencyRequest()).toBe(true);
  });
});
