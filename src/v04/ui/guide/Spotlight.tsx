// v1.0 W4 (R-050, JUN-01 §3.2): the Spotlight, a "tap here" micro-tour. The screen dims, one real control is ringed, a
// paper finger points at it and one short line says what it does. Next / Done walks the steps; Skip (or Escape) ends
// it; tapping the highlighted control moves on too. Nothing is blocked: the dim lets every tap through. Presentation
// only: tours read the screen, never the rules, and save nothing themselves (a starter may mark `seen`).
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { PaperFinger } from '../help/Coach';
import { useGuideTurn } from './queue';
import { useFocusTrap } from '../focus'; // v1.0 W5 R-033
import './guide.css';

/** One step: a CSS selector for the control (the first visible, tappable match wins) and its one line (≤ 110 chars). */
export interface SpotStep { target: string; line: string }
/** A tour: 1–3 steps. `onEnd(done)` runs once: done is true after the last step, false when skipped or lost. */
export interface Tour { id: string; steps: readonly SpotStep[]; onEnd?: (done: boolean) => void }
/** The longest line a step may carry (the coach's limit). */
export const SPOT_LINE_MAX = 110;
/** A target that cannot be found (screen changed, control gone) ends the tour after this long (ms). */
export const SPOT_LOST_MS = 10_000;

// ---------- the tour store (one tour at a time) ----------
type Running = { tour: Tour; index: number };
let running: Running | null = null;
const listeners = new Set<() => void>();
const notify = () => { for (const l of listeners) l(); };

/** Start a tour, replacing any tour already running. It waits for the guidance queue (R-023) before it shows. */
export function startTour(tour: Tour): void {
  if (!tour.steps.length) return;
  const before = running;
  running = { tour, index: 0 };
  before?.tour.onEnd?.(false);
  notify();
}
/** End the running tour (`done`: finished rather than skipped). */
export function endTour(done = false): void {
  const was = running;
  if (!was) return;
  running = null;
  notify();
  was.tour.onEnd?.(done);
}
/** Move to the next step, or finish after the last one. */
export function nextStep(): void {
  if (!running) return;
  if (running.index + 1 >= running.tour.steps.length) { endTour(true); return; }
  running = { ...running, index: running.index + 1 };
  notify();
}
/** The running tour and step, or null (for tests and for surfaces that should wait). */
export const currentTour = (): Running | null => running;
export function useTour(): Running | null {
  return useSyncExternalStore(l => { listeners.add(l); return () => listeners.delete(l); }, () => running, () => null);
}

// ---------- finding the control ----------
type Box = { left: number; top: number; width: number; height: number };
/** The first match of `selector` that is on screen and not covered by another layer (the tour chip itself excepted). */
function locate(selector: string): { el: Element; box: Box } | 'offscreen' | null {
  let offscreen: Element | null = null;
  let list: Element[] = [];
  try { list = Array.from(document.querySelectorAll(selector)); } catch { return null; }
  for (const el of list) {
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (y < 0 || y > window.innerHeight || x < 0 || x > window.innerWidth) { offscreen ??= el; continue; }
    const hit = document.elementFromPoint(x, y);
    if (hit && (hit === el || el.contains(hit) || hit.closest('.vg-spot-chip'))) return { el, box: { left: r.left, top: r.top, width: r.width, height: r.height } };
  }
  if (offscreen) { offscreen.scrollIntoView?.({ block: 'center' }); return 'offscreen'; }
  return null;
}

/**
 * Mount once at the app root. It shows the running tour's step over whatever screen holds its control, waiting while
 * the control is missing or covered (a drawer opening, a tab loading), and gives up quietly after SPOT_LOST_MS.
 */
