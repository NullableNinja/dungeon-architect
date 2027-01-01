/**
 * v1.0 S6 (bundle budget, lead 2026-12-27): the Menu sheet's body, loaded when the menu opens (prefetched on idle once
 * the HUD button has mounted, so it is usually there at the tap). The search box, "What should I do next?" (./whatNext,
 * the one next-task engine) and the lazy lower half (./HubMore). HelpMenu keeps only the button and the drawer.
 */
import { Suspense, useMemo, useRef, useState } from 'react';
import { localDateKey } from '../../engine/daily';
import type { NextStep } from '../../engine/nextStep';
import { dismissOutcome } from '../../engine/raid';
import { lostDungeon } from '../../engine/lostDungeon';
import { useOddsVersion } from '../useOddsVersion';
import { UiIcon, uiIconUrl, type UiIconName } from '../art';
import { KitButton } from '../kit';
import { lazyScreen } from '../lazyScreens';
import { play } from '../sound';
import { Icon } from '../system/primitives';
import { runStep, stepTarget } from './runStep';
import { openEvents } from '../liveEvents/store';
import { useMusicRoute } from '../music/cues';
import { introActive, introAllows, introBeat } from '../../engine/intro/progress';
import { INTRO_SKIP_EVENT, SKIP_COPY, TOUR_STEP, TOUR_STEPS } from '../../engine/intro/layerCopy'; // E6 (audit A05): Skip tour lives here
import { whatNext, type WhatNext } from './whatNext';
import type { HelpMenuProps } from './HelpMenu';
import { featureOn } from '../../engine/features';
import { openGoCard } from '../shell/goCardStore'; // H1 h1-059 (redesign C): GO is the one advisor
import './hub.css';

/** The sheet's lower half (./HubMore): search results, quick settings and the help rows. */
const more = lazyScreen(() => import('./HubMore'), m => m.HubMore);
const HubMoreLazy = more.Component;
/** Start loading the lower half too (idempotent). */
export const prefetchHubMore = () => { more.fetch().catch(() => { /* retried on open */ }); };

const img = (name: UiIconName) => (uiIconUrl(name) ? <img src={uiIconUrl(name)} alt="" /> : <UiIcon name={name} />);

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
    {/* H1 h1-059 (redesign C step 1, docs/98): GO is the single advisor; the Menu points at it instead of answering again. */}
    {!q.trim() && showNext && (featureOn('redesignC')
      ? <button type="button" className="hh-more-row ds-press" data-next-go-card onClick={() => { play('tap'); p.onClose(); openGoCard('why'); }}>
        <span><b>What should I do next?</b><small>GO knows. Hold GO for why, and two other things worth doing.</small></span><Icon name="next" /></button>
      : <NextCard answer={answer} onRun={run} />)}
    {!q.trim() && introActive(p.company) && <TourRow company={p.company} onSkip={() => { p.onClose(); window.dispatchEvent(new Event(INTRO_SKIP_EVENT)); }} />}
    <Suspense fallback={null}>
      <HubMoreLazy company={p.company} q={q} quick={p.quick} onQuick={p.onQuick} onGo={t => { p.onClose(); p.go(t); }} onRule={page => { p.onClose(); p.onHandbook(page); }}
        onHandbook={() => { p.onClose(); p.onHandbook(); }} onMoved={p.onMoved} onAtoZ={() => { p.onClose(); p.onAtoZ(); }} onSettings={() => { p.onClose(); p.onSettings(); }} />
    </Suspense>
  </div>;
}

/** E6 (the lead's audit A05): the walkthrough's progress and its Skip, here instead of a pill floating over the HUD. */
function TourRow({ company, onSkip }: { company: HelpMenuProps['company']; onSkip: () => void }) {
  const beat = introBeat(company);
  const n = beat === 'done' ? TOUR_STEPS : TOUR_STEP[beat];
  return <button type="button" className="hh-more-row ds-press" data-intro-skip onClick={onSkip}>
    <span><b>{SKIP_COPY.chip}</b><small>{SKIP_COPY.menu.replace('{n}', String(n)).replace('{total}', String(TOUR_STEPS))}</small></span><Icon name="next" />
  </button>;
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
