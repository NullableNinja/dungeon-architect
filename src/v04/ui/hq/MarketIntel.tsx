// Head Office · Market Intel (the lead's "Sell market intel" drain, E9 035/037): Intel the player is not spending sells
// for gold at a small fixed rate (at most 18% of a trip's gold). Manual and one tap: the button sells everything held
// (Max). Presentation only: the rate and the sale are E9's (engine/rivalLadder.ts); shown while the rival ladder is on.
import type { CompanyState } from '../../engine/company';
import { abbreviate } from '../../engine/format';
import { intelHeld, intelSaleGold, intelSellRate, sellIntel } from '../../engine/rivalLadder';
import type { Act } from '../act';
import { KitButton } from '../kit';

/** Gold per Intel as read on the button: whole gold from 10 up, else two decimals. */
export const rateText = (r: number) => (r >= 10 ? abbreviate(Math.floor(r)) : r.toFixed(2));

export function MarketIntel({ company: c, act }: { company: CompanyState; act: Act }) {
  const held = intelHeld(c), gold = intelSaleGold(c, held);
  return <div className="ho-intel" data-market-intel>
    <p className="hq-note" data-intel-held>You hold <b>{abbreviate(held)} Intel</b>. Rival firms buy it at {rateText(intelSellRate(c))} gold each.</p>
    <KitButton data-sell-intel reason={held ? undefined : 'No Intel yet. Site Visits and ladder trips earn it.'}
      sub={<>+{abbreviate(gold)} gold</>} onClick={() => act(x => { const n = intelHeld(x); return n ? sellIntel(x, n) : x; }, 'coin')}>
      {held ? `Sell all · ${abbreviate(held)} Intel` : 'Sell Intel'}</KitButton>
  </div>;
}
