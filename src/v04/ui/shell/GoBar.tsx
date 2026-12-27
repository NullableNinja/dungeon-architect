/**
 * K1, the navigation case study's Phase 1 bar (lead, from Tommy's case study, 2026-12-27):
 *   ‹ Back · GO · Town
 * - Back (left): the phone's Back. It closes the top sheet, then goes up one level (the same stack as Escape, nav.ts).
 * - GO (centre, big): names the one next task and does it in one tap: resume a paused raid, the next step from the
 *   "What should I do next?" engine (help/whatNext), else Defend.
 * - Town (right-thumb corner): Town from anywhere, in one tap.
 * The bar is drawn above every sheet and full screen (a portal to <body>, over the scrims); sheets and full screens
 * stop above it (v2-gobar.css reads `html[data-gobar]`). It sits behind the `goBar` feature switch until Tommy approves.
 */
import { useDeferredValue, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useBack } from '../nav';
import { createPortal } from 'react-dom';
import type { CompanyState } from '../../engine/company';
import { introAllows } from '../../engine/intro/progress';
import type { NextStep } from '../../engine/nextStep';
import { dismissOutcome } from '../../engine/raid';
import type { Act } from '../act';
import type { DefendState } from '../defend';
import { whatNext, type ReadyPrompt } from '../help/whatNext';
import { runStep, stepTarget } from '../help/runStep';
import { openEvents } from '../liveEvents/store';
import type { NavTarget, Room } from '../rooms';
import { haptic, nope } from '../system/feel';
import { Icon } from '../system/primitives';
import { DieIcon } from '../kit';
import { UiIcon } from '../art';
import { TOWN_TAB_ICON } from '../Navigation';
import './v2-gobar.css';

/** The one next task GO names and runs. */
export interface GoTask {
  /** What it is, for tests and the e2e (`data-go`): resume-raid, a NextStep id, defend, defend-fix, in-raid. */
  id: string;
  /** The line under GO ("Resume raid · D5", "Post 9 idle monsters", "Defend · Even odds"). */
  text: string;
  /** GO says why it cannot run (the raid on screen, a blocked Defend); a tap only nudges. */
  disabled?: boolean;
}

export interface GoHandlers {
  act: Act;
  go: (t: NavTarget) => void;
  /** Defend's own tap: starts a raid, or reopens the one in progress. */
  onDefend: () => void;
  /** Defend's one-tap fix while it is blocked (what the Defend dock ran). */
  onFix?: () => void;
}

/** GO's pick: the task, the engine row behind it (when there is one), and the rows after it (long-press GO). */
export interface GoPick {
  task: GoTask; step?: NextStep; more?: NextStep[];
  /** Defend, last in the long-press list whenever GO names something else, so a raid is always one long-press away. */
  defend?: GoTask;
}
/** Long-press GO shows this many tasks (the case study: "Long-press GO to see the next three tasks"). */
export const GO_MORE = 3;
/** How long a press holds before the list opens (ms). */
const HOLD_MS = 450;

/** The step's line under GO: the action, plus its price when it is not free. */
const stepLine = (s: NextStep) => (s.free || !s.cost || s.cost === 'Free' ? s.text : `${s.text} · ${s.cost}`);

/**
 * GO's task for the company as it is. Pure apart from `whatNext`'s own reads. `raidOnScreen`: the raid view is open, so
 * GO has nothing to start (the raid's own controls are the task).
 */
export function goTaskOf(c: CompanyState, defend: DefendState, now: number, today: string, opts: { raidOnScreen?: boolean; ready?: ReadyPrompt | null; room?: Room } = {}): GoPick {
  if (c.raid) return opts.raidOnScreen
    ? { task: { id: 'in-raid', text: `Raid in progress · D${c.raid.dungeon}`, disabled: true } }
    : { task: { id: 'resume-raid', text: `Resume raid · D${c.raid.dungeon}` } };
  const defendPick = defendTask(defend);
  // The Dungeons page's main thing is the raid (case study mock-up: "Dungeons · GO Defend · Even odds"), so GO is Defend
  // there; the engine's rows stay one long-press away.
  if (opts.room === 'dungeons') {
    const more = introAllows(c, 'next_step') ? whatNext(c, now, today, { ready: opts.ready ?? undefined }) : null;
    return { task: defendPick, more: more ? [more.step, ...more.more].filter((x): x is NextStep => !!x).slice(0, GO_MORE - 1) : [] };
  }
  // The Dungeon 1 walkthrough (E6) teaches Defend first: GO is Defend until the next-step helper is taught.
  if (introAllows(c, 'next_step')) {
    const answer = whatNext(c, now, today, { ready: opts.ready ?? undefined });
    if (answer.step) return { task: { id: answer.step.id, text: stepLine(answer.step) }, step: answer.step, more: answer.more.slice(0, GO_MORE - 2), defend: defendPick };
  }
  return { task: defendPick };
}

