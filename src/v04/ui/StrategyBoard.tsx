import { useState } from 'react';
import type { CompanyState } from '../engine/company';
import { abbreviate } from '../engine/format';
import { BRANCHES, NODES_PER_BRANCH, buyTalent, nextTalentCost, talentsOwned, type Branch } from '../engine/talents';
import { branchBlurb, branchName, talentFlavor, talentTitle } from '../engine/text07'; // v0.7 art plumbing: talents.json names
import { branchIconUrl, companyArtUrl, talentIconUrl } from './art05'; // art wire: Strategy Board node icons
import { Drawer } from './paper';
import type { Act } from './act';
import './v07.css';

const Soul = () => <i className="v7-glyph v7-soul" aria-hidden="true" />;

/**
 * v0.7 Strategy Board (design §8): four lanes of ten nodes. Each lane shows what you own, the next node with its
 * souls price, and the nodes still locked behind it. The price grows with every node on the whole board.
 */
export function StrategyBoard({ company, act }: { company: CompanyState; act: Act }) {
  const cost = nextTalentCost(company);
  const art = companyArtUrl('strategy_bg');
  return <div className={`v7-board ${art ? 'v8-board-art' : ''}`} style={art ? { ['--board-art' as string]: `url("${art}")` } : undefined}>
    <div className="v7-board-head">
      <span><Soul /> <b className="v6-num">{abbreviate(company.souls)}</b> souls · {talentsOwned(company)}/{BRANCHES.length * NODES_PER_BRANCH} nodes</span>
      <span className="v7-dim">Next node: {abbreviate(cost)} souls. Every node bought raises the price of all the others.</span>
    </div>
    <div className="v7-lanes">{BRANCHES.map(b => <Lane key={b.id} branch={b} company={company} act={act} cost={cost} />)}</div>
  </div>;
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
export function StrategyBoardButton({ company, act }: { company: CompanyState; act: Act }) {
  const [open, setOpen] = useState(false);
  const cost = nextTalentCost(company);
  const affordable = company.souls >= cost && talentsOwned(company) < BRANCHES.length * NODES_PER_BRANCH;
  return <>
    <button type="button" className="v7-entry" aria-haspopup="dialog" onClick={() => setOpen(true)}>
      <b>Strategy Board</b>
      <small>{talentsOwned(company)}/{BRANCHES.length * NODES_PER_BRANCH} nodes approved · next {abbreviate(cost)} souls</small>
      {affordable ? <span className="v7-badge">Ready</span> : <span className="v7-badge quiet">Board</span>}
    </button>
    <Drawer open={open} onClose={() => setOpen(false)} title="Strategy Board" wide>
      <StrategyBoard company={company} act={act} />
    </Drawer>
  </>;
}
