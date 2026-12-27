// Head Office · Market Intel (E9 035/037, shown while the rival ladder is on). Presentation only: prices, effects and
// sales are E9's (engine/rivalLadder.ts).
// - The permanent Intel bonuses (HQ_BONUSES, the lead's ruling): buy rows with level, effect and price, cheapest first;
//   a bonus at its top level goes last and shows no price.
// - Sell market intel: Intel the player is not spending sells for gold at a small fixed rate (at most 18% of a trip's
//   gold). Manual and one tap: the button sells everything held (Max).
import type { CompanyState } from '../../engine/company';
import { abbreviate } from '../../engine/format';
import { HQ_BONUSES, buyHqBonus, hqBonusCost, intelHeld, intelSaleGold, intelSellRate, sellIntel, type HqBonusId } from '../../engine/rivalLadder';
import type { Act } from '../act';
import { KitButton } from '../kit';

/** Gold per Intel as read on the button: whole gold from 10 up, else two decimals. */
export const rateText = (r: number) => (r >= 10 ? abbreviate(Math.floor(r)) : r.toFixed(2));

/** The Head Office Intel bonuses as buy rows: level, effect, price (null at the top level), cheapest first, maxed last. */
export function hqBonusRows(c: CompanyState) {
  return (Object.keys(HQ_BONUSES) as HqBonusId[]).map(id => {
    const b = HQ_BONUSES[id], level = c.rivalLadder?.hq?.[id] ?? 0, top = level >= b.max;
    return { id, name: b.name, line: b.line, level, max: b.max, price: top ? null : hqBonusCost(c, id) };
  }).sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
}

export function MarketIntel({ company: c, act }: { company: CompanyState; act: Act }) {
  const held = intelHeld(c), gold = intelSaleGold(c, held);
  return <div className="ho-intel" data-market-intel>
    <p className="hq-note" data-intel-held>You hold <b>{abbreviate(held)} Intel</b>. Rival firms buy it at {rateText(intelSellRate(c))} gold each.</p>
    <ul className="tv-team" aria-label="Intel bonuses">{hqBonusRows(c).map(r => <li key={r.id} className="tv-hero ho-bonus" data-hq-bonus={r.id}>
      <span className="ho-bonus-copy"><b>{r.name} · Lv {r.level}/{r.max}</b><small>{r.line}</small></span>
      <KitButton data-buy-bonus={r.id} reason={r.price === null ? 'Top level' : held < r.price ? `Needs ${abbreviate(r.price)} Intel` : undefined}
        sub={r.price === null ? <>Maxed</> : <>{abbreviate(r.price)} Intel</>} onClick={() => act(x => buyHqBonus(x, r.id), 'level')}>{r.price === null ? 'Done' : 'Buy +1'}</KitButton>
    </li>)}</ul>
    <KitButton data-sell-intel reason={held ? undefined : 'No Intel yet. Site Visits and ladder trips earn it.'}
      sub={<>+{abbreviate(gold)} gold</>} onClick={() => act(x => { const n = intelHeld(x); return n ? sellIntel(x, n) : x; }, 'coin')}>
      {held ? `Sell all · ${abbreviate(held)} Intel` : 'Sell Intel'}</KitButton>
  </div>;
}
