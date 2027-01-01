/** S5, M2: a road event's two options, each stating what it does for the traveler as they stand. One tap picks. */
import type { TravelerState } from '../../engine/types';
import { eventCards } from './copy';
import '../../../shift/ui/stage/stage.css';

export function EventCards({ id, traveler, onPick }: { id: string; traveler: Pick<TravelerState, 'hp' | 'maxHp' | 'energy'>; onPick: (i: number) => void }) {
  const e = eventCards(id, traveler);
  return <section className="sh-offer" aria-label={`${e.title} · pick one`} data-offer="event">
    <h2 className="sh-kicker">{e.title}</h2>
    <div className="sh-offer-row">
      {e.cards.map((c, i) => <button key={c.key} type="button" className="sh-card" data-card={c.key} onClick={() => onPick(i)}>
        <b className="sh-card-title">{c.title}</b>
        <span className="sh-card-rule">{c.rule}</span>
        <span className="sh-card-crew">{c.forYou}</span>
      </button>)}
    </div>
  </section>;
}
