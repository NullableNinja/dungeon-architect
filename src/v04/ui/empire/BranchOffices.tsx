import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { CompanyState } from '../../engine/company';
import { shareMult } from '../../engine/buyout';
import { themeText } from '../../engine/content05';
import { OFFLINE, dungeonName, offlineCapHours, soulsPerHour } from '../../engine/data05';
import { hireManager } from '../../engine/dungeon';
import {
  DEFAULT_WINDOW, PAYBACK_WINDOWS, branchRows, levelAll, levelAllPlan, levelBranch, managerMult, promoteBranch, supervisorRuleText, totalTakings, windowLabel,
  type BranchRow, type PaybackWindow,
} from '../../engine/branches';
import { abbreviate } from '../../engine/format';
import { interimWaiting } from '../../engine/firstSession';
import { BRANCH, EMPIRE_RULES, GRADE_NAMES } from '../../engine/branchRules';
import type { Act } from '../act';
import { UiIcon } from '../art';
import { boardBackgroundUrl, supervisorPortraitUrl } from '../art05';
import { Drawer } from '../paper';
import { play } from '../sound';
import { useBack } from '../nav';
import { useOverlay } from '../shell/overlay';
import { withReward } from '../reward/store'; // v1.0 B8: the permanent-supervisor moment
import { permanentMoment } from '../reward/moments';
import { BulkControl, useBulkMode } from './BulkControl';
import './empire.css';

/**
 * Package C step 4 (docs/proposals/pkg-C §3, prototype 01): Branch Offices on today's supervisor rules. Every cleared
 * dungeon is a row with its takings rate, a shift bar (display only: pay accrues continuously, as it always has), the
 * next ×2 and one buy button priced for the bulk mode; "Level all, best value first" buys inside a payback window.
 * Reached from Company HQ › Company ("Branch Offices") and from the welcome-back sheet.
 */

const SOLID_UNDER_S = 1.2;
const fmtCycle = (s: number) => (s < 60 ? `${Math.round(s)} s` : s < 3600 ? `${Math.round(s / 60)} min` : `${Math.round(s / 360) / 10} h`);
const perHour = (x: number) => `${abbreviate(x)}/h`;

/** The shift bar: a CSS loop phased to the time since the last Collect, so it reads the same across renders. */
function ShiftBar({ row, now }: { row: BranchRow; now: number }) {
  if (row.state === 'unsupervised' || interimWaiting(row.d)) return <div className="em-bar" data-idle="true"><i /><span>{row.state === 'unsupervised' ? 'No supervisor: hire one to run shifts' : 'Starts with your next win'}</span></div>;
  const solid = row.cycle < SOLID_UNDER_S;
  const phase = -(((now - row.d.lastClaim) / 1000) % row.cycle);
  return <div className="em-bar" data-solid={solid ? 'true' : undefined} style={{ '--cycle': `${row.cycle}s`, '--phase': `${phase}s` } as CSSProperties}
    role="img" aria-label={`${perHour(row.rate)}: ${abbreviate(row.perCycle)} gold every ${fmtCycle(row.cycle)}`}>
    <i /><span><b>+{abbreviate(row.perCycle)}</b><small>{fmtCycle(row.cycle)}</small></span>
  </div>;
}

function RowBuy({ company, act, row, now }: { company: CompanyState; act: Act; row: BranchRow; now: () => number }) {
  if (row.state === 'unsupervised') {
    const cost = row.hire!.cost, short = company.gold < cost;
    return <button type="button" className="em-buy" data-short={short ? 'true' : undefined} disabled={short} onClick={() => act(c => hireManager(c, row.n, now()), 'coin')}>
      Hire supervisor<small><UiIcon name="gold" /> {abbreviate(cost)}</small></button>;
  }
  if (row.state === 'interim') return <button type="button" className="em-buy" onClick={() => act(withReward(c => hireManager(c, row.n, now()), (b, a) => permanentMoment(b, a, row.n)))}>Make it permanent<small>Free</small></button>;
  if (row.promote) { // rules batch 1: at a grade gate the buy button becomes Promote (takings ×2)
    const short = company.gold < row.promote.cost;
    return <button type="button" className="em-buy" data-promote data-short={short ? 'true' : undefined} disabled={short} onClick={() => act(c => promoteBranch(c, row.n, now()), 'rankup')}>
      Promote · ×2<small><UiIcon name="gold" /> {abbreviate(row.promote.cost)}</small></button>;
  }
  const p = row.plan!;
  if (!p.count) return <button type="button" className="em-buy" disabled>At the limit<small>–</small></button>;
  const short = !p.affordable;
  const doubles = row.level < row.milestone.at && row.level + p.count >= row.milestone.at;
  return <button type="button" className="em-buy" data-short={short ? 'true' : undefined} disabled={short}
    title={`+${abbreviate(row.gainPerHour ?? 0)} an hour`}
    onClick={() => act(c => levelBranch(c, row.n, p.count, now()), doubles ? 'rankup' : 'level')}>
    +{p.count} Lv{doubles ? ' · ×2' : ''}<small><UiIcon name="gold" /> {abbreviate(p.cost)}</small></button>;
}

