// @vitest-environment jsdom
// v1.0 S4 (Redesign v2, Tommy's gear mock-up): the Inventory's Rarity dropdown, the docked item card that follows the
// grid, and the Item file that opens from it.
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
const panel = () => document.querySelector('.k-detail');
const panelName = () => panel()!.querySelector('h2')!.textContent;
const name = (c: CompanyState, n: number) => gearDef(c.inventory[n]!.defId).name;

describe('S4 Gear: dropdown, docked card, Item file', () => {
  it('the count line reads N / 200 and the card starts on the grid’s first cell', () => {
    const c = company();
    reactAct(() => root.render(<GearScreen company={c} act={noop} />));
    expect(document.querySelector('.g6-count')!.textContent).toBe(`3 / ${STOCKROOM} items`);
    expect(panelName()).toBe(name(c, 0));
    expect(document.querySelectorAll('.k-tile--item[aria-pressed="true"]')).toHaveLength(1);
  });
  it('the Rarity dropdown filters the grid, the count says so, and the card follows to the first match', () => {
    const c = company();
    reactAct(() => root.render(<GearScreen company={c} act={noop} />));
    const select = document.querySelector<HTMLSelectElement>('select[aria-label="Rarity"]')!;
    expect([...select.options].map(o => o.value)).toEqual(['any', 'common', 'uncommon', 'rare']); // only rarities you own
    reactAct(() => { select.value = 'common'; select.dispatchEvent(new Event('change', { bubbles: true })); });
    expect(document.querySelectorAll('.k-grid .k-tile--item')).toHaveLength(1);
    expect(document.querySelector('.g6-count')!.textContent).toBe('1 of 3 items');
    expect(panelName()).toBe(name(c, 2));
  });
  it('tapping a cell moves the card; Item file opens the full file with the rest of the actions', () => {
    const c = company();
    reactAct(() => root.render(<GearScreen company={c} act={noop} />));
    const armor = [...document.querySelectorAll<HTMLButtonElement>('.k-tile--item')].find(b => b.getAttribute('aria-label')!.includes('locked'))!;
    reactAct(() => armor.click());
    expect(armor.getAttribute('aria-pressed')).toBe('true');
    expect(panel()!.textContent).toContain('Locked');
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    reactAct(() => document.querySelector<HTMLButtonElement>('.gx-file')!.click());
    const file = document.querySelector('[role="dialog"]');
    expect(file?.textContent).toContain(name(c, 1));
    expect(file?.textContent).toContain('Unlock');
  });
  it('the diagnosed fix is the red primary: Equip best goes red with a count while better spares wait, and Upgrade steps down', () => {
    let c = company();
    c = { ...c, monsters: c.monsters.map(m => ({ ...m, gear: {} })) }; // nobody wears anything: every item is a better spare
    reactAct(() => root.render(<GearScreen company={c} act={noop} />));
    const reds = [...document.querySelectorAll('[data-variant="primary"]')].map(b => b.textContent);
    expect(reds).toHaveLength(1);
    expect(reds[0]).toMatch(/^Equip best · \d+$/);
    expect(document.querySelector('.k-detail [data-variant="secondary"]:not(.gx-file)')?.textContent).toMatch(/^Upgrade/);
  });
  it('a tall phone pins the card under a grid that scrolls on its own; a short one scrolls as one page (H1, 360×640)', () => {
    const c = company(), h = window.innerHeight;
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 844 });
    reactAct(() => root.render(<GearScreen company={c} act={noop} />));
    expect(document.querySelector('.g6-screen')!.getAttribute('data-layout')).toBe('split');
    expect(panel()!.classList.contains('is-docked')).toBe(true);
    reactAct(() => root.unmount()); root = createRoot(host);
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 640 });
    reactAct(() => root.render(<GearScreen company={c} act={noop} />));
    expect(document.querySelector('.g6-screen')!.hasAttribute('data-layout')).toBe(false);
    expect(panel()!.classList.contains('is-docked')).toBe(false); // never pinned over a tile
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: h });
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
      expect(document.querySelector('.g6-chest-card')).toBeNull(); // the drill-in replaces the chests
      expect(document.body.textContent).toContain('Treasury'); // "‹ Treasury" goes back
    } finally { setFeature('store', null); }
  });
});

