import { createElement, lazy, Suspense, useSyncExternalStore, type ComponentType } from 'react';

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
  let failed = false;
  const fetch = () => {
    if (!pending) pending = load().then(m => { loaded = m; failed = false; loadsChanged(); return m; }, e => { pending = undefined; throw e; });
    return pending;
  };
  type Mod = { default: ComponentType<Props<C>> };
  const Failed = (() => createElement('div', { className: 'v8-chunk-retry' },
    createElement('button', { type: 'button', className: 'v4-secondary', onClick: () => retry() }, CHUNK_RETRY_TEXT))) as unknown as ComponentType<Props<C>>;
  const make = () => lazy<ComponentType<Props<C>>>(() => (loaded !== undefined
    ? { then: (resolve: (m: Mod) => void) => resolve({ default: pick(loaded as M) }) } as unknown as Promise<Mod>
    : fetch().catch(() => fetch()).then((m): Mod => ({ default: pick(m) }), (): Mod => { failed = true; return { default: Failed }; })));
  // One lazy per attempt, shared by every mount, so a failed attempt settles once instead of re-importing per render.
  let current = make(), version = 0;
  const listeners = new Set<() => void>();
  const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
  const snapshot = () => version;
  function retry() {
    failed = false;
    current = make();
    version++;
    for (const fn of listeners) fn();
  }
  function Component(props: Props<C>) {
    useSyncExternalStore(subscribe, snapshot, snapshot);
    return createElement(current, props);
  }
  const api = { Component, fetch, retry, ready: () => loaded !== undefined, retryIfFailed: () => { if (failed) retry(); } };
  allScreens.add(api);
  return api;
}

/**
 * v0.9.2 R-099 (REX-14): every screen whose chunk failed retries by itself when the browser comes back online, so the
 * player needn't tap at all. (Rex's "two taps" was an explainer drawer that opened over the Retry button, which ate
 * the first tap; V04App now holds a tab's explainer until its screen has loaded, see `screenReady`.)
 */
const allScreens = new Set<{ retryIfFailed: () => void }>();
const loadListeners = new Set<() => void>();
let loadVersion = 0;
function loadsChanged() { loadVersion++; for (const fn of loadListeners) fn(); }
if (typeof window !== 'undefined') window.addEventListener('online', () => { for (const s of allScreens) s.retryIfFailed(); });
const screen = lazyScreen;

const crew = screen(() => import('./CrewScreen'), m => m.CrewScreen);
const gear = screen(() => import('./GearScreen'), m => m.GearScreen);
const company = screen(() => import('./CompanyScreen'), m => m.CompanyScreen);
// v1.0 W8 (docs/46_PLATFORM.md): the Remodel editor opens rarely (from D4, between raids), so it is a chunk of its own.
const remodel = screen(() => import('./FranchiseEditor'), m => m.FranchiseEditor);
export const FranchiseEditor = remodel.Component;
// v1.0 W8 C10 (docs/46 §6): the reward reveal and the full Handbook load after the first screen, prefetched on idle.
const reward = screen(() => import('./reward/RewardReveal'), m => m.RewardReveal);
export const RewardRevealScreen = reward.Component;
const handbook = screen(() => import('./help/HandbookDrawer'), m => m.HandbookDrawer);
const handbookPageSheet = screen(() => import('./help/HandbookDrawer'), m => m.HandbookPageDrawer);
export const HandbookDrawerScreen = handbook.Component;
export const HandbookPageDrawerScreen = handbookPageSheet.Component;
/** Has the Handbook chunk loaded (so a closed drawer can stay mounted for its open and close motion)? */
export const handbookLoaded = () => handbook.ready() && handbookPageSheet.ready();

// Bundle budget (lead, 2026-12-26): the HQ desk is a tab like Crew, so it loads as its own chunk, prefetched on idle.
const hq = screen(() => import('./hq/HqDesk'), m => m.HqDesk);
export const HqDeskScreen = hq.Component;
// S5 (the six buildings): the Tavern page, adventurers only, is a building like HQ: its own chunk (the binder and its art stay out of the entry).
const tavern = screen(() => import('./hq/TavernPage'), m => m.TavernPage);
export const TavernPageScreen = tavern.Component;

