/**
 * v1.0 S6 (doc 69 step 6, lane 5 Menu MN-1..3): the Menu as the help hub. The HUD's menu button opens one tall sheet:
 * - one search for rooms and rules (Rooms from the A to Z, Rules from the Handbook's questions);
 * - "What should I do next?", the same ranking as the Now cell (./whatNext), with one tap to do it;
 * - the three settings players change most (Text size, Sound, Motion), applied at once;
 * - Handbook, Where did it go?, Everything A to Z and Settings.
 * E6 coach targets (`data-intro`, engine/intro/beats.ts COACH_TARGETS): `menu` on the HUD button, `next-step` on the
 * answer's Go (proposed to E6; the coach layer rings only listed targets, so they are inert until listed).
 */
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { localDateKey } from '../../engine/daily';
import type { NextStep } from '../../engine/nextStep';
import { dismissOutcome } from '../../engine/raid';
import { lostDungeon } from '../../engine/lostDungeon';
import { useOddsVersion } from '../useOddsVersion';
import type { Act } from '../act';
import { UiIcon, uiIconUrl, type UiIconName } from '../art';
import type { TextSize } from '../a11y/textPrefs';
import { KitButton } from '../kit';
import { lazyScreen } from '../lazyScreens';
import { Drawer } from '../paper';
import type { NavTarget } from '../rooms';
import { play } from '../sound';
import { haptic } from '../system/feel';
import type { MotionChoice } from '../system/feel';
import { Icon } from '../system/primitives';
import type { PageId } from './handbookCore';
import { runStep, stepTarget } from './runStep';
import { openEvents } from '../liveEvents/store';
import { useMusicRoute } from '../music/cues';
import { introAllows } from '../../engine/intro/progress'; // E3: the store file, not the index (bundle budget)
import { whatNext, type ReadyPrompt, type WhatNext } from './whatNext';
import './hub.css';

/** v1.0 S6 (bundle budget): the sheet's lazy half (./HubMore), prefetched on idle once the menu button has mounted. */
const more = lazyScreen(() => import('./HubMore'), m => m.HubMore);
const moved = lazyScreen(() => import('./HubMore'), m => m.MovedSheet);
const HubMoreLazy = more.Component, MovedSheetLazy = moved.Component;
/** Start loading the sheet's lazy half (idempotent). */
export const prefetchHelpHub = () => { more.fetch().catch(() => { /* retried on open */ }); moved.fetch().catch(() => { /* retried on open */ }); };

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

const img = (name: UiIconName) => (uiIconUrl(name) ? <img src={uiIconUrl(name)} alt="" /> : <UiIcon name={name} />);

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
      {open && <HelpHub {...p} onClose={close} onMoved={() => { close(); setMoved(true); }} />}
    </Drawer>
    {(movedOpen || moved.ready()) && <Suspense fallback={null}><MovedSheetLazy open={movedOpen} company={p.company} onClose={() => setMoved(false)} onGo={t => { setMoved(false); p.go(t); }} /></Suspense>}
  </>;
}

