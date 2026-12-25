// The street's scroll physics (Package B §2 / D §5): drag 1:1 with rubber-band ends, a fling's momentum (friction 0.94
// a frame), then a snap to the nearest building. Pure functions here (unit-tested); TownScreen applies them as one
// transform per layer per frame, so the drag never lays anything out.
import { useEffect, useRef } from 'react';
import { reducedMotion } from '../system/feel';

export const FRICTION = 0.94; // per 16.7 ms frame
export const DRAG_SLOP = 7; // px before a press becomes a drag (a drag never fires the building's tap)
export const SNAP_MS = 320;
/** Parallax factors: sky and volcano, ridges and towers, the street. */
export const PARALLAX = { far: 0.25, mid: 0.5, street: 1 } as const;

export const clampX = (x: number, max: number) => Math.max(0, Math.min(Math.max(0, max), x));
/** Past an end the street moves a third as far as the finger (the rubber band). */
export const rubber = (x: number, max: number) => (x < 0 ? x / 3 : x > max ? max + (x - max) / 3 : x);
/** One momentum step: position and velocity (px per ms) after `dt` ms; stops dead at an end. */
export function momentumStep(x: number, v: number, dt: number, max: number): { x: number; v: number } {
  const nx = x + v * dt;
  const c = clampX(nx, max);
  return { x: c, v: c !== nx ? 0 : v * FRICTION ** (dt / 16.7) };
}
/** Fling velocity from the last few samples [time ms, clientX]; a pause before release (> 90 ms) is no fling. */
export function flingVelocity(samples: readonly [number, number][], releasedAt: number): number {
  if (samples.length < 2) return 0;
  const a = samples[0]!, b = samples[samples.length - 1]!;
  if (releasedAt - b[0] > 90) return 0;
  return -(b[1] - a[1]) / Math.max(16, b[0] - a[0]);
}
/** The stop (a building's centre, in street px) nearest the middle of a view `vw` wide scrolled to `x`. */
export function nearestStop(stops: readonly number[], x: number, vw: number): number {
  const c = x + vw / 2;
  let best = 0;
  stops.forEach((s, i) => { if (Math.abs(s - c) < Math.abs(stops[best]! - c)) best = i; });
  return best;
}
/** Scroll position that centres stop `i`. */
export const xForStop = (stops: readonly number[], i: number, vw: number, max: number) => clampX((stops[i] ?? 0) - vw / 2, max);
/** e-inout cubic for glides. */
export const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);


export interface StreetApi { glideTo: (i: number, ms?: number) => void; walk: (dir: 1 | -1) => void; x: () => number }
/**
 * Drive the street: pointer drag, momentum, snap, wheel. `apply(x)` paints one position (transforms only);
 * `onStop(i)` reports the building now in the middle (React state changes only when it changes).
 */
