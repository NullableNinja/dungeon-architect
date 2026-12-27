/**
 * v1.0 S6 (doc 69 step 6, lane 5 Menu MN-1..3): the Menu as the help hub. The HUD's menu button opens one tall sheet:
 * - one search for rooms and rules (Rooms from the A to Z, Rules from the Handbook's questions);
 * - "What should I do next?", the one next-task engine (./whatNext over engine/nextTask), with one tap to do it;
 * - the three settings players change most (Text size, Sound, Motion), applied at once;
 * - Handbook, Where did it go?, Everything A to Z and Settings.
 * E6 coach targets (`data-intro`, engine/intro/beats.ts COACH_TARGETS): `menu` on the HUD button, `next-step` on the
 * answer's Go (proposed to E6; the coach layer rings only listed targets, so they are inert until listed).
 */
import { Suspense, useEffect, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import type { Act } from '../act';
import type { TextSize } from '../a11y/textPrefs';
import { lazyScreen } from '../lazyScreens';
import { Drawer } from '../paper';
import type { NavTarget } from '../rooms';
import { play } from '../sound';
import { haptic } from '../system/feel';
import type { MotionChoice } from '../system/feel';
import { Icon } from '../system/primitives';
import type { PageId } from './handbookCore';
import type { ReadyPrompt } from './whatNext';

/**
 * v1.0 S6 (bundle budget): the sheet's body (./HubSheet, the answer card and search) and its lower half (./HubMore) are
 * lazy chunks, prefetched on idle once the menu button has mounted and again on press.
 */
const sheet = lazyScreen(() => import('./HubSheet'), m => m.HelpHub);
const moved = lazyScreen(() => import('./HubMore'), m => m.MovedSheet);
const HelpHubLazy = sheet.Component, MovedSheetLazy = moved.Component;
/** Start loading the sheet (idempotent). */
export const prefetchHelpHub = () => {
  sheet.fetch().then(m => m.prefetchHubMore?.()).catch(() => { /* retried on open */ });
  moved.fetch().catch(() => { /* retried on open */ });
};

export interface QuickSettings { textSize: TextSize; sound: boolean; motion: MotionChoice }
export interface HelpMenuProps {
  company: CompanyState;
  act: Act;
  go: (t: NavTarget) => void;
  quick: QuickSettings;
  onQuick: (patch: Partial<QuickSettings>) => void;
  onSettings: () => void;
  onHandbook: (page?: PageId) => void;
  onAtoZ: () => void;
  /** Reopen the raid in progress (Defend's Resume): "Finish the raid" is then one tap (Q1, what-next spec). */
  onResume?: () => void;
  /** The engine's Ready prompt (progression.readyForNext), once it reaches claude/v1-build; it outranks every row. */
  ready?: ReadyPrompt | null | ((c: CompanyState) => ReadyPrompt | null);
  /**
   * The walkthrough's gate for the answer (`introAllows(company, 'next_step')`, E6): false hides the card (hidden means
   * absent: during Dungeon 1 the walkthrough is the only guide voice). Search, settings and the help rows stay.
   */
  showNext?: boolean;
  /**
   * H1 h1-013 (lead: S6 shows it): engine/advice.ts `strengthNote(c, n)`, once it reaches the base. After a loss, when no
   * fix lifts the odds band, its `line` heads the hub. Read only while the Menu is open and no raid runs (15–80 ms cold).
   */
  strengthNote?: (c: CompanyState, n: number) => { line: string } | null;
  /** Fixed time and day (tests and shots); live by default. */
  now?: number;
  today?: string;
}


/** The HUD's menu button and its help hub sheet. */
export function HelpMenu(p: HelpMenuProps) {
  const [open, setOpen] = useState(false);
  const [movedOpen, setMoved] = useState(false);
  const close = () => setOpen(false);
  useEffect(() => { const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback; if (idle) idle(prefetchHelpHub); else window.setTimeout(prefetchHelpHub, 1500); }, []);
  return <>
    <button type="button" className="ds-menu ds-press" aria-label="Menu" aria-haspopup="dialog" aria-expanded={open} data-help-menu data-intro="menu"
      onPointerDown={prefetchHelpHub} onClick={e => { play('tap'); haptic('tick', e.currentTarget); setOpen(o => !o); }}><span><Icon name="menu" /></span></button>
    <Drawer open={open} onClose={close} title="Menu" className="hh-sheet">
      {open && <Suspense fallback={null}><HelpHubLazy {...p} onClose={close} onMoved={() => { close(); setMoved(true); }} /></Suspense>}
    </Drawer>
    {(movedOpen || moved.ready()) && <Suspense fallback={null}><MovedSheetLazy open={movedOpen} company={p.company} onClose={() => setMoved(false)} onGo={t => { setMoved(false); p.go(t); }} /></Suspense>}
  </>;
}
