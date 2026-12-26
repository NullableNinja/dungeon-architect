// Branch Offices, a room of its own (S5 for R5; Tommy, 2026-12-26: "That should be its own damn menu, dude"). Its own
// title bar and Back (the shell's), opened from HQ's first card, the Town's Branch Offices place and any NavTarget
// { room: 'branches' }. Lane 4 `branch-offices` layout, with Tommy's three rules:
//  - the takings at the top with ONE red primary, "Level up best · N gold": the best value first with no payback gate,
//    so it never greys out while anything is affordable; when nothing is, it says when ("in 4 min at 84K/h");
//  - every row buys Max affordable by default (×1 on the switch); a row that can't afford a level says when it can;
//  - collecting stays in the HQ in-tray and on HQ's Branch Offices card.
// Presentation only: every buy is the engine's hireManager / levelBranch / promoteBranch / levelAll.
import { useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { themeText } from '../../engine/content05';
import { dungeonName, offlineCapHours } from '../../engine/data05';
import { branchRows, levelAll, levelAllPlan, totalTakings, type BranchRow } from '../../engine/branches';
import { EMPIRE_RULES } from '../../engine/branchRules';
import { abbreviate } from '../../engine/format';
import type { BulkMode } from '../../engine/empireBulk';
import type { Act } from '../act';
import { boardBackgroundUrl, supervisorPortraitUrl } from '../art05';
import { Drawer } from '../paper';
import { BranchSheet, RowBuy } from '../empire/BranchOffices';
import { useBulkMode } from '../empire/BulkControl';
import { Chip, ChipRow, KitButton, Num, SoftWallLine } from '../kit';
import { softWall } from '../../engine/progression'; // E1b: the price wall under a branch's level button
import { etaText } from './eta';
import './boardroom.css';

const perHour = (x: number) => `${abbreviate(x)}/h`;
type Filter = 'all' | 'affordable' | 'none';
const FOLD = 8;
/** "Level up best": the best value first, with no payback window (Tommy: the big button always does something). */
export const ANY_WINDOW = Infinity;

/** What Level up best buys, in words: "+9 Lv, 3 hires · +401.8K/h". */
export function levelAllLine(p: ReturnType<typeof levelAllPlan>): string {
  const parts = [p.levels ? `+${p.levels} Lv` : '', p.hires ? `${p.hires} hire${p.hires === 1 ? '' : 's'}` : '', p.promotions ? `${p.promotions} promo${p.promotions === 1 ? '' : 's'}` : ''].filter(Boolean).join(', ');
  return [parts, `+${abbreviate(p.gain)}/h`].filter(Boolean).join(' · ');
}
/** The cheapest single thing a branch could buy next (a hire, a level or a promotion), for "when can I". */
const cheapestNext = (rows: readonly BranchRow[], one: readonly BranchRow[]) => {
  const prices = rows.map((r, i) => r.state === 'unsupervised' ? r.hire!.cost : r.promote ? r.promote.cost : r.state === 'supervised' ? one[i]?.plan?.cost ?? Infinity : Infinity).filter(Number.isFinite);
  return prices.length ? Math.min(...prices) : null;
};
const affordable = (c: CompanyState, r: BranchRow) =>
  r.state === 'unsupervised' ? c.gold >= r.hire!.cost : r.state === 'interim' ? true : r.promote ? c.gold >= r.promote.cost : !!r.plan?.count && !!r.plan?.affordable;

export function BranchOfficesRoom({ company: c, act, now = Date.now }: { company: CompanyState; act: Act; now?: () => number }) {
  const [mode, setMode] = useBulkMode('branches-room', 'max');
  const [filter, setFilter] = useState<Filter>('all');
  const [more, setMore] = useState(false);
  const [ladder, setLadder] = useState(false);
  const [sheet, setSheet] = useState<number | null>(null);
  const t = now();
  const buyMode: BulkMode = mode === 'x1' ? 'x1' : 'max';
  const rows = branchRows(c, buyMode, t), one = buyMode === 'x1' ? rows : branchRows(c, 'x1', t);
  const total = totalTakings(c), plan = levelAllPlan(c, ANY_WINDOW, t);
  const supervised = rows.filter(r => r.state !== 'unsupervised').length, without = rows.length - supervised;
  const bank = EMPIRE_RULES.branches ? `${Math.round(EMPIRE_RULES.trayHours * 60)} min` : `${offlineCapHours(c.rank)} h`;
  const shown = rows.filter(r => filter === 'all' || (filter === 'none' ? r.state === 'unsupervised' : affordable(c, r)));
  const visible = more ? shown : shown.slice(0, FOLD);
  const earning = rows.filter(r => r.rate > 0), bars = ladder ? earning : earning.slice(-4);
  const top = Math.max(1, ...earning.map(r => r.rate));
  const open = rows.find(r => r.n === sheet);
  const name = (r: BranchRow) => dungeonName(r.n, themeText(r.d.theme).name);
  const next = cheapestNext(rows, one), wait = next !== null ? etaText(c, next) : null;
  return <section className="bo-room" aria-label="Branch Offices" data-branch-offices>
    <p className="br-sub">Supervisors earn gold in your cleared dungeons</p>
    {!rows.length ? <p className="br-sub" data-empty>Clear a dungeon to open your first Branch Office. Its supervisor keeps earning while you raid.</p> : <>
      <div className="br-next bo-sum" data-summary>
        <small className="bo-kicker">Takings, every branch</small>
        <b className="bo-total">{perHour(total)}</b>
        <small>gold from {supervised} supervisor{supervised === 1 ? '' : 's'} · banks up to {bank} away</small>
        {without > 0 && <button type="button" className="bo-without ds-press" data-without={without} onClick={() => { setFilter('none'); setMore(true); }}>{without} without</button>}
        <div className="bo-primary">
          <KitButton variant="primary" wide data-level-best reason={plan.buys.length ? undefined : wait ? `Next level ${wait}` : plan.reason ?? 'Nothing to buy'}
            sub={plan.buys.length ? levelAllLine(plan) : wait ? `Next level ${wait}` : plan.reason ?? 'Nothing to buy'}
            onClick={() => act(x => levelAll(x, ANY_WINDOW, now()), 'rankup')}>{plan.buys.length ? <>Level up best · <Num value={plan.cost} /> gold</> : 'Level up best'}</KitButton>
        </div>
      </div>
      {earning.length > 1 && <div className="bo-ladder" data-income-ladder>
        <div className="br-branch-head"><h3>Income by dungeon</h3>{earning.length > 4 && <button type="button" className="bo-link ds-press" onClick={() => setLadder(l => !l)}>{ladder ? 'Last 4' : `All ${earning.length} ›`}</button>}</div>
        <ul>{bars.map(r => <li key={r.n}><span>D{r.n}</span>
          <i className="bo-bar" aria-hidden="true"><i style={{ width: `${Math.max(4, (Math.log10(1 + r.rate) / Math.log10(1 + top)) * 100)}%` }} /></i><b>{perHour(r.rate)}</b></li>)}</ul>
      </div>}
      <div className="bo-tools">
        <ChipRow label="Show">{([['all', `All ${rows.length}`], ['affordable', 'Affordable'], ['none', `No supervisor ${without}`]] as const).map(([f, l]) =>
          <Chip key={f} pressed={filter === f} onClick={() => { setFilter(f); setMore(false); }}>{l}</Chip>)}</ChipRow>
        <ChipRow label="Each Buy buys">{([['max', 'Max affordable'], ['x1', '×1']] as const).map(([m, l]) =>
          <Chip key={m} pressed={buyMode === m} onClick={() => setMode(m)}>{l}</Chip>)}</ChipRow>
      </div>
      {shown.length ? <ul className="bo-rows" aria-label="Branches">{visible.map(r => {
        const art = (r.state !== 'unsupervised' ? supervisorPortraitUrl(r.d.theme) : undefined) ?? boardBackgroundUrl(r.d.theme);
        const toward = r.state === 'supervised' ? Math.min(1, Math.max(0, (r.level - r.milestone.last) / Math.max(1, r.milestone.at - r.milestone.last))) : 0;
        const single = one.find(x => x.n === r.n);
        // Max affordable can't buy even one level: show the price of one and when it will be affordable
        const stuck = r.state === 'supervised' && !r.promote && buyMode === 'max' && !r.plan?.count && !!single?.plan?.count;
        const rowWait = stuck ? etaText(c, single!.plan!.cost) : r.state === 'unsupervised' ? etaText(c, r.hire!.cost) : null;
        return <li key={r.n} className="bo-row" data-branch={r.n} data-state={r.state}>
          <button type="button" className="bo-art ds-press" aria-label={`D${r.n} ${name(r)}: details`} onClick={() => setSheet(r.n)}>{art && <img src={art} alt="" draggable={false} loading="lazy" />}</button>
          <span className="bo-copy"><b>D{r.n} {name(r)}</b>
            {r.state === 'supervised' && <i className="hq-lv">Lv {r.level}</i>}
            <small>{r.state === 'supervised' ? `${perHour(r.rate)} gold · ×${r.milestone.mult} at Lv ${r.milestone.at}` : r.state === 'interim' ? `Interim (25%) · ${perHour(r.rate)}` : 'No supervisor: earns nothing yet'}</small>
            {r.state === 'supervised' && <i className="bo-bar is-thin" aria-hidden="true"><i style={{ width: `${toward * 100}%` }} /></i>}
            {rowWait && <small className="bo-wait" data-wait>{rowWait}</small>}
            {r.state === 'supervised' && <SoftWallLine line={softWall(c, 'branch', String(r.n)).line} />}</span>
          <span className="bo-buy">{stuck
            ? <button type="button" className="em-buy" data-short="true" disabled title={rowWait ?? undefined}>+1 Lv<small>{abbreviate(single!.plan!.cost)}</small></button>
            : <RowBuy company={c} act={act} row={r} now={now} />}</span>
        </li>;
      })}</ul> : <p className="br-sub" data-empty-filter>{filter === 'none' ? 'Every branch has a supervisor.' : 'Nothing is affordable right now.'}</p>}
      {!more && shown.length > FOLD && <button type="button" className="bo-more ds-press" data-show-more onClick={() => setMore(true)}>Show {shown.length - FOLD} more</button>}
    </>}
    <Drawer open={!!open} onClose={() => setSheet(null)} title={open ? name(open) : 'Branch'}>{open && <BranchSheet company={c} row={open} />}</Drawer>
  </section>;
}
