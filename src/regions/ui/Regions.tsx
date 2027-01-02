/**
 * S7, M7 groundwork: the region screen. The region map (your district, rival districts with the rival's role and value,
 * locked until you overtake the rival, open to an offer after), the rival ladder (rank, Revenue/s, "overtake at"), and
 * the acquisition sheet (price in Revenue, what transfers, absorb or keep the brand, one confirmed tap; never automatic).
 * Every amount goes through `formatRevenue`; nothing is Gold. Nothing here ranks what to do next (DA-055).
 */
import { useEffect, useRef, useState } from 'react';
import { formatRevenue, formatRevenueShort } from '../../enterprise/sim/economy';
import { v05File } from '../../v04/ui/artFiles';
import { focusOf, ladderOf, moreAhead, moreDistrictsAhead, type District, type DealChoice, type Quote, type RegionView, type Rival } from './types';
import './regions.css';

const rev = (x: number) => formatRevenue(x);
/**
 * A Revenue amount in a tight spot (Q2-124): the short name on screen ("2.70 oct."), the full one ("2.70 octillion") in
 * the tooltip and for screen readers. Below a quadrillion both read the same ("3.20T").
 */
function Rev({ x, per = false }: { x: number; per?: boolean }) {
  const full = `${formatRevenue(x)}${per ? ' per second' : ''}`, shown = `${formatRevenueShort(x)}${per ? '/s' : ''}`;
  return <span className="rg-rev" title={full}><span aria-hidden="true">{shown}</span><span className="rg-sr">{full}</span></span>;
}
const facade = (art: string) => v05File('town', `${art}-base`);
const sealUrl = (seal?: string) => (seal ? v05File('competitor', `logo_${seal}`) : undefined);

/** Every image the screen can show (for a build's art list). */
export function regionsArtUrls(v: RegionView): string[] {
  return [...v.districts.map(d => facade(d.art)), ...v.rivals.map(r => sealUrl(r.seal))].filter((u): u is string => !!u);
}

/** The player's mark on the ladder: a thumbnail of their own street's facade, round like the rivals' seals, until the
 *  REG-YOU-01 art lands (docs/104). A plain disc only when the facade is missing. */
function YouMark({ view }: { view: RegionView }) {
  const home = view.districts.find(d => d.status === 'yours'), u = home ? facade(home.art) : undefined;
  return u ? <span className="rg-seal is-you" aria-hidden="true"><img src={u} alt="" draggable={false} /></span> : <i className="rg-seal is-you is-plain" aria-hidden="true" />;
}

function Seal({ rival, size = 28 }: { rival?: Rival; size?: number }) {
  const u = sealUrl(rival?.seal);
  return u ? <img className="rg-seal" src={u} alt="" width={size} height={size} draggable={false} /> : <i className="rg-seal is-plain" style={{ width: size, height: size }} aria-hidden="true" />;
}

export function RegionMap({ view, onOffer }: { view: RegionView; onOffer: (districtId: string) => void }) {
  const rival = (id?: string) => view.rivals.find(r => r.id === id);
  const { hidden } = focusOf(view), shown = view.districts.filter(d => !(d.status === 'rival' && d.rival && hidden.includes(d.rival)));
  return <section className="rg-map" aria-labelledby="rg-map-h">
    <h2 id="rg-map-h" className="rg-h">The region</h2>
    <ul className="rg-districts">
      {shown.map(d => <DistrictTile key={d.id} d={d} rival={rival(d.rival)} onOffer={() => onOffer(d.id)} />)}
      {hidden.length > 0 && <li className="rg-district is-more" data-more-ahead><div className="rg-tile"><span className="rg-dline">{moreDistrictsAhead(hidden.length)}</span></div></li>}
    </ul>
  </section>;
}

