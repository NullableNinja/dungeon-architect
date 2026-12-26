// E5 Store (doc 73; the Redesign v2 shop prototype on claude/monetization @ 59257b1, re-skinned to Tommy's mock-ups),
// built on K1's kit (src/v04/ui/kit). One page, what you can do today first (Q1-022):
//  1. the gem balance;
//  2. "Buy with gems": the items usable in this build (convenience, time and looks only; nothing random, no power, T1/T2);
//  3. "Earned in play": how play pays gems in this build;
//  4. "Coming with the app": one list, one note, plain rows (no dead buttons): the gem items not built yet and the money
//     products (packs, Welcome Packet, Expense Account, Do Not Disturb sign). The web build sells nothing.
// A "PvP effect" line shows only on an item that has one (none do: v1.0 has no PvP). `embedded` drops the title bar when
// a host (the New in preview hub) already shows a back bar. No "+" on the HUD, no pop-up, no countdown (doc 73 §5.6).
import type { CompanyState } from '../../engine/company';
import { abbreviate } from '../../engine/format';
import { GEM_ITEMS, gemSources, moneyOffers, type GemItem, type MoneyOffer } from '../../engine/store/catalog';
import { featureOn } from '../../engine/features';
import { Frame, KitButton, Panel, Section, TitleBar } from '../kit';
import { UiIcon } from '../art';
import './store.css';
import { useMusicRoute } from '../music';

export interface StoreScreenProps {
  company: CompanyState;
  /** "‹ Treasury": back to the room this drill-in opened from. */
  onBack?: () => void;
  /** Open the room an `open` gem item is used in (e.g. "crew" for a career change). */
  onOpenRoom?: (room: string) => void;
  /** The host already shows a back bar (the preview hub): no title bar of our own. */
  embedded?: boolean;
}

export const COMING_WITH_APP = 'Coming with the app';
export const APP_NOTE = 'Not in the web game yet. The phone app brings these; prices are shown so nothing is a surprise.';

export function StoreScreen({ company, onBack, onOpenRoom, embedded }: StoreScreenProps) {
  useMusicRoute('store'); // E7 (doc 77 §6): the quiet menu music while the Store is up
  const gems = Math.max(0, Math.floor(company.gems ?? 0));
  const today = GEM_ITEMS.filter(i => i.state === 'open'), later = GEM_ITEMS.filter(i => i.state !== 'open');
  return <Frame className="st-store">
    <section aria-label="Store">
      {!embedded && <TitleBar back="Treasury" onBack={() => onBack?.()} title="Store" />}
      <Panel as="div" className="st-body">
        <div className="st-balance">
          <UiIcon name="gem_cluster" className="st-balance-art" />
          <div><b className="st-big" data-testid="store-gems">{abbreviate(gems)}</b><small>gems on hand · earned in play</small></div>
        </div>
        <Section title="Buy with gems">
          <ul className="st-grid">{today.map(item => <li key={item.id}><ItemCard item={item} gems={gems} onOpenRoom={onOpenRoom} /></li>)}</ul>
        </Section>
        <Section title="Earned in play">
          <dl className="st-sources">{gemSources().map(s => <div key={s.name}><dt>{s.name}</dt><dd>{s.gems}</dd></div>)}</dl>
        </Section>
        <Section title={COMING_WITH_APP}>
          <p className="st-note" data-testid="store-app-note">{APP_NOTE}</p>
          <ul className="st-list" data-testid="store-later">
            {later.map(i => <li key={i.id}><LaterRow id={`store-item-${i.id}`} name={i.name} line={i.line} price={<><UiIcon name="gems" className="st-price-gem" />{i.gems}</>} pvp={i.pvp} /></li>)}
            {moneyOffers(company).map(o => <li key={o.id}><OfferRow offer={o} /></li>)}
          </ul>
        </Section>
        <p className="st-fine">Gems never buy monsters, gear, power or anything random. Chests are paid in gold and contracts in souls.</p>
      </Panel>
    </section>
  </Frame>;
}

const pvpLine = (pvp: string) => (pvp !== 'none' ? <span className="st-meta st-pvp">PvP effect: {pvp}</span> : null);

function ItemCard({ item, gems, onOpenRoom }: { item: GemItem; gems: number; onOpenRoom?: (room: string) => void }) {
  const short = gems < item.gems;
  const room = item.room && onOpenRoom ? item.room : undefined;
  return <article className="st-item" data-state={item.state} data-testid={`store-item-${item.id}`}>
    <span className="st-price"><UiIcon name="gems" className="st-price-gem" />{item.gems}</span>
    <b className="st-item-name">{item.name}</b>
    <span className="st-meta">{item.line}</span>
    {pvpLine(item.pvp)}
    <KitButton variant="primary" wide reason={short ? `${item.gems - gems} more gems needed` : !room ? 'Open Crew to change a career' : undefined}
      onClick={() => room && onOpenRoom?.(room)}>{short ? `${item.gems - gems} more gems` : 'Use it in Crew'}</KitButton>
  </article>;
}

function LaterRow({ id, name, line, price, pvp, kind }: { id: string; name: string; line: string; price: React.ReactNode; pvp?: string; kind?: string }) {
  return <article className="st-later" data-testid={id} data-kind={kind}>
    <div className="st-later-text"><b>{name}</b><span className="st-meta">{line}</span>{pvp && pvpLine(pvp)}</div>
    <span className="st-later-price">{price}</span>
  </article>;
}

function OfferRow({ offer }: { offer: MoneyOffer }) {
  return <LaterRow id={`store-offer-${offer.id}`} kind={offer.kind} name={offer.name} line={`${offer.line}${offer.bonus ? ` · ${offer.bonus}` : ''}`} price={offer.usd} />;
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
