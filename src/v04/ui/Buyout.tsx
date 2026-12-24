import { useState } from 'react';
import type { CompanyState } from '../engine/company';
import { BUYOUT, buyoutBlock, buyoutShares, deepestCleared, investorBuyout, nextRunLine, shareMult } from '../engine/buyout';
import { Drawer, Ledger, Sheet, Stamp } from './paper';
import { HelpButton } from './help/Help';
import type { Act } from './act';
import { INVESTOR_IDS } from '../engine/content07';
import { buyoutCeremony, buyoutLine, investorText } from '../engine/text07'; // art wire: buyout.json copy
import { InvestorSprite, companyArtUrl } from './art05'; // art wire: boardroom, investors and certificate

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
  return <div className="v8-certificate" role="img" aria-label={`${title}: ${shares} shares`}>
    <img src={art} alt="" aria-hidden="true" draggable={false} /><b>{title}</b>{line && <small>{line}</small>}
  </div>;
}

const pct = (m: number) => `+${Math.round((m - 1) * 100)}%`;

/** v0.7 Investor Buyout (design §5): the Company tab entry and the term-sheet ceremony. */
export function BuyoutButton({ company, act, onNotice = () => {}, defaultOpen = false, onClosed }: { company: CompanyState; act: Act; onNotice?: (m: string) => void; /** v0.10 navigation: opened by a link (HQ). */ defaultOpen?: boolean; onClosed?: () => void }) {
  const [open, setOpen] = useState(defaultOpen);
  const [confirm, setConfirm] = useState(false);
  const block = buyoutBlock(company);
  const shares = company.shares ?? 0, offer = buyoutShares(company);
  const after = shareMult({ shares: shares + offer });
  const close = () => { setOpen(false); setConfirm(false); onClosed?.(); };
  const lead = (company.buyouts ?? 0) % INVESTOR_IDS.length, investor = investorText(INVESTOR_IDS[lead]!);
  const key = `${company.buyouts ?? 0}:${offer}`;
  return <>
    <button type="button" className="v6-handbook-row" data-spot="buyout" onClick={() => setOpen(true)}>
      <span className="v6-label">Sell to investors</span>
      <b>{offer > 0 ? `Offer on the table: ${offer} shares (${pct(after)} on everything)` : `Opens after dungeon ${BUYOUT.unlockDungeon} is cleared`}{shares ? ` · holding ${shares}` : ''}</b>
    </button>
    <Drawer open={open} onClose={close} title="Investor Buyout" wide>
      <p className="v4-muted">How buyouts work <HelpButton topic="buyout" /></p>
      <Sheet kind="letter" title="Term sheet" meta={[['From', 'The Board of Infernal Investors'], ['Re', 'Acquisition of your dungeon company'], ['Deepest dungeon cleared', String(deepestCleared(company))]]}
        stamp={<Stamp text={offer > 0 && !block ? 'Offer' : 'Pending'} tone={offer > 0 && !block ? 'certified' : 'pending'} />}>
        <Boardroom lead={lead} signing={confirm} />
        {investor.pitch && <blockquote>“{investor.pitch}” <small>— {investor.name}, {investor.title}, {investor.firm}</small></blockquote>}
        {buyoutLine('opening', key) && <p>{buyoutLine('opening', key)}</p>}
        <p>We buy the company, you keep running it. Start over at dungeon 1 with a fat stack of shares; every share makes everything you do pay more, forever. The deeper you go before selling, the bigger the offer.</p>
        {nextRunLine(company) && <p data-next-run>{nextRunLine(company)}</p>}{/* v1.0 readiness #9 (R-073) */}
        <Ledger rows={[
          { label: 'New shares', value: offer, tone: 'gain' },
          { label: 'Shares held after signing', value: shares + offer },
          { label: 'Bonus to gold, XP, bones and monster stats', value: pct(after), tone: 'total' },
        ]} />
        {buyoutLine('terms', key) && <p className="v4-muted">{buyoutLine('terms', key)}</p>}
        <h4 className="v6-label">Resets</h4>
        <p className="v4-muted">Gold, rank and company training; all dungeons (back to dungeon 1) and their supervisors; monster levels (back to 1).</p>
        <h4 className="v6-label">You keep</h4>
        <p className="v4-muted">Every monster (name, look, rank, career, stars, gear), all gear, souls, the Strategy Board and its Fine-Tuning, bones, gems, chest pity, Directors, Case Files and the daily briefing.</p>
        {block && <p className="v61-note">{block}</p>}
        {!block && !confirm && <button type="button" className="v4-primary" onClick={() => setConfirm(true)}>Sign the term sheet</button>}
        {!block && confirm && <div className="g6-clear-confirm">
          <Certificate shares={offer} />
          {investor.signLine && <p><i>“{investor.signLine}”</i></p>}
          <p>Final answer? Your dungeons and levels reset now; the shares are yours for good.</p>
          <button type="button" className="g6-btn danger" onClick={() => { act(c => investorBuyout(c, Date.now()), 'rankup'); onNotice(`Company sold. ${offer} shares issued: ${pct(after)} on everything.`); close(); }}>Yes, sell the company</button>
          <button type="button" className="g6-btn" onClick={() => setConfirm(false)}>Not yet</button>
        </div>}
      </Sheet>
    </Drawer>
  </>;
}
