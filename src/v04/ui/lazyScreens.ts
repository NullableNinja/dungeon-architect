import { createElement, lazy, useSyncExternalStore, type ComponentType } from 'react';

/**
 * Performance audit (docs/32): the Crew, Gear, Company and Hire tabs load as separate chunks, so a phone parses only
 * Home and the raid on first load. `prefetchScreens()` starts the downloads once the first screen has painted, so a
 * tab tap normally finds its chunk ready; until then the tab area renders nothing for a moment (Suspense fallback).
 *
 * Once a chunk has loaded, its lazy component resolves synchronously (a thenable that calls back at once), so the
 * first visit to a prefetched tab never suspends; a suspended reveal would otherwise wait out React's ~300 ms
 * Suspense throttle.
 */
type Props<C> = C extends ComponentType<infer P> ? P : never;
/** v0.8 review M-5: the fallback a tab shows when its chunk failed twice (offline, or a deploy replaced the file). */
export const CHUNK_RETRY_TEXT = 'Couldn’t load this screen. Tap to retry';
/**
 * A lazily loaded screen. v0.8 review M-5: a failed import is retried once at once; a second failure renders a small
 * "tap to retry" button in the tab instead of throwing to the app's ErrorBoundary. A tap starts a fresh attempt.
 * Exported for tests; `retry` is what the button calls.
 */
export function lazyScreen<M, C extends ComponentType<any>>(load: () => Promise<M>, pick: (m: M) => C) {
  let loaded: M | undefined;
  let pending: Promise<M> | undefined;
  const fetch = () => {
    if (!pending) pending = load().then(m => (loaded = m), e => { pending = undefined; throw e; });
    return pending;
  };
  type Mod = { default: ComponentType<Props<C>> };
  const Failed = (() => createElement('div', { className: 'v8-chunk-retry' },
    createElement('button', { type: 'button', className: 'v4-secondary', onClick: () => retry() }, CHUNK_RETRY_TEXT))) as unknown as ComponentType<Props<C>>;
  const make = () => lazy<ComponentType<Props<C>>>(() => (loaded !== undefined
    ? { then: (resolve: (m: Mod) => void) => resolve({ default: pick(loaded as M) }) } as unknown as Promise<Mod>
    : fetch().catch(() => fetch()).then((m): Mod => ({ default: pick(m) }), (): Mod => ({ default: Failed }))));
  // One lazy per attempt, shared by every mount, so a failed attempt settles once instead of re-importing per render.
  let current = make(), version = 0;
  const listeners = new Set<() => void>();
  const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
  const snapshot = () => version;
  function retry() {
    current = make();
    version++;
    for (const fn of listeners) fn();
  }
  function Component(props: Props<C>) {
    useSyncExternalStore(subscribe, snapshot, snapshot);
    return createElement(current, props);
  }
  return { Component, fetch, retry };
}
const screen = lazyScreen;

const crew = screen(() => import('./CrewScreen'), m => m.CrewScreen);
const gear = screen(() => import('./GearScreen'), m => m.GearScreen);
const company = screen(() => import('./CompanyScreen'), m => m.CompanyScreen);
const hire = screen(() => import('./TavernScreen'), m => m.TavernScreen);

export const CrewScreen = crew.Component;
export const GearScreen = gear.Component;
export const CompanyScreen = company.Component;
export const TavernScreen = hire.Component;

let prefetched = false;
/** Download every tab chunk in the background (idempotent; a failed download is retried on first use). */
export function prefetchScreens(schedule: (run: () => void) => void = defaultSchedule): void {
  if (prefetched) return;
  prefetched = true;
  schedule(() => { for (const s of [crew, gear, company, hire]) s.fetch().catch(() => { /* retried on first use */ }); });
}
function defaultSchedule(run: () => void): void {
  if (typeof window === 'undefined') return;
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  if (idle) idle(run, { timeout: 1000 });
  else window.setTimeout(run, 500);
}