export function useStreet(view: React.RefObject<HTMLElement | null>, opts: { width: () => number; stops: () => readonly number[]; apply: (x: number) => void; onStop: (i: number) => void; start: number }): StreetApi {
  const o = useRef(opts); o.current = opts;
  const st = useRef({ x: 0, v: 0, raf: 0, stop: -1 });
  type Ctl = StreetApi & { fling: (v: number) => void; paint: (x: number) => void; halt: () => void; max: () => number; glide: (to: number, ms: number) => void };
  const api = useRef<Ctl | null>(null);
  if (!api.current) {
    const max = () => Math.max(0, o.current.width() - (view.current?.clientWidth ?? 0));
    const paint = (x: number) => {
      st.current.x = x; o.current.apply(x);
      const i = nearestStop(o.current.stops(), clampX(x, max()), view.current?.clientWidth ?? 0);
      if (i !== st.current.stop) { st.current.stop = i; o.current.onStop(i); }
    };
    const stopAnim = () => { cancelAnimationFrame(st.current.raf); st.current.raf = 0; st.current.v = 0; };
    const glide = (to: number, ms: number) => {
      stopAnim();
      const from = st.current.x; const target = clampX(to, max());
      if (reducedMotion() || Math.abs(target - from) < 1 || ms <= 0) { paint(target); return; }
      const t0 = performance.now();
      const step = (t: number) => {
        const p = Math.min(1, (t - t0) / ms);
        paint(from + (target - from) * easeInOut(p));
        if (p < 1) st.current.raf = requestAnimationFrame(step); else st.current.raf = 0;
      };
      st.current.raf = requestAnimationFrame(step);
    };
    const snap = () => { const vw = view.current?.clientWidth ?? 0; const s = o.current.stops(); glide(xForStop(s, nearestStop(s, st.current.x, vw), vw, max()), SNAP_MS); };
    const fling = (v: number) => {
      stopAnim();
      if (reducedMotion() || Math.abs(v) < 0.05) { snap(); return; }
      st.current.v = v; let last = performance.now();
      const step = (t: number) => {
        const dt = Math.min(48, t - last); last = t;
        const n = momentumStep(st.current.x, st.current.v, dt, max());
        st.current.v = n.v; paint(n.x);
        if (Math.abs(n.v) > 0.05) st.current.raf = requestAnimationFrame(step); else { st.current.raf = 0; snap(); }
      };
      st.current.raf = requestAnimationFrame(step);
    };
    api.current = {
      glideTo: (i, ms) => { const vw = view.current?.clientWidth ?? 0; const s = o.current.stops(); const to = xForStop(s, i, vw, max()); glide(to, ms ?? Math.min(1100, SNAP_MS * Math.max(1, Math.abs(to - st.current.x) / Math.max(1, vw)))); },
      walk: dir => { const vw = view.current?.clientWidth ?? 0; const s = o.current.stops(); api.current!.glideTo(Math.max(0, Math.min(s.length - 1, nearestStop(s, st.current.x, vw) + dir))); },
      x: () => st.current.x,
      fling, paint, halt: stopAnim, max, glide,
    };
  }
  useEffect(() => {
    const el = view.current; if (!el) return;
    const a = api.current!;
    a.paint(clampX(st.current.x || o.current.start, a.max())); // keep a position a layout effect already set
    let drag: { x: number; y: number; X: number; id: number; hist: [number, number][]; on: boolean } | null = null;
    let swallow = false;
    const down = (e: PointerEvent) => { if (e.button > 0) return; a.halt(); drag = { x: e.clientX, y: e.clientY, X: st.current.x, id: e.pointerId, hist: [[performance.now(), e.clientX]], on: false }; swallow = false; };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (!drag.on) {
        if (Math.abs(dx) <= DRAG_SLOP || Math.abs(dx) <= Math.abs(e.clientY - drag.y)) return;
        drag.on = true; swallow = true; el.setPointerCapture?.(drag.id); el.classList.add('is-dragging');
        el.querySelector('.is-pressed')?.classList.remove('is-pressed');
      }
      a.paint(rubber(drag.X - dx, a.max()));
      drag.hist.push([performance.now(), e.clientX]); if (drag.hist.length > 6) drag.hist.shift();
    };
    const up = () => {
      if (!drag) return;
      const d = drag; drag = null; el.classList.remove('is-dragging');
      if (!d.on) return;
      const x = st.current.x;
      if (x < 0 || x > a.max()) { a.glide(clampX(x, a.max()), 260); return; }
      a.fling(flingVelocity(d.hist, performance.now()));
    };
    const click = (e: MouseEvent) => { if (swallow) { e.stopPropagation(); e.preventDefault(); swallow = false; } };
    const wheel = (e: WheelEvent) => {
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (!d) return;
      e.preventDefault(); a.halt(); a.paint(clampX(st.current.x + d, a.max()));
    };
    const resize = () => a.paint(clampX(st.current.x, a.max()));
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('click', click, true); el.addEventListener('wheel', wheel, { passive: false }); window.addEventListener('resize', resize);
    return () => {
      a.halt();
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
      el.removeEventListener('click', click, true); el.removeEventListener('wheel', wheel); window.removeEventListener('resize', resize);
    };
  }, [view]);
  return api.current;
}
