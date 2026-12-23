/**
 * v0.8 WP-06: a tiny imperative reward queue. Any screen calls `showReward(moment)` (or wraps an engine action with
 * `withReward`) and the single <RewardHost /> mounted at the app root plays the reveals one after another.
 */
import { useMemo, useSyncExternalStore } from 'react';
import type { CompanyState } from '../../engine/company';
import type { RewardMoment } from './moments';

type Listener = () => void;
let queue: readonly RewardMoment[] = [];
const listeners = new Set<Listener>();
/** Keys shown recently: StrictMode (and a double tap) runs the same act updater twice with the same input. */
const recent = new Map<string, number>();
const DEDUPE_MS = 4000;
let hosts = 0;

const emit = () => { for (const l of listeners) l(); };
const later = (fn: () => void) => { if (typeof window === 'undefined') fn(); else window.setTimeout(fn, 0); };

/**
 * Queue a reveal. Safe to call inside an `act` updater: it is deferred a tick and de-duplicated by `moment.key`.
 * Returns false when the moment was a duplicate or no host is mounted (then `onClose` still runs).
 */
export function showReward(moment: RewardMoment): boolean {
  const now = Date.now();
  for (const [k, t] of recent) if (now - t > DEDUPE_MS) recent.delete(k);
  if (recent.has(moment.key)) return false;
  recent.set(moment.key, now);
  if (!hosts) { if (moment.onClose) later(moment.onClose); return false; }
  later(() => { queue = [...queue, moment]; emit(); });
  return true;
}
/** Close the reveal on top of the queue (runs its onClose). */
export function dismissReward(key?: string) {
  const top = queue[0];
  if (!top || (key && top.key !== key)) return;
  queue = queue.slice(1);
  emit();
  top.onClose?.();
}
/** Wrap an engine action so its result also plays a reward moment: `act(withReward(fn, build), 'coin')`. */
export function withReward(fn: (c: CompanyState) => CompanyState, build: (before: CompanyState, after: CompanyState) => RewardMoment | null) {
  return (c: CompanyState): CompanyState => {
    const next = fn(c);
    const moment = build(c, next);
    if (moment) showReward(moment);
    return next;
  };
}

const subscribe = (l: Listener) => { listeners.add(l); return () => { listeners.delete(l); }; };
const snapshot = () => queue;
const empty: readonly RewardMoment[] = [];
/** The host's view of the queue (internal). */
export function useRewardQueue() { return useSyncExternalStore(subscribe, snapshot, () => empty); }
/** Register a mounted host (internal; returns the unregister function). */
export function registerHost() { hosts++; return () => { hosts--; if (!hosts) { const left = queue; queue = []; emit(); left.forEach(m => m.onClose?.()); } }; }

/** Hook form for screens: `const reward = useReward(); reward.show({...})`. */
export function useReward() { return useMemo(() => ({ show: showReward, dismiss: dismissReward, withReward }), []); }

/** Test helper: forget queued moments and the de-duplication memory. */
export function resetRewards() { queue = []; recent.clear(); emit(); }
/** Test helper: the moments waiting to play. */
export const peekRewards = () => queue;
