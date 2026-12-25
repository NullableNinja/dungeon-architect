import { useState } from 'react';
import type { CompanyState } from '../engine/company';
import { buyAttribute, promote } from '../engine/actions';
import { CONTENT, rankTitle } from '../engine/content';
import { attributeCost, canPromote, rankCap } from '../engine/economy';
import { reviewRaids } from '../engine/data05';
import { MAX_RANK } from '../engine/data';
import { abbreviate, fullAmount } from '../engine/format';
import { CORES, type CoreId } from '../engine/types';
import { RankBadge, SceneBanner, UiIcon } from './art';
import { StaffCameo } from './StaffCameo';
import { HandbookDrawer } from './help/Help';
import { Drawer } from './paper';
import { StrategyBoardButton, strategyBoardVisible } from './StrategyBoard';
import { CaseFilesButton } from './CaseFiles';
import { DirectorsScreen } from './Directors';
import { BuyoutButton } from './Buyout';
import { requestOrientation } from './help/seen';
import { Gate, LockedChip } from './Unlocks'; // v0.8 rollout
import type { FeatureId } from '../engine/unlocks';
import type { CompanySection } from './rooms'; // v0.10 navigation
import { promotionReason } from '../engine/whyNot'; // v1.0 W4 R-018
import { WhyNot } from './guide/Cues';
import { BoardMeetingDesk, NemesisWall } from './special/Special'; // v1.0 docs/50
import { SiteVisitDesk } from './siteVisit/SiteVisitDesk'; // v1 docs/54

const COMPANY_FEATURES: readonly FeatureId[] = ['strategy_board', 'directors', 'buyout', 'case_files', 'board_meetings', 'site_visits'];

import { coreText } from './describe';
import type { Act } from './act';

/** Buy as many levels of one core as gold allows (stops at the cap). */
function buyMax(c: CompanyState, core: CoreId): CompanyState {
  for (let i = 0; i < 1000; i++) {
    const next = c.attributes[core] + 1;
    if (next > rankCap(c.rank) || c.gold < attributeCost(next, c.rank)) break;
    c = buyAttribute(c, core);
  }
  return c;
}
/** v0.8 WP-14: what MAX would really spend (no "FREE" on a button that costs gold), and how many levels it buys. */
export function maxCost(c: CompanyState, core: CoreId): { gold: number; levels: number } {
  const after = buyMax(c, core);
  const levels = after.attributes[core] - c.attributes[core];
  // v0.10-int: the sum of the prices, not the wallet's difference: past 2^53 a small price is below the wallet's
  // rounding step, so the difference read 0 ("free") while every level still had its price.
  let gold = 0;
  for (let l = c.attributes[core] + 1; l <= after.attributes[core]; l++) gold += attributeCost(l, c.rank);
  return { gold, levels };
}

/**
 * v0.10 navigation (docs/42): `section` opens one of this room's drawers on arrival (a link from Company HQ or the
 * Everything index); `onSectionClose` runs when that drawer closes, so Back returns where the link was tapped.
 */
