// @vitest-environment jsdom
// v1.0 S4: the Blacksmith page (the six-buildings plan, Tommy 2026-12-27): one scrolling page in sections, the
// Stockroom's Rarity dropdown, one item sheet with every action, one deep-red primary per page, and the Store drill-in.
import { act as reactAct } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { equip, grantItem, toggleLock } from '../src/v04/engine/actions';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { CONTENT, gearDef } from '../src/v04/engine/content';
import type { Slot } from '../src/v04/engine/types';
import type { Act } from '../src/v04/ui/act';
import { GearScreen, STOCKROOM } from '../src/v04/ui/GearScreen';
import { setFeature } from '../src/v04/engine/features';
import { backStack } from '../src/v04/ui/nav';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let host: HTMLDivElement, root: Root;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { reactAct(() => root.unmount()); host.remove(); document.body.innerHTML = ''; });
const noop: Act = () => {};
const bySlot = (slot: Slot) => CONTENT.gear.find(g => g.slot === slot)!.id;
function company(): CompanyState {
  let c = newCompany('s4-gear');
  c = grantItem(c, bySlot('weapon'), 'rare', 4, { stat: 'atk', value: 9.5 });
  c = grantItem(c, bySlot('armor'), 'uncommon', 2);
  c = grantItem(c, bySlot('trinket'), 'common', 1);
  c = equip(c, c.monsters[0]!.uid, c.inventory[0]!.uid);
  c = toggleLock(c, c.inventory[1]!.uid);
  return { ...c, gold: 5000, bones: 400 };
}
const sheet = () => document.querySelector('[data-item-sheet]');
const name = (c: CompanyState, n: number) => gearDef(c.inventory[n]!.defId).name;
const tiles = () => [...document.querySelectorAll<HTMLButtonElement>('.k-tile--item')];

describe('S4 Blacksmith page', () => {
  it('the Stockroom count line reads N / 200, and no sheet is open until a tile is tapped', () => {
    reactAct(() => root.render(<GearScreen company={company()} act={noop} />));
    expect(document.querySelector('.g6-count')!.textContent).toBe(`3 / ${STOCKROOM} items`);
    expect(sheet()).toBeNull();
  });
  it('the Rarity dropdown filters the grid and the count says so', () => {
    reactAct(() => root.render(<GearScreen company={company()} act={noop} />));
    const select = document.querySelector<HTMLSelectElement>('select[aria-label="Rarity"]')!;
    expect([...select.options].map(o => o.value)).toEqual(['any', 'common', 'uncommon', 'rare']); // only rarities you own
    reactAct(() => { select.value = 'common'; select.dispatchEvent(new Event('change', { bubbles: true })); });
    expect(tiles()).toHaveLength(1);
    expect(document.querySelector('.g6-count')!.textContent).toBe('1 of 3 items');
  });
  it('a tile opens one sheet with every action inside it (Upgrade, Lock, Sell), and closes back to the page', () => {
    const c = company();
    reactAct(() => root.render(<GearScreen company={c} act={noop} />));
    reactAct(() => tiles().find(b => b.getAttribute('aria-label')!.includes('locked'))!.click());
    expect(document.querySelectorAll('[role="dialog"]')).toHaveLength(1); // one sheet, never a sheet on a sheet
    expect(sheet()!.querySelector('h2')!.textContent).toBe(name(c, 1));
    const labels = [...sheet()!.querySelectorAll('button')].map(b => b.textContent);
    expect(labels.some(l => l?.startsWith('Upgrade'))).toBe(true);
    expect(labels).toContain('Unlock');
    expect(labels.some(l => l?.startsWith('Sell'))).toBe(true);
  });
  // K1 (the lead, 2026-12-27): GO owns the only red, so the page's one stand-out call is gold (the kit's buy), not red.
  it('one stand-out call per page: Equip best while better spares wait, else the Forge', () => {
    let c = { ...company(), prefs: { ...company().prefs, showAllFeatures: true } };
    c = { ...c, monsters: c.monsters.map(m => ({ ...m, gear: {} })) }; // nobody wears anything: every item is a better spare
    reactAct(() => root.render(<GearScreen company={c} act={noop} />));
    expect(document.querySelector('#bs-inventory [data-variant="buy"]')?.textContent).toMatch(/^Equip best · \d+$/);
    expect(document.querySelector('#bs-inventory [data-variant="primary"]')).toBeNull(); // never a second red beside GO
    expect(document.querySelector('[data-red]')!.id).toBe('bs-inventory');
    reactAct(() => root.unmount()); root = createRoot(host);
    let settled = grantItem(newCompany('s4-settled'), bySlot('weapon'), 'rare', 4); // one item, worn: nothing better waits
    settled = { ...equip(settled, settled.monsters[0]!.uid, settled.inventory[0]!.uid), gold: 5000, bones: 400, prefs: { ...settled.prefs, showAllFeatures: true } };
    reactAct(() => root.render(<GearScreen company={settled} act={noop} />));
    expect([...document.querySelectorAll('[data-red]')].map(e => e.id)).toEqual(['bs-forge']);
    expect(document.querySelector('#bs-inventory [data-variant="buy"], #bs-inventory [data-variant="primary"]')).toBeNull(); // Equip best is the outline tool now
  });
  it('E5: the Treasury shows the Store entry only with the store switch on, and it opens the Store inside the Treasury', () => {
    const c = { ...company(), prefs: { ...company().prefs, showAllFeatures: true } };
    reactAct(() => root.render(<GearScreen company={c} act={noop} initialTab="treasury" />));
    expect(document.querySelector('[data-testid="store-entry"]')).toBeNull();
    reactAct(() => root.unmount()); root = createRoot(host);
    setFeature('store', true);
    try {
      reactAct(() => root.render(<GearScreen company={c} act={noop} initialTab="treasury" />));
      reactAct(() => document.querySelector<HTMLButtonElement>('[data-testid="store-entry"]')!.click());
      expect(document.querySelector('section[aria-label="Store"]')).toBeTruthy();
      expect(document.querySelector('.g6-chest-card')).toBeNull(); // the drill-in is the page while it is open
      expect(document.body.textContent).toContain('Treasury'); // "‹ Treasury" goes back
      // K1 Phase 3.1, one back: the bar's ‹ Back (the shared back stack) closes the drill-in too
      reactAct(() => { backStack.pop(); });
      expect(document.querySelector('section[aria-label="Store"]')).toBeNull();
      expect(document.querySelector('[data-page="blacksmith"]')).toBeTruthy();
    } finally { setFeature('store', null); }
  });
});


