/**
 * The lookahead scheduler (doc 77): a short timer wakes up every `intervalMs` and asks for everything that starts
 * before `currentTime + aheadS` on the audio clock. Notes are placed on the audio clock, so a late or throttled timer
 * never moves a note; it only shortens the safety margin. One chained setTimeout, never setInterval.
 */
export interface AudioClock { readonly currentTime: number }
export interface Timers { set(fn: () => void, ms: number): unknown; clear(handle: unknown): void }

export const LOOKAHEAD_INTERVAL_MS = 90;
export const LOOKAHEAD_AHEAD_S = 0.35;

const windowTimers: Timers = {
  set: (fn, ms) => setTimeout(fn, ms),
  clear: handle => clearTimeout(handle as ReturnType<typeof setTimeout>),
};

export interface Lookahead {
  start(): void;
  stop(): void;
  readonly running: boolean;
  /** Schedule up to the horizon now (the timer calls this; so do state changes, so a crossfade is never late). */
  pump(): void;
  /** The audio time scheduled up to so far. */
  readonly horizon: number;
}

export function createLookahead(clock: AudioClock, tick: (from: number, to: number) => void,
  opts: { intervalMs?: number; aheadS?: number; timers?: Timers } = {}): Lookahead {
  const intervalMs = opts.intervalMs ?? LOOKAHEAD_INTERVAL_MS, aheadS = opts.aheadS ?? LOOKAHEAD_AHEAD_S;
  const timers = opts.timers ?? windowTimers;
  let handle: unknown = null, horizon = 0, running = false;
  const pump = () => {
    const now = clock.currentTime, to = now + aheadS;
    // After a stall the old horizon is in the past: start from now, so missed notes are dropped, not bunched up.
    const from = Math.max(horizon, now);
    if (to > from) { tick(from, to); horizon = to; }
  };
  const loop = () => { if (!running) return; pump(); handle = timers.set(loop, intervalMs); };
  return {
    start() { if (running) return; running = true; horizon = clock.currentTime; loop(); },
    stop() { running = false; if (handle !== null) timers.clear(handle); handle = null; },
    get running() { return running; },
    pump() { if (running) pump(); },
    get horizon() { return horizon; },
  };
}
