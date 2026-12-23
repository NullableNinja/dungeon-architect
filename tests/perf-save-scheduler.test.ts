import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSaveScheduler } from '../src/v04/ui/saveScheduler';

/** Performance audit (docs/32): coalesced company saves. */
function harness(opts: { idle?: boolean } = {}) {
  const writes: number[] = [];
  const listeners = new Map<string, () => void>();
  const target = { addEventListener: (t: string, l: () => void) => { listeners.set(t, l); }, removeEventListener: (t: string) => { listeners.delete(t); } } as unknown as EventTarget;
  let hidden = false;
  const idleQueue: (() => void)[] = [];
  const s = createSaveScheduler<number>(v => writes.push(v), {
    delayMs: 1000, maxWaitMs: 3000,
    setTimer: (run, ms) => setTimeout(run, ms), clearTimer: h => clearTimeout(h as ReturnType<typeof setTimeout>),
    idle: opts.idle ? run => idleQueue.push(run) : null,
    target, isHidden: () => hidden,
  });
  return { s, writes, listeners, idleQueue, hide: () => { hidden = true; listeners.get('visibilitychange')?.(); } };
}

describe('save scheduler', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('coalesces a burst of changes into one write of the latest value', () => {
    const { s, writes } = harness();
    s.schedule(1); vi.advanceTimersByTime(300); s.schedule(2); vi.advanceTimersByTime(300); s.schedule(3);
    expect(writes).toEqual([]);
    expect(s.pending).toBe(true);
    vi.advanceTimersByTime(1000);
    expect(writes).toEqual([3]);
    expect(s.pending).toBe(false);
  });

  it('never waits longer than maxWaitMs under a steady stream of changes', () => {
    const { s, writes } = harness();
    for (let i = 1; i <= 12; i++) { s.schedule(i); vi.advanceTimersByTime(400); }
    // 12 changes 400 ms apart (4.8 s): the 1 s quiet window never comes, the 3 s cap forces a write.
    expect(writes.length).toBeGreaterThanOrEqual(1);
    expect(writes[0]).toBeLessThanOrEqual(9);
    vi.advanceTimersByTime(5000);
    expect(writes.at(-1)).toBe(12);
  });

  it('writes immediately when asked, when flushed, and when the page is hidden', () => {
    const { s, writes, hide } = harness();
    s.schedule(1, true);
    expect(writes).toEqual([1]);
    s.schedule(2); s.flush();
    expect(writes).toEqual([1, 2]);
    s.flush();
    expect(writes).toEqual([1, 2]); // nothing pending: no duplicate write
    s.schedule(3); hide();
    expect(writes).toEqual([1, 2, 3]);
    s.schedule(4); // while hidden, every change is written at once
    expect(writes).toEqual([1, 2, 3, 4]);
  });

  it('writes pending changes on pagehide and on dispose, then stops listening', () => {
    const { s, writes, listeners } = harness();
    s.schedule(1); listeners.get('pagehide')!();
    expect(writes).toEqual([1]);
    s.schedule(2); s.dispose();
    expect(writes).toEqual([1, 2]);
    expect(listeners.size).toBe(0);
  });

  it('uses idle time when offered, and a newer change supersedes a queued idle write', () => {
    const { s, writes, idleQueue } = harness({ idle: true });
    s.schedule(1); vi.advanceTimersByTime(1000);
    expect(idleQueue.length).toBe(1);
    s.schedule(2); // arrives before the idle callback runs
    idleQueue.shift()!();
    expect(writes).toEqual([]); // stale idle callback does nothing
    vi.advanceTimersByTime(1000); idleQueue.shift()!();
    expect(writes).toEqual([2]);
  });
});
