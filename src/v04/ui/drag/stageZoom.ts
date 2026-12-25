/**
 * Pan and pinch for a board stage (change 20261225-claude-remodel-drag-001). The stage is a scroll container with
 * `touch-action: none` (so a long-press drag is never stolen by the browser); this gives the finger its pan back, adds a
 * two-finger pinch and ctrl/⌘-wheel zoom. During a pinch only the content's `transform` changes; the new zoom is
 * committed once, on release, and the caller re-plots the board at that size (crisp, with 44 px tap boxes kept).
 */
export interface StageZoomOptions {
  /** The current zoom (1 = the whole board fits) and its range. */
  zoom: () => number; min: number; max: () => number;
  /** Commit a zoom; `fx`, `fy` are the focal point as fractions of the content box (keep it under the fingers). */
  onZoom: (zoom: number, fx: number, fy: number) => void;
  /** True while something is being carried: the stage leaves the pointers alone. */
  busy: () => boolean;
}
export function attachStageZoom(stage: HTMLElement, content: () => HTMLElement | null, o: StageZoomOptions): () => void {
  const pts = new Map<number, { x: number; y: number }>();
  let pan: { x: number; y: number; sl: number; st: number; moved: boolean } | null = null;
  let pinch: { d0: number; z0: number; fx: number; fy: number; ox: number; oy: number; scale: number } | null = null;
  const focal = (cx: number, cy: number) => {
    const el = content(); if (!el) return { fx: 0.5, fy: 0.5, ox: 0, oy: 0 };
    const r = el.getBoundingClientRect();
    return { fx: r.width ? (cx - r.left) / r.width : 0.5, fy: r.height ? (cy - r.top) / r.height : 0.5, ox: cx - r.left, oy: cy - r.top };
  };
  const preview = (scale: number) => { const el = content(); if (el && pinch) { el.style.transformOrigin = `${pinch.ox}px ${pinch.oy}px`; el.style.transform = `scale(${scale})`; } };
  const clear = () => { const el = content(); if (el) { el.style.transform = ''; el.style.transformOrigin = ''; } };
  const down = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' || o.busy()) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1) pan = { x: e.clientX, y: e.clientY, sl: stage.scrollLeft, st: stage.scrollTop, moved: false };
    if (pts.size === 2) {
      const [a, b] = [...pts.values()] as [{ x: number; y: number }, { x: number; y: number }];
      const f = focal((a.x + b.x) / 2, (a.y + b.y) / 2);
      pinch = { d0: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), z0: o.zoom(), ...f, scale: 1 };
      pan = null;
    }
  };
  const move = (e: PointerEvent) => {
    if (!pts.has(e.pointerId)) return;
    if (o.busy()) { pts.clear(); pan = null; if (pinch) { pinch = null; clear(); } return; }
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pts.size >= 2) {
      const [a, b] = [...pts.values()] as [{ x: number; y: number }, { x: number; y: number }];
      const z = Math.min(o.max(), Math.max(o.min, pinch.z0 * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d0));
      pinch.scale = z / pinch.z0; preview(pinch.scale); return;
    }
    if (pan) {
      const dx = e.clientX - pan.x, dy = e.clientY - pan.y;
      if (!pan.moved && Math.hypot(dx, dy) > 8) pan.moved = true;
      if (pan.moved) { stage.scrollLeft = pan.sl - dx; stage.scrollTop = pan.st - dy; }
    }
  };
  const up = (e: PointerEvent) => {
    if (!pts.delete(e.pointerId)) return;
    if (pinch && pts.size < 2) { const p = pinch; pinch = null; clear(); if (Math.abs(p.scale - 1) > 0.02) o.onZoom(p.z0 * p.scale, p.fx, p.fy); }
    if (!pts.size) pan = null;
  };
  const wheel = (e: WheelEvent) => {
    if (!(e.ctrlKey || e.metaKey) || o.busy()) return;
    e.preventDefault();
    const f = focal(e.clientX, e.clientY);
    const z = Math.min(o.max(), Math.max(o.min, o.zoom() * (e.deltaY < 0 ? 1.25 : 0.8)));
    if (z !== o.zoom()) o.onZoom(z, f.fx, f.fy);
  };
  stage.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  stage.addEventListener('wheel', wheel, { passive: false });
  return () => {
    stage.removeEventListener('pointerdown', down);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
    stage.removeEventListener('wheel', wheel);
    clear();
  };
}
