/**
 * S5, M3 (DA-055 the world is the interface; DA-058/059/060): the Enterprise district. A street of business façades
 * (production town art as placeholder), each with its sign (name, level), a batch bar, one buy button that follows the
 * ×1 / ×10 / Max toggle, and its supervisor. Tapping a façade runs a batch by hand. Revenue is written by one formatter
 * and never as Gold. The investor panel says when restarting is worth it: when the offer at least doubles profits.
 * Reads a DistrictView and calls DistrictActions (model.ts), so H1's engine swaps in without touching this file.
 */
import { useRef, useState } from 'react';
import type { BusinessView, BuyMode, DistrictActions, DistrictView, InvestorView } from './model';
import { revenue, revenueNum, revenueRate } from './revenue';
import './enterprise.css';

const MODES: BuyMode[] = [1, 10, 'max'];
const modeLabel = (m: BuyMode) => (m === 'max' ? 'Max' : `×${m}`);

export function BuyToggle({ mode, onMode }: { mode: BuyMode; onMode: (m: BuyMode) => void }) {
  return <div className="en-toggle" role="radiogroup" aria-label="Buy amount">
    {MODES.map(m => <button key={String(m)} type="button" role="radio" aria-checked={mode === m} data-mode={m} onClick={() => onMode(m)}>{modeLabel(m)}</button>)}
  </div>;
}

export function Facade({ b, act, mode }: { b: BusinessView; act: DistrictActions; mode: BuyMode }) {
  const canRun = b.opened && !b.supervisor.hired && !b.batch.running;
  const status = !b.opened ? 'Empty lot' : b.supervisor.hired ? `Supervised · ${revenueRate(b.rate)}` : b.batch.running ? `Producing · ${revenueNum(b.batch.pay)}` : `Tap to produce · ${revenueNum(b.batch.pay)}`;
  return <li className="en-biz" data-biz={b.id} data-opened={b.opened || undefined} data-auto={b.supervisor.hired || undefined}>
    <button type="button" className="en-facade" onClick={() => act.run(b.id)} disabled={!canRun}
      aria-label={`${b.name}${b.opened ? `, level ${b.level}` : ', not open'}. ${status}`}>
      {b.facade ? <img src={b.facade} alt="" draggable={false} /> : <span className="en-facade-missing" aria-hidden="true" />}
      <span className="en-sign" aria-hidden="true"><b>{b.name}</b>{b.opened && <small>Lv {b.level}</small>}</span>
    </button>
    <div className="en-bar" role="progressbar" aria-label={`${b.name} batch`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((b.batch.running ? b.batch.progress : 0) * 100)}>
      <span style={{ width: `${Math.round((b.batch.running ? b.batch.progress : 0) * 100)}%` }} />
    </div>
    <p className="en-status">{status}{b.opened && b.next ? <small> · Lv {b.next.level}: {b.next.effect}</small> : null}</p>
    <button type="button" className="en-buy" data-buy onClick={() => act.buy(b.id, mode)} disabled={!b.buy.affordable}
      aria-label={`${b.opened ? `Buy ${b.buy.levels} level${b.buy.levels === 1 ? '' : 's'}` : 'Open'} ${b.name} for ${revenue(b.buy.price)}${b.buy.affordable ? '' : ': not enough Revenue yet'}`}>
      <b>{b.opened ? `+${b.buy.levels} Lv` : 'Open'}</b><span>{revenueNum(b.buy.price)}</span>
    </button>
    {b.opened && (b.supervisor.hired
      ? <p className="en-super" data-super="hired">Supervisor on duty: runs by itself, also while you're away</p>
      : <button type="button" className="en-super" data-super="hire" onClick={() => act.hire(b.id)} disabled={!b.supervisor.affordable}
          aria-label={`Hire a supervisor for ${b.name}, ${revenue(b.supervisor.price)}${b.supervisor.affordable ? '' : ': not enough Revenue yet'}`}>Hire supervisor · {revenueNum(b.supervisor.price)}</button>)}
  </li>;
}

/** The investor panel: what the offer does now, and whether it is worth restarting (the offer at least doubles profits). */
export function InvestorPanel({ inv, onRestart }: { inv: InvestorView; onRestart: () => void }) {
  const [confirm, setConfirm] = useState(false);
  const ratio = inv.offer.multAfter / inv.multNow;
  return <section className="en-investors" aria-labelledby="en-inv-title" data-worth={inv.worthIt || undefined}>
    <h2 id="en-inv-title">Investors</h2>
    <p className="en-inv-now">{inv.held} investor{inv.held === 1 ? '' : 's'} · profits ×{inv.multNow.toFixed(1)}</p>
    {inv.offer.gain > 0
      ? <p className="en-inv-offer" data-offer>{inv.offer.gain} new investor{inv.offer.gain === 1 ? '' : 's'} would take profits to ×{inv.offer.multAfter.toFixed(1)} (×{ratio.toFixed(2)})</p>
      : <p className="en-inv-offer" data-offer>No investors yet: the first comes with more Revenue earned this run.</p>}
    <p className="en-inv-rule" data-rule>{inv.worthIt ? 'Worth restarting: it at least doubles profits.'
      : `Worth restarting when it doubles profits: at about ${revenue(inv.doublesAt)} earned this run (now ${revenueNum(inv.earned)}).`}</p>
    <p className="en-inv-keep">Restarting starts the businesses over. Gold, heroes, gear and your runs elsewhere stay as they are.</p>
    {inv.offer.gain > 0 && (confirm
      ? <div className="en-inv-confirm"><button type="button" className="en-primary" data-restart onClick={() => { setConfirm(false); onRestart(); }}>Restart with {inv.offer.gain} investors</button>
          <button type="button" className="en-link" onClick={() => setConfirm(false)}>Keep going</button></div>
      : <button type="button" className={inv.worthIt ? 'en-primary' : 'en-secondary'} data-restart-ask onClick={() => setConfirm(true)}>Restart with investors…</button>)}
  </section>;
}

export interface DistrictProps { view: DistrictView; act: DistrictActions; mode: BuyMode; onMode: (m: BuyMode) => void }

/** The district screen: the Revenue header, the buy toggle, the street and the investor panel. */
export function District({ view, act, mode, onMode }: DistrictProps) {
  const top = useRef<HTMLElement>(null);
  return <section className="en-district" ref={top} aria-label="Enterprise district">
    <header className="en-head">
      <p className="en-rev" data-revenue><b>{revenueNum(view.revenue)}</b> <small>Revenue</small></p>
      <p className="en-rate">{revenueRate(view.perSecond)}{view.supervisedPerSecond > 0 && <small> · {revenueRate(view.supervisedPerSecond)} while away</small>}</p>
      <BuyToggle mode={mode} onMode={onMode} />
    </header>
    <ul className="en-street" aria-label="Businesses">{view.businesses.map(b => <Facade key={b.id} b={b} act={act} mode={mode} />)}</ul>
    <InvestorPanel inv={view.investors} onRestart={act.restart} />
  </section>;
}