/** The sheet's body (exported for static-markup tests). */
export function HelpHub(p: HelpMenuProps & { onClose: () => void; onMoved: () => void }) {
  const [q, setQ] = useState('');
  const input = useRef<HTMLInputElement>(null);
  // A function is read only while the menu is open: readyForNext runs scratch raids for each new state.
  useMusicRoute('menu'); // E7: the hub has the menu music while it is open
  // E6: during the Dungeon 1 walkthrough the answer is absent unless the caller says otherwise (hidden means absent).
  const showNext = p.showNext ?? introAllows(p.company, 'next_step');
  const oddsV = useOddsVersion(); // H1 h1-020: the answer once its odds are in
  const lost = lostDungeon(p.company); // H1 h1-018: the report on the board, or filed while `lossStreak` counts
  const note = useMemo(() => { if (lost === null || !p.strengthNote) return null; try { return p.strengthNote(p.company, lost); } catch { return null; } }, [p.company, lost, p.strengthNote, oddsV]);
  const answer = useMemo(() => whatNext(p.company, p.now ?? Date.now(), p.today ?? localDateKey(new Date()), { ready: typeof p.ready === 'function' ? p.ready(p.company) : p.ready }), [p.company, p.now, p.today, p.ready, oddsV]);
  const run = (s: NextStep) => {
    play('tap'); p.onClose();
    // A finished report covers the board: a row that needs the board files it first (as the report's own Stations link does).
    if (s.id === 'resume-raid' && p.onResume) { p.onResume(); return; } // straight back into the raid, as Defend's Resume
    if (s.id.startsWith('event:')) { openEvents('week', 'Menu'); return; } // E3: the events hub (doc 72)
    if (p.company.lastOutcome && s.id !== 'read-report' && stepTarget(s)?.room === 'dungeons') p.act(dismissOutcome);
    runStep(s, { act: p.act, go: p.go });
  };
  return <div className="hh">
    <label className="hh-search">{img('help')}
      <input ref={input} type="search" placeholder="Find a room or a rule" aria-label="Find a room or a rule" value={q} onChange={e => setQ(e.target.value)} data-help-search />
    </label>
    {!q.trim() && note && <p className="hh-note" data-strength-note>{note.line}</p>}
    {!q.trim() && showNext && <NextCard answer={answer} onRun={run} />}
    <Suspense fallback={null}>
      <HubMoreLazy company={p.company} q={q} quick={p.quick} onQuick={p.onQuick} onGo={t => { p.onClose(); p.go(t); }} onRule={page => { p.onClose(); p.onHandbook(page); }}
        onHandbook={() => { p.onClose(); p.onHandbook(); }} onMoved={p.onMoved} onAtoZ={() => { p.onClose(); p.onAtoZ(); }} onSettings={() => { p.onClose(); p.onSettings(); }} />
    </Suspense>
  </div>;
}

/** The big answer: what to do, why, what it costs, and one button. */
export function NextCard({ answer, onRun }: { answer: WhatNext; onRun: (s: NextStep) => void }) {
  const s = answer.step;
  if (!s) return <section className="hh-next is-done" data-next-answer="caught-up" aria-label="What should I do next?">
    <span className="hh-next-k">What should I do next?</span>
    <b className="hh-next-t">All caught up</b>
    <span className="hh-next-m">Nothing needs you right now. Press Defend to raid again, or come back when your supervisors have earned.</span>
    <Wait w={answer.waiting} />
  </section>;
  return <section className="hh-next" data-next-answer={answer.kind} data-step={s.id} aria-label="What should I do next?">
    <span className="hh-next-k">What should I do next?</span>
    {answer.context && <span className="hh-next-ctx">{answer.context}</span>}
    <b className="hh-next-t">{s.text}</b>
    <span className="hh-next-m">{s.why}</span>
    <div className="hh-next-foot">
      <span className={`hh-cost${s.free ? ' is-free' : ''}`}>{s.cost}</span>
      <KitButton variant="primary" className="hh-next-go" data-next-go data-intro="next-step" onClick={() => onRun(s)}>{s.free ? 'Go' : 'Do it'}</KitButton>
    </div>
    {answer.more.length > 0 && <ol className="hh-more" aria-label="Also worth doing">
      {answer.more.map(m => <li key={m.id} data-step={m.id}><button type="button" className="hh-more-row ds-press" onClick={() => onRun(m)}>
        <span><b>{m.text}</b><small>{m.cost}</small></span><Icon name="next" /></button></li>)}
    </ol>}
    <Wait w={answer.waiting} />
  </section>;
}

/** "Promotion · Might 60 of 70" with a bar (the lock / progress form; never a cut-off sentence). */
function Wait({ w }: { w: WhatNext['waiting'] }) {
  if (!w) return null;
  return <div className="hh-next-wait" data-waiting><span>{w.text}</span>
    <span className="hh-bar" role="progressbar" aria-label={w.text} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(w.progress * 100)}><i style={{ width: `${Math.round(Math.min(1, w.progress) * 100)}%` }} /></span>
  </div>;
}
