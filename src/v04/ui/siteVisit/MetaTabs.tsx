// Competitor Analysis v2, phases P9 and P10 (docs/58 §9, §11.2, §12, §13.1): the department's other tabs. The
// Intelligence Division (a blueprint sheet in four columns; a node opens a sheet with one buy button), Market Research
// (the brief trays with progress bars; the weekly Industry Report), and the Hall of Records (a local binder: your best
// per rival, class and agent; no ranking, no upload). A tab bar moves between them and the Competitor Map. Copy is draft.
import { useState, Fragment } from 'react';
import type { CompanyState } from '../../engine/company';
import type { FieldReport, SiteVisitDept } from '../../engine/siteVisit';
import { VISIT } from '../../engine/siteVisitData';
import { DEPT_NAME } from '../../engine/siteVisitText';
import { CHAPTERS, RIVALS, rivalOf } from '../../engine/siteVisitRivals';
import {
  BRANCHES, BRANCH_IDS, BRIEFS, DIVISION_NODES, NODES_PER_BRANCH, TREE_COST, branchLevel, briefsAt, buyBlock, divisionPct, intelHeld, industrySpec, nextBriefIn, nodeById, nodesOwned,
  type Brief, type DivisionNode,
} from '../../engine/siteVisitMeta';
import { appearanceClass } from '../../engine/appearances';
import { classText } from '../../engine/content';
import { CLASS_IDS, type ClassId } from '../../engine/types';
import { IntelArt, RivalLogo, nodeUrl } from './visitArt';
import { Sheet, waitLabel } from './VisitSheets';
import { ShareCardButton } from './FieldReport';

export type DeskTab = 'map' | 'intel' | 'briefs' | 'records';
const TABS: { id: DeskTab; label: string }[] = [{ id: 'map', label: 'Map' }, { id: 'intel', label: 'Intel Division' }, { id: 'briefs', label: 'Briefs' }, { id: 'records', label: 'Records' }];
/** The department's tab bar (docs/58 §13.1): each tab 56 px tall; a dot on Briefs when one is ready to claim. */
export function DeskTabs({ tab, onTab, dot }: { tab: DeskTab; onTab: (t: DeskTab) => void; dot: boolean }) {
  return <nav className="sv-tabs" aria-label="Competitor Analysis">
    {TABS.map(t => <button key={t.id} type="button" className="sv-tab" aria-current={tab === t.id ? 'page' : undefined} data-tab={t.id} onClick={() => onTab(t.id)}>
      {t.label}{t.id === 'briefs' && dot ? <i className="sv-dot" aria-label=", a brief is ready to claim" /> : null}</button>)}
  </nav>;
}