function DistrictTile({ d, rival, onOffer }: { d: District; rival?: Rival; onOffer: () => void }) {
  const art = facade(d.art);
  const body = <>
    <span className="rg-art" aria-hidden="true">{art ? <img src={art} alt="" draggable={false} /> : <i className="rg-standin" />}</span>
    <b className="rg-dname">{d.name}</b>
    {d.status === 'yours' && <span className="rg-dline">Your district</span>}
    {d.status === 'owned' && <span className="rg-dline">Yours · {d.kept === 'brand' ? 'kept as a brand' : 'absorbed'}</span>}
    {(d.status === 'rival' || d.status === 'open') && <>
      <span className="rg-owner"><Seal rival={rival} size={22} />{rival?.name ?? 'A rival'}</span>
      <span className="rg-dline">Worth <Rev x={d.value} /></span>
    </>}
    {d.status === 'rival' && d.overtakeAt !== undefined && <span className="rg-lock">Locked · overtake at <Rev x={d.overtakeAt} per /></span>}
    {d.status === 'open' && <span className="rg-chip">Open to offers</span>}
  </>;
  return <li className={`rg-district is-${d.status}`} data-district={d.id}>
    {d.status === 'open' ? <button type="button" className="rg-tile" onClick={onOffer}>{body}</button> : <div className="rg-tile">{body}</div>}
  </li>;
}

export function RivalLadder({ view }: { view: RegionView }) {
  const { hidden } = focusOf(view), rows = ladderOf(view).filter(r => r.id === 'you' || !hidden.includes(r.id));
  const owned = (id: string) => view.districts.some(d => d.rival === id && d.status === 'owned');
  return <section className="rg-ladder" aria-labelledby="rg-ladder-h">
    <h2 id="rg-ladder-h" className="rg-h">Revenue per second</h2>
    {hidden.length > 0 && <p className="rg-more" data-more-ahead>{moreAhead(hidden.length)}</p>}
    <ol className="rg-rows">
      {rows.map(r => <li key={r.id} className={`rg-row${r.id === 'you' ? ' is-you' : ''}`} data-ladder={r.id}>
        <span className="rg-rank">#{r.rank}</span>
        {r.id === 'you' ? <YouMark view={view} /> : <Seal rival={view.rivals.find(x => x.id === r.id)} />}
        <span className="rg-rname"><b>{r.name}</b><small><Rev x={r.rate} per /></small></span>
        <span className="rg-rnote">{r.id === 'you' ? 'You' : owned(r.id) ? 'Acquired' : r.overtakeAt !== undefined ? <>Overtake at <Rev x={r.overtakeAt} per /></> : 'Overtaken'}</span>
      </li>)}
    </ol>
  </section>;
}

/**
 * The acquisition sheet. Spends nothing until the player picks how the district runs and taps Sign. A short wallet
 * disables Sign and says by how much. "Not now", Escape or a tap outside closes it with nothing spent.
 */
export function AcquireSheet({ quote, view, onConfirm, onClose, refused, inline = false }: { quote: Quote; view: RegionView; onConfirm: (choice: DealChoice['id']) => void; onClose: () => void;
  /** The engine's reason when it refused the signing (nothing was spent). */ refused?: string | null;
  /** Embedded (a host's tab): the sheet sits in the page's flow, not over it, and the note is not a live region (the host
   *  announces through `onSay`). */ inline?: boolean }) {
  const [choice, setChoice] = useState<DealChoice['id'] | null>(null);
  const heading = useRef<HTMLHeadingElement>(null); // focus the title, not a choice: no choice should look preselected
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); onClose(); } };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [onClose]);
  const district = view.districts.find(d => d.id === quote.district), rival = view.rivals.find(r => r.id === quote.rival);
  const short = quote.cost - view.you.cash;
  const can = short <= 0 && choice !== null;
  const body = <section className={`rg-sheet${inline ? ' is-inline' : ''}`} role={inline ? 'region' : 'dialog'} aria-modal={inline ? undefined : true} aria-labelledby="rg-acq-h" data-acquire={quote.district}>
      <header className="rg-sheet-head">
        <Seal rival={rival} size={36} />
        <div><h2 id="rg-acq-h" ref={heading} tabIndex={-1}>Acquire {district?.name ?? 'the district'}</h2><small>from {rival?.name ?? 'a rival'}</small></div>
      </header>
      <dl className="rg-price">
        <div><dt>Price</dt><dd><Rev x={quote.cost} /></dd></div>
        <div><dt>You have</dt><dd><Rev x={view.you.cash} /></dd></div>
        <div><dt>After the deal</dt><dd>{short > 0 ? '—' : <Rev x={view.you.cash - quote.cost} />}</dd></div>
      </dl>
      <h3 className="rg-sub">What transfers</h3>
      <ul className="rg-gains">{quote.gains.map((g, i) => <li key={i}>{g}</li>)}</ul>
      <h3 className="rg-sub" id="rg-choice-h">How it runs</h3>
      <div className="rg-choices" role="radiogroup" aria-labelledby="rg-choice-h">
        {quote.choices.map(c => <button key={c.id} type="button" role="radio" aria-checked={choice === c.id}
          className={`rg-choice${choice === c.id ? ' is-on' : ''}`} data-choice={c.id} onClick={() => setChoice(c.id)}>
          <b>{c.label}</b>
          <ul>{c.effects.map((e, j) => <li key={j}>{e}</li>)}</ul>
        </button>)}
      </div>
      <p className={`rg-note${refused ? ' is-refused' : ''}`} aria-live={inline ? undefined : 'polite'} data-refused={refused ? '' : undefined}>{refused ? `Not signed: ${refused}` : short > 0 ? `Not enough Revenue: ${rev(short)} short.` : choice === null ? 'Choose how it runs to sign.' : 'Nothing is spent until you sign.'}</p>
      <div className="rg-actions">
        <button type="button" className="rg-btn" onClick={onClose}>Not now</button>
        <button type="button" className="rg-btn is-primary" data-sign aria-disabled={!can || undefined} onClick={() => { if (can) onConfirm(choice!); }}>Sign for <Rev x={quote.cost} /></button>
      </div>
    </section>;
  return inline ? body : <div className="rg-sheet-wrap" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>{body}</div>;
}

