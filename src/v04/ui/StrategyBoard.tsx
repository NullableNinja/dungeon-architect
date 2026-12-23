import { useState } from 'react';
import type { CompanyState } from '../engine/company';
import { abbreviate } from '../engine/format';
import { BRANCHES, NODES_PER_BRANCH, buyTalent, nextTalentCost, talentsOwned, type Branch } from '../engine/talents';
import { branchBlurb, branchName, talentFlavor, talentTitle } from '../engine/text07'; // v0.7 art plumbing: talents.json names
import { branchIconUrl, companyArtUrl, talentIconUrl } from './art05'; // art wire: Strategy Board node icons
import { Drawer } from './paper';
import type { Act } from './act';
import { buySoulLevel, soulCap } from '../engine/actions';
import { rankTitle } from '../engine/content';
import { soulCost } from '../engine/economy';
import { SOUL_EFFECT, UNLOCKS } from '../engine/data';
import { SUBS } from '../engine/types';
import { isUnlocked, opensAtLabel } from '../engine/unlocks';
import { STAT_NAMES } from './describe';
import { UiIcon } from './art';
import './v07.css';
import { Preview } from './Unlocks'; // v0.9.2 R-051

const Soul = () => <i className="v7-glyph v7-soul" aria-hidden="true" />;

/**
 * v0.7 Strategy Board (design §8): four lanes of ten nodes. Each lane shows what you own, the next node with its
 * souls price, and the nodes still locked behind it. The price grows with every node on the whole board.
 */
export function StrategyBoard({ company, act }: { company: CompanyState; act: Act }) {
  const cost = nextTalentCost(company);
  const art = companyArtUrl('strategy_bg');
  // v0.9 C-1 (docs/38): Soul Fine-Tuning is the board's bottom row. It opens at rank 2, which can come before the
  // Dungeon 3 clear that opens the four lanes, so the board can open with only that row.
  const lanes = isUnlocked(company, 'strategy_board');
  return <div className={`v7-board ${art ? 'v8-board-art' : ''}`} style={art ? { ['--board-art' as string]: `url("${art}")` } : undefined}>
    {lanes ? <>
      <div className="v7-board-head">
        <span><Soul /> <b className="v6-num">{abbreviate(company.souls)}</b> souls · {talentsOwned(company)}/{BRANCHES.length * NODES_PER_BRANCH} nodes</span>
        <span className="v7-dim">Next node: {abbreviate(cost)} souls. Every node bought raises the price of all the others. Fine-Tuning is the bottom row.</span>
      </div>
      <Preview company={company} id="strategy_board"><div className="v7-lanes">{BRANCHES.map(b => <Lane key={b.id} branch={b} company={company} act={act} cost={cost} />)}</div></Preview>{/* v0.9.2 R-051 */}
    </> : <p className="v8u-chip" data-locked="strategy_board"><span className="v8u-chip-name">The four lanes</span><span className="v8u-chip-when">{opensAtLabel('strategy_board')}</span></p>}
    <FineTuningRow company={company} act={act} />
  </div>;
}

const pctStat = (sub: string) => !(sub === 'crit' || sub === 'critdmg' || sub === 'dodge');
/**
 * v0.9 C-1: the Fine-Tuning row (was the Company tab's "Soul fine-tuning" list). Same engine action, prices, bonuses
 * and caps; unlimited levels except the capped crit and dodge. Saves need nothing: `soulLevels` is read as before.
 */
