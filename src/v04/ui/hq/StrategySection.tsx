// The Boardroom's Strategy Board section (Redesign v2, Lane 4 prototype `boardroom`, states "strategy" and "tuning";
// S5 for R5). Board · Fine-Tuning as a switch. Board: the price rule as a number ladder (165 → 223 → 302 → 407 souls),
// four labelled branch tabs, each node's effect written out (owned, the next with "After", the rest), and the next node
// of the open branch as the one primary with its shortfall. Fine-Tuning: a compare card, each stat with what it adds and
// its own price, and one primary for the cheapest level. Presentation only: buyTalent and buySoulLevel.
import { useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { buySoulLevel, soulCap } from '../../engine/actions';
import { rankTitle } from '../../engine/content';
import { SOUL_EFFECT, UNLOCKS } from '../../engine/data';
import { soulCost } from '../../engine/economy';
import { BRANCHES, NODES_PER_BRANCH, buyTalent, talentCost, talentsOwned, type BranchId } from '../../engine/talents';
import { branchName, talentTitle } from '../../engine/text07';
import { SUBS, type SubId } from '../../engine/types';
import { isUnlocked } from '../../engine/unlocks';
import type { Act } from '../act';
import { branchIconUrl } from '../art05';
import { STAT_NAMES } from '../describe';
import { recommendNode } from '../StrategyBoard';
import { Preview } from '../Unlocks';
import { KitButton, LockChip, Num, PaperTabs } from '../kit';
import { lockText } from './locks';

const SHORT: Record<BranchId, string> = { operations: 'Ops', hr: 'HR', finance: 'Finance', rnd: 'R&D' };
/** The price rule as numbers: the next `n` node prices from now (every node raises the next by 35%). */
export const priceLadder = (c: CompanyState, n = 4) => Array.from({ length: n }, (_, k) => talentCost(talentsOwned(c) + k));
const statName = (sub: SubId) => STAT_NAMES[sub].charAt(0).toUpperCase() + STAT_NAMES[sub].slice(1);
const pctStat = (sub: SubId) => !(sub === 'crit' || sub === 'critdmg' || sub === 'dodge');
const soulsFor = (n: number) => `${Math.ceil(n).toLocaleString('en-US')} more soul${Math.ceil(n) === 1 ? '' : 's'}`;

type Tab = 'board' | 'tuning';

export function StrategySection({ company: c, act }: { company: CompanyState; act: Act }) {
  const lanes = isUnlocked(c, 'strategy_board'), tuningOpen = c.rank >= UNLOCKS.soulTuning;
  const [tab, setTab] = useState<Tab>(lanes || !tuningOpen ? 'board' : 'tuning');
  return <div className="br-strategy" data-strategy={tab}>
    <p className="br-sub">Spend souls on permanent company upgrades</p>
    <PaperTabs label="Strategy Board" value={tab} onChange={setTab} items={[
      { id: 'board', label: `Board ${talentsOwned(c)}/${BRANCHES.length * NODES_PER_BRANCH}` }, { id: 'tuning', label: 'Fine-Tuning' },
    ]} />
    {tab === 'board' ? <Board company={c} act={act} lanes={lanes} /> : <Tuning company={c} act={act} open={tuningOpen} />}
  </div>;
}

function Board({ company: c, act, lanes }: { company: CompanyState; act: Act; lanes: boolean }) {
  const pick = recommendNode(c);
  const [open, setOpen] = useState<BranchId>(pick?.branch ?? 'operations');
  if (!lanes) return <div className="br-shut"><p className="br-sub">Four branches of permanent upgrades: traps and rooms, the crew, money, and research.</p><LockChip what={`The four branches · ${lockText('strategy_board').toLowerCase()}`} /></div>;
  const ladder = priceLadder(c), cost = ladder[0]!;
  const b = BRANCHES.find(x => x.id === open)!, owned = c.talents?.[open] ?? 0, full = owned >= NODES_PER_BRANCH;
  const short = c.souls < cost;
  return <Preview company={c} id="strategy_board"><div className="br-board">
    <div className="br-next" data-price-ladder>
      <div className="br-next-head"><span>Next node, any branch</span></div>
      <p className="br-ladder">{ladder.map((p, i) => <span key={i}>{i ? <i aria-hidden="true">→</i> : null}<Num value={p} /></span>)}<small>souls</small></p>
      <p className="br-next-why">Every node raises the next price by 35%, so buy the branch that helps most first.</p>
    </div>
    <div className="br-branches" role="tablist" aria-label="Branches">{BRANCHES.map(x => {
      const have = c.talents?.[x.id] ?? 0, icon = branchIconUrl(x.id);
      return <button key={x.id} type="button" role="tab" aria-selected={x.id === open} className="br-branch ds-press" data-branch={x.id} onClick={() => setOpen(x.id)}>
        {icon && <img src={icon} alt="" aria-hidden="true" draggable={false} />}<b>{SHORT[x.id]}</b><small>{have}/{NODES_PER_BRANCH}</small></button>;
    })}</div>
    <div className="br-branch-head"><h3>{branchName(open)}</h3><small>{b.blurb}</small></div>
    <ol className="br-nodes" aria-label={branchName(open)}>{b.nodes.map((n, i) => {
      const state = i < owned ? 'owned' : i === owned ? 'next' : 'later';
      return <li key={i} className="br-node" data-state={state} data-node={`${open}:${i + 1}`} data-milestone={n.milestone || undefined}>
        <span className="br-node-mark" aria-hidden="true">{state === 'owned' ? '✓' : i + 1}</span>
        <span className="br-node-copy"><b>{talentTitle(open, i + 1)}</b><small>{state === 'next' ? `After: ${n.text}` : n.text}</small></span>
        <span className="br-node-end">{state === 'owned' ? 'Owned' : state === 'next' ? <><Num value={cost} /> souls</> : null}</span>
      </li>;
    })}</ol>
    <div className="br-dock">
      {full ? <p className="br-sub" data-branch-full>{branchName(open)} is complete: all {NODES_PER_BRANCH} approved.</p>
        : <KitButton variant="primary" wide data-approve={`${open}:${owned + 1}`} reason={short ? `Need ${soulsFor(cost - c.souls)}` : undefined}
            sub={<><Num value={cost} /> souls</>} onClick={() => act(x => buyTalent(x, open), 'level')}>Approve {talentTitle(open, owned + 1)}</KitButton>}
      {!full && short && <p className="br-short" data-short>Need {soulsFor(cost - c.souls)} · raids and supervisors pay souls</p>}
    </div>
  </div></Preview>;
}

function Tuning({ company: c, act, open }: { company: CompanyState; act: Act; open: boolean }) {
  if (!open) return <div className="br-shut"><p className="br-sub">One stat at a time, for the whole crew, for good.</p>
    <LockChip what={`Opens at ${rankTitle(UNLOCKS.soulTuning)} (rank ${UNLOCKS.soulTuning}) · souls you collect now are saved`} /></div>;
  const rows = SUBS.map(sub => {
    const level = c.soulLevels[sub], cap = soulCap(sub), capped = cap !== null && level >= cap;
    return { sub, level, cap, capped, price: soulCost(level + 1) };
  });
  const buyable = rows.filter(r => !r.capped);
  const cheapest = buyable.length ? buyable.reduce((a, r) => (r.price < a.price ? r : a)) : null;
  const nextNode = talentCost(talentsOwned(c));
  return <div className="br-tuning" data-fine-tuning>
    <div className="br-next" data-compare>
      <div className="br-next-head"><span>Compare</span></div>
      <p className="br-next-why">A Fine-Tuning level costs from {cheapest ? <Num value={cheapest.price} /> : '—'} souls, each stat on its own price. The next board node costs <Num value={nextNode} />.</p>
    </div>
    <ul className="br-tunes" aria-label="Fine-Tuning">{rows.map(r => <li key={r.sub} className="br-tune" data-sub={r.sub}>
      <span className="br-node-copy"><b>{statName(r.sub)} <i className="hq-lv">Lv {r.level}{r.cap !== null ? `/${r.cap}` : ''}</i></b>
        <small>+{SOUL_EFFECT[r.sub]}{pctStat(r.sub) ? '%' : ' point'} each · whole crew</small></span>
      <KitButton className="br-tune-buy" reason={r.capped ? 'At its cap' : c.souls < r.price ? `Need ${soulsFor(r.price - c.souls)}` : undefined}
        sub={r.capped ? 'capped' : <><Num value={r.price} /> souls</>} onClick={() => act(x => buySoulLevel(x, r.sub), 'heal')}>{r.capped ? 'Capped' : '+1 Lv'}</KitButton>
    </li>)}</ul>
    {cheapest && <div className="br-dock">
      <KitButton variant="primary" wide data-tune-cheapest reason={c.souls < cheapest.price ? `Need ${soulsFor(cheapest.price - c.souls)}` : undefined}
        sub={<>{statName(cheapest.sub)} · <Num value={cheapest.price} /> souls</>} onClick={() => act(x => buySoulLevel(x, cheapest.sub), 'heal')}>Fine-Tune</KitButton>
      {c.souls < cheapest.price && <p className="br-short">Need {soulsFor(cheapest.price - c.souls)} · raids pay souls</p>}
    </div>}
  </div>;
}
