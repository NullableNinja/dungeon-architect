// Branch Offices (Redesign v2, Lane 4 prototype `branch-offices`; S5 for R5): what the room is for in one line; one
// summary ("224K/h gold from 9 supervisors · banks up to 12 h away", with the count running without one); income by
// dungeon as bars (LANGUAGE L6); a filter (All · Affordable · No supervisor); one status per row (name, Lv, rate,
// "×2 at Lv 20" with a bar to it), folded past 8 rows; and Level all, which says what it buys before it is pressed,
// beside the payback-window chip. Today's supervisor rules; collecting stays in the HQ in-tray. Presentation only:
// every buy is the engine's hireManager / levelBranch / promoteBranch / levelAll, through R5's RowBuy and sheet.
import { useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { themeText } from '../../engine/content05';
import { dungeonName, offlineCapHours } from '../../engine/data05';
import { PAYBACK_WINDOWS, branchRows, levelAll, levelAllPlan, totalTakings, windowLabel, type BranchRow, type PaybackWindow } from '../../engine/branches';
import { EMPIRE_RULES } from '../../engine/branchRules';
import { abbreviate } from '../../engine/format';
import type { Act } from '../act';
import { boardBackgroundUrl, supervisorPortraitUrl } from '../art05';
import { Drawer } from '../paper';
import { BranchSheet, ChipMenu, RowBuy, paybackChoice, setPaybackChoice } from '../empire/BranchOffices';
import { useBulkMode } from '../empire/BulkControl';
import { Chip, ChipRow, KitButton } from '../kit';
import './boardroom.css';

const perHour = (x: number) => `${abbreviate(x)}/h`;
type Filter = 'all' | 'affordable' | 'none';
const FOLD = 8;

/** What Level all buys, in words: "+9 Lv, 3 hires · 146K gold · +402K/h". */
export function levelAllLine(p: ReturnType<typeof levelAllPlan>): string {
  const parts = [p.levels ? `+${p.levels} Lv` : '', p.hires ? `${p.hires} hire${p.hires === 1 ? '' : 's'}` : '', p.promotions ? `${p.promotions} promo${p.promotions === 1 ? '' : 's'}` : ''].filter(Boolean).join(', ');
  return [parts, `${abbreviate(p.cost)} gold`, `+${abbreviate(p.gain)}/h`].filter(Boolean).join(' · ');
}
const affordable = (c: CompanyState, r: BranchRow) =>
  r.state === 'unsupervised' ? c.gold >= r.hire!.cost : r.state === 'interim' ? true : r.promote ? c.gold >= r.promote.cost : !!r.plan?.count && !!r.plan?.affordable;

export function BranchOfficesRoom({ company: c, act, now = Date.now }: { company: CompanyState; act: Act; now?: () => number }) {
  const [mode] = useBulkMode('branches', 'next');
  const [payback, setPayback] = useState<PaybackWindow>(paybackChoice());
  const [filter, setFilter] = useState<Filter>('all');
  const [more, setMore] = useState(false);
  const [ladder, setLadder] = useState(false);
  const [sheet, setSheet] = useState<number | null>(null);
  const t = now();
  const rows = branchRows(c, mode, t);
  const total = totalTakings(c), plan = levelAllPlan(c, payback, t);
  const supervised = rows.filter(r => r.state !== 'unsupervised').length, without = rows.length - supervised;
  const bank = EMPIRE_RULES.branches ? `${Math.round(EMPIRE_RULES.trayHours * 60)} min` : `${offlineCapHours(c.rank)} h`;
  const shown = rows.filter(r => filter === 'all' || (filter === 'none' ? r.state === 'unsupervised' : affordable(c, r)));
  const visible = more ? shown : shown.slice(0, FOLD);
  const earning = rows.filter(r => r.rate > 0), bars = ladder ? earning : earning.slice(-4);
  const top = Math.max(1, ...earning.map(r => r.rate));
  const open = rows.find(r => r.n === sheet);
  const name = (r: BranchRow) => dungeonName(r.n, themeText(r.d.theme).name);
  return <section className="bo-room" aria-label="Branch Offices" data-branch-offices>
    <p className="br-sub">Supervisors earn gold in your cleared dungeons</p>
    {!rows.length ? <p className="br-sub" data-empty>Clear a dungeon to open your first Branch Office. Its supervisor keeps earning while you raid.</p> : <>
      <div className="br-next bo-sum" data-summary>
        <b className="bo-total">{perHour(total)}</b>
        <small>gold from {supervised} supervisor{supervised === 1 ? '' : 's'} · banks up to {bank} away</small>
        {without > 0 && <button type="button" className="bo-without ds-press" data-without={without} onClick={() => { setFilter('none'); setMore(true); }}>{without} without</button>}
      </div>
      {earning.length > 1 && <div className="bo-ladder" data-income-ladder>
        <div className="br-branch-head"><h3>Income by dungeon</h3>{earning.length > 4 && <button type="button" className="bo-link ds-press" onClick={() => setLadder(l => !l)}>{ladder ? 'Last 4' : `All ${earning.length} ›`}</button>}</div>
        <ul>{bars.map(r => <li key={r.n}><span>D{r.n}</span>
          <i className="bo-bar" aria-hidden="true"><i style={{ width: `${Math.max(4, (Math.log10(1 + r.rate) / Math.log10(1 + top)) * 100)}%` }} /></i><b>{perHour(r.rate)}</b></li>)}</ul>
      </div>}
      <ChipRow label="Show">{([['all', `All ${rows.length}`], ['affordable', 'Affordable'], ['none', `No supervisor ${without}`]] as const).map(([f, l]) =>
        <Chip key={f} pressed={filter === f} onClick={() => { setFilter(f); setMore(false); }}>{l}</Chip>)}</ChipRow>
      {shown.length ? <ul className="bo-rows" aria-label="Branches">{visible.map(r => {
        const art = (r.state !== 'unsupervised' ? supervisorPortraitUrl(r.d.theme) : undefined) ?? boardBackgroundUrl(r.d.theme);
        const toward = r.state === 'supervised' ? Math.min(1, Math.max(0, (r.level - r.milestone.last) / Math.max(1, r.milestone.at - r.milestone.last))) : 0;
        return <li key={r.n} className="bo-row" data-branch={r.n} data-state={r.state}>
          <button type="button" className="bo-art ds-press" aria-label={`D${r.n} ${name(r)}: details`} onClick={() => setSheet(r.n)}>{art && <img src={art} alt="" draggable={false} loading="lazy" />}</button>
          <span className="bo-copy"><b>D{r.n} {name(r)}</b>
            {r.state === 'supervised' && <i className="hq-lv">Lv {r.level}</i>}
            <small>{r.state === 'supervised' ? `${perHour(r.rate)} gold · ×${r.milestone.mult} at Lv ${r.milestone.at}` : r.state === 'interim' ? `Interim (25%) · ${perHour(r.rate)}` : 'No supervisor: earns nothing yet'}</small>
            {r.state === 'supervised' && <i className="bo-bar is-thin" aria-hidden="true"><i style={{ width: `${toward * 100}%` }} /></i>}</span>
          <span className="bo-buy"><RowBuy company={c} act={act} row={r} now={now} /></span>
        </li>;
      })}</ul> : <p className="br-sub" data-empty-filter>{filter === 'none' ? 'Every branch has a supervisor.' : 'Nothing is affordable right now.'}</p>}
      {!more && shown.length > FOLD && <button type="button" className="bo-more ds-press" data-show-more onClick={() => setMore(true)}>Show {shown.length - FOLD} more</button>}
      <div className="br-dock bo-dock">
        <ChipMenu label="Pays back within" value={payback} options={PAYBACK_WINDOWS} render={w => windowLabel(w)} onPick={w => { setPaybackChoice(w); setPayback(w); }} />
        <KitButton variant="primary" data-level-all reason={plan.buys.length ? undefined : plan.reason ?? 'Nothing to buy'} sub={plan.buys.length ? levelAllLine(plan) : plan.reason ?? 'Nothing to buy'}
          onClick={() => act(x => levelAll(x, payback, now()), 'rankup')}>Level all</KitButton>
      </div>
    </>}
    <Drawer open={!!open} onClose={() => setSheet(null)} title={open ? name(open) : 'Branch'}>{open && <BranchSheet company={c} row={open} />}</Drawer>
  </section>;
}