export function SpotlightHost() {
  const run = useTour();
  const granted = useGuideTurn('spotlight', run?.tour.id ?? '', !!run);
  const step = run && granted ? run.tour.steps[run.index] ?? null : null;
  const [spot, setSpot] = useState<{ el: Element; box: Box } | null>(null);
  // Whether the next step's control is on the page yet: when it only appears after tapping this one (a drawer, the
  // Remodel editor), the chip offers no Next, and tapping the highlighted control moves on.
  const [nextReady, setNextReady] = useState(true);
  const lineId = useId();
  const primary = useRef<HTMLButtonElement>(null);
  const chip = useRef<HTMLElement>(null);
  const returnTo = useRef<Element | null>(null);
  const key = run ? `${run.tour.id}:${run.index}` : '';

  // Measure the target every 200 ms (layouts move: drawers slide, lists load, the board scrolls).
  useLayoutEffect(() => {
    setSpot(null);
    if (!step || typeof document === 'undefined') return;
    let lostSince = Date.now(), last = '';
    const following = run?.tour.steps[run.index + 1]?.target;
    const measure = () => {
      if (following) { let ready = false; try { ready = !!document.querySelector(following); } catch { /* bad selector */ } setNextReady(ready); } else setNextReady(true);
      const found = locate(step.target);
      if (found && found !== 'offscreen') {
        lostSince = Date.now();
        const k = JSON.stringify(found.box);
        if (k !== last) { last = k; setSpot(found); }
      } else {
        if (last) { last = ''; setSpot(null); }
        if (Date.now() - lostSince > SPOT_LOST_MS) endTour(false);
      }
    };
    measure();
    const t = window.setInterval(measure, 200);
    window.addEventListener('resize', measure);
    return () => { window.clearInterval(t); window.removeEventListener('resize', measure); };
  }, [key, step]);

  // Tapping the highlighted control is doing the thing: move on once its own handler has run.
  const target = spot?.el ?? null;
  useEffect(() => {
    if (!target) return;
    const onTap = (e: Event) => { if (e.target instanceof Node && target.contains(e.target)) window.setTimeout(nextStep, 60); };
    document.addEventListener('click', onTap, true);
    target.setAttribute('aria-describedby', lineId);
    target.setAttribute('data-spotlit', 'true');
    return () => { document.removeEventListener('click', onTap, true); target.removeAttribute('aria-describedby'); target.removeAttribute('data-spotlit'); };
  }, [target, lineId]);

  // Focus: the chip's main button while a step is up (Enter = Next), or the control itself when tapping it is the way
  // on; back where it was when the tour ends.
  const visible = !!spot;
  useEffect(() => {
    if (!visible) return;
    if (!returnTo.current) returnTo.current = document.activeElement;
    if (primary.current) primary.current.focus({ preventScroll: true });
    else if (target instanceof HTMLElement) target.focus({ preventScroll: true });
  }, [visible, key, nextReady]); // eslint-disable-line react-hooks/exhaustive-deps
  // v1.0 W5 R-033: while a step is up, Tab stays in the tip and the control it points at (tapping that control is the way on).
  useFocusTrap(visible, () => [chip.current, target instanceof HTMLElement ? target : null], [target, key]);
  useEffect(() => {
    if (run) return;
    const back = returnTo.current;
    returnTo.current = null;
    if (back instanceof HTMLElement && back.isConnected) back.focus({ preventScroll: true });
  }, [run]);
  useEffect(() => {
    if (!run) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') endTour(false); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [run]);

  if (!run || !step || !spot || typeof document === 'undefined') return null;
  const { box } = spot;
  const vh = window.innerHeight, vw = window.innerWidth, pad = 6;
  const below = box.top + box.height / 2 < vh / 2;
  const chipStyle = below ? { top: Math.min(vh - 140, box.top + box.height + 18) } : { bottom: Math.min(vh - 140, vh - box.top + 18) };
  const total = run.tour.steps.length, last = run.index + 1 >= total;
  const arrow = Math.max(24, Math.min(vw - 24, box.left + box.width / 2));
  return createPortal(<div className="vg-spot" data-tour={run.tour.id} data-step={run.index + 1}>
    <span className="vg-spot-ring" aria-hidden="true" style={{ left: box.left - pad, top: box.top - pad, width: box.width + pad * 2, height: box.height + pad * 2 }} />
    <PaperFinger spot={box} />
    <section ref={chip} className={`vg-spot-chip ${below ? 'below' : 'above'}`} role="dialog" aria-modal="false" aria-label="Tip" aria-describedby={lineId}
      style={{ ...chipStyle, ['--arrow-x' as string]: `${arrow}px` }}>
      {total > 1 && <small className="vg-spot-count"><span aria-hidden="true">{run.index + 1}/{total}</span><span className="a11y-sr">Step {run.index + 1} of {total}</span></small>}
      <p className="vg-spot-line" id={lineId}>{step.line}</p>
      <div className="vg-spot-actions">
        <button type="button" className="vg-spot-skip" aria-label="Skip tip" onClick={() => endTour(false)}>Skip</button>
        {(last || nextReady) ? <button type="button" className="vg-spot-next" ref={primary} onClick={nextStep}>{last ? 'Done' : 'Next'}</button>
          : <small className="vg-spot-hint">Tap the highlighted control</small>}
      </div>
    </section>
  </div>, document.body);
}
