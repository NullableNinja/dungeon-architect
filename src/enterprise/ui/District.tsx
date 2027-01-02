/**
 * S5, M3 (DA-055 the world is the interface; DA-058/059/060): the Enterprise district. A street of business façades
 * (production town art as placeholder), each with its sign (name, level), a batch bar, one buy button that follows the
 * ×1 / ×10 / Max toggle, and its supervisor. Tapping a façade runs a batch by hand. Revenue is written by one formatter
 * and never as Gold. The investor panel says when restarting is worth it: when the offer at least doubles profits.
 * Reads a DistrictView and calls DistrictActions (model.ts), so H1's engine swaps in without touching this file.
 */
import { useEffect, useRef, useState } from 'react';
import { milestonesCrossed, type BusinessView, type BuyMode, type DistrictActions, type DistrictView, type InvestorView } from './model';
import { revenue, revenueNum } from './revenue';
import { formatRevenue } from '../sim/economy';
import { Rev } from './Rev';
import './enterprise.css';

const MODES: BuyMode[] = [1, 10, 'max'];
const modeLabel = (m: BuyMode) => (m === 'max' ? 'Max' : `×${m}`);

export function BuyToggle({ mode, onMode }: { mode: BuyMode; onMode: (m: BuyMode) => void }) {
  return <div className="en-toggle" role="radiogroup" aria-label="Buy amount">
    {MODES.map(m => <button key={String(m)} type="button" role="radio" aria-checked={mode === m} data-mode={m} onClick={() => onMode(m)}>{modeLabel(m)}</button>)}
  </div>;
}

export function Facade({ b, act, mode, beat }: { b: BusinessView; act: DistrictActions; mode: BuyMode; /** a milestone just reached */ beat?: { key: number; text: string } | null }) {
  const canRun = b.opened && !b.supervisor.hired && !b.batch.running;
  const status = !b.opened ? 'Empty lot' : b.supervisor.hired ? <>Supervised · <Rev x={b.rate} rate /></> : b.batch.running ? <>Producing · <Rev x={b.batch.pay} /></> : <>Tap to produce · <Rev x={b.batch.pay} /></>;
  return <li className="en-biz" data-biz={b.id} data-opened={b.opened || undefined} data-auto={b.supervisor.hired || undefined}>
    <button type="button" className="en-facade" onClick={() => act.run(b.id)} disabled={!canRun} aria-describedby={`en-st-${b.id}`}>{/* named by its sign (visible text), described by its status */}
      {b.facade ? <img src={b.facade} alt="" draggable={false} /> : <span className="en-facade-missing" aria-hidden="true" />}
      <span className="en-sign"><b>{b.name}</b>{b.opened ? <small>Lv {b.level}</small> : <small className="en-sr"> (empty lot)</small>}</span>
      {beat && <span className="en-beat" key={beat.key} role="status" data-beat>{beat.text}</span>}
    </button>
    <div className="en-bar" role="progressbar" aria-label={`${b.name} batch`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((b.batch.running ? b.batch.progress : 0) * 100)}>
      <span style={{ width: `${Math.round((b.batch.running ? b.batch.progress : 0) * 100)}%` }} />
    </div>
    <p className="en-status" id={`en-st-${b.id}`}>{status}{b.opened && b.next ? <small> · Lv {b.next.level}: {b.next.effect}</small> : null}</p>
    {b.opened && <p className="en-partner" data-partner={b.partner.active ? 'on' : 'off'}>{b.partner.active
      ? `Partner ${b.partner.name} open: +${b.partner.bonusPct}% payout`
      : `+${b.partner.bonusPct}% payout once ${b.partner.name} opens`}</p>}
    <button type="button" className="en-buy" data-buy onClick={() => act.buy(b.id, mode)} disabled={!b.buy.affordable}
      aria-describedby={`en-buy-${b.id}`}>{/* named by its visible text; the details in its description */}
      <b>{b.opened ? `+${b.buy.levels} Lv` : 'Open'}</b><span><Rev x={b.buy.price} /></span>
      <span className="en-sr" id={`en-buy-${b.id}`}>{b.name}, {revenue(b.buy.price)}{b.buy.affordable ? '' : ', not enough Revenue yet'}</span>
    </button>
    {b.opened && (b.supervisor.hired
      ? <p className="en-super" data-super="hired">Supervisor on duty: runs by itself, also while you're away</p>
      : <button type="button" className="en-super" data-super="hire" onClick={() => act.hire(b.id)} disabled={!b.supervisor.affordable}
          aria-describedby={`en-sup-${b.id}`}>Hire supervisor · <Rev x={b.supervisor.price} />{/* named by its visible text; the details in its description */}
          <span className="en-sr" id={`en-sup-${b.id}`}>{b.name}{b.supervisor.affordable ? '' : ', not enough Revenue yet'}</span></button>)}
  </li>;
}

