import { useState } from 'react';
import type { CompanyState } from '../engine/company';
import { abbreviate } from '../engine/format';
import { BRANCHES, NODES_PER_BRANCH, buyTalent, nextTalentCost, talentsOwned, type Branch, type BranchId } from '../engine/talents';
import { bulkPlan, runPlan, type BulkStep } from '../engine/empireBulk';
import { BulkControl, useBulkMode } from './empire/BulkControl';
import './empire/empire.css';
import { branchName, talentFlavor, talentTitle } from '../engine/text07'; // v0.7 art plumbing: talents.json names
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
 * Package C step 3 (docs/proposals/pkg-C §9, prototype 07): the Strategy Board as one 4 × 10 grid. Branches are
 * columns, nodes 48 px tiles with their talent art (owned teal, the next in each branch gold and breathing, locked
 * greyed, milestones starred). A tap opens the node's sheet (now → after, Approve, "Approve the next N" with the bulk
 * chip, or what it needs first). The dock keeps the price rule in view and recommends one node. Fine-Tuning stays
 * the bottom row (doc 38 C-1). Pure presentation over talents.ts (`buyTalent` N times); was four lanes of cards over 6+ pages (C-22).
 */
export function StrategyBoard({ company, act }: { company: CompanyState; act: Act }) {
  const cost = nextTalentCost(company);
  const art = companyArtUrl('strategy_bg');
  // v0.9 C-1 (docs/38): Soul Fine-Tuning opens at rank 2, which can come before the Dungeon 3 clear that opens the
  // four branches, so the board can open with only Fine-Tuning.
  const lanes = isUnlocked(company, 'strategy_board');
  const [sheet, setSheet] = useState<{ branch: BranchId; i: number } | null>(null);
  const pick = recommendNode(company);
  return <div className={`v7-board em-room ${art ? 'v8-board-art' : ''}`} style={art ? { ['--board-art' as string]: `url("${art}")` } : undefined}>
    {lanes ? <>
      <Preview company={company} id="strategy_board"><div className="em-grid v7-lanes-grid">{BRANCHES.map(b => <Column key={b.id} branch={b} company={company} onOpen={i => setSheet({ branch: b.id, i })} />)}</div></Preview>{/* v0.9.2 R-051 */}
      <div className="em-dock">
        <p className="em-note"><Soul /> <b className="v6-num">{abbreviate(company.souls)}</b> souls · next node {abbreviate(cost)} · every node bought raises the price of all the others</p>
        {pick && <button type="button" className="em-primary" disabled={company.souls < cost} onClick={() => act(c => buyTalent(c, pick.branch), 'level')}>
          Approve {branchShort(pick.branch)} {pick.i + 1}{BRANCHES.find(b => b.id === pick.branch)!.nodes[pick.i]!.milestone ? ' · milestone' : ''}<small><Soul /> {abbreviate(cost)} · {talentTitle(pick.branch, pick.i + 1)}</small></button>}
      </div>
    </> : <p className="v8u-chip" data-locked="strategy_board"><span className="v8u-chip-name">The four branches</span><span className="v8u-chip-when">{opensAtLabel('strategy_board')}</span></p>}
    {/* v0.9 C-1 (docs/38): Fine-Tuning stays the board's bottom row (the proposal's second tab would hide it). */}
    <FineTuningRow company={company} act={act} />
    <Drawer open={!!sheet} onClose={() => setSheet(null)} title={sheet ? `${branchName(sheet.branch)} ${sheet.i + 1}` : 'Node'}>
      {sheet && <NodeSheet company={company} act={act} branch={sheet.branch} i={sheet.i} onDone={() => setSheet(null)} />}
    </Drawer>
  </div>;
}