/** Defend as GO's task: its label and status, or its one-tap fix while it is blocked (the Defend docks retire). */
function defendTask(defend: DefendState): GoTask {
  const blocked = defend.mode === 'blocked';
  if (blocked && defend.fix) return { id: 'defend-fix', text: defend.fix.label };
  return { id: 'defend', text: [defend.label, defend.status].filter(Boolean).join(' · '), disabled: blocked };
}

/** The long-press list: GO's task and the next ones, as many as GO_MORE. */
export function goList(p: GoPick): { task: GoTask; step?: NextStep }[] {
  const rows = [{ task: p.task, step: p.step }, ...(p.more ?? []).map(m => ({ task: { id: m.id, text: stepLine(m) }, step: m }))].slice(0, p.defend ? GO_MORE - 1 : GO_MORE);
  return p.defend ? [...rows, { task: p.defend }] : rows;
}

/** Run GO's task, as the Menu's "What should I do next?" runs its rows (help/HelpMenu). */
export function runGoTask(c: CompanyState, task: GoTask, step: NextStep | undefined, h: GoHandlers): void {
  if (task.disabled) return;
  if (task.id === 'defend-fix') { h.onFix?.(); return; }
  if (task.id === 'resume-raid' || task.id === 'defend' || !step) { h.onDefend(); return; }
  if (step.id.startsWith('event:')) { openEvents('week', 'Go'); return; }
  // A finished report covers the board: a row that needs the board files it first.
  if (c.lastOutcome && step.id !== 'read-report' && stepTarget(step)?.room === 'dungeons') h.act(dismissOutcome);
  runStep(step, { act: h.act, go: h.go });
}

/**
 * GO's task, read off the urgent render (useDeferredValue): a Defend tap or a purchase paints first, then GO catches up,
 * so the bar never slows the tap that changed the company.
 */
export function useGoTask(company: CompanyState, defend: DefendState, now: number, today: string, opts: { raidOnScreen?: boolean; ready?: (c: CompanyState) => ReadyPrompt | null; off?: boolean; room?: Room }) {
  const c = useDeferredValue(company);
  const d = useDeferredValue(defend);
  const minute = Math.floor(now / 60_000); // the engine's clock reads move per minute, not per tick
  const { raidOnScreen, ready, off, room } = opts;
  return useMemo(() => {
    if (off) return null; // the switch is off: no reads at all
    try { return goTaskOf(c, d, now, today, { raidOnScreen, room, ready: ready?.(c) ?? null }); }
    catch { return goTaskOf(c, d, now, today, { raidOnScreen, room, ready: null }); }
  }, [c, d, minute, today, raidOnScreen, ready, off, room]); // eslint-disable-line react-hooks/exhaustive-deps
}

export interface GoBarProps {
  task: GoTask;
  onGo: () => void;
  /** Long-press GO: the next tasks (GO's own first) and how to run one. Absent: no list. */
  list?: readonly GoTask[];
  onPick?: (index: number) => void;
  /** Nothing to close and nowhere up to go (the Town, no sheet): Back is shown but does nothing. */
  canBack: boolean;
  onBack: () => void;
  onTown: () => void;
  /** The Town is the page on screen. */
  atTown: boolean;
  /** A red dot on Town (something waiting there), as a short reason. */
  townDot?: string;
  /** Render in place instead of in a portal (static-markup tests). */
  inline?: boolean;
}

