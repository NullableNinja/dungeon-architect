import { useState } from 'react';
import type { CompanyState } from '../engine/company';
import { buyAttribute, buySoulLevel, promote, soulCap } from '../engine/actions';
import { CONTENT, rankTitle } from '../engine/content';
import { attributeCost, canPromote, rankCap, soulCost } from '../engine/economy';
import { reviewRaids } from '../engine/data05';
import { SOUL_EFFECT, UNLOCKS, MAX_RANK } from '../engine/data';
import { abbreviate } from '../engine/format';
import { CORES, SUBS, type CoreId } from '../engine/types';
import { RankBadge, SceneBanner, UiIcon } from './art';
import { StaffCameo } from './StaffCameo';
import { HandbookDrawer } from './help/Help';
import { Drawer } from './paper';
import { StrategyBoardButton } from './StrategyBoard';
import { CaseFilesButton } from './CaseFiles';
import { DirectorsScreen } from './Directors';
import { BuyoutButton } from './Buyout';
import { requestOrientation } from './help/seen';
import { Gate, LockedChip } from './Unlocks'; // v0.8 rollout
import type { FeatureId } from '../engine/unlocks';

const COMPANY_FEATURES: readonly FeatureId[] = ['strategy_board', 'directors', 'buyout', 'case_files'];

import { coreText, STAT_NAMES } from './describe';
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
  return { gold: c.gold - after.gold, levels: after.attributes[core] - c.attributes[core] };
}

export function CompanyScreen({ company, act, onNotice = () => {} }: { company: CompanyState; act: Act; onNotice?: (m: string) => void }) {
  const cap = rankCap(company.rank);
  const done = CORES.reduce((t, k) => t + Math.min(company.attributes[k], cap) - Math.min(company.attributes[k], rankCap(company.rank - 1)), 0);
  const review = reviewRaids(company.rank);
  const ready = canPromote(company.attributes, company.rank) && company.counters.raidsWon >= review && company.rank < MAX_RANK;
  const [handbook, setHandbook] = useState(false);
  const [board, setBoard] = useState(false);
  return <div className="v4-screen v4-company">
    <button type="button" className="v6-handbook-row" onClick={() => setHandbook(true)}><span className="v6-label">Employee Handbook</span><b>How everything works · replay the orientation</b></button>
    {/* v0.8 rollout (docs/35): each department appears when it opens; one quiet chip names the next. */}
    <div className="v7-company-row">
      <Gate company={company} id="strategy_board"><StrategyBoardButton company={company} act={act} /></Gate>
      <Gate company={company} id="case_files"><CaseFilesButton company={company} act={act} /></Gate>
      <Gate company={company} id="buyout"><BuyoutButton company={company} act={act} onNotice={onNotice} /></Gate>
      <Gate company={company} id="directors"><button type="button" className="v6-handbook-row" onClick={() => setBoard(true)}><span className="v6-label">The Board of Directors</span><b>{(company.directors ?? []).length} of 6 Lords on the board</b></button></Gate>
    </div>
    <LockedChip company={company} ids={COMPANY_FEATURES} />
    <Drawer open={board} onClose={() => setBoard(false)} title="Board of Directors" wide><DirectorsScreen company={company} act={act} /></Drawer>
    <HandbookDrawer open={handbook} onClose={() => setHandbook(false)} onReplayOrientation={() => { act(requestOrientation); setHandbook(false); }} />
    <SceneBanner id="bg_company" />
    <StaffCameo roles={['payroll']} staffKey="payroll" fallbackLine="Training invoices go through me. The first one’s on the house." className="compact" />
    <section className="v4-rank-card">
      <RankBadge rank={company.rank} />
      <div className="v4-rank-copy">
        <small>Rank {company.rank}</small>
        <h2>{rankTitle(company.rank)}</h2>
        <div className="v4-meter" aria-label={`${done} of ${CORES.length * 10} training levels this rank`}><i style={{ width: `${(done / (CORES.length * 10)) * 100}%` }} /></div>
        {/* v0.8 WP-14: say which count this is (this rank's 10 levels per attribute), so it can't be read as an attribute level. */}
        <p>This rank: {done} of {CORES.length * 10} training levels (10 per attribute) · Review: {review} raids won {company.counters.raidsWon >= review ? '✓' : `(${company.counters.raidsWon} so far)`}</p>
      </div>
      <button type="button" className={`v4-primary ${ready ? 'v4-glow' : ''}`} disabled={!ready} onClick={() => act(promote, 'rankup')}>
        {company.rank >= MAX_RANK ? 'Top of the ladder' : ready ? `Promote to ${rankTitle(company.rank + 1)}` : 'Promotion'}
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
            {!atCap && (() => { const max = maxCost(company, core); return <button type="button" className="v4-buy-max" disabled={max.levels === 0} aria-label={`Buy ${max.levels} levels for ${max.gold} gold`} onClick={() => act(c => buyMax(c, core), 'coin')}>Max{max.levels > 0 && <> +{max.levels} · <UiIcon name="gold" />{abbreviate(max.gold)}</>}</button>; })()}
          </div>
        </li>;
      })}
    </ul>

    <h3 className="v4-section-title">Soul fine-tuning <small>permanent, one stat at a time</small></h3>
    {company.rank < UNLOCKS.soulTuning ? <p className="v4-locked"><UiIcon name="lock" /> Unlocks at {rankTitle(UNLOCKS.soulTuning)} (rank {UNLOCKS.soulTuning}). Souls you collect now are saved.</p> :
      <ul className="v4-soul-list">
        {SUBS.map(sub => {
          const level = company.soulLevels[sub];
          const cost = soulCost(level + 1);
          const per = SOUL_EFFECT[sub];
          const cap = soulCap(sub);
          const capped = cap !== null && level >= cap;
          return <li key={sub}>
            <span>{STAT_NAMES[sub]} <small>Lv {level}{cap !== null ? `/${cap}` : ''} · +{per}{sub === 'crit' || sub === 'critdmg' || sub === 'dodge' ? '' : '%'} each</small></span>
            <button type="button" className="v4-buy small" disabled={capped || company.souls < cost} onClick={() => act(c => buySoulLevel(c, sub), 'heal')}>{capped ? 'Capped' : <><UiIcon name="soul" /> {abbreviate(cost)}</>}</button>
          </li>;
        })}
      </ul>}
  </div>;
}