/** The investor panel: what the offer does now, and whether it is worth restarting (the offer at least doubles profits). */
export function InvestorPanel({ inv, onRestart }: { inv: InvestorView; onRestart: () => void }) {
  const [confirm, setConfirm] = useState(false);
  // Counts and multipliers: plain below a million ("1,250"), then the same scale words as Revenue ("1.02 quintillion").
  const big = (n: number, dp = 0) => (n < 1e6 ? n.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp }) : formatRevenue(n));
  const pl = (n: number, one: string) => `${big(n)} ${one}${n === 1 ? '' : 's'}`;
  const x = (m: number) => `×${big(m, 1)}`;
  const pct = Math.max(0, Math.min(100, (100 * inv.earned) / Math.max(1, inv.doublesAt)));
  return <section className="en-investors" aria-labelledby="en-inv-title" data-worth={inv.worthIt || undefined}>
    <h2 id="en-inv-title">Investors</h2>
    <p className="en-inv-now">{pl(inv.held, 'investor')} · profits {x(inv.multNow)}</p>
    {inv.offer.gain > 0
      ? <p className="en-inv-offer" data-offer>{pl(inv.offer.gain, 'new investor')} would take profits from {x(inv.multNow)} to {x(inv.offer.multAfter)}</p>
      : <p className="en-inv-offer" data-offer>No investors yet: the first comes with more Revenue earned this run.</p>}
    {!inv.worthIt && <div className="en-inv-progress" data-progress>
      <p className="en-inv-bar-label" id="en-inv-bar">Next worthwhile restart: {revenueNum(inv.earned)} of about {revenueNum(inv.doublesAt)} this run
</p>
      <div className="en-inv-bar" role="progressbar" aria-labelledby="en-inv-bar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}><i style={{ width: `${pct}%` }} /></div>
      {inv.offer.gain > 0 && <p className="en-inv-grow" data-grow>{inv.perMinute >= 1 ? `The offer grows by about ${pl(Math.round(inv.perMinute), 'investor')} a minute at this pace.`
        : 'The offer grows by under one investor a minute at this pace.'}</p>}
    </div>}
    <p className="en-inv-rule" data-rule>{inv.worthIt ? 'Worth restarting: it at least doubles profits.'
      : 'Worth restarting once the offer doubles profits.'}</p>
    <p className="en-inv-keep">Restarting starts the businesses over. Gold, heroes, gear and your runs elsewhere stay as they are.</p>
    {inv.offer.gain > 0 && (confirm
      ? <div className="en-inv-confirm"><button type="button" className="en-primary" data-restart onClick={() => { setConfirm(false); onRestart(); }}>Restart with {pl(inv.offer.gain, 'investor')}</button>
          <button type="button" className="en-link" onClick={() => setConfirm(false)}>Keep going</button></div>
      : <button type="button" className={inv.worthIt ? 'en-primary' : 'en-secondary'} data-restart-ask onClick={() => setConfirm(true)}>Restart with investors…</button>)}
  </section>;
}