export function CompanyScreen({ company, act, onNotice = () => {}, section, onSectionClose }: { company: CompanyState; act: Act; onNotice?: (m: string) => void; section?: CompanySection; onSectionClose?: () => void }) {
  const cap = rankCap(company.rank);
  const done = CORES.reduce((t, k) => t + Math.min(company.attributes[k], cap) - Math.min(company.attributes[k], rankCap(company.rank - 1)), 0);
  const review = reviewRaids(company.rank);
  const ready = canPromote(company.attributes, company.rank) && company.counters.raidsWon >= review && company.rank < MAX_RANK;
  const [handbook, setHandbook] = useState(section === 'handbook');
  const [board, setBoard] = useState(section === 'directors');
  const linked = (id: CompanySection) => (section === id ? onSectionClose : undefined);
  return <div className="v4-screen v4-company">
    <button type="button" className="v6-handbook-row" onClick={() => setHandbook(true)}><span className="v6-label">Employee Handbook</span><b>How everything works · replay the orientation</b></button>
    {/* v0.8 rollout (docs/35): each department appears when it opens; one quiet chip names the next. */}
    <div className="v7-company-row">
      {/* v1.0 R-061 (docs/50): the Board Meeting desk, first: the envelope waits here */}
      <BoardMeetingDesk company={company} act={act} defaultOpen={section === 'board_meeting'} onClosed={linked('board_meeting')} />
      <Gate company={company} id="site_visits"><SiteVisitDesk company={company} act={act} defaultOpen={section === 'site_visit'} onClosed={linked('site_visit')} /></Gate>{/* v1 docs/54: Competitor Analysis */}
      {strategyBoardVisible(company) && <StrategyBoardButton company={company} act={act} defaultOpen={section === 'strategy_board'} onClosed={linked('strategy_board')} />}
      <Gate company={company} id="case_files"><CaseFilesButton company={company} act={act} defaultOpen={section === 'case_files'} onClosed={linked('case_files')} /></Gate>
      <Gate company={company} id="buyout"><BuyoutButton company={company} act={act} onNotice={onNotice} defaultOpen={section === 'buyout'} onClosed={linked('buyout')} /></Gate>
      <Gate company={company} id="directors"><button type="button" className="v6-handbook-row" data-spot="directors" onClick={() => setBoard(true)}><span className="v6-label">The Board of Directors</span><b>{(company.directors ?? []).length} of 6 Lords on the board</b></button></Gate>
    </div>
    <LockedChip company={company} ids={strategyBoardVisible(company) ? COMPANY_FEATURES.filter(id => id !== 'strategy_board') : COMPANY_FEATURES} />
    <NemesisWall company={company} />{/* v1.0 docs/50: the Nemesis on the HQ wall, once you have met it */}
    <Drawer open={board} onClose={() => { setBoard(false); linked('directors')?.(); }} title="Board of Directors" wide><DirectorsScreen company={company} act={act} /></Drawer>
    <HandbookDrawer open={handbook} onClose={() => { setHandbook(false); linked('handbook')?.(); }} company={company} onReplayOrientation={() => { act(requestOrientation); setHandbook(false); }} />
    <SceneBanner id="bg_company" />
    <StaffCameo roles={['payroll']} staffKey="payroll" fallbackLine="Training invoices go through me. The first one’s on the house." className="compact" />
    <section className="v4-rank-card">
      <RankBadge rank={company.rank} />
      <div className="v4-rank-copy">
        <small>Rank {company.rank}</small>
        <h2>{rankTitle(company.rank)}</h2>
        <div className="v4-meter" role="img" aria-label={`${done} of ${CORES.length * 10} training levels this rank`}><i style={{ width: `${(done / (CORES.length * 10)) * 100}%` }} /></div>
        {/* v0.8 WP-14: say which count this is (this rank's 10 levels per attribute), so it can't be read as an attribute level. */}
        <p>This rank: {done} of {CORES.length * 10} training levels (10 per attribute) · Review: win {review} raid{review === 1 ? '' : 's'} {company.counters.raidsWon >= review ? '✓' : `(${company.counters.raidsWon} so far)`}</p>{/* v0.9.2 R-066 */}
      </div>
      <button type="button" className={`v4-primary ${ready ? 'v4-glow' : ''}`} disabled={!ready} onClick={() => act(promote, 'rankup')}>
        {company.rank >= MAX_RANK ? 'Top of the ladder' : ready ? `Promote to ${rankTitle(company.rank + 1)}` : 'Promotion'}
        {!ready && <WhyNot reason={promotionReason(company)} />}
      </button>
    </section>

    <h3 className="v4-section-title">Company training <small>applies to every monster</small></h3>
    <ul className="v4-attr-list">
      {CORES.map(core => {
        const level = company.attributes[core];
        const atCap = level >= cap;
        const cost = attributeCost(level + 1, company.rank);
        const text = CONTENT.company.attributes.find(a => a.id === core);
        return <li key={core} className="v4-attr">
          <UiIcon name={core} />
          <div className="v4-attr-copy">
            <strong>{text?.name ?? core} <span>Lv {level}/{cap}</span></strong>
            <small>{coreText(core)}</small>
            <div className="v4-meter thin"><i style={{ width: `${((level - rankCap(company.rank - 1)) / 10) * 100}%` }} /></div>
          </div>
          <div className="v4-attr-buy">
            <button type="button" className="v4-buy" disabled={atCap || company.gold < cost} onClick={() => act(c => buyAttribute(c, core), 'coin')}>
              {atCap ? 'Capped' : cost === 0 ? 'Free' : <><UiIcon name="gold" /> {abbreviate(cost)}</>}
            </button>
            {!atCap && (() => { const max = maxCost(company, core); return <button type="button" className="v4-buy-max" disabled={max.levels === 0} aria-label={max.levels > 0 ? `Max +${max.levels} · ${abbreviate(max.gold)}: buy ${max.levels} level${max.levels === 1 ? '' : 's'} for ${fullAmount(max.gold)} gold` : 'Max'} onClick={() => act(c => buyMax(c, core), 'coin')}>Max{max.levels > 0 && <> +{max.levels} · <UiIcon name="gold" />{abbreviate(max.gold)}</>}</button>; })()}
          </div>
        </li>;
      })}
    </ul>

    {/* v0.9 C-1 (docs/38): Soul fine-tuning moved to the Strategy Board's Fine-Tuning row. */}
  </div>;
}
