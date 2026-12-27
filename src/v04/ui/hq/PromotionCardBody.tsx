// S5 (doc 78; the lead's job, 2026-12-26), the card itself (PromotionCard.tsx is its light shell): the promotion ceremony on the kit (Lane 4 prototype `hq`, state "Promoted"):
// on the dark stage, the rank badge lit from behind, "Promoted · rank 8 of 12", the new title, what changed in numbers
// (read from promotionGains, never hand-written), the upgrade-cap lock chip and the next goal. V04App's Ceremony keeps
// the takeover, the reward ladder (it anchors on `.v1-ceremony-seal`), the sound cues, the stinger and its one button.
import { CONTENT, rankTitle } from '../../engine/content';
import { MAX_RANK } from '../../engine/data';
import { rankCap } from '../../engine/economy';
import { nextUnlock, promotionGains } from '../../engine/promotion';
import { RankBadge } from '../art';
import { FxSprite } from '../art05';
import { LockChip } from '../kit';

export function PromotionCardBody({ rank, still = false }: { rank: number; still?: boolean }) {
  const gains = promotionGains(rank).filter(g => g.id !== 'training');
  const next = nextUnlock(rank);
  const speech = CONTENT.company.ranks.find(r => r.rank === rank)?.promotionSpeech;
  return <article className="hq-promo" data-promotion-card={rank}>
    <div className="hq-promo-badge v1-ceremony-seal">
      {!still && <span className="v1-ceremony-fx" aria-hidden="true"><FxSprite id="confetti_burst" play="once" /></span>}
      <RankBadge rank={rank} /></div>
    <span className="hq-promo-kicker">Promoted · rank {rank} of {MAX_RANK}</span>
    <h2 className="hq-promo-title">{rankTitle(rank)}</h2>
    {speech && <p className="hq-promo-speech">{speech}</p>}
    <ul className="hq-promo-gains" data-promotion-gains={rank}>{gains.map(g => <li key={g.id} data-gain={g.id}>{g.text}</li>)}</ul>
    <LockChip what={`Upgrade cap Lv ${rankCap(rank - 1)} → ${rankCap(rank)}`} />
    {next && rank < MAX_RANK && <p className="hq-promo-next" data-next-goal>Next: rank {next.rank}, {rankTitle(next.rank)}: {next.text.charAt(0).toLowerCase() + next.text.slice(1)}.</p>}
  </article>;
}
