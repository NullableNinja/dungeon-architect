import { useState } from 'react';
import type { CompanyState } from '../engine/company';
import { BUYOUT, buyoutBlock, investorBuyout, newMarketLine } from '../engine/buyout';
import { partnersView } from '../engine/partners';
import { Stamp } from './paper';
import { Drawer } from './paper';
import { HelpButton } from './help/Help';
import type { Act } from './act';
import { INVESTOR_IDS } from '../engine/content07';
import { buyoutCeremony, buyoutLine, investorText } from '../engine/text07'; // art wire: buyout.json copy
import { InvestorSprite, companyArtUrl } from './art05'; // art wire: boardroom, investors and certificate
import { abbreviate } from '../engine/format';
import './empire/empire.css';

/** The boardroom with three investors on its floor; the lead investor (by buyout count) pitches the deal. */
function Boardroom({ lead, signing }: { lead: number; signing: boolean }) {
  const room = companyArtUrl('boardroom');
  const ids = [0, 1, 2].map(k => INVESTOR_IDS[(lead + k) % INVESTOR_IDS.length]!);
  if (!room) return null;
  return <div className="v8-boardroom" data-signing={signing ? 'true' : undefined}>
    <img src={room} alt="" aria-hidden="true" draggable={false} />
    {ids.map((id, k) => <InvestorSprite key={id} id={id} pose={signing && k === 0 ? 'action' : 'idle'} style={{ left: `${6 + k * 31}%` }} />)}
  </div>;
}
/** The share certificate (art with the delivered title and the signed line laid over its blank fields). */
function Certificate({ shares }: { shares: number }) {
  const art = companyArtUrl('certificate');
  const title = buyoutCeremony().certificateTitle, line = buyoutLine('signed', String(shares), shares);
  if (!art) return line ? <p className="v61-note">{line}</p> : null;
  return <div className="v8-certificate" role="img" aria-label={`${title}: ${shares} partners`}>
    <img src={art} alt="" aria-hidden="true" draggable={false} /><b>{title}</b>{line && <small>{line}</small>}
  </div>;
}

const pct = (m: number) => `+${Math.round((m - 1) * 100)}%`;

/**
 * Package C step 5 (docs/proposals/pkg-C §4, prototype 02): the Silent Partners screen on today's shares. The decision
 * is on the first screen: what you hold, the offer and what it makes, an honest wait-or-sell line with three forecasts,
 * and what you keep and what starts over, in numbers (C-06, C-20, C-21). The sale is still `investorBuyout`.
 */