const branchShort = (b: BranchId) => ({ operations: 'Ops', hr: 'HR', finance: 'Finance', rnd: 'R&D' })[b];
/** The one node the dock recommends: the closest milestone in any branch, else the next node of the emptiest branch. */
export function recommendNode(c: CompanyState): { branch: BranchId; i: number } | null {
  let best: { branch: BranchId; i: number; away: number } | null = null;
  for (const b of BRANCHES) {
    const owned = c.talents?.[b.id] ?? 0;
    if (owned >= NODES_PER_BRANCH) continue;
    const m = b.nodes.findIndex((n, i) => i >= owned && n.milestone);
    const away = m >= 0 ? m - owned : 99;
    if (!best || away < best.away || (away === best.away && owned < (c.talents?.[best.branch] ?? 0))) best = { branch: b.id, i: owned, away };
  }
  return best ? { branch: best.branch, i: best.i } : null;
}
/** One node of a branch as a bulk step (souls; null once the branch is full). */
const nodeStep = (branch: BranchId): BulkStep => c => ((c.talents?.[branch] ?? 0) >= NODES_PER_BRANCH ? null : { cost: nextTalentCost(c), next: buyTalent(c, branch) });

function Column({ branch, company, onOpen }: { branch: Branch; company: CompanyState; onOpen: (i: number) => void }) {
  const owned = company.talents?.[branch.id] ?? 0;
  return <ol className="em-col" data-lane={branch.id} aria-label={branchName(branch.id)}>
    <h3 title={branchName(branch.id)}><span>{branchShort(branch.id)} {owned}/{NODES_PER_BRANCH}</span><span className="a11y-sr">{branchName(branch.id)}</span></h3>
    {branch.nodes.map((node, i) => {
      const state = i < owned ? 'owned' : i === owned ? 'next' : 'locked';
      return <li key={i}><button type="button" className="em-node" data-node={i + 1} data-state={state} data-milestone={!!node.milestone}
        aria-label={`${branchName(branch.id)} node ${i + 1} (${state === 'owned' ? 'approved' : state})`} title={`${talentTitle(branch.id, i + 1)}: ${node.text}`} onClick={() => onOpen(i)}>
        {talentIconUrl(branch.id, i + 1) ? <img src={talentIconUrl(branch.id, i + 1)} alt="" aria-hidden="true" draggable={false} loading="lazy" /> : <span>{i + 1}</span>}
      </button></li>;
    })}
  </ol>;
}

function NodeSheet({ company, act, branch, i, onDone }: { company: CompanyState; act: Act; branch: BranchId; i: number; onDone: () => void }) {
  const [mode, setMode] = useBulkMode('strategy', 'x1');
  const b = BRANCHES.find(x => x.id === branch)!;
  const owned = company.talents?.[branch] ?? 0, node = b.nodes[i]!;
  const state = i < owned ? 'owned' : i === owned ? 'next' : 'locked';
  const plan = bulkPlan(company, nodeStep(branch), mode, Math.max(1, i - owned + 1), 'souls');
  return <div className="em-sheet" data-node-sheet={`${branch}:${i + 1}`}>
    <p>{branchIconUrl(branch) && <img className="v8-branch-icon" src={branchIconUrl(branch)} alt="" aria-hidden="true" draggable={false} style={{ width: 24, height: 24, verticalAlign: 'middle', marginRight: 6 }} />}<b>{talentTitle(branch, i + 1)}</b>{node.milestone ? ' · milestone' : ''}</p>
    {talentFlavor(branch, i + 1) && <p className="em-note"><em>{talentFlavor(branch, i + 1)}</em></p>}
    <dl>
      <dt>Now</dt><dd>{owned ? b.nodes[owned - 1]!.text : 'nothing yet'}</dd>
      <dt>{state === 'owned' ? 'Approved' : 'After'}</dt><dd>{node.text}</dd>
    </dl>
    {state === 'owned' ? <p className="em-note">Approved.</p> : <>
      {state === 'locked' && <p className="em-why">Needs {talentTitle(branch, owned + 1)} ({branchName(branch)} {owned + 1}) first. "Next" approves up to here.</p>}
      <div className="em-dock-row"><BulkControl mode={mode} setMode={setMode} nextLabel="Next to here" /></div>
      <button type="button" className="em-primary" disabled={!plan.affordable} onClick={() => { act(c => runPlan(c, nodeStep(branch), plan.count, 'souls'), 'level'); onDone(); }}>
        {plan.count === 1 ? `Approve ${talentTitle(branch, owned + 1)}` : `Approve the next ${plan.count} in ${branchName(branch)}`}<small><Soul /> {abbreviate(plan.cost)}{plan.affordable ? '' : ` · you have ${abbreviate(company.souls)}`}</small></button>
      <p className="em-note">Every node bought raises the price of all the others, so the total grows node by node.</p>
    </>}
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
