/**
 * K1, the navigation case study's Phase 1 bar (lead, from Tommy's case study, 2026-12-27):
 *   ‹ Back · GO · Town
 * - Back (left): the phone's Back. It closes the top sheet, then goes up one level (the same stack as Escape, nav.ts).
 * - GO (centre, big): names the one next task and does it in one tap: resume a paused raid, the next step from the
 *   one next-task engine (H1's `nextTask`, through ux2's `uxNextTask`), else Defend.
 * - Town (right-thumb corner): Town from anywhere, in one tap.
 * The bar is drawn above every sheet and full screen (a portal to <body>, over the scrims); sheets and full screens
 * stop above it (v2-gobar.css reads `html[data-gobar]`). It is the game's only bar (Tommy approved; live since v0.34, and the old tab bar and the `goBar` switch are gone, lead 2026-12-27).
 */
import { useDeferredValue, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useBack } from '../nav';
import { createPortal } from 'react-dom';
import type { CompanyState } from '../../engine/company';
import { introAllows } from '../../engine/intro/progress';
import { introGoTask } from '../../engine/intro/go'; // E6: GO follows the walkthrough until b11
import type { NextStep } from '../../engine/nextStep';
import { dismissOutcome } from '../../engine/raid';
import type { Act } from '../act';
import type { DefendState } from '../defend';
import type { Task } from '../../engine/nextTask';
import { awaySummary } from '../../engine/away';
import { uxNextTask } from '../ux2/nowSteps';
import { useOddsVersion } from '../useOddsVersion';
import { runStep, stepTarget } from '../help/runStep';
import { openEvents } from '../liveEvents/store';
import type { NavTarget, Room } from '../rooms';
import { haptic, nope } from '../system/feel';
import { Icon } from '../system/primitives';
import { DieIcon } from '../kit';
import { UiIcon } from '../art';
import { TOWN_TAB_ICON } from '../Navigation';
import { overlaySurfaceUp, runOverlayPrimary, useOverlayPrimary, type OverlayPrimary } from './overlayPrimary'; // H1 h1-038, h1-042
import { REQUEST_MS, useGoCardRequest, type GoCardMode } from './goCardStore'; // H1 h1-059 (redesign C): the Today list opens GO's card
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
  /** H1 h1-031: the away sheet's own Collect all (bank the haul, close the sheet). */
  onCollect?: () => void;
}

// ---------------------------------------------------------------- one red primary per screen (lead, with S2, 2026-12-27)
// GO is the one constant primary. A page button that does what GO's task does goes secondary; a page button for a
// different action stays primary and marks itself `data-page-primary`, and GO then shows in its neutral style
// (v2-gobar.css). GO publishes the task it shows; pages read it with `useCurrentGoTask` or `usePagePrimary`.
let shownTask: GoTask | null = null;
const taskListeners = new Set<() => void>();
const subscribeTask = (f: () => void) => { taskListeners.add(f); return () => { taskListeners.delete(f); }; };
/** The bar sets the task it shows (null when it is gone). Exported for tests. */
export function publishGoTask(t: GoTask | null): void {
  if (t?.id === shownTask?.id && t?.text === shownTask?.text && t?.disabled === shownTask?.disabled) return;
  shownTask = t ? { ...t } : null;
  for (const f of [...taskListeners]) f();
}
/** The task GO shows right now (null before the bar mounts). */
export const currentGoTask = (): GoTask | null => shownTask;
/** React: the task GO shows, kept current. */
export const useCurrentGoTask = (): GoTask | null => useSyncExternalStore(subscribeTask, currentGoTask, () => null);
/** GO's task ids that start or reopen a raid, for a page button that does the same ("Next raid", the Town's Defend). */
export const GO_RAID_IDS: readonly string[] = ['defend', 'resume-raid'];
/**
 * A page's own red button. `same`: the GO task ids that do what this button does. When GO shows one of them the
 * button is a duplicate: render it secondary (`primary` false). Otherwise keep it primary and spread `mark` on it, so
 * GO turns neutral while it is on screen.
 */
export function usePagePrimary(same: readonly string[]): { primary: boolean; mark: { 'data-page-primary'?: '' } } {
  const go = useCurrentGoTask();
  const duplicate = !!go && !go.disabled && same.includes(go.id);
  return { primary: !duplicate, mark: duplicate ? {} : { 'data-page-primary': '' } };
}

