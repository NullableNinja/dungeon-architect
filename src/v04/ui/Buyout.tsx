import { useState } from 'react';
import type { CompanyState } from '../engine/company';
import { BUYOUT, buyoutBlock, buyoutShares, deepestCleared, investorBuyout, shareMult } from '../engine/buyout';
import { Drawer, Ledger, Sheet, Stamp } from './paper';
import { HelpButton } from './help/Help';
import type { Act } from './act';

const pct = (m: number) => `+${Math.round((m - 1) * 100)}%`;

/** v0.7 Investor Buyout (design §5): the Company tab entry and the term-sheet ceremony. */
export function BuyoutButton({ company, act, onNotice = () => {} }: { company: CompanyState; act: Act; onNotice?: (m: string) => void }) {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const block = buyoutBlock(company);
  const shares = company.shares ?? 0, offer = buyoutShares(company);
  const after = shareMult({ shares: shares + offer });
  const close = () => { setOpen(false); setConfirm(false); };
  return <>
    <button type="button" className="v6-handbook-row" onClick={() => setOpen(true)}>
      <span className="v6-label">Sell to investors</span>
      <b>{offer > 0 ? `Offer on the table: ${offer} shares (${pct(after)} on everything)` : `Opens after dungeon ${BUYOUT.unlockDungeon} is cleared`}{shares ? ` · holding ${shares}` : ''}</b>
    </button>
    <Drawer open={open} onClose={close} title="Investor Buyout" wide>
      <p className="v4-muted">How buyouts work <HelpButton topic="buyout" /></p>
      <Sheet kind="letter" title="Term sheet" meta={[['From', 'The Board of Infernal Investors'], ['Re', 'Acquisition of your dungeon company'], ['Deepest dungeon cleared', String(deepestCleared(company))]]}
        stamp={<Stamp text={offer > 0 && !block ? 'Offer' : 'Pending'} tone={offer > 0 && !block ? 'certified' : 'pending'} />}>
        <p>We buy the company, you keep running it. Start over at dungeon 1 with a fat stack of shares; every share makes everything you do pay more, forever. The deeper you go before selling, the bigger the offer.</p>
        <Ledger rows={[
          { label: 'New shares', value: offer, tone: 'gain' },
          { label: 'Shares held after signing', value: shares + offer },
          { label: 'Bonus to gold, XP, bones and monster stats', value: pct(after), tone: 'total' },
        ]} />
        <h4 className="v6-label">Resets</h4>
        <p className="v4-muted">Gold, rank and company training; all dungeons (back to dungeon 1) and their supervisors; monster levels (back to 1).</p>
        <h4 className="v6-label">You keep</h4>
        <p className="v4-muted">Every monster (name, look, rank, career, stars, gear), all gear, souls and soul tuning, the Strategy Board, bones, gems, chest pity, Directors, Case Files and the daily briefing.</p>
        {block && <p className="v61-note">{block}</p>}
        {!block && !confirm && <button type="button" className="v4-primary" onClick={() => setConfirm(true)}>Sign the term sheet</button>}
        {!block && confirm && <div className="g6-clear-confirm">
          <p>Final answer? Your dungeons and levels reset now; the shares are yours for good.</p>
          <button type="button" className="g6-btn danger" onClick={() => { act(c => investorBuyout(c, Date.now()), 'rankup'); onNotice(`Company sold. ${offer} shares issued: ${pct(after)} on everything.`); close(); }}>Yes, sell the company</button>
          <button type="button" className="g6-btn" onClick={() => setConfirm(false)}>Not yet</button>
        </div>}
      </Sheet>
    </Drawer>
  </>;
}
