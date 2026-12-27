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
import { useDeferredValue, useId, useLayoutEffect, useMemo, type ReactNode } from 'react';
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
import type { NavTarget } from '../rooms';
import { haptic, nope } from '../system/feel';
import { Icon } from '../system/primitives';
import { DieIcon } from '../kit';
import { UiIcon } from '../art';
import { TOWN_TAB_ICON } from '../Navigation';
import './v2-gobar.css';

/** The one next task GO names and runs. */
export interface GoTask {
  /** What it is, for tests and the e2e (`data-go`): resume-raid, a NextStep id, defend, in-raid. */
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
}

/** The step's line under GO: the action, plus its price when it is not free. */
const stepLine = (s: NextStep) => (s.free || !s.cost || s.cost === 'Free' ? s.text : `${s.text} · ${s.cost}`);

/**
 * GO's task for the company as it is. Pure apart from `whatNext`'s own reads. `raidOnScreen`: the raid view is open, so
 * GO has nothing to start (the raid's own controls are the task).
 */
export function goTaskOf(c: CompanyState, defend: DefendState, now: number, today: string, opts: { raidOnScreen?: boolean; ready?: ReadyPrompt | null } = {}): { task: GoTask; step?: NextStep } {
  if (c.raid) return opts.raidOnScreen
    ? { task: { id: 'in-raid', text: `Raid in progress · D${c.raid.dungeon}`, disabled: true } }
    : { task: { id: 'resume-raid', text: `Resume raid · D${c.raid.dungeon}` } };
  // The Dungeon 1 walkthrough (E6) teaches Defend first: GO is Defend until the next-step helper is taught.
  if (introAllows(c, 'next_step')) {
    const answer = whatNext(c, now, today, { ready: opts.ready ?? undefined });
    if (answer.step) return { task: { id: answer.step.id, text: stepLine(answer.step) }, step: answer.step };
  }
  const blocked = defend.mode === 'blocked';
  return { task: { id: 'defend', text: [defend.label, defend.status].filter(Boolean).join(' · '), disabled: blocked } };
}

/** Run GO's task, as the Menu's "What should I do next?" runs its rows (help/HelpMenu). */
export function runGoTask(c: CompanyState, task: GoTask, step: NextStep | undefined, h: GoHandlers): void {
  if (task.disabled) return;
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
export function useGoTask(company: CompanyState, defend: DefendState, now: number, today: string, opts: { raidOnScreen?: boolean; ready?: (c: CompanyState) => ReadyPrompt | null; off?: boolean }) {
  const c = useDeferredValue(company);
  const d = useDeferredValue(defend);
  const minute = Math.floor(now / 60_000); // the engine's clock reads move per minute, not per tick
  const { raidOnScreen, ready, off } = opts;
  return useMemo(() => {
    if (off) return null; // the switch is off: no reads at all
    try { return goTaskOf(c, d, now, today, { raidOnScreen, ready: ready?.(c) ?? null }); }
    catch { return goTaskOf(c, d, now, today, { raidOnScreen, ready: null }); }
  }, [c, d, minute, today, raidOnScreen, ready, off]); // eslint-disable-line react-hooks/exhaustive-deps
}

export interface GoBarProps {
  task: GoTask;
  onGo: () => void;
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

export function GoBar({ task, onGo, canBack, onBack, onTown, atTown, townDot, inline }: GoBarProps) {
  useGoBarMark();
  const lineId = useId();
  const bar: ReactNode = <nav className="k-gobar" aria-label="Main" data-gobar>
    <button type="button" className="k-gobar-btn k-gobar-back ds-press" aria-disabled={!canBack || undefined}
      onClick={e => { if (!canBack) { nope(e.currentTarget); return; } onBack(); }}>
      <Icon name="back" /><span>Back</span>
    </button>
    <button type="button" className="k-gobar-btn k-gobar-go ds-press" data-go={task.id} aria-disabled={task.disabled || undefined} aria-describedby={lineId}
      onClick={e => { if (task.disabled) { nope(e.currentTarget); return; } haptic('medium', e.currentTarget); onGo(); }}>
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