/** GO's pick: the task, the engine row behind it (when there is one), and the rows after it (long-press GO). */
export interface GoPick {
  task: GoTask; step?: NextStep; more?: Task[];
  /** Defend, last in the long-press list whenever GO names something else, so a raid is always one long-press away. */
  defend?: GoTask;
}
/** Long-press GO shows this many tasks (the case study: "Long-press GO to see the next three tasks"). */
export const GO_MORE = 3;
/** How long a press holds before the list opens (ms). */
const HOLD_MS = 450;

/** The line under GO: nextTask's title, plus its sub-line when it says more than "Free" (H1 h1-022). */
const taskLine = (t: Task) => (!t.sub || t.sub === 'Free' ? t.title : `${t.title} · ${t.sub}`);
/** A raid row (nextTask's last tier, or a Defend link): Defend is already in the list. */
const isRaid = (t: Task) => t.tier === 'raid' || 'defend' in t.go || 'resume' in t.go;

/**
 * GO's task for the company as it is: H1's one next-task engine (`uxNextTask`, the Now card's batching), [0] on GO and
 * the first three on a long press. `raidOnScreen`: the raid view is open, so GO has nothing to start (the raid's own
 * controls are the task). On the Dungeons page GO is Defend (the case study's mock-up: "Dungeons · GO Defend · Even
 * odds"), and the engine's rows stay a long press away; elsewhere Defend is the list's last row.
 */
export function goTaskOf(c: CompanyState, defend: DefendState, now: number, today: string, opts: { raidOnScreen?: boolean; room?: Room; awayOpen?: boolean; overlay?: OverlayPrimary | null } = {}): GoPick {
  // H1 h1-031/h1-032/h1-034 (Q3's B2, the lead's ruling): while "While you were away" is open, GO is that sheet's own
  // action ("Collect all", else "Close") and nothing behind it, above a raid in progress, a loss or a Risky fix. Defend
  // reads 'collect' only with no raid on, so the app also passes `awayOpen`.
  if (opts.awayOpen || defend.mode === 'collect') return { task: awaySummary(c, now).meaningful ? { id: 'away-collect', text: 'Collect all' } : { id: 'away-close', text: 'Close' } };
  // H1 h1-038 (the lead's extension of B2): any popup or takeover holding the modal lane: GO is its own primary action
  // (its label, its disabled state), above everything else, and never a raid or anything behind it.
  if (opts.overlay) return { task: { id: 'overlay-primary', text: opts.overlay.label, disabled: opts.overlay.disabled } };
  if (c.raid) return opts.raidOnScreen
    ? { task: { id: 'in-raid', text: `Raid in progress · D${c.raid.dungeon}`, disabled: true } }
    : { task: { id: 'resume-raid', text: `Resume raid · D${c.raid.dungeon}` } };
  const defendPick = defendTask(defend);
  // The Dungeon 1 walkthrough (E6) teaches Defend first: GO is Defend until the next-step helper is taught.
  // H1 h1-031 (Q3's B1): a go-there task whose place is already on screen is done as far as GO can take it (the player
  // chooses there), so it is not offered again; GO moves on.
  const here = (t: Task) => !!opts.room && !('apply' in t.go) && !('collect' in t.go) && stepTarget(t)?.room === opts.room;
  // E6 (the lead, 2026-12-27): before the walkthrough teaches GO's own list (b11), GO's task follows the walkthrough
  // (the free hire, then Might), so it never skips them into the next raid. Otherwise Defend, as before.
  const intro = introAllows(c, 'next_step') ? null : introGoTask(c);
  // On the page it points to, the walkthrough's task stays GO's (a no-op tap), so GO never offers Defend past the hire.
  const tasks = introAllows(c, 'next_step') ? uxNextTask(c, now, today, GO_MORE + 1).filter(t => !here(t)).slice(0, GO_MORE) : intro ? [intro] : [];
  const rows = tasks.filter(t => !isRaid(t));
  // E6: the walkthrough's task leads even on Dungeons (raid 1's statement opens there), so GO never skips the hire.
  if (intro && tasks[0] === intro) return { task: { id: intro.id, text: taskLine(intro) }, step: intro, defend: defendPick };
  if (opts.room === 'dungeons') return { task: defendPick, more: rows.slice(0, GO_MORE - 1) };
  const first = tasks[0];
  if (!first || isRaid(first)) return { task: defendPick, more: rows.slice(0, GO_MORE - 1) };
  return { task: { id: first.id, text: taskLine(first) }, step: first, more: rows.slice(1, GO_MORE - 1), defend: defendPick };
}