export function SilentPartners({ company, act, onNotice, onDone }: { company: CompanyState; act: Act; onNotice: (m: string) => void; onDone: () => void }) {
  const [confirm, setConfirm] = useState(false);
  const v = partnersView(company);
  const block = buyoutBlock(company);
  const market = newMarketLine(company); // read before the sale: after it the company is on the new market
  const lead = (company.buyouts ?? 0) % INVESTOR_IDS.length, investor = investorText(INVESTOR_IDS[lead]!);
  return <section className="em-room" aria-label="Silent Partners" data-partners>
    <div className="em-held" data-held={v.held}>
      <span><b>{v.held}</b></span>
      <span><strong>{v.held === 1 ? 'partner held' : 'partners held'}</strong><small>{v.held ? `${pct(v.multNow)} gold, XP and monster stats, for good` : 'None yet: a sale brings your first partners'}</small></span>
    </div>
    <div className="em-offer">
      <small className="v6-label">Offer on the table</small>
      <span className="em-big" data-offer={v.offer}>+{v.offer} <small style={{ fontSize: 16 }}>partners</small></span>
      <span>{v.offer > 0 ? <>Sell now: {v.held + v.offer} partners · <b>{pct(v.multAfter)}</b> on everything ({v.gainPct >= 0 ? '+' : ''}{v.gainPct}% over today)</> : `Opens after dungeon ${BUYOUT.unlockDungeon} is cleared`}</span>
    </div>
    <p className="em-advice" data-tone={v.advice.tone}><b>{v.advice.tone === 'sell' ? 'Good time' : v.advice.tone === 'wait' ? 'Worth waiting' : 'Not yet'}</b><span>{v.advice.text}</span></p>
    {v.offer > 0 && <div className="em-cards" role="group" aria-label="Forecasts">{v.forecasts.map((f, i) => <span key={f.label} className="em-card" data-now={i === 0 ? 'true' : undefined}>
      <small>{f.label}</small><b>+{f.offer}</b><span>{pct(f.multAfter)} total</span><small>{i === 0 ? 'now' : `${f.dungeonsAway} more dungeon${f.dungeonsAway === 1 ? '' : 's'}`}</small>
    </span>)}</div>}
    <div className="em-two">
      <div><h4>You keep</h4><ul>{v.keeps.map(([k, val]) => <li key={k}><b>{k}</b>{val}</li>)}</ul></div>
      <div><h4>Starts over</h4><ul>{v.resets.map(([k, from, to]) => <li key={k}><b>{k}</b>{from} → {to}</li>)}</ul></div>
    </div>
    {v.back && <p className="em-note" data-next-run>Your next run reaches D{v.back.best} in about {v.back.hours} h: every dungeon you have cleared re-clears in one raid.</p>}
    {investor.pitch && <blockquote className="em-note">“{investor.pitch}” <small>— {investor.name}, {investor.title}, {investor.firm}</small></blockquote>}
    {block && <p className="v61-note">{block}</p>}
    {!block && !confirm && <button type="button" className="em-primary" onClick={() => setConfirm(true)}>Sell the company<small>+{v.offer} partners · {pct(v.multAfter)} on everything</small></button>}
    {!block && confirm && <div className="g6-clear-confirm" role="alertdialog" aria-label="Sign the term sheet">
      <Boardroom lead={lead} signing />
      <Stamp text="Offer" tone="certified" />
      <Certificate shares={v.offer} />
      {investor.signLine && <p><i>“{investor.signLine}”</i></p>}
      {market && <p className="em-note" data-new-market>{market}</p>}{/* E1b: this sale moves the company onto the new market */}
      <p>Final answer? Gold ({abbreviate(company.gold)}), rank, training, dungeons and monster levels start over now; the partners stay for good.</p>
      <button type="button" className="g6-btn danger" onClick={() => { act(c => investorBuyout(c, Date.now()), 'rankup'); onNotice(`Company sold. ${v.offer} partners joined: ${pct(v.multAfter)} on everything.${market ? ` ${market}` : ''}`); onDone(); }}>Yes, sell the company</button>
      <button type="button" className="g6-btn" onClick={() => setConfirm(false)}>Not yet</button>
    </div>}
  </section>;
}

/** v0.7 Investor Buyout entry (Company room) and its drawer; Package C: the Silent Partners screen inside. S5 (doc 78):
 * LANGUAGE v2 words: partners, never shares, on controls; no bones (they fold into gold). */
export function BuyoutButton({ company, act, onNotice = () => {}, defaultOpen = false, onClosed }: { company: CompanyState; act: Act; onNotice?: (m: string) => void; /** v0.10 navigation: opened by a link (HQ). */ defaultOpen?: boolean; onClosed?: () => void }) {
  const [open, setOpen] = useState(defaultOpen);
  const shares = company.shares ?? 0, v = partnersView(company);
  const close = () => { setOpen(false); onClosed?.(); };
  return <>
    <button type="button" className="v6-handbook-row" data-spot="buyout" onClick={() => setOpen(true)}>
      <span className="v6-label">Silent Partners · sell to investors</span>
      <b>{v.offer > 0 ? `Offer on the table: ${v.offer} partners (${pct(v.multAfter)} on everything)` : `Opens after dungeon ${BUYOUT.unlockDungeon} is cleared`}{shares ? ` · holding ${shares}` : ''}</b>
    </button>
    <Drawer open={open} onClose={close} title="Investor Buyout" wide>
      <p className="v4-muted">How buyouts work <HelpButton topic="buyout" /></p>
      <SilentPartners company={company} act={act} onNotice={onNotice} onDone={close} />
    </Drawer>
  </>;
}
