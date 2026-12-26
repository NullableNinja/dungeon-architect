// v1.0 W4 (R-050, JUN-01 §3.2): the Spotlight, a "tap here" micro-tour. The screen dims, one real control is ringed, a
// paper finger points at it and one short line says what it does. Next / Done walks the steps; Skip (or Escape) ends
// it; tapping the highlighted control moves on too. Nothing is blocked: the dim lets every tap through. Presentation
// only: tours read the screen, never the rules, and save nothing themselves (a starter may mark `seen`).
import { Suspense, useEffect, useSyncExternalStore } from 'react';
import { lazyScreen } from '../lazyScreens';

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

// ---------- the host (v1.0 S6, bundle budget) ----------
const overlay = lazyScreen(() => import('./SpotlightOverlay'), m => m.SpotlightOverlay);
const Overlay = overlay.Component;
/** Load the overlay's chunk now (idempotent; tests await it). */
export const preloadSpotlight = (): Promise<unknown> => overlay.fetch();
/**
 * The Spotlight: mounted once at the app root. It renders the overlay only while a tour runs, loading its chunk the
 * first time (prefetched on idle, so a tour normally finds it ready).
 */
export function SpotlightHost() {
  const run = useTour();
  useEffect(() => {
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    const go = () => { preloadSpotlight().catch(() => { /* retried when a tour starts */ }); };
    if (idle) idle(go); else window.setTimeout(go, 1500);
  }, []);
  // Once loaded it stays mounted (as the host always was), so the end of a tour can hand focus back.
  return run || overlay.ready() ? <Suspense fallback={null}><Overlay /></Suspense> : null;
}