/** Locked lots shown in full after the owned businesses; the rest go into "More lots". */
export const LOTS_SHOWN = 2;
/** The rest of the street's empty lots, folded: one row each with its name and its opening price (it can open from here). */
export function MoreLots({ lots, act }: { lots: BusinessView[]; act: DistrictActions }) {
  return <details className="en-more" data-more-lots>
    <summary>More lots ({lots.length})</summary>
    <ul className="en-more-list">{lots.map(b => <li key={b.id} data-lot={b.id}>
      <span className="en-more-name">{b.name}</span>
      <button type="button" className="en-more-open" data-buy onClick={() => act.buy(b.id, 1)} disabled={!b.buy.affordable} aria-describedby={`en-buy-${b.id}`}>
        Open · <Rev x={b.buy.price} /><span className="en-sr" id={`en-buy-${b.id}`}>{b.name}, {revenue(b.buy.price)}{b.buy.affordable ? '' : ', not enough Revenue yet'}</span></button>
    </li>)}</ul>
  </details>;
}

/** How long a milestone beat shows on its façade. */
export const BEAT_MS = 1800;

export interface DistrictProps { view: DistrictView; act: DistrictActions; mode: BuyMode; onMode: (m: BuyMode) => void }

/** The district screen: the Revenue header, the buy toggle, the street and the investor panel. */
export function District({ view, act, mode, onMode }: DistrictProps) {
  const top = useRef<HTMLElement>(null);
  // Milestone beats: a purchase that crosses a milestone or speed-up flashes it on that façade for a moment.
  const levels = useRef<Record<string, number>>(Object.fromEntries(view.businesses.map(b => [b.id, b.level])));
  const [beats, setBeats] = useState<Record<string, { key: number; text: string }>>({});
  useEffect(() => {
    const found: Record<string, { key: number; text: string }> = {};
    for (const b of view.businesses) {
      const was = levels.current[b.id] ?? b.level;
      if (b.level > was) { const hit = milestonesCrossed(was, b.level).at(-1); if (hit) found[b.id] = { key: Date.now() + b.level, text: `Lv ${hit.level}! ${hit.text}` }; }
      levels.current[b.id] = b.level;
    }
    if (!Object.keys(found).length) return;
    setBeats(x => ({ ...x, ...found }));
    const t = window.setTimeout(() => setBeats(x => { const y = { ...x }; for (const id of Object.keys(found)) if (y[id]?.key === found[id]!.key) delete y[id]; return y; }), BEAT_MS);
    return () => window.clearTimeout(t);
  }, [view.businesses]);
  // K1's new-player walk (M8-10): the owned businesses, then the next LOTS_SHOWN locked lots in full; the rest as a
  // compact "More lots" list (a name and a price a row), so a new street isn't a 5000-px page of empty gates.
  const opened = view.businesses.filter(b => b.opened), locked = view.businesses.filter(b => !b.opened);
  const street = [...opened, ...locked.slice(0, LOTS_SHOWN)], more = locked.slice(LOTS_SHOWN);
  return <section className="en-district" ref={top} aria-label="Enterprise district">
    <header className="en-head">
      <p className="en-rev" data-revenue><b><Rev x={view.revenue} /></b> <small>Revenue</small></p>
      <p className="en-rate"><Rev x={view.perSecond} rate />{view.supervisedPerSecond > 0 && <small> · <Rev x={view.supervisedPerSecond} rate /> while away</small>}</p>
      <BuyToggle mode={mode} onMode={onMode} />
    </header>
    <ul className="en-street" aria-label="Businesses">{street.map(b => <Facade key={b.id} b={b} act={act} mode={mode} beat={beats[b.id] ?? null} />)}</ul>
    {more.length > 0 && <MoreLots lots={more} act={act} />}
    <InvestorPanel inv={view.investors} onRestart={act.restart} />
  </section>;
}
