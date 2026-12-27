// @vitest-environment jsdom
// E5 Store UI (doc 73): the drill-in renders the gem balance, what gems buy (PvP effect none, nothing random) and the
// money shelf, every money product visible but not purchasable ("Coming with the app"). The Treasury entry row is
// hidden while the switch is off.
import { act as reactAct } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { setFeature } from '../src/v04/engine/features';
import { GEM_ITEMS, GEM_PACKS, moneyOffers, WELCOME_PACKET } from '../src/v04/engine/store/catalog';
import { COMING_WITH_APP, StoreEntryRow, StoreScreen } from '../src/v04/ui/store/StoreScreen';
import storePreview from '../src/v04/ui/store/previewEntry';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => setFeature('store', null));

const company = (over: Partial<CompanyState> = {}): CompanyState => ({ ...newCompany('e5-ui'), gems: 45, ...over });
function mount(node: React.ReactElement) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  reactAct(() => root.render(node));
  return { host, unmount: () => { reactAct(() => root.unmount()); host.remove(); } };
}

describe('E5 catalogue', () => {
  it('every gem item is PvP-neutral and not random; every money offer is app-only', () => {
    for (const item of GEM_ITEMS) { expect(item.pvp).toBe('none'); expect(item.random).toBe(false); expect(item.gems).toBeGreaterThan(0); }
    for (const o of moneyOffers(company({ milestones: undefined }))) expect(o.state).toBe('app');
    expect(GEM_PACKS.map(p => p.usd)).toEqual(['$0.99', '$4.99', '$9.99', '$19.99', '$49.99']);
  });
  it('the Welcome Packet shows only from the Dungeon 2 clear', () => {
    expect(moneyOffers(company())).not.toContain(WELCOME_PACKET);
  });
});

describe('E5 Store screen (Q1-022: today first, one app list, no PvP noise, one back button)', () => {
  it('shows the balance, then what gems buy today, before anything that is coming', () => {
    const { host, unmount } = mount(<StoreScreen company={company()} onOpenRoom={() => {}} />);
    expect(host.querySelector('[data-testid="store-gems"]')!.textContent).toBe('45');
    const heads = [...host.querySelectorAll('.k-section-head h2')].map(h => h.textContent);
    expect(heads).toEqual(['Buy with gems', 'Earned in play', COMING_WITH_APP]);
    const today = GEM_ITEMS.filter(i => i.state === 'open');
    expect([...host.querySelectorAll('.st-grid [data-testid^="store-item-"]')].map(e => e.getAttribute('data-testid'))).toEqual(today.map(i => `store-item-${i.id}`));
    expect(host.textContent).not.toContain('Coming soon');
    expect(host.textContent).not.toContain('PvP effect');
    unmount();
  });
  it('collapses every app-only and unbuilt item into one list with one note and no buttons', () => {
    const { host, unmount } = mount(<StoreScreen company={company()} />);
    const later = host.querySelector('[data-testid="store-later"]')!;
    const rows = [...later.querySelectorAll('li')];
    expect(rows.length).toBe(GEM_ITEMS.filter(i => i.state !== 'open').length + moneyOffers(company()).length);
    expect(later.querySelectorAll('button').length).toBe(0);
    expect(host.querySelectorAll('[data-testid="store-app-note"]').length).toBe(1);
    for (const o of moneyOffers(company())) expect(later.querySelector(`[data-testid="store-offer-${o.id}"]`)!.textContent).toContain(o.usd);
    expect(host.textContent).toContain('Do Not Disturb sign');
    expect(host.textContent).not.toMatch(/watch ad|remove ads|battle pass|FREE!|don.t miss/i);
    // Only Back and the open item act. K1 Phase 3: under the GO bar Back is the bar's (the title bar names it), so no button acts here.
    expect([...host.querySelectorAll('button:not([aria-disabled="true"])')].map(b => b.getAttribute('aria-label') ?? b.textContent)).toEqual([]);
    expect(host.querySelector('.k-titlebar')!.getAttribute('data-back')).toBe('Treasury');
    unmount();
  });
  it('an open item routes to its room', () => {
    const rooms: string[] = [];
    const { host, unmount } = mount(<StoreScreen company={company()} onOpenRoom={r => rooms.push(r)} />);
    const career = host.querySelector('[data-testid="store-item-career-change"] button') as HTMLButtonElement;
    expect(career.getAttribute('aria-disabled')).toBeNull();
    reactAct(() => career.click());
    expect(rooms).toEqual(['crew']);
    unmount();
  });
  it('the preview hub entry is embedded: no second back button, and the hub closes it', () => {
    expect(storePreview).toMatchObject({ id: 'store', order: 10, label: 'Store' });
    const { host, unmount } = mount(<>{storePreview.render({ company: company(), act: (() => {}) as never, onClose: () => {} })}</>);
    expect(host.querySelector('.k-back')).toBeNull();
    const career = host.querySelector('[data-testid="store-item-career-change"] button') as HTMLButtonElement;
    expect(career.getAttribute('aria-disabled')).toBe('true'); // no room routing in the hub: no dead end
    unmount();
  });
  it('an open item the player cannot afford says how many more gems', () => {
    const html = renderToStaticMarkup(<StoreScreen company={company({ gems: 10 })} onOpenRoom={() => {}} />);
    expect(html).toContain('20 more gems');
  });
  it('the Treasury entry row renders only with the switch on', () => {
    expect(renderToStaticMarkup(<StoreEntryRow company={company()} onOpen={() => {}} />)).toBe('');
    setFeature('store', true);
    expect(renderToStaticMarkup(<StoreEntryRow company={company()} onOpen={() => {}} />)).toContain('store-entry');
  });
});