/** A small chip with a pop-over menu (the payback window). */
function ChipMenu<T extends string | number>({ label, value, options, render, onPick }: { label: string; value: T; options: readonly T[]; render: (v: T) => ReactNode; onPick: (v: T) => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLSpanElement>(null);
  const shown = useOverlay(`popover:${label}`, 'sheet', open); // v0.14 shell: the one overlay queue
  useBack(open && shown, () => setOpen(false));
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);
  return <span className="em-bulk" ref={box}>
    <button type="button" className="em-chip" aria-haspopup="menu" aria-expanded={open} onClick={() => { play('tap'); setOpen(o => !o); }}>{label} <b>{render(value)}</b><i className="em-caret" aria-hidden="true" /></button>
    {open && shown && <span className="em-pop" role="menu" aria-label={label} style={{ bottom: 'calc(100% + 6px)', top: 'auto', left: 0, right: 'auto' }}>
      {options.map(o => <button key={String(o)} type="button" role="menuitemradio" aria-checked={o === value} className="em-pop-item" onClick={() => { onPick(o); setOpen(false); }}><b>{render(o)}</b></button>)}
    </span>}
  </span>;
}

let windowChoice: PaybackWindow = DEFAULT_WINDOW;

export function BranchOffices({ company, act, now = Date.now }: { company: CompanyState; act: Act; now?: () => number }) {
  const [mode, setMode] = useBulkMode('branches', 'next');
  const [payback, setPayback] = useState<PaybackWindow>(windowChoice);
  const [sheet, setSheet] = useState<number | null>(null);
  const t = now();
  const rows = branchRows(company, mode, t);
  const total = totalTakings(company);
  const plan = levelAllPlan(company, payback, t);
  const open = rows.find(r => r.n === sheet);
  return <section className="em-room" aria-label="Branch Offices">
    <div className="em-strip">
      <span className="em-total"><small>Takings, every branch</small><b>{perHour(total)}</b></span>
      {(company.shares ?? 0) > 0 && <span className="em-chip plum" title="Investor shares: on all gold">×{shareMult(company).toFixed(2)} shares</span>}
      <BulkControl mode={mode} setMode={setMode} nextLabel="Next ×2" />
    </div>
    {!rows.length ? <p className="em-note">Clear a dungeon to open your first Branch Office. Its supervisor keeps earning while you raid.</p> :
      <ul className="em-rows">{rows.map(row => {
        // the branch's supervisor (doc 57 / doc 60 busts) once it has one; the board's paper while it runs unsupervised
        const bust = row.state !== 'unsupervised' ? supervisorPortraitUrl(row.d.theme) : undefined;
        const name = dungeonName(row.n, themeText(row.d.theme).name), art = bust ?? boardBackgroundUrl(row.d.theme);
        return <li key={row.n} className="em-row" data-branch={row.n} data-state={row.state}>
          <button type="button" className="em-row-art" aria-label={`D${row.n} ${name}: details`} onClick={() => setSheet(row.n)}>{art && <img src={art} alt="" draggable={false} loading="lazy" />}<b>D{row.n}</b></button>
          <div className="em-row-head"><h3>{name}</h3><small>{row.state === 'supervised' ? `Lv ${row.level} · ${perHour(row.rate)} · ×2 at Lv ${row.milestone.at}` : row.state === 'interim' ? `Interim (25%) · ${perHour(row.rate)}` : 'Unsupervised: earns nothing yet'}</small></div>
          <ShiftBar row={row} now={t} />
          <RowBuy company={company} act={act} row={row} now={now} />
        </li>;
      })}</ul>}
    <div className="em-dock">
      <div className="em-dock-row">
        <ChipMenu label="Pays back in" value={payback} options={PAYBACK_WINDOWS} render={w => windowLabel(w)} onPick={w => { windowChoice = w; setPayback(w); }} />
        <span className="em-note">{plan.buys.length ? `+${abbreviate(plan.gain)}/h` : ''}</span>
      </div>
      <button type="button" className="em-primary" disabled={!plan.buys.length} onClick={() => act(c => levelAll(c, payback, now()), 'rankup')}>
        Level all, best value first
        <small>{plan.buys.length ? [plan.levels ? `+${plan.levels} Lv` : '', plan.hires ? `${plan.hires} hire${plan.hires === 1 ? '' : 's'}` : '', plan.promotions ? `${plan.promotions} promo${plan.promotions === 1 ? '' : 's'}` : '', `${abbreviate(plan.cost)} gold`].filter(Boolean).join(' · ') : plan.reason}</small>
      </button>
    </div>
    <Drawer open={!!open} onClose={() => setSheet(null)} title={open ? dungeonName(open.n, themeText(open.d.theme).name) : 'Branch'}>
      {open && <BranchSheet company={company} row={open} />}
    </Drawer>
  </section>;
}