export function FineTuningRow({ company, act }: { company: CompanyState; act: Act }) {
  const open = company.rank >= UNLOCKS.soulTuning;
  return <section className="v9-tuning" data-fine-tuning aria-label="Fine-Tuning">
    <h3>Fine-Tuning <small>permanent, one stat at a time, for the whole crew</small></h3>
    {!open ? <p className="v4-locked"><UiIcon name="lock" /> Opens at {rankTitle(UNLOCKS.soulTuning)} (rank {UNLOCKS.soulTuning}). Souls you collect now are saved.</p> :
      <ul className="v4-soul-list">
        {SUBS.map(sub => {
          const level = company.soulLevels[sub];
          const price = soulCost(level + 1);
          const cap = soulCap(sub);
          const capped = cap !== null && level >= cap;
          return <li key={sub} data-sub={sub}>
            <span>{STAT_NAMES[sub]} <small>Lv {level}{cap !== null ? `/${cap}` : ''} · +{SOUL_EFFECT[sub]}{pctStat(sub) ? '%' : ''} each</small></span>
            <button type="button" className="v4-buy small" disabled={capped || company.souls < price} onClick={() => act(c => buySoulLevel(c, sub), 'heal')}>{capped ? 'Capped' : <><UiIcon name="soul" /> {abbreviate(price)}</>}</button>
          </li>;
        })}
      </ul>}
  </section>;
}

function Lane({ branch, company, act, cost }: { branch: Branch; company: CompanyState; act: Act; cost: number }) {
  const owned = company.talents?.[branch.id] ?? 0;
  return <section className="v7-lane" data-branch={branch.id} aria-label={branchName(branch.id)}>
    <h3>{branchIconUrl(branch.id) && <img className="v8-branch-icon" src={branchIconUrl(branch.id)} alt="" aria-hidden="true" draggable={false} />}{branchName(branch.id)}</h3>
    <small>{branchBlurb(branch.id)} {owned}/{NODES_PER_BRANCH}</small>
    <ol className="v7-nodes">
      {branch.nodes.map((node, i) => {
        const state = i < owned ? 'owned' : i === owned ? 'next' : 'locked';
        return <li key={i} className="v7-node" data-state={state} data-milestone={!!node.milestone}>
          {talentIconUrl(branch.id, i + 1) ? <img className="v8-node-icon" src={talentIconUrl(branch.id, i + 1)} alt="" aria-hidden="true" draggable={false} loading="lazy" data-node={i + 1} /> : <span>{i + 1}</span>}
          <b>{talentTitle(branch.id, i + 1)}</b>
          <small>{node.text}</small>
          {talentFlavor(branch.id, i + 1) && <em className="v8-node-flavor">{talentFlavor(branch.id, i + 1)}</em>}
          {state === 'next' && <button type="button" className="v7-btn" disabled={company.souls < cost} onClick={() => act(c => buyTalent(c, branch.id), 'level')}>
            Approve <Soul /> {abbreviate(cost)}</button>}
        </li>;
      })}
    </ol>
  </section>;
}

/** Company-tab entry: node count and the board in a wide drawer. */
export function StrategyBoardButton({ company, act, defaultOpen = false, onClosed }: { company: CompanyState; act: Act; /** v0.10 navigation: opened by a link (HQ). */ defaultOpen?: boolean; onClosed?: () => void }) {
  const [open, setOpen] = useState(defaultOpen);
  const cost = nextTalentCost(company);
  const lanes = isUnlocked(company, 'strategy_board');
  const affordable = lanes && company.souls >= cost && talentsOwned(company) < BRANCHES.length * NODES_PER_BRANCH;
  return <>
    <button type="button" className="v7-entry" data-spot="strategy-board" aria-haspopup="dialog" onClick={() => setOpen(true)}>
      <b>Strategy Board</b>
      <small>{lanes ? `${talentsOwned(company)}/${BRANCHES.length * NODES_PER_BRANCH} nodes approved · next ${abbreviate(cost)} souls · Fine-Tuning` : `Fine-Tuning open · the lanes open after Dungeon 3`}</small>
      {affordable ? <span className="v7-badge">Ready</span> : <span className="v7-badge quiet">Board</span>}
    </button>
    <Drawer open={open} onClose={() => { setOpen(false); onClosed?.(); }} title="Strategy Board" wide>
      <StrategyBoard company={company} act={act} />
    </Drawer>
  </>;
}

/** v0.9 C-1: the Company tab shows the board once its lanes open, or once Fine-Tuning opens (rank 2), whichever is first. */
export const strategyBoardVisible = (c: CompanyState) => isUnlocked(c, 'strategy_board') || c.rank >= UNLOCKS.soulTuning;