/** Marks the document while the bar is up, so sheets and full screens stop above it (v2-gobar.css). */
function useGoBarMark() {
  useLayoutEffect(() => {
    if (typeof document === 'undefined') return;
    const el = document.documentElement;
    el.dataset.gobar = 'on';
    return () => { delete el.dataset.gobar; };
  }, []);
}

export function GoBar({ task, onGo, list, onPick, canBack, onBack, onTown, atTown, townDot, inline }: GoBarProps) {
  useGoBarMark();
  const lineId = useId();
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const hold = useRef<{ t: number; fired: boolean } | null>(null);
  const canList = !!list && list.length > 1 && !!onPick;
  useBack(open, () => setOpen(false)); // Back and Escape close the list first
  useEffect(() => () => { if (hold.current) window.clearTimeout(hold.current.t); }, []);
  const navRef = useRef<HTMLElement>(null);
  useEffect(() => { // a tap anywhere outside the bar closes the list
    if (!open) return;
    const away = (e: PointerEvent) => { if (!navRef.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', away, true);
    return () => document.removeEventListener('pointerdown', away, true);
  }, [open]);
  const startHold = () => {
    if (!canList) return;
    if (hold.current) window.clearTimeout(hold.current.t);
    const h = { t: 0, fired: false };
    h.t = window.setTimeout(() => { h.fired = true; haptic('tick'); setOpen(true); }, HOLD_MS);
    hold.current = h;
  };
  const endHold = () => { if (hold.current && !hold.current.fired) { window.clearTimeout(hold.current.t); hold.current = null; } };
  const bar: ReactNode = <nav ref={navRef} className="k-gobar" aria-label="Main" data-gobar data-focus-keep>
    <button type="button" className="k-gobar-btn k-gobar-back ds-press" aria-disabled={!canBack || undefined}
      onClick={e => { if (!canBack) { nope(e.currentTarget); return; } onBack(); }}>
      <Icon name="back" /><span>Back</span>
    </button>
    {open && canList && <div className="k-gobar-more" id={menuId} role="menu" aria-label="Next tasks">
      <b className="k-gobar-more-head" aria-hidden="true">Next up</b>
      {list!.map((t, i) => <button key={t.id} type="button" role="menuitem" className="k-gobar-more-row ds-press" data-go-row={t.id} aria-disabled={t.disabled || undefined}
        onClick={e => { if (t.disabled) { nope(e.currentTarget); return; } setOpen(false); onPick!(i); }}><span>{i + 1}</span>{t.text}</button>)}
    </div>}
    <button type="button" className="k-gobar-btn k-gobar-go ds-press" data-go={task.id} aria-disabled={task.disabled || undefined} aria-describedby={lineId}
      aria-haspopup={canList ? 'menu' : undefined} aria-expanded={canList ? open : undefined} aria-controls={open ? menuId : undefined}
      onPointerDown={startHold} onPointerUp={endHold} onPointerLeave={endHold} onPointerCancel={endHold}
      onContextMenu={e => { if (!canList) return; e.preventDefault(); endHold(); setOpen(o => !o); }}
      onClick={e => {
        if (hold.current?.fired) { hold.current = null; return; } // the press opened the list: the release is not a tap
        hold.current = null;
        if (task.disabled) { nope(e.currentTarget); return; } haptic('medium', e.currentTarget); onGo();
      }}>
      {task.id === 'defend' || task.id === 'resume-raid' ? <DieIcon /> : null}
      <b>GO</b>
      <small id={lineId}>{task.text}</small>
    </button>
    <button type="button" className="k-gobar-btn k-gobar-town ds-press" aria-current={atTown ? 'page' : undefined}
      aria-label={townDot ? `Town, ${townDot}` : undefined} onClick={onTown}>
      {TOWN_TAB_ICON ? <img className="v4-ui-icon" src={TOWN_TAB_ICON} alt="" aria-hidden="true" draggable={false} /> : <UiIcon name="company" />}<span>Town</span>
      {townDot && <i className="ds-badge" aria-hidden="true" />}
    </button>
  </nav>;
  return !inline && typeof document !== 'undefined' && document.body ? createPortal(bar, document.body) : <>{bar}</>;
}

/** The bar's slot in the app's grid: keeps the page's last row clear of the fixed bar. */
export const GoBarSpacer = () => <div className="k-gobar-spacer" aria-hidden="true" />;