// ---------------------------------------------------------------- the Intelligence Division (docs/58 §9.2)
type NodeState = 'owned' | 'next' | 'locked';
const stateOf = (d: SiteVisitDept | null, n: DivisionNode): NodeState => (branchLevel(d, n.branch) >= n.tier ? 'owned' : branchLevel(d, n.branch) === n.tier - 1 ? 'next' : 'locked');
export function IntelDivision({ company, dept, onBuy }: { company: CompanyState; dept: SiteVisitDept | null; onBuy: (id: string) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const held = intelHeld(dept), pct = divisionPct(dept), owned = nodesOwned(dept);
  const node = open ? nodeById(open) : null;
  const block = node ? buyBlock(company, node.id, Date.now()) : null;
  return <div className="sv-tabpage sv-blueprint" data-intel-division>
    <div className="sv-bp-head">
      <span className="sv-bp-intel" role="img" aria-label={`Intel held: ${held}`}><IntelArt size={30} /><b>{held}</b><small>Intel</small></span>
      <span className="sv-bp-meter"><small>Field power {pct}% of {15}%</small><span className="sv-progress" role="progressbar" aria-label="Field Operations stat bonus" aria-valuemin={0} aria-valuemax={15} aria-valuenow={pct}><i style={{ width: `${Math.max(4, (100 * pct) / 15)}%` }} /></span></span>
      <span className="sv-bp-count"><b>{owned}</b>/24<small>nodes</small></span>
    </div>
    <h2 className="ds-sr">The Intelligence Division</h2>{/* Q3 a11y (heading-order): the tab's heading, as Market Research and the Hall of Records have */}
    <div className="sv-bp-grid" role="group" aria-label="The Intelligence Division: four branches, each bought top to bottom">
      {BRANCH_IDS.map(b => <div key={b} className="sv-bp-col" data-branch={b}>
        <h3>{BRANCHES[b].name}</h3>
        {DIVISION_NODES.filter(n => n.branch === b).map(n => {
          const st = stateOf(dept, n), url = nodeUrl(n.id);
          // Q3 a11y (label-content-name-mismatch): the name is the visible "<name> <cost>" itself (no aria-label); the price
          // in words and the effect are the description
          return <Fragment key={n.id}><button type="button" className="sv-node" data-node={n.id} data-state={st} data-afford={st === 'next' && held >= n.cost ? '' : undefined}
            aria-describedby={`sv-node-fx-${n.id}`} onClick={() => setOpen(n.id)}>
            <span className="sv-node-art" aria-hidden="true">{url ? <img src={url} alt="" draggable={false} /> : <b>{n.tier}</b>}</span>
            <span className="sv-node-nm">{n.name}</span>{' '}
            <span className="sv-node-cost">{st === 'owned' ? 'Filed' : `${n.cost}`}</span>
          </button><span id={`sv-node-fx-${n.id}`} className="ds-sr">{st === 'owned' ? '' : `${n.cost} Intel. `}{n.effect}.{st === 'locked' ? ' Buy the node above first.' : ''}</span></Fragment>;
        })}
      </div>)}
    </div>
    <p className="sv-bp-foot">Intel makes agents go further, never makes the mode pay more gold than a raid. The whole tree is {TREE_COST} Intel; nothing here is sold.</p>
    {node && <Sheet label={`${node.name}: ${node.effect}`} data="node">
      <div className="sv-kick"><span>{BRANCHES[node.branch].name} &middot; node {node.tier} of {NODES_PER_BRANCH}</span></div>
      <div className="sv-node-big" aria-hidden="true">{nodeUrl(node.id) ? <img src={nodeUrl(node.id)} alt="" draggable={false} /> : null}</div>
      <h2>{node.name}</h2>
      <div className="sv-sheet-sub">{node.effect}. {BRANCHES[node.branch].line}.</div>
      {block && stateOf(dept, node) !== 'owned' && <p className="sv-fine" data-node-block>{block}</p>}
      <div className="sv-row">
        <button type="button" className="sv-btn" data-node-close onClick={() => setOpen(null)}>Back</button>
        {stateOf(dept, node) === 'owned' ? <button type="button" className="sv-btn" disabled>Filed</button>
          : <button type="button" className="sv-btn" data-primary data-buy-node={node.id} disabled={!!block} onClick={() => { onBuy(node.id); setOpen(null); }}>File it: {node.cost} Intel</button>}
      </div>
    </Sheet>}
  </div>;
}

// ---------------------------------------------------------------- Market Research (docs/58 §12)
export function briefTitle(b: Brief): string {
  switch (b.k) {
    case 'reach': return `Reach day ${b.n} at ${rivalOf(b.ch ?? 1).short}`;
    case 'dept': return `Hold ${b.n} ${DEPT_NAME[b.dept!]} skill levels in one visit`;
    case 'merger': return 'File a Merger in one visit';
    case 'elites': return `Beat ${b.n} elites in one visit`;
    case 'secret': return 'Open a secret room';
    case 'prize': return 'Win a Petty Cash prize';
    case 'set': return `Hold ${b.n} cards of one policy set`;
    case 'ceo': return 'Beat a CEO';
    case 'industry': { const s = industrySpec(b.week ?? 0); return `Industry Report, week ${b.week}: a ${classText(s.cls).name} at ${rivalOf(s.chapter).short}, reach day ${b.n}`; }
  }
}
export function MarketResearch({ company, dept, busy, onClaim, onIndustry }: { company: CompanyState; dept: SiteVisitDept | null; busy: string | null; onClaim: (u: number) => void; onIndustry: (u: number) => void }) {
  const now = Date.now();
  const t = briefsAt(company, dept, now);
  const next = nextBriefIn(t, now);
  const card = (b: Brief) => <li key={b.u} className="sv-brief" data-brief={b.k} data-done={b.done || undefined}>
    <span className="sv-brief-tx"><b>{briefTitle(b)}</b>
      <span className="sv-progress" role="progressbar" aria-label={`${briefTitle(b)}: ${b.p} of ${b.n}`} aria-valuemin={0} aria-valuemax={b.n} aria-valuenow={b.p}><i style={{ width: `${Math.max(4, (100 * b.p) / b.n)}%` }} /></span>
      <small>{b.p}/{b.n} &middot; +{b.intel} Intel{b.k === 'industry' ? ' and an Album polaroid' : ''}</small></span>
    {b.done ? <button type="button" className="sv-btn" data-primary data-claim={b.u} onClick={() => onClaim(b.u)}>Claim</button>
      : b.k === 'industry' ? <button type="button" className="sv-btn" data-industry={b.u} disabled={!!busy} onClick={() => onIndustry(b.u)}>Start</button> : null}
  </li>;
  return <div className="sv-tabpage" data-market-research>
    <h2 className="sv-tabh">Market Research</h2>
    <p className="sv-tabsub">Small targets for any visit. Briefs never expire: a full tray simply waits, so nothing is missed.</p>
    <h3 className="sv-h3">Daily briefs <small>{t.daily.length}/{BRIEFS.dailyHold}</small></h3>
    <ul className="sv-briefs">{t.daily.map(card)}
      {Array.from({ length: BRIEFS.dailyHold - t.daily.length }, (_, i) => <li key={`e${i}`} className="sv-brief" data-empty><span className="sv-brief-tx"><small>{i === 0 && next !== null ? `The next brief arrives in ${waitLabel(next)}.` : 'An empty slot.'}</small></span></li>)}
    </ul>
    {t.daily.length >= BRIEFS.dailyHold && <p className="sv-fine" data-tray-full>The tray is full. New briefs wait until you file one.</p>}
    <h3 className="sv-h3">The Industry Report <small>{t.weekly.length}/{BRIEFS.weeklyHold}</small></h3>
    <ul className="sv-briefs">{t.weekly.map(card)}{!t.weekly.length && <li className="sv-brief" data-empty><span className="sv-brief-tx"><small>A new Industry Report arrives on Monday.</small></span></li>}</ul>
    {busy && <p className="sv-fine">{busy}</p>}
    <p className="sv-fine">The Industry Report is the same agent, rival and days for everyone, with no meta. There is no leaderboard: compare share cards with a friend if you like.</p>
  </div>;
}

// ---------------------------------------------------------------- the Hall of Records (docs/58 §11.2)
export function hallOf(dept: SiteVisitDept | null) {
  const best = Object.values(dept?.best ?? {});
  const ever = Math.max(0, ...best);
  const byClass: Partial<Record<ClassId, number>> = {};
  for (const [card, rec] of Object.entries(dept?.agents ?? {})) { const cls = appearanceClass(card); if (cls && rec.best) byClass[cls] = Math.max(byClass[cls] ?? 0, rec.best); }
  const agents = (dept?.roster ?? []).map(a => ({ name: a.name, cls: a.cls, best: dept?.agents[a.card]?.best ?? 0 })).filter(a => a.best).sort((a, b) => b.best - a.best).slice(0, 8);
  return { ever, overtime: Math.max(0, ever - VISIT.days), byClass, agents };
}
export function HallOfRecords({ dept, last }: { dept: SiteVisitDept | null; last?: FieldReport }) {
  const h = hallOf(dept);
  return <div className="sv-tabpage sv-binder" data-hall-of-records>
    <h2 className="sv-tabh">Hall of Records</h2>
    <p className="sv-tabsub">Local only: your own bests, nobody else&rsquo;s. No ranking, no upload.</p>
    <div className="sv-hall-big">
      <span><b>{h.ever || '\u2013'}</b><small>Your best day</small></span>
      <span><b>{h.overtime || '\u2013'}</b><small>Longest Overtime (days)</small></span>
      <span><b>{dept?.polaroids ?? 0}</b><small>Album polaroids</small></span>
    </div>
    <h3 className="sv-h3">By rival</h3>
    <ul className="sv-list sv-hall-list">{RIVALS.slice(0, CHAPTERS).map(r => {
      const best = dept?.best[String(r.chapter)] ?? 0, terms = dept?.hall?.terms?.[String(r.chapter)] ?? 0;
      return <li key={r.id} data-hall-rival={r.chapter}><RivalLogo rival={r} size={30} /><span>{r.name}<small>{terms ? `Contract Terms on a CEO win: ${'\u2605'.repeat(terms)} (${terms})` : r.chapter <= (dept?.chapters ?? 1) ? 'No Contract Terms filed yet' : 'Not visited yet'}</small></span><span className="sv-v">{best ? `Day ${best}` : '\u2013'}</span></li>;
    })}</ul>
    <h3 className="sv-h3">By class</h3>
    <ul className="sv-chips sv-hall-classes">{CLASS_IDS.map(c => <li key={c} className="sv-chip" data-hall-class={c}>{classText(c).name} {h.byClass[c] ? `\u00b7 day ${h.byClass[c]}` : '\u00b7 \u2013'}</li>)}</ul>
    {h.agents.length > 0 && <><h3 className="sv-h3">By agent</h3>
      <ul className="sv-list sv-hall-list">{h.agents.map(a => <li key={a.name}><span>{a.name}<small>{classText(a.cls).name}</small></span><span className="sv-v">Day {a.best}</span></li>)}</ul></>}
    {last && <div className="sv-row"><ShareCardButton r={last} label="Share the last visit" /></div>}
  </div>;
}
