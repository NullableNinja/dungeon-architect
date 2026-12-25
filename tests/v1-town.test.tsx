// @vitest-environment jsdom
// Home is the Town (Package B §2, Package D §5, doc 59): the street's physics, the building table (13 buildings and the
// fenced lot in three districts, doc 59's ids, one art table with stand-ins), facades from the real company state, the
// unlock lots, and the screen: one building in the tab order, arrow keys walk, a tap opens the building's screen.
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
import { BUILDINGS, buildingLabel, DISTRICTS, facadeOf, TOWN_ART, townArtUrl, townFile, townPiece } from '../src/v04/ui/town/buildings';
import { clampX, flingVelocity, FRICTION, momentumStep, nearestStop, rubber, xForStop } from '../src/v04/ui/town/street';
import { streetLayout, TownScreen } from '../src/v04/ui/town/TownScreen';
import { overlays } from '../src/v04/ui/shell/overlay';
import { inTray } from '../src/v04/ui/hq/inTray';
import type { NavTarget } from '../src/v04/ui/rooms';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const load = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const TODAY = '2026-12-25';

describe('the street physics', () => {
  it('clamps, rubber-bands a third past the ends, and coasts with friction 0.94 a frame', () => {
    expect(clampX(-5, 100)).toBe(0); expect(clampX(150, 100)).toBe(100);
    expect(rubber(-30, 100)).toBe(-10); expect(rubber(130, 100)).toBe(110); expect(rubber(50, 100)).toBe(50);
    const s = momentumStep(10, 1, 16.7, 1000);
    expect(s.x).toBeCloseTo(26.7); expect(s.v).toBeCloseTo(FRICTION);
    expect(momentumStep(995, 1, 16.7, 1000)).toEqual({ x: 1000, v: 0 }); // an end stops it dead
  });
  it('a fling is the last samples’ speed; a pause before release is no fling', () => {
    expect(flingVelocity([[0, 300], [50, 200]], 60)).toBe(2); // finger moved left 100 px in 50 ms: the street moves right
    expect(flingVelocity([[0, 300], [50, 200]], 200)).toBe(0);
    expect(flingVelocity([[0, 300]], 10)).toBe(0);
  });
  it('snaps to the building nearest the middle', () => {
    const stops = [100, 400, 700];
    expect(nearestStop(stops, 0, 390)).toBe(0);
    expect(nearestStop(stops, 250, 390)).toBe(1);
    expect(xForStop(stops, 1, 390, 500)).toBe(205); // centred
    expect(xForStop(stops, 2, 390, 500)).toBe(500); // the last one stops at the end of the street
  });
});

