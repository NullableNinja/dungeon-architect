import { useState } from 'react';
import type { CompanyState } from '../engine/company';
import { buyAttribute } from '../engine/actions';
import { attributeCost, rankCap } from '../engine/economy';
import type { CoreId } from '../engine/types';
import { THEME_IDS } from '../engine/types';
import { SceneBanner } from './art';
import { StaffCameo } from './StaffCameo';
import { HandbookDrawer } from './help/Help';
import { Drawer } from './paper';
import { strategyBoardVisible } from './StrategyBoard';
import { Boardroom, type BoardroomSection } from './hq/Boardroom'; // S5 for R5: Directors and the Strategy Board in one room (Lane 4)
import { BRANCHES, NODES_PER_BRANCH, nextTalentCost, talentsOwned } from '../engine/talents';
import { abbreviate } from '../engine/format';
import { isUnlocked } from '../engine/unlocks';
import { CaseFilesButton } from './CaseFiles';
import { BuyoutButton } from './Buyout';
import { requestOrientation } from './help/seen';
import { Gate, LockedChip } from './Unlocks'; // v0.8 rollout
import type { FeatureId } from '../engine/unlocks';
import type { CompanySection } from './rooms'; // v0.10 navigation
import { BoardMeetingDesk, NemesisWall } from './special/Special'; // v1.0 docs/50
import { SiteVisitDesk } from './siteVisit/SiteVisitDesk'; // v1 docs/54

const COMPANY_FEATURES: readonly FeatureId[] = ['strategy_board', 'directors', 'buyout', 'case_files', 'board_meetings', 'site_visits'];

import { CareerSheet } from './hq/CareerSheet'; // S5 (doc 78): the Career sheet (Lane 4), opened from the HQ rank card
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
  const [handbook, setHandbook] = useState(section === 'handbook');
  // S7 (Town, Notice Board): a Board Meeting link opens the Boardroom on its Board Meeting tab, not a drawer of its own
  const [board, setBoard] = useState<BoardroomSection | null>(section === 'directors' || section === 'strategy_board' || section === 'board_meeting' ? section : null);
  const linked = (id: CompanySection) => (section === id ? onSectionClose : undefined);
  return <div className="v4-screen v4-company">
    {/* Package C step 6 (docs/proposals/pkg-C §5): the subject first: title, the next promotion, training. */}
    <CareerSheet company={company} act={act} />
    <button type="button" className="v6-handbook-row" onClick={() => setHandbook(true)}><span className="v6-label">Employee Handbook</span><b>How everything works · replay the orientation</b></button>
    {/* v0.8 rollout (docs/35): each department appears when it opens; one quiet chip names the next. */}
    <div className="v7-company-row">
      {/* v1.0 R-061 (docs/50): the Board Meeting desk, first: the envelope waits here */}
      <BoardMeetingDesk company={company} act={act} />
      {/* the duplicate Branch Offices drawer is gone: Branch Offices is a Head Office section (six buildings, 2026-12-26) */}
      <Gate company={company} id="site_visits"><SiteVisitDesk company={company} act={act} defaultOpen={section === 'site_visit'} onClosed={linked('site_visit')} /></Gate>{/* v1 docs/54: Competitor Analysis */}
      {strategyBoardVisible(company) && <button type="button" className="v7-entry" data-spot="strategy-board" aria-haspopup="dialog" onClick={() => setBoard('strategy_board')}>
        <b>Boardroom · Strategy Board</b>
        <small>{isUnlocked(company, 'strategy_board') ? `${talentsOwned(company)}/${BRANCHES.length * NODES_PER_BRANCH} nodes approved · next ${abbreviate(nextTalentCost(company))} souls · Fine-Tuning` : 'Fine-Tuning open · the branches open at Dungeon 3'}</small></button>}
      <Gate company={company} id="case_files"><CaseFilesButton company={company} act={act} defaultOpen={section === 'case_files'} onClosed={linked('case_files')} /></Gate>
      <Gate company={company} id="buyout"><BuyoutButton company={company} act={act} onNotice={onNotice} defaultOpen={section === 'buyout'} onClosed={linked('buyout')} /></Gate>
      <Gate company={company} id="directors"><button type="button" className="v6-handbook-row" data-spot="directors" onClick={() => setBoard('directors')}><span className="v6-label">Boardroom · Directors</span><b>{(company.directors ?? []).length} of {THEME_IDS.length} Lords on the board</b></button></Gate>
    </div>
    <LockedChip company={company} ids={strategyBoardVisible(company) ? COMPANY_FEATURES.filter(id => id !== 'strategy_board') : COMPANY_FEATURES} />
    <NemesisWall company={company} />{/* v1.0 docs/50: the Nemesis on the HQ wall, once you have met it */}
    {/* One Boardroom (merge map); the dialog keeps the open section's name (Strategy Board / Board of Directors) */}
    <Drawer open={!!board} onClose={() => { setBoard(null); (linked('directors') ?? linked('strategy_board') ?? linked('board_meeting'))?.(); }} title={board === 'directors' ? 'Board of Directors' : board === 'board_meeting' ? 'Board Meeting' : 'Strategy Board'} wide>
      {board && <Boardroom company={company} act={act} section={board} onSection={setBoard} />}</Drawer>
    <HandbookDrawer open={handbook} onClose={() => { setHandbook(false); linked('handbook')?.(); }} company={company} onReplayOrientation={() => { act(requestOrientation); setHandbook(false); }} />
    <SceneBanner id="bg_company" />
    <StaffCameo roles={['payroll']} staffKey="payroll#" fallbackLine="Training invoices go through me. The first one’s on the house." className="compact" />

    {/* v0.9 C-1 (docs/38): Soul fine-tuning moved to the Strategy Board's Fine-Tuning row. */}
  </div>;
}
