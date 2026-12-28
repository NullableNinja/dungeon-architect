// @vitest-environment jsdom
// Home is the Town hub (the navigation case study, approved by Tommy 2026-12-27): the place table (the old places, LANGUAGE
// names, doc 59's art, each folded into a building), the six buildings and their one-tap actions from the real company
// state, and the screen: the street at the top, six building cards under it (body opens, action works on the card), the
// arrows' counts, and the Directory (the six, each with the places it took in).
import { backStack } from '../src/v04/ui/nav';
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
// @ts-ignore -- Node built-ins for the fixtures; the browser project has no Node types.
import { readFileSync } from 'node:fs';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { decodeSave } from '../src/v04/engine/save';
import { newPlayerCompany } from '../src/v04/engine/newPlayer';
import { setShowAllFeatures } from '../src/v04/engine/unlocks';
import type { CompanyState } from '../src/v04/engine/company';
import { raidsToClear } from '../src/v04/engine/dungeon';
import { awaySummary } from '../src/v04/engine/away';
import { artIdOf, standsIn, BUILDINGS, buildingLabel, DISTRICTS, facadeOf, partMotion, todoOf, townArtUrl, townFile, townPiece } from '../src/v04/ui/town/buildings';
import { TAVERN_ACT1, duringFirstDungeon, HUB, hubCards, hubShown, trainMax, trainMaxCost, type HubCard } from '../src/v04/ui/town/hub';
import { goTaskHub, LINE } from '../src/v04/ui/town/Compact';
import { withLevels } from '../src/v04/ui/town/levels';
import { publishGoTask } from '../src/v04/ui/shell/GoBar';
import { claimBriefing, noticesSummary } from '../src/v04/ui/notices/summary';
import { blacksmithCard } from '../src/v04/ui/blacksmithCard';
import { BUILDING_IDS, buildingCardLine, buildingLevel, canUpgradeBuilding, newBuildings, nextBuildingLevel } from '../src/v04/engine/buildings';
import { resetTownMemory, TownScreen } from '../src/v04/ui/town/TownScreen';
import { overlays } from '../src/v04/ui/shell/overlay';
import type { NavTarget } from '../src/v04/ui/rooms';
import type { Act } from '../src/v04/ui/act';
import { setFeature } from '../src/v04/engine/features';
import { takeRemodelRequest } from '../src/v04/ui/town/requests';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const load = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
const TODAY = '2026-12-25';
const shownOf = (c: CompanyState, now = 0) => hubShown(c, hubCards(c, now, TODAY));
const ids = (c: CompanyState, now = 0) => shownOf(c, now).map(h => h.id);
const hub = (c: CompanyState, id: string, now = 0): HubCard => hubCards(c, now, TODAY).find(h => h.id === id)!;