function BranchSheet({ company, row }: { company: CompanyState; row: BranchRow }) {
  const level = row.level;
  return <div className="em-sheet" data-branch-sheet={row.n}>
    <dl>
      <dt>Takings</dt><dd>{perHour(row.rate)}</dd>
      <dt>One shift</dt><dd>{fmtCycle(row.cycle)} · +{abbreviate(row.perCycle)}</dd>
      <dt>Souls</dt><dd>{row.state === 'unsupervised' ? '–' : `${abbreviate(soulsPerHour(row.n, level))}/h`}</dd>
      <dt>Supervisor</dt><dd>{row.state !== 'supervised' ? (row.state === 'interim' ? 'Interim (25%)' : 'None yet') : EMPIRE_RULES.branches ? `${GRADE_NAMES[row.grade] ?? GRADE_NAMES.at(-1)} · Lv ${level}` : `Lv ${level} · ×${managerMult(level, row.n).toFixed(2)}`}</dd>
      <dt>Next ×2</dt><dd>{row.state === 'supervised' ? `Lv ${row.milestone.at}` : '–'}</dd>
      <dt>Staff</dt><dd>{EMPIRE_RULES.branches ? 'None needed' : 'Not needed to earn; each monster posted here adds 10%'}</dd>
    </dl>
    {EMPIRE_RULES.branches ? <>
      <p className="em-note">Takings grow with every level and double at levels {BRANCH.speedAt.join(', ')}; promotions at levels {BRANCH.gradeAt.join(', ')} double them again and pay back in {Math.round(BRANCH.gradeHours * 60)} min.</p>
      <p className="em-note">While you are away: the in-tray fills with {Math.round(EMPIRE_RULES.trayHours * 60)} min of takings, then waits for you.</p>
    </> : <>
      <p className="em-note">{supervisorRuleText(row.n)}</p>
      <p className="em-note">While you are away: full pay for {Math.round(OFFLINE.fullHours * 60)} min, then less and less, stopping at {offlineCapHours(company.rank)} h.</p>
    </>}
  </div>;
}

/** Company-room entry row (and the welcome-back sheet's "Open Branch Offices"). */
let pendingOpen = false;
export function requestBranchOffices() { pendingOpen = true; if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('da:empire-branches')); }
export function BranchOfficesButton({ company, act, defaultOpen = false }: { company: CompanyState; act: Act; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(() => { const o = defaultOpen || pendingOpen; pendingOpen = false; return o; });
  useEffect(() => { const on = () => { pendingOpen = false; setOpen(true); }; window.addEventListener('da:empire-branches', on); return () => window.removeEventListener('da:empire-branches', on); }, []);
  const supervised = company.dungeons.filter(d => d.manager).length, cleared = company.dungeons.filter(d => d.cleared).length;
  const ready = levelAllPlan(company, windowChoice, Date.now()).buys.length > 0;
  return <>
    <button type="button" className="v6-handbook-row" data-spot="branch-offices" aria-haspopup="dialog" onClick={() => setOpen(true)}>
      <span className="v6-label">Branch Offices</span>
      <b>{cleared ? `${supervised} of ${cleared} branches supervised · ${perHour(totalTakings(company))}${ready ? ' · Level all ready' : ''}` : 'Opens with your first cleared dungeon'}</b>
    </button>
    <Drawer open={open} onClose={() => setOpen(false)} title="Branch Offices" wide><BranchOffices company={company} act={act} /></Drawer>
  </>;
}
