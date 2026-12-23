/**
 * Performance audit (docs/32): coalesce company saves. The app used to JSON-encode and write the whole company
 * (~140-180 KB late game) to localStorage on every state change, ~19 times a minute in an auto raid, each on the
 * main thread in the middle of an animation. Now a change marks the save dirty and one write happens after
 * `delayMs` of quiet (or at the latest `maxWaitMs` after the first unsaved change), in idle time when the browser
 * offers it. Pending changes are written at once when the page is hidden or closed (phone app switch, tab close),
 * so a backgrounded game never loses progress.
 */
export interface SaveScheduler<T> {
  /** Remember `value` as the latest state; it is written later (or now, when `immediate`). */
  schedule(value: T, immediate?: boolean): void;
  /** Write the pending value now, if any. */
  flush(): void;
  /** v0.9.2 R-001: drop the pending value without writing it (another tab's save is taking over). */
  cancel(): void;
  /** Stop timers and listeners, writing any pending value first. */
  dispose(): void;
  /** True while a value is waiting to be written. */
  readonly pending: boolean;
}

export interface SaveSchedulerOptions {
  delayMs?: number;
  maxWaitMs?: number;
  /** Test seams; default to the window's timers, idle callback and page-lifecycle events. */
  setTimer?: (run: () => void, ms: number) => unknown;
  clearTimer?: (handle: unknown) => void;
  idle?: ((run: () => void) => void) | null;
  target?: Pick<EventTarget, 'addEventListener' | 'removeEventListener'> | null;
  isHidden?: () => boolean;
}

export function createSaveScheduler<T>(write: (value: T) => void, opts: SaveSchedulerOptions = {}): SaveScheduler<T> {
  const delayMs = opts.delayMs ?? 1500;
  const maxWaitMs = opts.maxWaitMs ?? 5000;
  const hasWindow = typeof window !== 'undefined';
  const setTimer = opts.setTimer ?? ((run: () => void, ms: number) => window.setTimeout(run, ms));
  const clearTimer = opts.clearTimer ?? ((h: unknown) => window.clearTimeout(h as number));
  const ric = hasWindow ? (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback : undefined;
  const idle = opts.idle !== undefined ? opts.idle : ric ? (run: () => void) => { ric.call(window, run, { timeout: 1000 }); } : null;
  const target = opts.target !== undefined ? opts.target : hasWindow ? window : null;
  const isHidden = opts.isHidden ?? (() => typeof document !== 'undefined' && document.visibilityState === 'hidden');

  let latest: { value: T } | null = null;
  let timer: unknown = null;
  let firstDirtyAt = 0;
  let generation = 0;

  const flush = () => {
    if (timer !== null) { clearTimer(timer); timer = null; }
    generation += 1;
    if (!latest) return;
    const { value } = latest;
    latest = null;
    write(value);
  };
  const fire = () => {
    timer = null;
    if (!latest) return;
    if (!idle) { flush(); return; }
    const mine = generation;
    idle(() => { if (mine === generation) flush(); });
  };
  const onHide = () => { if (isHidden()) flush(); };
  const onPageHide = () => flush();
  target?.addEventListener('visibilitychange', onHide);
  target?.addEventListener('pagehide', onPageHide);
  target?.addEventListener('beforeunload', onPageHide);

  return {
    schedule(value, immediate = false) {
      const now = Date.now();
      if (!latest) firstDirtyAt = now;
      latest = { value };
      if (immediate || isHidden()) { flush(); return; }
      if (timer !== null) clearTimer(timer);
      generation += 1;
      const wait = Math.max(0, Math.min(delayMs, firstDirtyAt + maxWaitMs - now));
      timer = setTimer(fire, wait);
    },
    flush,
    cancel() {
      if (timer !== null) { clearTimer(timer); timer = null; }
      generation += 1;
      latest = null;
    },
    dispose() {
      flush();
      target?.removeEventListener('visibilitychange', onHide);
      target?.removeEventListener('pagehide', onPageHide);
      target?.removeEventListener('beforeunload', onPageHide);
    },
    get pending() { return latest !== null; },
  };
}
