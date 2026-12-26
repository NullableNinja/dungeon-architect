// E5 Store (doc 73; the Redesign v2 shop prototype on claude/monetization @ 59257b1, re-skinned to Tommy's mock-ups),
// built on K1's kit (src/v04/ui/kit): the dark frame, the kit title bar "‹ Treasury" · Store, a cream paper panel, the
// gem balance, then paper tabs:
//  - "Spend gems": what gems buy. Only convenience, time and looks; every item says "PvP effect: none" and nothing is
//    random (T1, T2). Items not built yet show "Coming soon".
//  - "Get gems": how play pays gems in this build, then the money shelf (packs, Welcome Packet, Expense Account, the Do
//    Not Disturb sign). The web build sells nothing: every money product is shown "Coming with the app", never buyable.
// No "+" on the HUD, no pop-up, no countdown, no red urgency (doc 73 §5.6). Presentation only; it reads engine data.
import { useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { abbreviate } from '../../engine/format';
import { GEM_ITEMS, gemSources, moneyOffers, type GemItem, type MoneyOffer } from '../../engine/store/catalog';
import { featureOn } from '../../engine/features';
import { Frame, KitButton, Panel, PaperTabs, Section, TitleBar } from '../kit';
import { UiIcon } from '../art';
import './store.css';
import { useMusicRoute } from '../music';

export type StoreTab = 'spend' | 'get';
export interface StoreScreenProps {
  company: CompanyState;
  /** "‹ Treasury": back to the room this drill-in opened from. */
  onBack?: () => void;
  /** Open the room an `open` gem item is used in (e.g. "crew" for a career change). */
  onOpenRoom?: (room: string) => void;
  initialTab?: StoreTab;
}

export const COMING_WITH_APP = 'Coming with the app';
export const NOT_ON_WEB = 'Not sold on the web';
const TABS = [{ id: 'spend', label: 'Spend gems' }, { id: 'get', label: 'Get gems' }] as const;

export function StoreScreen({ company, onBack, onOpenRoom, initialTab = 'spend' }: StoreScreenProps) {
  const [tab, setTab] = useState<StoreTab>(initialTab);
  useMusicRoute('store'); // E7 (doc 77 §6): the quiet menu music while the Store is up
  const gems = Math.max(0, Math.floor(company.gems ?? 0));
  return <Frame className="st-store">
    <section aria-label="Store" data-tab={tab}>
      <TitleBar back="Treasury" onBack={() => onBack?.()} title="Store" />
      <Panel as="div" className="st-body">
        <div className="st-balance">
          <UiIcon name="gem_cluster" className="st-balance-art" />
          <div><b className="st-big" data-testid="store-gems">{abbreviate(gems)}</b><small>gems on hand · earned in play</small></div>
        </div>
        <PaperTabs label="Store" value={tab} onChange={setTab} items={TABS} />
        {tab === 'spend' ? <SpendTab gems={gems} onOpenRoom={onOpenRoom} /> : <GetTab company={company} />}
        <p className="st-fine">Gems never buy monsters, gear, power, PvP results or anything random. Chests are paid in gold and contracts in souls.</p>
      </Panel>
    </section>
  </Frame>;
}

function SpendTab({ gems, onOpenRoom }: { gems: number; onOpenRoom?: (room: string) => void }) {
  return <div role="tabpanel" aria-label="Spend gems">
    <Section title="What gems buy">
      <ul className="st-grid">{GEM_ITEMS.map(item => <li key={item.id}><ItemCard item={item} gems={gems} onOpenRoom={onOpenRoom} /></li>)}</ul>
    </Section>
  </div>;
}

function ItemCard({ item, gems, onOpenRoom }: { item: GemItem; gems: number; onOpenRoom?: (room: string) => void }) {
  const open = item.state === 'open';
  const short = open && gems < item.gems;
  const room = open && item.room && onOpenRoom ? item.room : undefined;
  return <article className="st-item" data-state={item.state} data-testid={`store-item-${item.id}`}>
    <span className="st-price"><UiIcon name="gems" className="st-price-gem" />{item.gems}</span>
    <b className="st-item-name">{item.name}</b>
    <span className="st-meta">{item.line}</span>
    <span className="st-meta st-pvp">PvP effect: none</span>
    {item.orEarn && <span className="st-meta">or earn: {item.orEarn}</span>}
    {open
      ? <KitButton variant="primary" wide reason={short ? `${item.gems - gems} more gems needed` : !room ? 'Open Crew to change a career' : undefined}
          onClick={() => room && onOpenRoom?.(room)}>{short ? `${item.gems - gems} more gems` : 'Use it in Crew'}</KitButton>
      : <KitButton variant="outline" wide reason="Not built yet">Coming soon</KitButton>}
  </article>;
}

function GetTab({ company }: { company: CompanyState }) {
  const offers = moneyOffers(company);
  return <div role="tabpanel" aria-label="Get gems">
    <Section title="Earned in play">
      <dl className="st-sources">{gemSources().map(s => <div key={s.name}><dt>{s.name}</dt><dd>{s.gems}</dd></div>)}</dl>
    </Section>
    <Section title="From the phone app">
      <p className="st-note" data-testid="store-app-note">The web game sells nothing. Gem packs and the Do Not Disturb sign are coming with the phone app; prices are shown so nothing is a surprise.</p>
      <ul className="st-list">{offers.map(o => <li key={o.id}><OfferRow offer={o} /></li>)}</ul>
    </Section>
  </div>;
}

function OfferRow({ offer }: { offer: MoneyOffer }) {
  return <article className="st-offer" data-kind={offer.kind} data-state={offer.state} data-testid={`store-offer-${offer.id}`}>
    <UiIcon name={offer.kind === 'adfree' ? 'settings' : offer.gems >= 900 ? 'gem_cluster' : 'gems'} className="st-offer-art" />
    <div className="st-offer-text">
      <b>{offer.name}</b>
      <span className="st-meta">{offer.line}{offer.bonus ? ` · ${offer.bonus}` : ''}</span>
    </div>
    <span className="st-usd">{offer.usd}</span>
    <KitButton variant="outline" wide reason={NOT_ON_WEB} className="st-offer-btn">{COMING_WITH_APP}</KitButton>
  </article>;
}

/**
 * The Treasury's entry row into the Store (doc 73 §9: the Store is a drill-in inside the Treasury). Renders nothing
 * while `FEATURES.store` is off, so S4 can place it in the Treasury today.
 */
export function StoreEntryRow({ company, onOpen }: { company: CompanyState; onOpen: () => void }) {
  if (!featureOn('store')) return null;
  return <button type="button" className="st-entry ds-press" onClick={onOpen} data-testid="store-entry">
    <UiIcon name="gems" className="st-entry-art" />
    <span><b>Store</b><small>{abbreviate(Math.max(0, Math.floor(company.gems ?? 0)))} gems · what they buy</small></span>
    <span aria-hidden="true">›</span>
  </button>;
}

export default StoreScreen;
