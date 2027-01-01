/**
 * S5, M2 (docs/103 decision 4): a shrine's gift offer. Two cards, each with its rule and what it adds to this build (the
 * engine's `interactsWith`); an upgrade card shows the base gift it builds on. One free reroll per trip redraws both
 * (the shell passes `rerollsLeft` and `onReroll`; without them there is no reroll button). One tap picks.
 */
import { giftCard } from './copy';
import '../../../shift/ui/stage/stage.css';

export interface GiftCardsProps {
  options: string[];
  /** The gifts the traveler holds (the build the cards read against). */
  owned: readonly string[];
  onPick: (i: number) => void;
  rerollsLeft?: number;
  onReroll?: () => void;
}

export function GiftCards({ options, owned, onPick, rerollsLeft = 0, onReroll }: GiftCardsProps) {
  const cards = options.map(id => giftCard(id, owned));
  return <section className="sh-offer" aria-label="A shrine offers a gift · pick one" data-offer="gift">
    <h2 className="sh-kicker">Shrine · pick one gift</h2>
    <div className="sh-offer-row">
      {cards.map((c, i) => <button key={c.key} type="button" className="sh-card" data-card={c.key} data-tone={c.tone} onClick={() => onPick(i)}>
        <small className="sh-card-tag">{c.tone === 'upgrade' ? 'Upgrade' : c.tone === 'fits' ? 'Fits your build' : 'New gift'}</small>
        <b className="sh-card-title">{c.title}</b>
        <span className="sh-card-rule">{c.rule}</span>
        {c.base && <span className="sh-card-base" data-base><small>Builds on</small> <b>{c.base.name}</b>: {c.base.text}</span>}
        <span className="sh-card-crew" data-build>{c.build}</span>
        <span className="sh-card-tags" aria-label={`Tags: ${c.tags.join(', ')}`}>{c.tags.map(t => <i key={t}>{t}</i>)}</span>
      </button>)}
    </div>
    {onReroll && <button type="button" className="sh-link sh-reroll" data-reroll onClick={onReroll} disabled={rerollsLeft <= 0}
      aria-label={rerollsLeft > 0 ? `Reroll both gifts, ${rerollsLeft} left this trip` : 'No rerolls left this trip'}>
      {rerollsLeft > 0 ? `Reroll both · ${rerollsLeft} left this trip` : 'No rerolls left this trip'}</button>}
  </section>;
}
