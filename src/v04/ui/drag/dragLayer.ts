/**
 * The drag layer (Package A prototype 02, change 20261225-claude-remodel-drag-001): pointer drag with a lifted ghost,
 * for any board editor (Remodel today; staffing can reuse it). Framework-free: React renders the sources, the targets
 * and the ghost; this moves the ghost and says which target is under it.
 *
 * - Touch lifts on a long-press (220 ms) without moving; moving first is a scroll or a pan, never a drag. Sources marked
 *   `flickUp` (a horizontal tray) also lift on an upward flick, so a sideways swipe still scrolls the tray.
 * - A mouse or pen lifts after a 6 px move. A click without moving stays a click (the tap-tap path).
 * - While carrying: pointer events only, the ghost moves by `transform` once per animation frame, and nothing reads
 *   layout. Target boxes are measured once at lift (in the scroller's content space, so auto-scroll near its edges keeps
 *   them right without measuring again); the scroll offset is tracked from scroll events.
 * - Native scrolling is held off with a non-passive touchmove only while carrying; the click after a drag and the
 *   long-press context menu are swallowed.
 */
export interface DragBox { x: number; y: number; w: number; h: number }
export interface DragTarget<T> { el: HTMLElement; data: T }
export interface DragHit<T> extends DragTarget<T> {
  /** The target's box: in the scroller's content space when `inScroller`, else in viewport (client) space. */
  box: DragBox; inScroller: boolean;
}
export interface DragSource<P> { payload: P; el: HTMLElement; flickUp?: boolean }
export interface DragLayerOptions<P, T> {
  /** Pointer downs inside this element can start a drag. */
  root: HTMLElement;
  source: (el: Element) => DragSource<P> | null;
  /** Where the payload can be dropped (called once, at lift). */
  targets: (payload: P) => DragTarget<T>[];
  /** The element that follows the finger (rendered by the caller, positioned fixed at 0,0). */
  ghost: () => HTMLElement | null;
  /** A scroll container holding most targets: it auto-scrolls near its edges while carrying. */
  scroller?: () => HTMLElement | null;
  onLift?: (payload: P, el: HTMLElement) => void;
  onHover?: (hit: DragHit<T> | null, payload: P) => void;
  /** The drop: `hit` is the target under the ghost, or null (dropped on nothing). */
  onDrop?: (hit: DragHit<T> | null, payload: P) => void;
  /** Escape, a cancelled pointer, or `cancel()`. */
  onCancel?: (payload: P) => void;
  /** After a drop or a cancel. */
  onEnd?: () => void;
  longPressMs?: number;
  /** Touch: the ghost rides this far above the finger, and hit-testing uses the ghost's centre. */
  liftPx?: number;
}

const MOUSE_SLOP = 6, TOUCH_SLOP = 8, EDGE = 36, EDGE_SPEED = 14, HIT_PAD = 6, HIT_NEAR = 28;

export class DragLayer<P, T> {
  private o: DragLayerOptions<P, T>;
  private cur: null | {
    payload: P; src: HTMLElement; ghost: HTMLElement | null; hits: DragHit<T>[]; hover: DragHit<T> | null; touch: boolean;
    x: number; y: number; scroller: HTMLElement | null; sRect: DOMRect | null; sx: number; sy: number; gw: number; gh: number; armed: boolean;
  } = null;
  private pending: null | { id: number; timer: ReturnType<typeof setTimeout> | null; x0: number; y0: number; x: number; y: number; src: DragSource<P>; touch: boolean } = null;
  private frame = 0;
  /** The click a drag's own pointerup (or touchend) produces: swallowed, however late a busy main thread delivers it. */
  private swallow = false;
  private swallowTimer: ReturnType<typeof setTimeout> | null = null;
  private off: (() => void)[] = [];