/** Defend as GO's task: its label and status, or its one-tap fix while it is blocked (the Defend docks retire). */
function defendTask(defend: DefendState): GoTask {
  const blocked = defend.mode === 'blocked';
  if (blocked && defend.fix) return { id: 'defend-fix', text: defend.fix.label };
  return { id: 'defend', text: [defend.label, defend.status].filter(Boolean).join(' · '), disabled: blocked };
}

/** The long-press list: GO's task and the next ones, as many as GO_MORE. */
export function goList(p: GoPick): { task: GoTask; step?: NextStep }[] {
  const rows = [{ task: p.task, step: p.step }, ...(p.more ?? []).map(m => ({ task: { id: m.id, text: taskLine(m) }, step: m as NextStep }))].slice(0, p.defend ? GO_MORE - 1 : GO_MORE);
  return p.defend ? [...rows, { task: p.defend }] : rows;
}

/** Run GO's task, as the Menu's "What should I do next?" runs its rows (help/HelpMenu). */
export function runGoTask(c: CompanyState, task: GoTask, step: NextStep | undefined, h: GoHandlers): void {
  if (task.disabled) return;
  if (task.id === 'defend-fix') { h.onFix?.(); return; }
  if (task.id === 'away-collect' || task.id === 'away-close') { h.onCollect?.(); return; } // H1 h1-031, h1-032
  // H1 h1-038/h1-042: the surface's own button, nothing behind it. Also while a popup or takeover is painted but GO's line
  // has not caught up yet (it mirrors a surface once it has settled): the tap still goes to the surface, never behind it.
  if (task.id === 'overlay-primary' || (overlaySurfaceUp() && task.id !== 'away-collect' && task.id !== 'away-close')) { runOverlayPrimary(); return; }
  if (task.id === 'resume-raid' || task.id === 'defend' || !step) { h.onDefend(); return; }
  if (step.id.startsWith('event:')) { openEvents('week', 'Go'); return; }
  // A finished report covers the board: a row that needs the board files it first.
  if (c.lastOutcome && step.id !== 'read-report' && stepTarget(step)?.room === 'dungeons') h.act(dismissOutcome);
  // E6: a walkthrough task files raid 1's statement first (closing it is what moves the walkthrough on to the hire).
  else if (c.lastOutcome && step.id.startsWith('intro-')) h.act(dismissOutcome);
  runStep(step, { act: h.act, go: h.go });
}

/**
 * GO's task, read off the urgent render (useDeferredValue): a Defend tap or a purchase paints first, then GO catches up,
 * so the bar never slows the tap that changed the company.
 */
