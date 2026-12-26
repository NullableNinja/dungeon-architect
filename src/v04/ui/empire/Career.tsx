import type { CompanyState } from '../../engine/company';
import { buyAttribute, promote } from '../../engine/actions';
import { CONTENT, rankTitle } from '../../engine/content';
import { MAX_RANK } from '../../engine/data';
import { attributeCost, rankCap } from '../../engine/economy';
import { bulkPlan, runPlan, type BulkStep } from '../../engine/empireBulk';
import { abbreviate } from '../../engine/format';
import { careerView, nextUnlock, trainToPromotion } from '../../engine/promotion';
import { CORES, type CoreId } from '../../engine/types';
import { promotionReason } from '../../engine/whyNot';
import type { Act } from '../act';
import { RankBadge, UiIcon } from '../art';
import { coreText } from '../describe';
import { WhyNot } from '../guide/Cues';
import { BulkControl, useBulkMode } from './BulkControl';
import './empire.css';

/** One training level of `core` (null at this rank's cap): the engine's own `buyAttribute`. */
export const coreStep = (core: CoreId): BulkStep => c => (c.attributes[core] >= rankCap(c.rank) ? null : { cost: attributeCost(c.attributes[core] + 1, c.rank), next: buyAttribute(c, core) });

/**
 * Package C step 6 (docs/proposals/pkg-C §5, prototype 03) on today's rules: the Career layout. The subject comes first:
 * the title strip, the next promotion (this rank's training and the review's raid wins), five attribute tiles priced by
 * the bulk chip, and one primary: "Train to the promotion" (cheapest level first), or Promote when the review is ready.
 */
export function Career({ company, act }: { company: CompanyState; act: Act }) {
  const [mode, setMode] = useBulkMode('training', 'max');
  const v = careerView(company);
  const full = trainToPromotion(company, true), now = trainToPromotion(company);
  const next = nextUnlock(company.rank);
  const pct = Math.min(100, (v.done / v.needed) * 100);
  return <section className="em-room" aria-label="Career" data-career>
    <div className="em-title">
      <RankBadge rank={company.rank} />
      <div style={{ display: 'grid', gap: 4 }}>
        <small>Rank {company.rank}{v.atTop ? ' · top of the ladder' : ` · next: ${rankTitle(company.rank + 1)}`}</small>
        <h2>{rankTitle(company.rank)}</h2>
        <div className="em-meter" role="img" aria-label={`${v.done} of ${v.needed} training levels this rank`}><i style={{ width: `${pct}%` }} /></div>
        {/* v0.8 WP-14: say which count this is (this rank's 10 levels per attribute), so it can't be read as an attribute level. */}
        <small>This rank: {v.done} of {v.needed} training levels (10 per attribute) · Review: win {v.review} raid{v.review === 1 ? '' : 's'} {v.raids >= v.review ? '✓' : `(${v.raids} so far)`}</small>
      </div>
    </div>
    <div className="em-dock-row" style={{ justifyContent: 'space-between' }}>
      <h3 className="v4-section-title" style={{ margin: 0 }}>Company training <small>every monster</small></h3>
      <BulkControl mode={mode} setMode={setMode} nextLabel="Next to cap" />
    </div>
    <div className="em-tiles" role="group" aria-label="Training">
      {CORES.map(core => {
        const level = company.attributes[core], capped = level >= v.cap;
        const plan = bulkPlan(company, coreStep(core), mode, v.cap - level);
        const name = CONTENT.company.attributes.find(a => a.id === core)?.name ?? core;
        const label = capped ? 'Capped' : plan.cost === 0 ? 'Free' : <><span>{mode === 'max' ? 'Max ' : ''}+{plan.count} · </span><span>{abbreviate(plan.cost)}</span></>;
        return <button key={core} type="button" className="em-tile" data-core={core} data-capped={capped ? 'true' : undefined} data-short={!capped && !plan.affordable ? 'true' : undefined}
          disabled={capped || !plan.affordable} title={coreText(core)}
          onClick={() => act(c => runPlan(c, coreStep(core), plan.count), 'coin')}>
          <UiIcon name={core} /><b>{name}</b><small>Lv {level}/{v.cap}</small><span className="em-price">{label}</span>
        </button>;
      })}
    </div>
    {v.ready || v.atTop
      ? <button type="button" className={`em-primary ${v.ready ? 'v4-glow' : ''}`} disabled={!v.ready} onClick={() => act(promote, 'rankup')}>
          {company.rank >= MAX_RANK ? 'Top of the ladder' : `Promote to ${rankTitle(company.rank + 1)}`}<small>{v.ready ? 'Your review is ready' : 'The highest rank there is'}</small></button>
      : full.levels > 0
        ? <button type="button" className="em-primary" disabled={!now.levels} data-train-all onClick={() => act(c => trainToPromotion(c).after, 'coin')}>
            {now.levels >= full.levels ? `Train to the promotion · ${full.levels} level${full.levels === 1 ? '' : 's'}` : now.levels ? `Train all you can · +${now.levels} of ${full.levels} levels` : `Train to the promotion · ${full.levels} levels`}
            <small>{now.levels ? `${abbreviate(now.cost)} gold` : `${abbreviate(full.cost)} gold for all of it`}</small></button>
        : <button type="button" className="em-primary" disabled>Promotion<WhyNot reason={promotionReason(company)} /></button>}
    {!v.ready && !v.atTop && full.levels > 0 && <p className="em-note">Promotion needs every attribute at Lv {v.cap} and {v.review} raid win{v.review === 1 ? '' : 's'}. <WhyNot reason={promotionReason(company)} /></p>}
    {next && <p className="em-note" data-next-unlock>Rank {next.rank} ({rankTitle(next.rank)}): {next.text}.</p>}
  </section>;
}