  constructor(options: DragLayerOptions<P, T>) {
    this.o = options;
    const root = options.root;
    const on = <K extends keyof WindowEventMap>(t: EventTarget, type: K | string, fn: (e: never) => void, opts?: AddEventListenerOptions) => {
      t.addEventListener(type, fn as EventListener, opts); this.off.push(() => t.removeEventListener(type, fn as EventListener, opts));
    };
    on(root, 'pointerdown', (e: PointerEvent) => this.down(e));
    on(window, 'pointermove', (e: PointerEvent) => this.move(e), { passive: true });
    on(window, 'pointerup', (e: PointerEvent) => this.up(e));
    on(window, 'pointercancel', (e: PointerEvent) => this.cancelPointer(e));
    on(window, 'touchmove', (e: TouchEvent) => { if (this.cur && e.cancelable) e.preventDefault(); }, { passive: false });
    // On the window, not the root: a release off the board sends its click to the common ancestor of press and release
    // (a sheet's scrim, which closes the sheet on click; REX22-01), outside the root.
    on(window, 'pointerdown', () => { this.swallow = false; }, { capture: true }); // any new press: the last drag's click never came
    on(window, 'click', (e: MouseEvent) => { if (this.swallow) { e.preventDefault(); e.stopPropagation(); this.swallow = false; } }, { capture: true });
    on(root, 'contextmenu', (e: MouseEvent) => { if (this.pending || this.cur || (e.target instanceof Element && this.o.source(e.target))) e.preventDefault(); });
    on(window, 'keydown', (e: KeyboardEvent) => { if (this.cur && e.key === 'Escape') { e.preventDefault(); this.finish(true); } }, { capture: true });
    on(window, 'blur', () => this.finish(true));
  }
  get active() { return !!this.cur; }
  get carrying(): P | null { return this.cur?.payload ?? null; }
  destroy() { this.finish(true); this.clearPending(); if (this.swallowTimer) clearTimeout(this.swallowTimer); this.off.forEach(f => f()); this.off = []; }
  cancel() { this.finish(true); }