export function useGoTask(company: CompanyState, defend: DefendState, now: number, today: string, opts: { raidOnScreen?: boolean; off?: boolean; room?: Room; awayOpen?: boolean }) {
  const c = useDeferredValue(company);
  const d = useDeferredValue(defend);
  const minute = Math.floor(now / 60_000); // the engine's clock reads move per minute, not per tick
  const { raidOnScreen, off, room, awayOpen } = opts;
  const odds = useOddsVersion(); // H1: the odds-ranked fix after a loss arrives once its reads finish
  const overlay = useOverlayPrimary(); // H1 h1-038: a popup or takeover holding the lane
  return useMemo(() => {
    if (off) return null; // the switch is off: no reads at all
    if (awayOpen) return goTaskOf(company, defend, now, today, { awayOpen }); // h1-034: the sheet's action, at once (not deferred)
    if (overlay) return goTaskOf(company, defend, now, today, { overlay }); // h1-038: the surface's primary, at once
    try { return goTaskOf(c, d, now, today, { raidOnScreen, room }); }
    catch { return { task: defendTask(d) } as GoPick; } // never a broken bar: Defend stands in
  }, [c, d, minute, today, raidOnScreen, off, room, odds, awayOpen, overlay]); // eslint-disable-line react-hooks/exhaustive-deps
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
  /**
   * H1 h1-059 (redesign C step 1, behind `redesignC`): GO's hold card ("why + alternatives", ./GoHoldCard) in place of
   * the long-press list. While held, GO reads "Release to do it": releasing on GO does the task; sliding off first keeps
   * the card open, so an alternative can be tapped. The Today list opens it too (`openGoCard`).
   */
  card?: (mode: GoCardMode, close: () => void) => ReactNode;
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

/** In the raid view GO has nothing to start: the bar slims to 44 px targets so the board keeps its room (v2-gobar.css). */
function useSlimMark(slim: boolean) {
  useLayoutEffect(() => {
    if (typeof document === 'undefined' || !slim) return;
    const el = document.documentElement;
    el.dataset.gobarSlim = 'on';
    return () => { delete el.dataset.gobarSlim; };
  }, [slim]);
}

export function GoBar({ task, onGo, list, onPick, canBack, onBack, onTown, atTown, townDot, inline, card }: GoBarProps) {
  useGoBarMark();
  useSlimMark(task.id === 'in-raid');
  useEffect(() => { publishGoTask(task); }, [task]); // one red primary per screen: pages compare with GO's task
  useEffect(() => () => publishGoTask(null), []);
  const lineId = useId();
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const hold = useRef<{ t: number; fired: boolean } | null>(null);
  const [mode, setMode] = useState<GoCardMode>('why');
  const [holding, setHolding] = useState(false);
  const canList = !!card || (!!list && list.length > 1 && !!onPick);
  const request = useGoCardRequest(); // H1 h1-059: the Today list's GO row and "See all"
  const seen = useRef(request?.n ?? 0);
  useEffect(() => {
    if (!request || request.n === seen.current || !card) return; // no card yet (a sheet closing): the request waits
    seen.current = request.n;
    if (Date.now() - request.at > REQUEST_MS) return; // too late: never open out of the blue
    setMode(request.mode); setOpen(true);
  }, [request, card]);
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
    h.t = window.setTimeout(() => { h.fired = true; haptic('tick'); setMode('why'); setHolding(!!card); setOpen(true); }, HOLD_MS);
    hold.current = h;
  };
  const endHold = () => { setHolding(false); if (hold.current && !hold.current.fired) { window.clearTimeout(hold.current.t); hold.current = null; } };
  const bar: ReactNode = <nav ref={navRef} className={`k-gobar${task.id === 'in-raid' ? ' is-raid' : ''}`} aria-label="Main" data-gobar data-focus-keep>
    <button type="button" className="k-gobar-btn k-gobar-back ds-press" aria-disabled={!canBack || undefined}
      onClick={e => { if (!canBack) { nope(e.currentTarget); return; } onBack(); }}>
      <Icon name="back" /><span>Back</span>
    </button>
    {open && card && <div className="k-gobar-more k-gobar-card" id={menuId} role="dialog" aria-label="Why GO, and what else">{card(mode, () => setOpen(false))}</div>}
    {open && canList && !card && <div className="k-gobar-more" id={menuId} role="menu" aria-label="Next tasks">
      <b className="k-gobar-more-head" aria-hidden="true">Next up</b>
      {list!.map((t, i) => <button key={t.id} type="button" role="menuitem" className="k-gobar-more-row ds-press" data-go-row={t.id} aria-disabled={t.disabled || undefined}
        onClick={e => { if (t.disabled) { nope(e.currentTarget); return; } setOpen(false); onPick!(i); }}><span>{i + 1}</span>{t.text}</button>)}
    </div>}
    <button type="button" className="k-gobar-btn k-gobar-go ds-press" data-go={task.id} aria-disabled={task.disabled || undefined} aria-describedby={lineId}
      aria-haspopup={card ? 'dialog' : canList ? 'menu' : undefined} aria-expanded={canList ? open : undefined} aria-controls={open ? menuId : undefined}
      onPointerDown={startHold} onPointerUp={endHold} onPointerLeave={endHold} onPointerCancel={endHold}
      onContextMenu={e => { if (!canList) return; e.preventDefault(); endHold(); setOpen(o => !o); }}
      onClick={e => {
        if (hold.current?.fired) { // the press opened the list: the release is not a tap
          hold.current = null;
          if (!card) return;
          // H1 h1-059: the card's "Release to do it". Released on GO, GO does its task; released off it (a touch keeps
          // its target, so the release point decides), the card stays open for an alternative.
          const r = e.currentTarget.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
          setOpen(false);
          if (task.disabled) { nope(e.currentTarget); return; } haptic('medium', e.currentTarget); onGo(); return;
        }
        hold.current = null;
        if (task.disabled) { nope(e.currentTarget); return; } haptic('medium', e.currentTarget); onGo();
      }}>
      {task.id === 'defend' || task.id === 'resume-raid' ? <DieIcon /> : null}
      <b>GO</b>
      <small id={lineId}>{holding && card ? 'Release to do it' : task.text}</small>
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