describe('the place table (town-d, LANGUAGE §2)', () => {
  it('13 places, the 4 feature places and Competitor Analysis in three districts, in street order, with one name each', () => {
    expect(BUILDINGS).toHaveLength(18);
    expect(DISTRICTS.map(d => d.name)).toEqual(['Main Street', 'Industrial Park', 'Uptown']);
    expect(BUILDINGS.map(b => `${b.district}:${b.name}`)).toEqual([
      'main:Dungeons', 'main:Tavern', 'main:Branch Offices', 'main:Endless Dungeon', 'main:Competitor Analysis', 'main:Head Office', 'main:Events', 'main:Notice Board', 'main:Mergers',
      'industrial:Forge', 'industrial:Treasury', 'industrial:Store', 'industrial:Trial shifts', 'industrial:Occupational Health',
      'uptown:Bestiary', 'uptown:Boardroom', 'uptown:Careers', 'uptown:Investor Buyout',
    ]);
  });
  it('every place opens an existing screen (the planned clinic has none yet)', () => {
    const t = Object.fromEntries(BUILDINGS.map(b => [b.id, b.target]));
    expect(t.tavern).toEqual({ room: 'tavern' }); // S5's Tavern page (adventurers); hiring is the Mixer's
    expect(t.forge).toEqual({ room: 'blacksmith', section: 'forge' }); // S4: the Blacksmith page's sections
    expect(t.treasury).toEqual({ room: 'blacksmith', section: 'treasury' });
    expect(t.headoffice).toEqual({ room: 'hq' }); // Package D: HQ's building opens the HQ desk
    expect(t.boardroom).toEqual({ room: 'hq', section: 'boardroom' }); // S5: Head Office page sections
    expect(t.shareholders).toEqual({ room: 'hq', section: 'investors' });
    expect(t.elevator).toEqual({ room: 'dungeons' });
    expect(t.noticeboard).toEqual({ room: 'notices' }); // S6: the Notice Board page (six buildings)
    expect(t.clinic).toBeNull();
    expect(t.branches).toEqual({ room: 'hq', section: 'branches' });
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
    expect(todoOf(f.tavern!)).toBe(0); // the free hire is the Monster Mixer's now
    expect(hub(c, 'mixer').action).toMatchObject({ kind: 'nav', label: 'Hire', price: 'Free', target: { room: 'crew' } });
    expect(hub(c, 'mixer').badge).toBeGreaterThanOrEqual(1);
    expect(todoOf(f.forge!)).toBe(0); // a closed place has no to-do
    expect(f.elevator!.meter).toEqual({ label: `0 of ${raidsToClear(c, 1)} raids`, value: 0 });
    expect(buildingLabel(BUILDINGS.find(b => b.id === 'tavern')!, f.tavern!)).toBe('Tavern. Adventurers, rivals and Case Files');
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
  it('Head Office’s own to-do is the performance review, not the HQ in-tray (its rows are badged on their own buildings)', () => {
    const c = load('8h'); const f = facadeOf(BUILDINGS.find(b => b.id === 'headoffice')!, c, Date.now(), TODAY);
    expect(f.free).toBeUndefined();
    expect(f.count === undefined || f.count === 'Promotion ready').toBe(true);
  });
});

describe('the six buildings (the case study, Tommy 2026-12-27)', () => {
  it('A1 (#144): the Events place draws its own facade and stays hidden while Live Events is off', () => {
    const c = load('20h');
    try {
      setFeature('liveEvents', false);
      expect(hub(c, 'events').hidden).toBe(true);
      expect(hub(c, 'noticeboard').links.map(l => l.id)).not.toContain('events'); // no longer a link inside the Notice Board
      expect(hub(c, 'events').art).toBe('events');
    } finally { setFeature('liveEvents', null); }
  });
  it('six buildings in a fixed order, plus the Store and Events in preview; every old place folds into exactly one', () => {
    expect(HUB.map(h => h.name)).toEqual(['Dungeons', 'Monster Mixer', 'Tavern', 'Blacksmith', 'Head Office', 'Notice Board', 'Store', 'Events']);
    const folded = HUB.flatMap(h => h.places);
    expect(new Set(folded).size).toBe(folded.length); // one building each
    const at = (id: string) => HUB.find(h => (h.places as readonly string[]).includes(id) || (h.extras as readonly string[]).includes(id))!.id;
    expect(['branches', 'boardroom', 'shareholders'].map(at)).toEqual(['headoffice', 'headoffice', 'headoffice']);
    expect(['forge', 'treasury'].map(at)).toEqual(['blacksmith', 'blacksmith']);
    expect(['mergers', 'training', 'tempagency'].map(at)).toEqual(['mixer', 'mixer', 'mixer']);
    expect(['case_files', 'competitor'].map(at)).toEqual(['tavern', 'tavern']);
    expect(['noticeboard', 'board_meeting'].map(at)).toEqual(['noticeboard', 'noticeboard']);
    expect(at('events')).toBe('events'); // A1 (#144): Live Events has its own place and facade, hidden like the Store while its switch is off
    expect(HUB.find(h => h.id === 'events')!.art).toBe('events');
    // every place on the old street is in a building (the planned clinic, and the feature places now in extras, aside)
    for (const b of BUILDINGS) if (b.id !== 'clinic' && !b.extra) expect(folded, b.id).toContain(b.id);
  });
  it('the card bodies open the building pages; the art reuses today’s facades (the Mixer stands in until its own)', () => {
    const t = Object.fromEntries(HUB.map(h => [h.id, h.target]));
    expect(t.dungeons).toEqual({ room: 'dungeons' });
    expect(t.mixer).toEqual({ room: 'crew' });
    expect(t.blacksmith).toEqual({ room: 'blacksmith' }); // S4's Blacksmith page (an alias of gear)
    expect(t.headoffice).toEqual({ room: 'hq' });
    expect(t.noticeboard).toEqual({ room: 'notices' }); // S6's Notice Board page
    expect(Object.fromEntries(HUB.map(h => [h.id, h.art]))).toMatchObject({ dungeons: 'elevator', tavern: 'tavern', blacksmith: 'forge', headoffice: 'headoffice', mixer: 'mixer' });
    expect(standsIn('mixer')).toBe(!townArtUrl('mixer')); // the lot stands in until A1's (Codex #93) facade lands
  });
  it('a badge only when something waits: the sum of its places’ to-dos', () => {
    const c = load('3h'); const now = Date.now();
    for (const h of hubCards(c, now, TODAY)) {
      if (h.locked || h.hidden) { expect(h.badge).toBe(0); continue; }
      if (h.id === 'noticeboard') { expect(h.badge).toBe(noticesSummary(c, now, TODAY).waiting); expect(h.status).toBe(noticesSummary(c, now, TODAY).line); continue; } // S6's own count
      const home = HUB.find(x => x.id === h.id)!.home;
      const homeTodo = home ? todoOf(facadeOf(BUILDINGS.find(b => b.id === home)!, c, now, TODAY)) : 0;
      expect(h.badge, h.id).toBe(homeTodo + h.links.reduce((n, l) => n + l.todo, 0));
    }
  });
  it('the one-tap actions: Defend / Resume on Dungeons (Collect a chip, never the primary), Equip best, Level up best or Train ×Max, Claim', () => {
    const c = load('3h'); const now = Date.now();
    const dc = hub(c, 'dungeons', now);
    expect(dc.action!.label).not.toBe('Collect'); // the lead: Resume or Defend leads
    expect(awaySummary(c, now).meaningful).toBe(true);
    expect(dc.chip).toMatchObject({ kind: 'run', label: 'Collect' });
    expect(hub({ ...c, raid: { dungeon: 2, turn: 3 } } as unknown as CompanyState, 'dungeons', now).chip).toBeUndefined();
    expect(hub({ ...c, raid: { dungeon: 2, turn: 3 } } as unknown as CompanyState, 'dungeons', now).action).toMatchObject({ kind: 'defend', label: 'Resume' });
    const calm = { ...c, lastAway: now } as CompanyState; const a = hub(calm, 'dungeons', now).action!;
    expect(['Defend', 'Resume'].includes(a.label) || a.kind !== 'defend').toBe(true);
    const bs = hub(c, 'blacksmith', now); const b = blacksmithCard(c); // S4's own read
    expect(bs.status).toBe(b.status); expect(bs.action!.label).toBe(b.action?.label ?? 'Open');
    const ho = hub(load('20h'), 'headoffice', now).action!;
    expect(['Level up best', 'Train ×Max', 'Promotion']).toContain(ho.label);
    // the Notice Board's Claim pays every finished job, once
    const n = hub(c, 'noticeboard', now).action;
    if (n?.label === 'Claim' && n.kind === 'run') { const after = n.run(c, now); expect(after.gems).toBeGreaterThan(c.gems); expect(hub(after, 'noticeboard', now).action?.label).not.toBe('Claim'); }
  });
  it('Train ×Max buys the cheapest next level while gold and the cap allow, and says its summed price', () => {
    const c = { ...load('3h'), gold: 1e6 } as CompanyState;
    const cost = trainMaxCost(c); const after = trainMax(c);
    expect(cost.levels).toBeGreaterThan(0);
    expect(c.gold - after.gold).toBeCloseTo(cost.gold, 0);
    expect(trainMaxCost(after).levels).toBe(0); // nothing left it can afford
    expect(trainMax({ ...c, gold: 0 } as CompanyState)).toEqual({ ...c, gold: 0 }); // nothing affordable: nothing changes
  });
  it('claimBriefing claims only finished jobs and never throws', () => {
    const c = newPlayerCompany('hub-brief');
    expect(() => claimBriefing(c, TODAY)).not.toThrow();
  });
  it('the copy follows LANGUAGE §2: no bones, no desks, no shares on a card', () => {
    for (const name of ['fresh', '3h', '8h', '20h']) for (const h of hubCards(setShowAllFeatures(load(name), true), Date.now(), TODAY)) {
      const words = [h.status, h.action?.label, h.action?.price, ...h.links.map(l => `${l.name} ${l.line}`)].filter(Boolean).join(' · ');
      expect(words, `${name} ${h.id}`).not.toMatch(/\bbones?\b|\bdesks?\b|\bshares?\b|\bElevator\b/i);
    }
  });
  it('during Dungeon 1 a closed building is hidden; after it, every building shows (closed ones fenced)', () => {
    setFeature('intro', true); // DEMO-1 merge: E6 pins the file's intro off; S7's case checks the walkthrough's Town, so it turns intro on
    const c = newPlayerCompany('town-d1');
    expect(duringFirstDungeon(c)).toBe(true);
    expect(ids(c)).toEqual(['dungeons']); // v0.36.1: the walkthrough (`intro`) is live; a new company's Town is Dungeons alone until b4
    setFeature('intro', false);
    try {
      expect(ids(c)).toEqual(['dungeons', 'mixer', 'blacksmith', 'headoffice']); // without it: the open ones (the Notice Board opens later; v0.36.2: the Tavern waits for Act 2)
      setFeature('buildingLevels', true); // the lead: building levels never reveal what Dungeon 1 hides
      expect(ids({ ...c, buildings: newBuildings() } as CompanyState)).not.toContain('noticeboard');
    } finally { setFeature('intro', null); setFeature('buildingLevels', null); }
    setFeature('intro', false); setFeature('acts', false);
    try { expect(ids(c)).toEqual(['dungeons', 'mixer', 'tavern', 'blacksmith', 'headoffice']); } // and without the acts
    finally { setFeature('intro', null); setFeature('acts', null); }
    expect(ids(load('3h'))).toEqual(['dungeons', 'mixer', 'tavern', 'blacksmith', 'headoffice', 'noticeboard']);
  });
});

describe('E6: the Dungeon 1 walkthrough gates the Town (introAllows)', () => {
  it('while the walkthrough runs, only the Monster Mixer (from its beat) or Dungeons alone; the Town is never empty', () => {
    setFeature('intro', true);
    try {
      const c = newPlayerCompany('town-intro');
      expect(ids({ ...c, intro: { beat: 'b0' } } as CompanyState)).toEqual(['dungeons']);
      expect(ids({ ...c, intro: { beat: 'b4' } } as CompanyState)).toEqual(['dungeons', 'mixer']); // E6: the Mixer (its free hire) lights at b4
      expect(ids({ ...c, intro: { beat: 'b4', done: true } } as CompanyState).length).toBeGreaterThan(2);
    } finally { setFeature('intro', null); }
  });
});

describe('the Town screen', () => {
  let host: HTMLDivElement, root: Root;
  // The six-card Town (townCompact off; the compact Town has its own block below, and is live since 2026-12-28).
  beforeEach(() => { setFeature('townCompact', false); overlays.reset(); resetTownMemory(); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; setFeature('townCompact', null); });
  const render = (c: CompanyState, onGo: (t: NavTarget) => void, act?: Act, now = 0, onDefend?: () => void) =>
    reactAct(() => root.render(<TownScreen company={c} now={now} today={TODAY} onGo={onGo} act={act} onDefend={onDefend} />));
  const here = () => document.querySelector('.tw-slot.is-here .tw-b')!.getAttribute('data-b');
  const key = (k: string) => reactAct(() => { document.querySelector('.tw-scene')!.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); });
  const body = (id: string) => document.querySelector<HTMLButtonElement>(`.tw-card[data-hub="${id}"] .tw-card-body`)!;
  const dir = () => { reactAct(() => { document.querySelector<HTMLButtonElement>('.tw-district')!.click(); }); return document.querySelector('[role="dialog"][aria-label="Town directory"]')!; };

  it('the street shows the buildings and a card each under it, in the fixed order; one facade in the tab order', () => {
    const c = load('3h');
    render(c, () => {});
    expect(document.querySelector('section[aria-label="Town"]')).toBeTruthy();
    expect([...document.querySelectorAll('.tw-b')].map(b => b.getAttribute('data-b'))).toEqual(ids(c));
    expect([...document.querySelectorAll('.tw-card')].map(b => b.getAttribute('data-hub'))).toEqual(ids(c));
    expect([...document.querySelectorAll<HTMLButtonElement>('.tw-b')].filter(b => b.tabIndex === 0)).toHaveLength(1); // roving focus
    expect(here()).toBe('dungeons');
    expect(body('mixer').getAttribute('data-intro')).toBe('town-mixer'); // E6's b4 coach mark: the Monster Mixer
    expect(body('tavern').getAttribute('data-intro')).toBe('town-heroes'); // E6's heroes beat: the Tavern
  });
  it('a card body opens its building in one tap; the facade in the middle does too; a neighbour walks', () => {
    const went: NavTarget[] = [];
    render(load('3h'), t => went.push(t));
    reactAct(() => { body('headoffice').click(); }); expect(went.at(-1)).toEqual({ room: 'hq' });
    reactAct(() => { body('mixer').click(); }); expect(went.at(-1)).toEqual({ room: 'crew' });
    reactAct(() => { body('blacksmith').click(); }); expect(went.at(-1)).toEqual({ room: 'blacksmith' });
    const n = went.length;
    reactAct(() => { document.querySelector<HTMLButtonElement>('.tw-b[data-b="mixer"]')!.click(); }); // the street remembers blacksmith: mixer is a neighbour
    expect(went).toHaveLength(n);
    expect(here()).toBe('mixer');
    reactAct(() => { document.querySelector<HTMLButtonElement>('.tw-b[data-b="mixer"]')!.click(); }); // now in the middle: goes in
    expect(went.at(-1)).toEqual({ room: 'crew' });
  });
  it('the arrow keys and ‹ › walk the street; the arrows count what waits that way; the head counts it all', () => {
    const c = load('3h'); const now = Date.now();
    render(c, () => {}, undefined, now);
    key('Home'); expect(here()).toBe('dungeons');
    const prev = document.querySelector<HTMLButtonElement>('.k-arrow[data-dir="prev"]')!;
    expect(prev.getAttribute('aria-disabled')).toBe('true');
    reactAct(() => { document.querySelector<HTMLButtonElement>('.k-arrow[data-dir="next"]')!.click(); });
    expect(here()).toBe('mixer');
    key('Home');
    const cards = shownOf(c, now); const right = cards.slice(1).reduce((n, h) => n + h.badge, 0), total = cards.reduce((n, h) => n + h.badge, 0);
    expect(document.querySelector('.k-arrow[data-dir="next"] .k-arrow-count')?.textContent ?? '0').toBe(String(right));
    expect(document.querySelector('.tw-line')!.textContent).toBe(total ? `${total} waiting` : 'All caught up');
  });
  it('the actions work on the card: Collect banks the takings, Defend is the app’s own, a nav action opens its place', () => {
    const c = load('3h'); const now = Date.now();
    const acts: unknown[] = []; const went: NavTarget[] = []; let defended = 0;
    render(c, t => went.push(t), (fn => { acts.push(fn); }) as Act, now, () => { defended++; });
    const collect = document.querySelector<HTMLButtonElement>('[data-town-collect]');
    if (awaySummary(c, now).meaningful) { reactAct(() => { collect!.click(); }); expect(acts).toHaveLength(1); }
    render({ ...c, raid: { dungeon: 3, turn: 2 } } as unknown as CompanyState, t => went.push(t), (fn => { acts.push(fn); }) as Act, now, () => { defended++; });
    const resume = document.querySelector<HTMLButtonElement>('.tw-card[data-hub="dungeons"] .tw-act')!;
    expect(resume.textContent).toBe('Resume');
    reactAct(() => { resume.click(); });
    expect(defended).toBe(1);
    render(load('v022-visit-over'), t => went.push(t), (fn => { acts.push(fn); }) as Act, now); // a real visit waiting to be filed
    const tav = document.querySelector<HTMLButtonElement>('.tw-card[data-hub="tavern"] .tw-act');
    if (tav) { expect(tav.textContent).toMatch(/^(File the report|Continue · Day \d+)$/); reactAct(() => { tav.click(); }); expect(went.at(-1)).toEqual({ room: 'competitor' }); }
  });
  it('the Town remembers the building you left from', () => {
    const c = load('3h');
    render(c, () => {});
    reactAct(() => { body('headoffice').click(); });
    reactAct(() => root.unmount()); root = createRoot(host);
    render(c, () => {});
    expect(here()).toBe('headoffice');
  });
  it('the Directory: the six, each opening directly, and under each the places it took in (data-go keeps their ids)', () => {
    const c = setShowAllFeatures(load('3h'), true);
    const went: NavTarget[] = [];
    render(c, t => went.push(t), (() => {}) as Act);
    const d = dir();
    expect([...d.querySelectorAll('.tw-dir-row')].map(r => r.getAttribute('data-go'))).toEqual(ids(c));
    const row = (id: string) => { const x = dir(); reactAct(() => { x.querySelector<HTMLButtonElement>(`[data-go="${id}"]`)!.click(); }); };
    row('tavern'); expect(went.at(-1)).toEqual({ room: 'tavern' });
    row('branches'); expect(went.at(-1)).toEqual({ room: 'hq', section: 'branches' });
    row('forge'); expect(went.at(-1)).toEqual({ room: 'blacksmith', section: 'forge' });
    row('mergers'); expect(went.at(-1)).toEqual({ room: 'crew', section: 'mergers' }); // S3's Mixer sections
    row('training'); expect(went.at(-1)).toEqual({ room: 'crew', section: 'careers' });
    row('tempagency'); expect(went.at(-1)).toEqual({ room: 'crew', section: 'trials' });
    row('competitor'); expect(went.at(-1)).toEqual({ room: 'tavern', section: 'competitor' });
    row('case_files'); expect(went.at(-1)).toEqual({ room: 'tavern', section: 'case_files' });
    row('board_meeting'); expect(went.at(-1)).toEqual({ room: 'notices', section: 'board_meetings' });
  });
  it('during Dungeon 1 the Directory says more buildings open later', () => {
    render(newPlayerCompany('town-dir-d1'), () => {});
    expect(dir().textContent).toMatch(/More buildings open as you clear dungeons/);
  });
  it('the Store (preview) shows only while its switch is on and opens full screen in the Town; Remodel sits under Dungeons', () => {
    setFeature('store', true); setFeature('endless', false); setFeature('bestiary', false); setFeature('liveEvents', false);
    try {
      const c = setShowAllFeatures(load('3h'), true);
      expect(ids(c)).toContain('store');
      const went: NavTarget[] = [];
      render(c, t => went.push(t), (() => {}) as Act);
      expect(dir().querySelector('[data-go="endless"]')).toBeNull(); // its switch is off: no link
      reactAct(() => { body('store').click(); });
      expect(document.querySelector('.tw-feature[role="dialog"][aria-label="Store"]')).toBeTruthy();
      // K1's one back pattern: the overlay has no back of its own; the GO bar's ‹ Back (the back stack) closes it
      expect(document.querySelector('.tw-feature .ds-back')).toBeNull();
      reactAct(() => { backStack.pop(); });
      expect(document.querySelector('.tw-feature')).toBeNull();
      const d = dir();
      reactAct(() => { d.querySelector<HTMLButtonElement>('[data-go="remodel"]')!.click(); });
      expect(went.at(-1)).toEqual({ room: 'dungeons' });
      expect(takeRemodelRequest()).toBe(true);
    } finally { for (const f of ['store', 'endless', 'bestiary', 'liveEvents'] as const) setFeature(f, null); }
    expect(standsIn('store')).toBe(!townPiece('store'));
  });
  it('C3 acts (preview): in Act 1 the Tavern stands closed "Under new management", no action, in the Directory too; switch off, unchanged', () => {
    const c = { ...load('3h'), acts: { act: 1, seen: [] } } as unknown as CompanyState;
    setFeature('acts', false);
    try {
      expect(hub(c, 'tavern').locked).toBeUndefined(); // live: the Tavern keeps its own rules
      setFeature('acts', true);
      const t = hub(c, 'tavern');
      expect(t.locked).toBe(TAVERN_ACT1); expect(t.action).toBeNull(); expect(t.badge).toBe(0);
      expect(ids(c)).toContain('tavern'); // on the street, fenced, after the walkthrough
      expect(hub({ ...c, acts: { act: 2, seen: [] } } as unknown as CompanyState, 'tavern').locked).toBeUndefined(); // Act 2 opens it
      render(c, () => {});
      expect(document.querySelector('.tw-card[data-hub="tavern"]')!.classList.contains('is-locked')).toBe(true);
      expect(document.querySelector('.tw-card[data-hub="tavern"] .tw-st')!.textContent).toBe(TAVERN_ACT1);
      expect(dir().querySelector('[data-go="tavern"]')!.classList.contains('is-locked')).toBe(true);
    } finally { setFeature('acts', null); }
  });
  it('building levels (docs/92): with the switch on, each card shows "Lv N" and H1\'s next-unlock line; a ready level-up is the card action', () => {
    const now = Date.now();
    const base = load('3h');
    const c = { ...base, gold: 1e12, buildings: newBuildings() } as CompanyState; // rich: every met requirement is affordable
    setFeature('buildingLevels', true);
    try {
      const acts: ((x: CompanyState) => CompanyState)[] = [];
      render(c, () => {}, (fn => { acts.push(fn as never); }) as Act, now);
      const card = (id: string) => document.querySelector(`.tw-card[data-hub="${id}"]`)!;
      expect(card('blacksmith').querySelector('.tw-lv')!.textContent).toBe('Lv 1'); // the sign on the thumbnail
      const line = card('blacksmith').querySelector('.tw-lvline')!.textContent!;
      expect(line).toBe(buildingCardLine(c, 'blacksmith', now).replace(/^Lv \d+ (?:→|·) /, '').replace(/ · [^·]+ gold$/, '')); // H1's words, minus the sign's "Lv 1" and the price the Expand button carries
      expect(card('dungeons').querySelector('.tw-act')!.textContent).toMatch(/^(Defend|Resume)$/); // the lead: Defend leads on Dungeons
      // Blacksmith Lv 2 needs Dungeon 1 cleared (the 3 h save has it): ready, so it is the card's one tap
      expect(canUpgradeBuilding(c, 'blacksmith', now).ok).toBe(true);
      const btn = card('blacksmith').querySelector<HTMLButtonElement>('.tw-act')!;
      expect(btn.textContent).toMatch(/^Expand · /);
      reactAct(() => { btn.click(); });
      expect(buildingLevel(acts.at(-1)!(c), 'blacksmith')).toBe(2); // instant level (docs/92: 400 g, instant)
      // a level whose requirement is missing says so, and keeps the card's own action
      const notYet = BUILDING_IDS.find(id => { const n = nextBuildingLevel(c, id); return n && !canUpgradeBuilding(c, id, now).ok; });
      if (notYet) expect(card(notYet).querySelector('.tw-lvline')!.textContent).toMatch(/needs Dungeon \d+ cleared|expanding/);
    } finally { setFeature('buildingLevels', null); }
    reactAct(() => root.unmount()); root = createRoot(host); // the switch is fixed for a build; a fresh mount reads it
    render(c, () => {}, undefined, now);
    expect(document.querySelector('.tw-lv')).toBeNull(); // switch off: nothing
  });
  it('E9 leapfrog (preview): the clearance line has its place over the cards only while the switch is on', () => {
    setFeature('leapfrog', false);
    try {
      render(load('3h'), () => {});
      expect(document.querySelector('.tw-clearance')).toBeNull();
      setFeature('leapfrog', true);
      render(load('3h'), () => {});
      expect(document.querySelector('.tw-hub > .tw-clearance')).toBeTruthy(); // the lazy line draws in it when the gate holds
    } finally { setFeature('leapfrog', null); }
  });
  it('the lead (DEMO-1): with a raid statement up, Remodel and Temp Agency close it first; the Dungeons card keeps it', () => {
    const c = { ...setShowAllFeatures(load('3h'), true), lastOutcome: { dungeon: 1 } } as unknown as CompanyState;
    const acted: unknown[] = []; const went: NavTarget[] = [];
    render(c, t => went.push(t), (fn => { acted.push(fn); }) as Act);
    const d = dir();
    reactAct(() => { d.querySelector<HTMLButtonElement>('[data-go="remodel"]')!.click(); });
    expect(acted).toHaveLength(1); // the statement closed
    expect(went.at(-1)).toEqual({ room: 'dungeons' });
    takeRemodelRequest();
    reactAct(() => { body('dungeons').click(); });
    expect(acted).toHaveLength(1);
    expect(went.at(-1)).toEqual({ room: 'dungeons' });
  });
  it('E6: a building that opens with something free while the Town is up takes the street to it (the Monster Mixer at b4)', () => {
    setFeature('intro', true);
    try {
      const c = newPlayerCompany('town-b4');
      render({ ...c, intro: { beat: 'b0' } } as CompanyState, () => {});
      expect(here()).toBe('dungeons');
      render({ ...c, intro: { beat: 'b4' } } as CompanyState, () => {}); // the walkthrough opens the Tavern (free hire)
      expect(here()).toBe('mixer');
    } finally { setFeature('intro', null); }
  });
  it('Tommy: "Why can\'t I do competitor analysis?" Its own place: the visit or the vouchers, a to-do when a report waits or a visit can start', () => {
    const b = BUILDINGS.find(x => x.id === 'competitor')!;
    expect(b.target).toEqual({ room: 'tavern', section: 'competitor' }); // S5: the Tavern page's Competitor Analysis section
    expect(facadeOf(b, newPlayerCompany('ca-fresh'), 0, TODAY).locked).toMatch(/^Opens after/); // D4's 3rd win
    const open = setShowAllFeatures(load('3h'), true);
    const idle = facadeOf(b, { ...open, siteVisit: undefined } as CompanyState, Date.now(), TODAY);
    expect(idle.status).toMatch(/travel voucher|No travel vouchers/);
    const over = facadeOf(b, { ...open, siteVisit: { stage: 'over', day: 30 } } as unknown as CompanyState, Date.now(), TODAY);
    expect(over.free).toBe('Report to file'); expect(todoOf(over)).toBe(1);
    const mid = facadeOf(b, { ...open, siteVisit: { stage: 'walk', day: 12 } } as unknown as CompanyState, Date.now(), TODAY);
    expect(mid.status).toBe('Day 12 on the Site Visit'); expect(todoOf(mid)).toBe(0);
  });
});

describe('docs/93: the compact Town (hero facade, a line of tabs, one detail card; `townCompact`)', () => {
  let host: HTMLDivElement, root: Root;
  // The compact panel is its own chunk (React.lazy): resolve it once, so every render below draws it at once.
  beforeAll(async () => {
    setFeature('townCompact', true);
    const h = document.createElement('div'); document.body.appendChild(h); const r = createRoot(h);
    await reactAct(async () => { r.render(<TownScreen company={load('3h')} now={0} today={TODAY} onGo={() => {}} />); await import('../src/v04/ui/town/Compact'); await new Promise(res => setTimeout(res, 0)); });
    reactAct(() => r.unmount()); h.remove(); setFeature('townCompact', null); resetTownMemory();
  });
  beforeEach(() => { overlays.reset(); resetTownMemory(); publishGoTask(null); setFeature('townCompact', true); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
  afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; setFeature('townCompact', null); publishGoTask(null); });
  const render = (c: CompanyState, onGo: (t: NavTarget) => void = () => {}, act?: Act, now = 0, onDefend?: () => void) =>
    reactAct(() => root.render(<TownScreen company={c} now={now} today={TODAY} onGo={onGo} act={act} onDefend={onDefend} />));
  const tabs = () => [...document.querySelectorAll<HTMLButtonElement>('[role="tablist"] [role="tab"]')];
  const selected = () => document.querySelector('[role="tab"][aria-selected="true"]')!.getAttribute('data-hub-tab');
  const panel = () => document.querySelector<HTMLElement>('[role="tabpanel"]')!;
  const tab = (id: string) => document.querySelector<HTMLButtonElement>(`[data-hub-tab="${id}"]`)!;
  /** The tab's accessible name: its text, less what is aria-hidden (the badge's bare number). */
  const name = (id: string) => { const t = tab(id).cloneNode(true) as HTMLElement; t.querySelectorAll('[aria-hidden="true"]').forEach(e => e.remove()); return t.textContent; };

  it('the line: one tab per building shown, in the fixed order, short labels; a tablist with one tabpanel; no grid of cards', () => {
    const c = load('3h');
    render(c);
    expect(document.querySelector('.tw.is-compact')).toBeTruthy();
    expect(document.querySelector('.tw-hub')).toBeNull();
    expect(tabs().map(t => t.getAttribute('data-hub-tab'))).toEqual(ids(c));
    expect(tabs().map(t => t.querySelector('.tw-tab-label')!.textContent)).toEqual(ids(c).map(id => ({ dungeons: 'Dungeons', mixer: 'Mixer', tavern: 'Tavern', blacksmith: 'Forge', headoffice: 'Office', noticeboard: 'Notices', store: 'Store', events: 'Events' })[id]));
    expect(document.querySelectorAll('[role="tabpanel"]')).toHaveLength(1);
    expect(panel().getAttribute('aria-labelledby')).toBe(`tw-tab-${selected()}`);
    expect(tabs().every(t => t.getAttribute('aria-controls') === 'tw-panel')).toBe(true);
    expect(tabs().filter(t => t.tabIndex === 0)).toHaveLength(1); // roving focus
    expect(tab('mixer').getAttribute('data-intro')).toBe('town-mixer'); // E6's coach marks ring the line
  });
  it('each tab names its badge ("Tavern, 4 waiting"); the head and the arrows still count what waits', () => {
    const c = load('3h'); const now = Date.now();
    render(c, () => {}, undefined, now);
    for (const h of shownOf(c, now)) {
      const short = tab(h.id).querySelector('.tw-tab-label')!.textContent;
      expect(name(h.id)).toBe(h.badge ? `${short}, ${h.badge} waiting` : short);
    }
    const total = shownOf(c, now).reduce((n, h) => n + h.badge, 0);
    expect(document.querySelector('.tw-line')!.textContent).toBe(total ? `${total} waiting` : 'All caught up');
  });
  it('a tab selects its building: the facade pans there and the card shows it; arrow keys move along the line', () => {
    const c = load('3h');
    const went: NavTarget[] = [];
    render(c, t => went.push(t));
    expect(selected()).toBe('dungeons');
    reactAct(() => { tab('blacksmith').click(); });
    expect(selected()).toBe('blacksmith');
    expect(document.querySelector('.tw-slot.is-here .tw-b')!.getAttribute('data-b')).toBe('blacksmith');
    expect(panel().querySelector('.tw-dcard')!.getAttribute('data-hub')).toBe('blacksmith');
    expect(panel().querySelector('.tw-name')!.textContent).toMatch(/^Blacksmith/); // the full name in the card
    expect(went).toHaveLength(0); // a tab only selects
    const key = (k: string) => reactAct(() => { document.querySelector('[role="tablist"]')!.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); });
    key('ArrowLeft'); expect(selected()).toBe(ids(c)[ids(c).indexOf('blacksmith') - 1]);
    key('Home'); expect(selected()).toBe('dungeons');
    key('End'); expect(selected()).toBe(ids(c).at(-1));
    reactAct(() => { document.querySelector<HTMLButtonElement>('.k-arrow[data-dir="prev"]')!.click(); }); // the facade's arrows move the line too
    expect(selected()).toBe(ids(c).at(-2));
    reactAct(() => { tab('headoffice').click(); });
    reactAct(() => { panel().querySelector<HTMLButtonElement>('.tw-card-body')!.click(); }); // the card body opens the building
    expect(went.at(-1)).toEqual({ room: 'hq' });
  });
  it('one cream action in the card (GO keeps the only red primary), Defend included; the action still works', () => {
    const c = load('3h'); const now = Date.now();
    let defended = 0; const acts: unknown[] = [];
    render({ ...c, raid: { dungeon: 3, turn: 2 } } as unknown as CompanyState, () => {}, (fn => { acts.push(fn); }) as Act, now, () => { defended++; });
    const btn = () => panel().querySelectorAll<HTMLButtonElement>('.tw-act');
    expect(btn()).toHaveLength(1);
    expect(btn()[0]!.textContent).toBe('Resume');
    expect(btn()[0]!.getAttribute('data-variant')).toBe('secondary');
    expect(btn()[0]!.hasAttribute('data-page-primary')).toBe(false);
    reactAct(() => { btn()[0]!.click(); }); expect(defended).toBe(1);
    for (const id of ids(c)) { reactAct(() => { tab(id).click(); }); for (const b of btn()) expect(b.getAttribute('data-variant')).toBe('secondary'); }
    expect(document.querySelector('.tw-compact .k-btn--primary, .tw-compact .k-btn--buy')).toBeNull();
  });
  it('the default selection (the lead): the last one picked this session, else GO\'s building on a cold open, else Dungeons', () => {
    expect(goTaskHub('equip')).toBe('blacksmith'); expect(goTaskHub('post-idle')).toBe('mixer'); expect(goTaskHub('free-hire')).toBe('mixer');
    expect(goTaskHub('train-round')).toBe('headoffice'); expect(goTaskHub('promote')).toBe('headoffice'); expect(goTaskHub('briefing')).toBe('noticeboard');
    expect(goTaskHub('case-files')).toBe('tavern'); expect(goTaskHub('defend')).toBe('dungeons'); expect(goTaskHub('resume-raid')).toBe('dungeons');
    expect(goTaskHub('supervisor-permanent:3')).toBe('dungeons'); expect(goTaskHub('away-collect')).toBeNull(); expect(goTaskHub(undefined)).toBeNull();
    const c = load('3h');
    publishGoTask({ id: 'equip', text: 'Equip 19 upgrades' });
    render(c);
    expect(selected()).toBe('blacksmith'); // a cold open: GO's building
    reactAct(() => { tab('mixer').click(); });
    reactAct(() => root.unmount()); root = createRoot(host);
    render(c); // Back from the Mixer: the building left from, even though GO still says Equip
    expect(selected()).toBe('mixer');
    reactAct(() => root.unmount()); root = createRoot(host);
    publishGoTask(null); resetTownMemory();
    render(c);
    expect(selected()).toBe('dungeons'); // nothing picked, no GO task
  });
  it('a cold open: GO names its task after the Town has drawn; the Town takes it once, never after the player moves', () => {
    expect(goTaskHub('advice:train')).toBe('headoffice'); expect(goTaskHub('advice:equip')).toBe('blacksmith'); expect(goTaskHub('advice:upgrade')).toBe('dungeons');
    expect(goTaskHub('train:3:sorcery')).toBe('headoffice'); expect(goTaskHub('upgrade:2:4')).toBe('dungeons'); expect(goTaskHub('casefile:7')).toBe('tavern');
    const c = load('3h');
    render(c);
    expect(selected()).toBe('dungeons');
    reactAct(() => { publishGoTask({ id: 'equip', text: 'Equip 19 upgrades' }); });
    expect(selected()).toBe('blacksmith'); // taken once
    reactAct(() => { publishGoTask({ id: 'post-idle', text: 'Post 9 idle monsters' }); });
    expect(selected()).toBe('blacksmith'); // later changes never move the street
    reactAct(() => root.unmount()); root = createRoot(host);
    publishGoTask(null); resetTownMemory();
    render(c);
    reactAct(() => { tab('headoffice').click(); }); // the player moved first
    reactAct(() => { publishGoTask({ id: 'equip', text: 'Equip 19 upgrades' }); });
    expect(selected()).toBe('headoffice');
  });
  it('C3: the closed Act 1 Tavern stays in the line, dimmed, "closed" in its name, its sign as the status and on the facade', () => {
    const c = { ...load('3h'), acts: { act: 1, seen: [] } } as unknown as CompanyState;
    setFeature('acts', true);
    try {
      render(c);
      expect(tab('tavern').classList.contains('is-locked')).toBe(true);
      expect(name('tavern')).toBe('Tavern, closed');
      reactAct(() => { tab('tavern').click(); });
      expect(panel().querySelector('.tw-st')!.textContent).toBe(TAVERN_ACT1);
      expect(panel().querySelector('.tw-act')).toBeNull();
      expect(document.querySelector('.tw-slot.is-here .tw-closed')!.textContent).toBe('Under new management');
    } finally { setFeature('acts', null); }
  });
  it('walkthrough-hidden places stay out of the line (Dungeon 1: Dungeons alone)', () => {
    render(newPlayerCompany('town-compact-d1'));
    expect(tabs().map(t => t.getAttribute('data-hub-tab'))).toEqual(['dungeons']);
    expect(document.querySelector('.tw-compact .tw-more')).toBeTruthy();
  });
  it('building levels (docs/92, P): the Lv chip beside the name, Expand as the card\'s action, and the tab counts it as waiting', () => {
    const now = Date.now();
    const c = { ...load('3h'), gold: 1e12, buildings: newBuildings() } as CompanyState;
    setFeature('buildingLevels', true);
    try {
      expect(canUpgradeBuilding(c, 'blacksmith', now).ok).toBe(true);
      const plain = hubShown(c, hubCards(c, now, TODAY)).find(h => h.id === 'blacksmith')!;
      const lv = withLevels([plain], c, now)[0]!;
      expect(lv.badge).toBe(plain.badge + 1); // a ready level-up waits
      const acts: ((x: CompanyState) => CompanyState)[] = [];
      render(c, () => {}, (fn => { acts.push(fn as never); }) as Act, now);
      reactAct(() => { tab('blacksmith').click(); });
      expect(panel().querySelector('.tw-lvchip [aria-hidden]')!.textContent).toBe('Lv 1');
      const btn = panel().querySelector<HTMLButtonElement>('.tw-act')!;
      expect(btn.textContent).toMatch(/^Expand · /);
      expect(name('blacksmith')).toBe(`Forge, ${lv.badge} waiting`);
      reactAct(() => { btn.click(); });
      expect(buildingLevel(acts.at(-1)!(c), 'blacksmith')).toBe(2);
    } finally { setFeature('buildingLevels', null); }
  });
  it('the line is exactly the six buildings: the Store stays on the street\'s far end and in the Directory, with no tab', () => {
    expect(LINE).toEqual(['dungeons', 'mixer', 'tavern', 'blacksmith', 'headoffice', 'noticeboard']);
    setFeature('store', true);
    try {
      const c = setShowAllFeatures(load('3h'), true);
      render(c);
      expect(ids(c)).toContain('store');
      expect(tabs().map(t => t.getAttribute('data-hub-tab'))).toEqual(ids(c).filter(id => id !== 'store'));
      expect(document.querySelector('.tw-b[data-b="store"]')).toBeTruthy(); // on the street
      reactAct(() => { document.querySelector<HTMLButtonElement>('.k-arrow[data-dir="next"]')!.click(); }); // walk to the end
      for (let i = 0; i < 8; i++) reactAct(() => { document.querySelector<HTMLButtonElement>('.k-arrow[data-dir="next"]')!.click(); });
      expect(document.querySelector('.tw-slot.is-here .tw-b')!.getAttribute('data-b')).toBe('store');
      expect(document.querySelector('[role="tab"][aria-selected="true"]')).toBeNull(); // no tab for it
      expect(panel().getAttribute('aria-label')).toBe('Store'); // the panel names itself
      expect(tabs().filter(t => t.tabIndex === 0)).toHaveLength(1); // the line keeps one Tab stop
    } finally { setFeature('store', null); }
  });
  it('switch off: the six cards as before, no line', () => {
    setFeature('townCompact', false);
    render(load('3h'));
    expect(document.querySelector('[role="tablist"]')).toBeNull();
    expect(document.querySelectorAll('.tw-card').length).toBeGreaterThan(1);
  });
});

