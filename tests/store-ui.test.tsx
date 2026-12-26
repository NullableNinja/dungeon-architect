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
import { COMING_WITH_APP, NOT_ON_WEB, StoreEntryRow, StoreScreen } from '../src/v04/ui/store/StoreScreen';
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

describe('E5 Store screen', () => {
  it('shows the balance and the spend tab by default', () => {
    const html = renderToStaticMarkup(<StoreScreen company={company()} />);
    expect(html).toContain('aria-label="Back to Treasury"');
    expect(html).toContain('data-testid="store-gems">45<');
    for (const item of GEM_ITEMS) expect(html).toContain(`store-item-${item.id}`);
    expect(html.match(/PvP effect: none/g)!.length).toBe(GEM_ITEMS.length);
  });
  it('the get tab shows every money product, none purchasable', () => {
    const { host, unmount } = mount(<StoreScreen company={company()} initialTab="get" />);
    const offers = [...host.querySelectorAll('[data-testid^="store-offer-"]')];
    expect(offers.length).toBe(moneyOffers(company()).length);
    for (const o of offers) {
      const btn = o.querySelector('button')!;
      expect(btn.getAttribute('aria-disabled')).toBe('true');
      expect(btn.querySelector('.k-btn-label')!.textContent).toBe(COMING_WITH_APP);
      expect(btn.querySelector('.ds-sr')!.textContent).toBe(NOT_ON_WEB);
    }
    expect(host.textContent).toContain('Do Not Disturb sign');
    expect(host.textContent).not.toMatch(/watch ad|remove ads|battle pass|FREE!|don.t miss/i);
    // Only the back button and the two tabs act; every other button is aria-disabled with a spoken reason.
    expect([...host.querySelectorAll('button:not([aria-disabled="true"])')].map(b => b.getAttribute('aria-label') ?? b.textContent)).toEqual(['Back to Treasury', 'Spend gems', 'Get gems']);
    unmount();
  });
  it('tabs switch, and an open item routes to its room', () => {
    const rooms: string[] = [];
    const { host, unmount } = mount(<StoreScreen company={company()} onOpenRoom={r => rooms.push(r)} />);
    const career = host.querySelector('[data-testid="store-item-career-change"] button') as HTMLButtonElement;
    expect(career.getAttribute('aria-disabled')).toBeNull();
    reactAct(() => career.click());
    expect(rooms).toEqual(['crew']);
    reactAct(() => (host.querySelectorAll('[role="tab"]')[1] as HTMLButtonElement).click());
    expect(host.querySelector('[data-testid="store-app-note"]')).not.toBeNull();
    unmount();
  });
  it('the preview hub entry opens the Store, and its back button closes it', () => {
    expect(storePreview).toMatchObject({ id: 'store', order: 10, label: 'Store' });
    let closed = 0;
    const { host, unmount } = mount(<>{storePreview.render({ company: company(), act: (() => {}) as never, onClose: () => { closed++; } })}</>);
    reactAct(() => (host.querySelector('.k-back') as HTMLButtonElement).click());
    expect(closed).toBe(1);
    // No room to route to from the hub: the career change can't dead-end.
    const career = host.querySelector('[data-testid="store-item-career-change"] button') as HTMLButtonElement;
    expect(career.getAttribute('aria-disabled')).toBe('true');
    reactAct(() => career.click()); // blocked: nothing happens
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