  private down(e: PointerEvent) {
    this.swallow = false; // a new gesture: the last drag's click never came
    if (this.cur || this.pending || (e.pointerType === 'mouse' && e.button !== 0) || !(e.target instanceof Element)) return;
    const src = this.o.source(e.target);
    if (!src) return;
    const touch = e.pointerType !== 'mouse' && e.pointerType !== 'pen';
    this.pending = { id: e.pointerId, timer: null, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, src, touch };
    if (touch) this.pending.timer = setTimeout(() => this.lift(), this.o.longPressMs ?? 220);
  }
  private clearPending() { if (this.pending?.timer) clearTimeout(this.pending.timer); this.pending = null; }
  private move(e: PointerEvent) {
    if (this.cur) { this.cur.x = e.clientX; this.cur.y = e.clientY; this.schedule(); return; }
    const p = this.pending;
    if (!p || e.pointerId !== p.id) return;
    p.x = e.clientX; p.y = e.clientY;
    const dx = p.x - p.x0, dy = p.y - p.y0, d = Math.hypot(dx, dy);
    if (!p.touch) { if (d > MOUSE_SLOP) this.lift(); return; }
    if (d <= TOUCH_SLOP) return;
    // Moved before the long press: a scroll or a pan. A tray item lifts on an upward flick instead.
    if (p.src.flickUp && dy < -TOUCH_SLOP && Math.abs(dy) > Math.abs(dx) * 1.2) { this.lift(); return; }
    this.clearPending();
  }
  private up(e: PointerEvent) {
    if (this.pending && e.pointerId === this.pending.id) { this.clearPending(); return; }
    if (this.cur) { this.cur.x = e.clientX; this.cur.y = e.clientY; this.track(); this.finish(false); }
  }
  private cancelPointer(e: PointerEvent) {
    if (this.pending && e.pointerId === this.pending.id) this.clearPending();
    if (this.cur) this.finish(true);
  }
  private lift() {
    const p = this.pending; if (!p) return;
    this.clearPending();
    const { payload, el } = p.src;
    const scroller = this.o.scroller?.() ?? null;
    // The only layout reads of a drag: every target box once, now.
    const sRect = scroller?.getBoundingClientRect() ?? null;
    const sx = scroller?.scrollLeft ?? 0, sy = scroller?.scrollTop ?? 0;
    const hits = this.o.targets(payload).map(t => {
      const r = t.el.getBoundingClientRect();
      const inScroller = !!scroller && !!sRect && scroller.contains(t.el);
      const box = inScroller ? { x: r.left - sRect!.left + sx, y: r.top - sRect!.top + sy, w: r.width, h: r.height } : { x: r.left, y: r.top, w: r.width, h: r.height };
      return { ...t, box, inScroller };
    });
    const ghost = this.o.ghost();
    const gr = ghost?.getBoundingClientRect();
    this.cur = { payload, src: el, ghost, hits, hover: null, touch: p.touch, x: p.x, y: p.y, scroller, sRect, sx, sy, gw: gr?.width ?? 0, gh: gr?.height ?? 0, armed: false };
    if (scroller) { const onScroll = () => { if (this.cur) { this.cur.sx = scroller.scrollLeft; this.cur.sy = scroller.scrollTop; this.schedule(); } }; scroller.addEventListener('scroll', onScroll, { passive: true }); this.unscroll = () => scroller.removeEventListener('scroll', onScroll); }
    el.setAttribute('data-drag-lifted', '');
    this.o.onLift?.(payload, el);
    this.track();
  }
  private unscroll: (() => void) | null = null;
  private schedule() { if (!this.frame) this.frame = requestAnimationFrame(() => { this.frame = 0; this.track(); }); }
  /** The hit point: under the pointer for a mouse, at the ghost's centre (above the finger) for touch. */
  private point() { const c = this.cur!; return { x: c.x, y: c.y - (c.touch ? this.o.liftPx ?? 56 : 0) }; }
  private track() {
    const c = this.cur; if (!c) return;
    const pt = this.point();
    // The ghost never hides its target: above the finger on touch, up and to the side of a mouse pointer.
    const gx = c.touch ? pt.x - c.gw / 2 : pt.x + 10, gy = c.touch ? pt.y - c.gh / 2 : pt.y - c.gh - 6;
    if (c.ghost) c.ghost.style.transform = `translate3d(${Math.round(gx)}px, ${Math.round(gy)}px, 0)`;
    // Auto-scroll near the scroller's edges (one write; the scroll event updates the offset). Armed only once the point
    // has been well inside it, so carrying something up from the tray does not scroll the board on the way in.
    if (c.scroller && c.sRect) {
      const r = c.sRect;
      const inside = pt.x >= r.left && pt.x <= r.right && pt.y >= r.top && pt.y <= r.bottom;
      if (inside && pt.x > r.left + EDGE && pt.x < r.right - EDGE && pt.y > r.top + EDGE && pt.y < r.bottom - EDGE) c.armed = true;
      const vx = pt.x < r.left + EDGE ? -EDGE_SPEED : pt.x > r.right - EDGE ? EDGE_SPEED : 0;
      const vy = pt.y < r.top + EDGE ? -EDGE_SPEED : pt.y > r.bottom - EDGE ? EDGE_SPEED : 0;
      if (c.armed && inside && (vx || vy)) { c.scroller.scrollBy(vx, vy); this.schedule(); }
    }
    const hit = this.hitAt(pt.x, pt.y);
    if (hit !== c.hover) { c.hover = hit; this.o.onHover?.(hit, c.payload); }
  }
  private hitAt(x: number, y: number): DragHit<T> | null {
    const c = this.cur!;
    let best: DragHit<T> | null = null, bestD = Infinity, inside = false;
    for (const h of c.hits) {
      const px = h.inScroller && c.sRect ? x - c.sRect.left + c.sx : x, py = h.inScroller && c.sRect ? y - c.sRect.top + c.sy : y;
      if (h.inScroller && c.sRect && (x < c.sRect.left || x > c.sRect.right || y < c.sRect.top || y > c.sRect.bottom)) continue; // scrolled out of view
      const b = h.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, d = Math.hypot(px - cx, py - cy);
      const isIn = px >= b.x - HIT_PAD && px <= b.x + b.w + HIT_PAD && py >= b.y - HIT_PAD && py <= b.y + b.h + HIT_PAD;
      if (isIn && (!inside || d < bestD)) { best = h; bestD = d; inside = true; continue; }
      if (!inside && d - Math.min(b.w, b.h) / 2 < HIT_NEAR && d < bestD) { best = h; bestD = d; }
    }
    return best;
  }
  private finish(cancelled: boolean) {
    const c = this.cur; if (!c) return;
    this.cur = null;
    if (this.frame) { cancelAnimationFrame(this.frame); this.frame = 0; }
    this.unscroll?.(); this.unscroll = null;
    c.src.removeAttribute('data-drag-lifted');
    if (c.ghost) c.ghost.style.transform = '';
    // Input already queued (the gesture's click) is handled before this timer runs, even on a loaded phone.
    this.swallow = true;
    if (this.swallowTimer) clearTimeout(this.swallowTimer);
    this.swallowTimer = setTimeout(() => { this.swallow = false; this.swallowTimer = null; }, 700);
    if (cancelled) this.o.onCancel?.(c.payload); else this.o.onDrop?.(c.hover, c.payload);
    this.o.onEnd?.();
  }
}