describe('the building table (Package B §2, doc 59)', () => {
  it('13 buildings and the fenced Branch Offices lot, in three districts, in street order', () => {
    expect(BUILDINGS).toHaveLength(14);
    expect(DISTRICTS.map(d => d.name)).toEqual(['Main Street', 'Industrial Park', 'Uptown']);
    expect(BUILDINGS.map(b => `${b.district}:${b.id}`)).toEqual([
      'main:elevator', 'main:tavern', 'main:mergers', 'main:headoffice', 'main:noticeboard',
      'industrial:forge', 'industrial:treasury', 'industrial:tempagency', 'industrial:clinic',
      'uptown:boardroom', 'uptown:training', 'uptown:archive', 'uptown:shareholders', 'uptown:branches',
    ]);
    // the signs name what Tommy asked for
    for (const name of ['Tavern', 'Forge', 'Treasury']) expect(BUILDINGS.some(b => b.name === name)).toBe(true);
  });
  it('every building opens an existing screen (the planned clinic has none yet)', () => {
    const t = Object.fromEntries(BUILDINGS.map(b => [b.id, b.target]));
    expect(t.tavern).toEqual({ room: 'hire' });
    expect(t.forge).toEqual({ room: 'gear', gear: 'forge' });
    expect(t.treasury).toEqual({ room: 'gear', gear: 'treasury' });
    expect(t.headoffice).toEqual({ room: 'hq' }); // Package D: HQ's building opens the HQ desk
    expect(t.boardroom).toEqual({ room: 'company', company: 'strategy_board' });
    expect(t.archive).toEqual({ room: 'company', company: 'case_files' });
    expect(t.shareholders).toEqual({ room: 'company', company: 'buyout' });
    expect(t.elevator).toEqual({ room: 'dungeons' });
    expect(t.noticeboard).toEqual({ room: 'town', sheet: 'briefing' });
    expect(t.clinic).toBeNull();
  });
  it('one art table keyed by doc 59’s ids and sizes (2× files shown at half); every facade, lit layer and frame is in the build', () => {
    const doc59: Record<string, [number, number]> = { elevator: [264, 586], tavern: [352, 552], headoffice: [360, 770], forge: [364, 564], treasury: [336, 506], mergers: [296, 498],
      tempagency: [232, 426], clinic: [312, 498], boardroom: [328, 708], training: [320, 520], archive: [280, 506], shareholders: [368, 632], noticeboard: [216, 398], branches: [280, 448] };
    for (const b of BUILDINGS) {
      expect([TOWN_ART[b.id].w * 2, TOWN_ART[b.id].h * 2], b.id).toEqual(doc59[b.id]);
      const piece = townPiece(b.id)!;
      expect([piece.w, piece.h], `${b.id} processed canvas`).toEqual(doc59[b.id]);
      expect(townArtUrl(b.id), `${b.id} facade`).toBeTruthy();
      if (b.id !== 'noticeboard') expect(piece.lit && townArtUrl(b.id, 'lit'), `${b.id} lit overlay`).toBeTruthy(); // the notice board has no lit layer
      // every animated part the table drives has its processed box and every frame file
      for (const part of TOWN_ART[b.id].parts ?? []) {
        const box = piece.parts?.[part.name];
        expect(box, `${b.id}-${part.name}`).toBeTruthy();
        for (let n = 1; n <= box!.frames; n++) expect(townFile(`${b.id}-${part.name}-${n}`), `${b.id}-${part.name}-${n}`).toBeTruthy();
      }
      expect(Object.keys(piece.parts ?? {}).sort(), `${b.id}: every delivered part is driven`).toEqual((TOWN_ART[b.id].parts ?? []).map(p => p.name).sort());
    }
    // the street kit: the lot, three signposts, the strips, the lamp (lit) and the bench
    for (const stem of ['lot-base', 'signpost-a-base', 'signpost-b-base', 'signpost-c-base', 'sky-base', 'ridge-base', 'road-base', 'bunting-base', 'lamp-base', 'lamp-lit', 'bench-base'])
      expect(townFile(stem), stem).toBeTruthy();
    expect(townPiece('sky')?.parts?.lava?.frames).toBe(3);
  });
  it('state parts follow the company: the Treasury’s crates, the Boardroom’s envelope, the Notice Board’s notes', () => {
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

describe('facades from the real state', () => {
  it('a fresh company: the closed departments are lots that say when they open; the first hire is free', () => {
    const c = newPlayerCompany('town-fresh');
    const f = Object.fromEntries(BUILDINGS.map(b => [b.id, facadeOf(b, c, 0, TODAY)]));
    expect(f.forge!.locked).toBe('Opens after Dungeon 1');
    expect(f.treasury!.locked).toBe('Opens after Dungeon 1');
    expect(f.branches!.locked).toMatch(/^Opens after/);
    expect(f.tavern!.locked).toBeUndefined();
    expect(f.tavern!.free).toBe('Free hire'); // red only for something free
    expect(f.elevator!.meter).toEqual({ label: `0 of ${raidsToClear(c, 1)} raids`, value: 0 });
    expect(buildingLabel(BUILDINGS[1]!, f.tavern!)).toMatch(/^Tavern, Recruiting Office\. Free hire\. .+\. Free$/);
    expect(buildingLabel(BUILDINGS[5]!, f.forge!)).toBe('Forge: Opens after Dungeon 1');
  });
  it('the town fills in: every department open shows no lot but the planned clinic', () => {
    const c = setShowAllFeatures(load('8h'), true);
    const locked = BUILDINGS.filter(b => facadeOf(b, c, Date.now(), TODAY).locked).map(b => b.id);
    expect(locked).toEqual(['clinic']);
  });
  it('the 8 h save: live counts on the facades', () => {
    const c = load('8h');
    const f = Object.fromEntries(BUILDINGS.map(b => [b.id, facadeOf(b, c, Date.now(), TODAY)]));
    expect(f.forge!.status).toMatch(/bones for upgrades$/);
    expect(f.mergers!.count ?? '').toMatch(/^(\d+ ready)?$/);
    expect(f.headoffice!.status).toMatch(/^Rank \d+ · /);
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

describe('the Town screen', () => {
  let host: HTMLDivElement, root: Root;
  beforeEach(() => { overlays.reset(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; });
  const render = (c: CompanyState, onGo: (t: NavTarget) => void) => reactAct(() => root.render(<TownScreen company={c} now={0} today={TODAY} onGo={onGo} />));

  it('a region with every building as a button; one is in the tab order; arrows walk; a tap opens its screen', () => {
    const went: NavTarget[] = [];
    render(newPlayerCompany('town-ui'), t => went.push(t));
    expect(document.querySelector('section[aria-label="Town"]')).toBeTruthy();
    const buttons = [...document.querySelectorAll<HTMLButtonElement>('.tw-b')];
    expect(buttons).toHaveLength(14);
    expect(buttons.filter(b => b.tabIndex === 0)).toHaveLength(1); // roving focus
    expect(buttons.find(b => b.tabIndex === 0)!.dataset.b).toBe('tavern'); // the first visit opens on the Tavern
    const view = document.querySelector('.tw-view')!;
    reactAct(() => { view.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); });
    expect(document.activeElement?.getAttribute('data-b')).toBe('mergers');
    reactAct(() => { view.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true })); });
    expect(document.activeElement?.getAttribute('data-b')).toBe('elevator');
    reactAct(() => { buttons[1]!.click(); });
    expect(went).toEqual([{ room: 'hire' }]);
    reactAct(() => { buttons.find(b => b.dataset.b === 'forge')!.click(); }); // a lot gives the "nope", goes nowhere
    expect(went).toHaveLength(1);
    expect(buttons.find(b => b.dataset.b === 'forge')!.getAttribute('aria-disabled')).toBe('true');
  });
  it('the ticket names the building in the middle (where the player left the street) and goes in; the directory lists every building', () => {
    const went: NavTarget[] = [];
    render(newPlayerCompany('town-ticket'), t => went.push(t));
    const here = document.querySelector<HTMLButtonElement>('.tw-b[tabindex="0"]')!.dataset.b!;
    expect(here).toBe('elevator'); // the last test left the street at the Elevator (Home key): the Town remembers
    expect(document.querySelector('.tw-ticket b')!.textContent).toBe('Elevator');
    reactAct(() => { document.querySelector<HTMLButtonElement>('.tw-go')!.click(); });
    expect(went).toEqual([{ room: 'dungeons' }]);
    reactAct(() => { document.querySelector<HTMLButtonElement>('.tw-district')!.click(); });
    const dir = document.querySelector('[role="dialog"][aria-label="Town directory"]')!;
    expect(dir.querySelectorAll('[data-go]')).toHaveLength(14);
  });
  it('the street is data: any number of buildings lays out, with a stop at each', () => {
    const l = streetLayout();
    expect(l.stops).toHaveLength(BUILDINGS.length);
    expect([...l.stops].sort((a, b) => a - b)).toEqual(l.stops);
    expect(l.width).toBeGreaterThan(l.stops.at(-1)!);
  });
});
