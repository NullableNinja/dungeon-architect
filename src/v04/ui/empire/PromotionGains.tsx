import { rankTitle } from '../../engine/content';
import { nextUnlock, promotionGains } from '../../engine/promotion';
import './empire.css';

/**
 * Package C step 6 (docs/proposals/pkg-C §5, C-10): the promotion ceremony's "What you got": every number the rank
 * changed (stats, gems, the training, level and Director caps, desks, slots, Tavern tiers, the offline cap and the
 * departments it opens), then the next goal. Read from the rank rules (engine/promotion.ts), never hand-written.
 */
export function PromotionGains({ rank }: { rank: number }) {
  const next = nextUnlock(rank);
  return <div className="em-gains" data-promotion-gains={rank}>
    <h3 id={`em-gains-${rank}`}>What you got</h3>
    <ul aria-labelledby={`em-gains-${rank}`}>
    {promotionGains(rank).map(g => <li key={g.id} data-gain={g.id}>{g.text}</li>)}
    {next && <li className="em-next">Next: rank {next.rank}, {rankTitle(next.rank)}: {next.text.charAt(0).toLowerCase() + next.text.slice(1)}.</li>}
  </ul></div>;
}
