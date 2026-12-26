import { useEffect, useLayoutEffect, useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { isInterim } from '../../engine/firstSession';
import type { Act } from '../act';
import { StaffSprite } from '../art05';
import { staffFor } from '../../engine/monsterLooks';
import { COACH, COACH_IDS, type CoachId } from './handbookCore';
import { introAllows } from '../../engine/intro/progress';
import { coachMarks, coachMoment, coachStep, markAllSeen, markSeen } from './seen';
import './help.css';

// v0.8 WP-04: the coach is a one-line chip with a paper finger on the real control (designer brief WP-04, design A).
/** The control each chip points at (null: no pointer, the chip floats at the top). */
export const COACH_TARGET: Record<CoachId, string | null> = {
  roll: '.v5-roll', fork: '.v5-fork-bar button', battle: null, report: '.v5-outcome-actions .v4-primary',
};
/** Overlays that hide the chip while they are up (the Incident Report, drawers). */
const COVERS = '.v5-intro, .v6-drawer';
type Spot = { left: number; top: number; width: number; height: number } | null;

/** The line for a chip: the report after a new company's first win names the Interim Supervisor it just earned. */
export function coachLine(c: CompanyState, step: CoachId): string {
  if (step === 'report' && c.lastOutcome?.won && c.dungeons.some(isInterim) && c.counters.raidsWon === 1) {
    return 'Repelled! An Interim Supervisor now earns while you’re away.';
  }
  return COACH[step];
}

/**
 * The guided first raid: one line at a time, anchored above the control it names, with a pulsing paper finger on that
 * control. It never covers or pushes the Roll button. A chip shows once and goes when the player acts (its moment
 * passes); "Skip" ends the orientation. Marks are saved as `coach:<step>`, so nothing repeats after a reload.
 */
export function Coach({ company, act, forced = false }: { company: CompanyState; act: Act; forced?: boolean }) {
  // E6: during the Dungeon 1 walkthrough its coach marks are the only voice, so these chips are absent (hidden means absent).
  const due = forced || introAllows(company, 'coach_chips') ? coachStep(company, forced) : null;
  const dueMoment = due ? coachMoment(company, due) : null;
  const [held, setHeld] = useState<{ step: CoachId; moment: string } | null>(null);
  // Showing a chip is reading it: mark it now, and hold it on screen until its moment passes.
  useEffect(() => {
    if (!due || !dueMoment) return;
    setHeld({ step: due, moment: dueMoment });
    act(c => markAllSeen(c, coachMarks(due)));
  }, [due, dueMoment, act]);
  const step = due ?? (held && coachMoment(company, held.step) === held.moment ? held.step : null);
  const spot = useSpot(step);
  if (!step || spot === 'covered') return null;
  const skip = () => { setHeld(null); act(c => markSeen(c, 'orientation')); };
  const n = COACH_IDS.indexOf(step) + 1;
  const vh = typeof window === 'undefined' ? 0 : window.innerHeight;
  const place = spot ? { bottom: Math.max(8, vh - spot.top + 14) } : undefined;
  return <>
    <aside className={`v8-coach ${spot ? 'anchored' : 'floating'}`} role="status" aria-live="polite" aria-label="Orientation" data-step={step} style={place}>
      <span className="v8-coach-who" aria-hidden="true"><StaffSprite look={staffFor(['executive assistant'], 'coach').id} /></span>
      <small className="v8-coach-count" aria-label={`Step ${n} of ${COACH_IDS.length}`}>{n}/{COACH_IDS.length}</small>
      <span className="v8-coach-line">{coachLine(company, step)}</span>
      {step !== 'report' && <button type="button" className="v8-coach-skip" onClick={skip}>Skip</button>}
    </aside>
    {spot && <PaperFinger spot={spot} />}
  </>;
}

/** The pulsing paper finger, pressing on the middle of the target control. Code-drawn until the ornament atlas cell lands (v1.0 W4: shared with the Spotlight). */
export function PaperFinger({ spot }: { spot: NonNullable<Spot> }) {
  return <span className="v8-finger" aria-hidden="true" style={{ left: spot.left + spot.width / 2 - 14, top: spot.top + spot.height / 2 - 6 }}>
    <svg viewBox="0 0 32 40" width="32" height="40">
      <path d="M12 3c2.2 0 3.5 1.6 3.5 3.8v10.4l1-.4c1.8-.7 3.6.2 4 2l.3-.1c1.9-.6 3.7.4 4 2.3 1.9-.4 3.6.8 3.6 2.8v6.5c0 5.4-4 9.2-9.5 9.2h-2.6c-3.6 0-5.8-1.5-7.6-4.3L3.4 26c-1.1-1.7-.6-3.6 1-4.3 1.5-.6 2.9 0 3.9 1.3l.2.3V6.8C8.5 4.6 9.8 3 12 3z"
        fill="#f6ead3" stroke="#2a1a12" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M8.6 31.5c2 2.8 4 4 7.3 4h2.6" fill="none" stroke="#c9b48e" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  </span>;
}

/** Where the step's control is on screen (fixed coordinates), null when it has none, or 'covered' under an overlay. */
function useSpot(step: CoachId | null): Spot | 'covered' {
  const [spot, setSpot] = useState<Spot | 'covered'>(null);
  useLayoutEffect(() => {
    if (!step || typeof document === 'undefined') { setSpot(null); return; }
    const selector = COACH_TARGET[step];
    let last = '', scrolled = false;
    const measure = () => {
      let next: Spot | 'covered' = null;
      if (document.querySelector(COVERS)) next = 'covered';
      else if (selector) {
        const el = document.querySelector(selector);
        const r = el?.getBoundingClientRect();
        if (el && r && r.width > 0) {
          // Point only at a control the player can actually tap: if it is scrolled away or under the tab bar, bring it
          // into view once (the chip floats meanwhile).
          const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          if (hit && (hit === el || el.contains(hit))) next = { left: r.left, top: r.top, width: r.width, height: r.height };
          else if (!scrolled) { scrolled = true; el.scrollIntoView?.({ block: 'center' }); }
        }
      }
      const key = JSON.stringify(next);
      if (key !== last) { last = key; setSpot(next); }
    };
    measure();
    const t = window.setInterval(measure, 200);
    window.addEventListener('resize', measure);
    return () => { window.clearInterval(t); window.removeEventListener('resize', measure); };
  }, [step]);
  return spot;
}
// end v0.8 WP-04