export const CrewScreen = crew.Component;
// S6 (six buildings, Tommy 2026-12-27): the Notice Board, a Town building and a chunk of its own.
const notices = screen(() => import('./notices/NoticeBoardRoom'), m => m.NoticeBoardRoom);
export const NoticeBoardScreen = notices.Component;
// DEMO-1 (bundle budget, K1's GO bar landing): S5's Branch Offices and Competitor Analysis rooms load as chunks too.
const branches = screen(() => import('./hq/BranchOfficesRoom'), m => m.BranchOfficesRoom);
export const BranchOfficesScreen = branches.Component;
const competitor = screen(() => import('./hq/CompetitorRoom'), m => m.CompetitorRoom);
export const CompetitorScreen = competitor.Component;
// K1 (bundle budget, the lead and I1, 2026-12-27): the wallet sheet behind every HUD "+" opens on a tap, so it is a chunk.
const wallet = screen(() => import('./WalletSheet'), m => m.WalletSheet);
export const WalletSheetScreen = wallet.Component;
// S6 (bundle budget, 2026-12-28): the Menu's "Everything, A to Z" sheet opens on a tap, so it is a chunk.
const atoz = screen(() => import('./help/AtoZ'), m => m.EverythingIndex);
export const EverythingIndexScreen = atoz.Component;
// K1 (bundle budget): a room's manage sheet opens on a tap (the board and the raid), so it is a chunk; nothing renders while
// it is closed. HomeScreen and RaidView import `ManageDrawerLazy as ManageDrawer` (the props are the same).
const manage = screen(() => import('./ManageDrawer'), m => m.ManageDrawer);
const ManageDrawerScreen = manage.Component;
export function ManageDrawerLazy(p: Parameters<typeof ManageDrawerScreen>[0]) {
  return p.target ? createElement(Suspense, { fallback: null }, createElement(ManageDrawerScreen, p)) : null;
}
// v1.0 S3 (bundle split, K1 and S7's proposal; I1 scheduled it): the Staffing plan is a chunk, K1's ManageDrawerLazy
// pattern. DungeonChips (S2) and HomeScreen (S7) import `StaffingPlanLazy as StaffingPlan` (the props are the same). A
// closed plan with no button of its own (`variant="none"`) renders nothing and loads nothing; the others load on idle.
const staffingPlan = screen(() => import('./StaffingPlan'), m => m.StaffingPlan);
const StaffingPlanScreen = staffingPlan.Component;
export function StaffingPlanLazy(p: Parameters<typeof StaffingPlanScreen>[0]) {
  return p.variant === 'none' && !p.open ? null : createElement(Suspense, { fallback: null }, createElement(StaffingPlanScreen, p));
}
const BY_TAB = { crew, gear, company, hq, tavern } as const; // v1.0 S3: the `hire` stopgap retired; hiring is the Mixer’s
/** v0.9.2 R-099: has this tab's chunk loaded (so its screen, not a Retry button, is on show)? */
export const screenReady = (tab: string) => (tab in BY_TAB ? BY_TAB[tab as keyof typeof BY_TAB].ready() : true);
/** Re-render the caller when a tab chunk finishes loading (pairs with `screenReady`). */
export function useScreenLoads(): number {
  return useSyncExternalStore(fn => { loadListeners.add(fn); return () => { loadListeners.delete(fn); }; }, () => loadVersion, () => loadVersion);
}
export const GearScreen = gear.Component;
export const CompanyScreen = company.Component;

let prefetched = false;
/** Download every tab chunk in the background (idempotent; a failed download is retried on first use). */
export function prefetchScreens(schedule: (run: () => void) => void = defaultSchedule): void {
  if (prefetched) return;
  prefetched = true;
  schedule(() => { for (const s of [crew, gear, company, hq, tavern, notices, branches, competitor, remodel, reward, handbook, handbookPageSheet, wallet, atoz, manage, staffingPlan]) s.fetch().catch(() => { /* retried on first use */ }); });
}
function defaultSchedule(run: () => void): void {
  if (typeof window === 'undefined') return;
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  if (idle) idle(run, { timeout: 1000 });
  else window.setTimeout(run, 500);
}
