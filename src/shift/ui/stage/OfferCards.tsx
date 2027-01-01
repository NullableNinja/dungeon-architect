/**
 * S5, M1 (docs/99): the offer cards for a mutation or camp landing. Each card states its interaction with the crew as it
 * stands ("Your Imp regrows ~6 HP a turn"), so the pick is answered before it is made. One tap picks (no confirm: every
 * option is free and lasts this shift).
 */
import type { CrewMember, Offer } from '../../engine/types';
import { offerCards } from './copy';
import './stage.css';

export interface OfferCardsProps { offer: Offer; crew: CrewMember[]; onPick: (i: number) => void }

export function OfferCards({ offer, crew, onPick }: OfferCardsProps) {
  const cards = offerCards(offer, crew);
  const heading = offer.kind === 'mutation' ? 'Mutation · pick one' : 'Camp · pick one';
  return <section className="sh-offer" aria-label={heading} data-offer={offer.kind}>
    <h2 className="sh-kicker">{heading}</h2>
    <div className="sh-offer-row">
      {cards.map((c, i) => <button key={c.key} type="button" className="sh-card" data-card={c.key} onClick={() => onPick(i)}>
        {c.tag && <small className="sh-card-tag">{c.tag}</small>}
        <b className="sh-card-title">{c.title}</b>
        <span className="sh-card-rule">{c.rule}</span>
        <span className="sh-card-crew">{c.forCrew}</span>
      </button>)}
    </div>
  </section>;
}