describe('H1 h1-054 (the lead): the level\'s name on the Town cards', () => {
  it('from Lv 2 the level line leads with the level\'s name; Lv 1 shows none (it would only repeat the building)', async () => {
    const { buildingsTable } = await import('../src/v04/engine/buildingsCore');
    const now = Date.now();
    const base = load('3h');
    setFeature('buildingLevels', true);
    try {
      const at = (lvl: number) => ({ ...base, gold: 1e12, buildings: { ...newBuildings(), blacksmith: { level: lvl } } } as CompanyState);
      const card = (c: CompanyState) => withLevels(hubShown(c, hubCards(c, now, TODAY)), c, now).find(h => h.id === 'blacksmith')!;
      const title = buildingsTable()!.title('blacksmith', 2);
      expect(title).not.toBe('Blacksmith');
      expect(card(at(2)).lv!.line.startsWith(`${title} · `)).toBe(true);
      expect(card(at(1)).lv!.line.startsWith(`${buildingsTable()!.title('blacksmith', 1)} · `)).toBe(false);
    } finally { setFeature('buildingLevels', null); }
  });
});

describe('docs/98 (redesign C, `redesignC`): the Today list, dots for numbers, the away receipt', () => {
  let host: HTMLDivElement, root: Root;
  beforeEach(() => { setFeature('townCompact', true); setFeature('redesignC', true); overlays.reset(); resetTownMemory(); publishGoTask(null); host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
  afterEach(async () => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; setFeature('townCompact', null); setFeature('redesignC', null); publishGoTask(null); (await import('../src/v04/ui/town/receipt')).setAwayReceipt(null); });
  const render = (c: CompanyState, onGo: (t: NavTarget) => void = () => {}) =>
    reactAct(() => root.render(<TownScreen company={c} now={Date.now()} today={TODAY} onGo={onGo} />));

  it('three Today rows at most, GO\'s task first and the only one marked GO; the others open their place; no detail card', () => {
    publishGoTask({ id: 'equip', text: 'Equip 19 upgrades' });
    const went: NavTarget[] = [];
    render(load('20h'), t => went.push(t));
    const list = document.querySelector('[data-today-list]')!;
    expect(list).toBeTruthy();
    expect(document.querySelector('.tw-dcard')).toBeNull();
    const rows = [...list.querySelectorAll<HTMLButtonElement>('.tw-today-row')];
    expect(rows.length).toBeGreaterThan(0); expect(rows.length).toBeLessThanOrEqual(3);
    expect(list.querySelectorAll('.tw-today-row.is-go')).toHaveLength(1);
    expect(rows[0]!.classList.contains('is-go')).toBe(true);
    const nav = rows.find(r => !r.classList.contains('is-go') && r.getAttribute('aria-disabled') !== 'true');
    expect(nav).toBeTruthy(); // the 20-hour save has more than GO's own task to do
    reactAct(() => { nav!.click(); }); expect(went.length).toBe(1);
  });
  it('rule 2: GO\'s building has the only red dot, the others a quiet grey one; no number badges on the tabs or arrows', () => {
    publishGoTask({ id: 'equip', text: 'Equip 19 upgrades' });
    render(load('20h'));
    const go = [...document.querySelectorAll('.tw-dot.is-go')];
    expect(go).toHaveLength(1);
    expect(go[0]!.closest('[data-hub-tab]')!.getAttribute('data-hub-tab')).toBe('blacksmith');
    expect(document.querySelector('.tw-tabs .tw-pip')).toBeNull();
    expect(document.querySelector('.k-arrow-count')).toBeNull();
  });
  it('the away receipt line, and the hook that collects for the player instead of the sheet', async () => {
    const { setAwayReceipt, receiptLine, useAutoCollect } = await import('../src/v04/ui/town/receipt');
    reactAct(() => { setAwayReceipt({ gold: 890, souls: 0, gems: 0, items: 0, hours: 3, at: 0 }); });
    render(load('20h'));
    expect(document.querySelector('[data-away-receipt]')!.textContent).toBe('Held While you were away: +890 gold, collected for you');
    expect(receiptLine({ gold: 46_000, souls: 92, gems: 0, items: 4, hours: 8, at: 0 }, n => `${n}`)).toBe('+46000 gold, 92 souls, 4 items, collected for you');
    // the hook: a meaningful return is collected (one act) and leaves a receipt
    reactAct(() => { setAwayReceipt(null); });
    const c = load('8h');
    const acts: ((x: CompanyState) => CompanyState)[] = [];
    function Probe() { useAutoCollect(c, (fn => { acts.push(fn); }) as Act, true); return null; }
    reactAct(() => root.render(<Probe />));
    const { awaySummary } = await import('../src/v04/engine/away');
    expect(awaySummary(c, Date.now()).meaningful).toBe(true); // the 8-hour save comes back with takings waiting
    expect(acts).toHaveLength(1);
    expect(awaySummary(acts[0]!(c), Date.now()).gold).toBeLessThan(awaySummary(c, Date.now()).gold);
    expect((await import('../src/v04/ui/town/receipt')).awayReceipt()).not.toBeNull();
  });
});