/**
 * The screen: the map and the ladder in one scroll; an open district's tap brings its quote.
 * `embedded` (K1's Regions tab inside the District screen): a <section> under the host's header, with no title header,
 * no full-height or width of its own, headings from h2, no live region of its own (status lines go to `onSay`, the host's
 * live line), and the signing sheet in the page's flow in place of the map and ladder, so nothing sits over or under the
 * host's controls.
 */
export function Regions({ view, quoteFor, onAcquire, title = 'Regions', embedded = false, onSay }: {
  view: RegionView;
  /** The engine's quote for an open district (null while it has none). */
  quoteFor: (districtId: string) => Quote | null;
  /** Sign: returns the engine's reason when it refuses (the sheet stays open and says so; nothing is spent). */
  onAcquire: (districtId: string, choice: DealChoice['id']) => string | void;
  title?: string;
  embedded?: boolean;
  /** A status line for the host's live region ("Signed: …", "Not signed: …"). */
  onSay?: (line: string) => void;
}) {
  const [quote, setQuote] = useState<Quote | null>(null);
  const [refused, setRefused] = useState<string | null>(null);
  const root = useRef<HTMLElement>(null);
  const back = useRef<string | null>(null); // the district whose tile opened the sheet: focus returns to it
  useEffect(() => {
    if (quote || !back.current) return;
    root.current?.querySelector<HTMLElement>(`[data-district="${back.current}"] button, [data-district="${back.current}"] .rg-tile`)?.focus({ preventScroll: !embedded });
    back.current = null;
  }, [quote, embedded]);
  const close = () => { setQuote(null); setRefused(null); };
  const offer = (id: string) => { back.current = id; setRefused(null); setQuote(quoteFor(id)); };
  const sign = (c: DealChoice['id']) => {
    if (!quote) return;
    const why = onAcquire(quote.district, c), name = view.districts.find(d => d.id === quote.district)?.name ?? 'the district';
    if (typeof why === 'string') { setRefused(why); onSay?.(`Not signed: ${why}`); return; }
    onSay?.(`Signed: ${name}, ${c === 'brand' ? 'kept as a brand' : 'absorbed'}.`);
    setQuote(null); setRefused(null);
  };
  const sheet = quote && <AcquireSheet quote={quote} view={view} onClose={close} refused={refused} onConfirm={sign} inline={embedded} />;
  if (embedded) return <section className="rg is-embedded" data-screen="regions" aria-label={title} ref={root}>
    {sheet || <><RegionMap view={view} onOffer={offer} /><RivalLadder view={view} /></>}
  </section>;
  return <main className="rg" data-screen="regions" ref={root}>
    <header className="rg-top"><h1>{title}</h1><span className="rg-you">{view.you.name} · <Rev x={view.you.rate} per /></span></header>
    <RegionMap view={view} onOffer={offer} />
    <RivalLadder view={view} />
    {sheet}
  </main>;
}