describe('S4 Blacksmith: Hero gear (E9 heroRoster, behind the rival ladder)', () => {
  const live = (c0: CompanyState) => {
    let state = c0;
    const act: Act = (f => { state = f(state); reactAct(() => root.render(<GearScreen company={state} act={act} />)); }) as Act;
    reactAct(() => root.render(<GearScreen company={state} act={act} />));
    return () => state;
  };
  afterEach(() => setFeature('rivalLadder', null));
  it('is absent while the rival ladder is off', () => {
    setFeature('rivalLadder', false);
    reactAct(() => root.render(<GearScreen company={company()} act={noop} />));
    expect(document.querySelector('#bs-heroes')).toBeNull();
  });
  it('forges a hero item for gold, kept out of the Stockroom; its one sheet upgrades it and offers no monster actions', () => {
    setFeature('rivalLadder', true);
    const now = live({ ...company(), gold: 1_000_000 });
    const section = document.querySelector('#bs-heroes')!;
    expect(section.querySelector('h2')!.textContent).toMatch(/^Hero gear/);
    expect(section.textContent).toMatch(/No hero gear yet/);
    expect(section.hasAttribute('data-red')).toBe(false); // the page keeps one red, on the Stockroom or the Forge
    const before = now().gold;
    reactAct(() => document.querySelector<HTMLButtonElement>('[data-hero-forge]')!.click());
    expect(now().rivalLadder?.heroGear).toHaveLength(1);
    expect(now().gold).toBeLessThan(before);
    expect(now().inventory).toHaveLength(3); // never in the Stockroom
    const row = document.querySelector('[data-hero-item]')!;
    expect(row.textContent).toMatch(/Not worn · Lv 1 · \+\d/);
    reactAct(() => row.querySelector<HTMLButtonElement>('.g6-forge-item')!.click());
    const s = document.querySelector('[data-hero-sheet]')!;
    expect(s).not.toBeNull();
    const labels = [...document.querySelectorAll('[data-item-sheet] button')].map(b => b.textContent ?? '');
    for (const no of ['Salvage', 'Merge', 'Lock', 'Sell', 'Internal audit']) expect(labels.some(l => l.startsWith(no)), no).toBe(false);
    const up = [...s.querySelectorAll<HTMLButtonElement>('button')].find(b => b.textContent?.startsWith('Upgrade'))!;
    reactAct(() => up.click());
    expect(now().rivalLadder!.heroGear![0]!.level).toBe(2);
  });
});

describe('S4 Blacksmith: section ids for NavTarget.section (S5)', () => {
  it('each section carries its data-section id', () => {
    reactAct(() => root.render(<GearScreen company={{ ...company(), rank: 9, dungeons: company().dungeons.map(d => ({ ...d, cleared: true })) }} act={noop} />));
    const ids = [...document.querySelectorAll('[data-page="blacksmith"] > section[data-section]')].map(e => e.getAttribute('data-section'));
    expect(ids[0]).toBe('stockroom');
    for (const id of ids) expect(['stockroom', 'forge', 'hero-gear', 'audits', 'treasury']).toContain(id);
  });
});
