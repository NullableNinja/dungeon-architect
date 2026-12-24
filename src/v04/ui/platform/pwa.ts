import { useSyncExternalStore } from 'react';

/**
 * v1.0 W8 (docs/46_PLATFORM.md): the page side of the service worker (scripts/sw.template.js), the update flow, the
 * install prompt and the storage-persistence check. Nothing here reloads the page unless the player taps Reload.
 */
type SW = Pick<ServiceWorker, 'postMessage'>;
type Controller = SW & Pick<ServiceWorker, 'scriptURL'>;
interface Reg {
  waiting: SW | null; installing: (SW & Pick<ServiceWorker, 'state' | 'addEventListener'>) | null; active: SW | null;
  addEventListener(type: 'updatefound', fn: () => void): void; update(): Promise<unknown>;
}
interface Container {
  controller: Controller | null; ready: Promise<unknown>;
  register(url: string, options: { scope: string }): Promise<Reg>;
  addEventListener(type: 'controllerchange', fn: () => void): void;
}

// ---------- the update store ----------
let waiting: SW | null = null;
let applying = false;
const listeners = new Set<() => void>();
const emit = () => { for (const fn of listeners) fn(); };
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
/** A new build is installed and waiting for the player's Reload. */
export const updateReady = () => waiting !== null;
export function useUpdateReady(): boolean { return useSyncExternalStore(subscribe, updateReady, () => false); }
function setWaiting(w: SW | null) { if (w === waiting) return; waiting = w; emit(); }

/** How often an open game looks for a new build when the player comes back to it (an installed app can stay open for days). */
export const UPDATE_CHECK_MS = 30 * 60_000;
/** The art download starts this long after load, so it never competes with the first screen. */
export const WARM_DELAY_MS = 12_000;
/** Registration (and so the ~1.9 MB shell precache) waits this long after load: the first screen's art goes first. */
export const REGISTER_DELAY_MS = 3000;

/** An enclosing Pages worker can initially control a visit to the nested draft. */
function ownController(container: Container | undefined, pageUrl: string | undefined): Controller | null {
  const controller = container?.controller;
  return controller && pageUrl && controller.scriptURL === new URL('./sw.js', pageUrl).href ? controller : null;
}

export interface RegisterOptions { delayMs?: number; container?: Container; win?: Pick<Window, 'addEventListener' | 'setTimeout' | 'location'>; doc?: Pick<Document, 'addEventListener' | 'visibilityState' | 'readyState'>; now?: () => number }
/**
 * Register ./sw.js (production builds only; main.tsx checks). Tracks a waiting worker for the update toast, checks
 * for a new build on resume, and asks the worker to fetch the rest of the art once the game is idle.
 */
export async function registerServiceWorker(opts: RegisterOptions = {}): Promise<Reg | null> {
  const container = opts.container ?? (typeof navigator !== 'undefined' ? (navigator as Navigator & { serviceWorker?: Container }).serviceWorker : undefined);
  const win = opts.win ?? (typeof window !== 'undefined' ? window : undefined);
  const doc = opts.doc ?? (typeof document !== 'undefined' ? document : undefined);
  const now = opts.now ?? Date.now;
  if (!container || !win || !doc) return null;
  if (doc.readyState !== 'complete') await new Promise<void>(resolve => win.addEventListener('load', () => resolve(), { once: true }));
  const delay = opts.delayMs ?? REGISTER_DELAY_MS;
  if (delay > 0) await new Promise<void>(resolve => win.setTimeout(resolve, delay));
  let reg: Reg;
  try { reg = await container.register('./sw.js', { scope: './' }); } catch { return null; } // private mode, blocked: the game still runs online
  const controller = () => ownController(container, win.location.href);
  // A worker that installed while an older one controls this page is an update; the very first install is not.
  const watch = (w: Reg['installing']) => {
    if (!w) return;
    const check = () => { if (w.state === 'installed' && controller()) setWaiting(reg.waiting ?? w); };
    check();
    w.addEventListener('statechange', check);
  };
  if (reg.waiting && controller()) setWaiting(reg.waiting);
  watch(reg.installing);
  reg.addEventListener('updatefound', () => watch(reg.installing));
  let last = now();
  doc.addEventListener('visibilitychange', () => {
    if (doc.visibilityState !== 'visible' || now() - last < UPDATE_CHECK_MS) return;
    last = now();
    reg.update().catch(() => { /* offline: try next time */ });
  });
  const warm = () => { (reg.active ?? controller())?.postMessage({ type: 'WARM_ART' }); };
  let warmScheduled = false;
  const scheduleWarm = () => {
    if (warmScheduled || !controller()) return;
    warmScheduled = true;
    win.setTimeout(warm, WARM_DELAY_MS);
  };
  void container.ready.then(scheduleWarm);
  container.addEventListener('controllerchange', () => {
    if (applying && controller()) win.location.reload();
    else scheduleWarm();
  });
  win.addEventListener('online', warm);
  return reg;
}

/**
 * The toast's Reload: save first (`beforeReload`), then let the waiting build take over; the page reloads when it
 * does. If the hand-over never comes (the worker was replaced meanwhile), reload anyway after a moment.
 */
export function applyUpdate(beforeReload?: () => void, win: Pick<Window, 'location' | 'setTimeout'> = window): void {
  if (!waiting || applying) return;
  applying = true;
  try { beforeReload?.(); } catch { /* the save scheduler reports its own failures */ }
  waiting.postMessage({ type: 'SKIP_WAITING' });
  win.setTimeout(() => win.location.reload(), 4000);
}

/** Tests: forget the waiting worker. */
export function resetUpdateState(): void { waiting = null; applying = false; emit(); }
/** Tests and the e2e harness: pretend a build is waiting. */
export function markUpdateWaiting(w: SW): void { setWaiting(w); }

// ---------- offline status (Settings) ----------
export interface OfflineStatus { ready: boolean; artCached: number | null; artTotal: number | null }
/** Is this page served by the worker (so it opens offline), and how much of the art is saved for offline play? */
export async function offlineStatus(
  container: Container | undefined = typeof navigator !== 'undefined' ? navigator.serviceWorker : undefined,
  pageUrl = typeof window !== 'undefined' ? window.location.href : undefined,
): Promise<OfflineStatus> {
  const controller = ownController(container, pageUrl);
  if (!controller) return { ready: false, artCached: null, artTotal: null };
  try {
    const reply = await new Promise<{ artCached?: number; artTotal?: number }>((resolve, reject) => {
      const channel = new MessageChannel();
      const t = setTimeout(() => reject(new Error('timeout')), 1500);
      channel.port1.onmessage = e => { clearTimeout(t); resolve(e.data ?? {}); };
      (controller as ServiceWorker).postMessage({ type: 'STATUS' }, [channel.port2]);
    });
    return { ready: true, artCached: reply.artCached ?? null, artTotal: reply.artTotal ?? null };
  } catch { return { ready: true, artCached: null, artTotal: null }; }
}

// ---------- storage persistence (Settings) ----------
export type Persistence = 'yes' | 'no' | 'unsupported';
/** Has the browser agreed not to clear the save under storage pressure? */
export async function persistenceStatus(storage: { persisted?: () => Promise<boolean> } | undefined = typeof navigator !== 'undefined' ? navigator.storage : undefined): Promise<Persistence> {
  try { return storage?.persisted ? ((await storage.persisted()) ? 'yes' : 'no') : 'unsupported'; } catch { return 'unsupported'; }
}

// ---------- install ----------
interface InstallEvent extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }
let deferred: InstallEvent | null = null;
const installListeners = new Set<() => void>();
/** Android Chrome and desktop Chromium: keep the install prompt for Settings' "Install the game" button. */
export function listenForInstall(win: Pick<Window, 'addEventListener'> = window): void {
  win.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e as InstallEvent; for (const fn of installListeners) fn(); });
  win.addEventListener('appinstalled', () => { deferred = null; for (const fn of installListeners) fn(); });
}
export function useInstallAvailable(): boolean {
  return useSyncExternalStore(fn => { installListeners.add(fn); return () => { installListeners.delete(fn); }; }, () => deferred !== null, () => false);
}
export async function promptInstall(): Promise<boolean> {
  const e = deferred;
  if (!e) return false;
  deferred = null;
  for (const fn of installListeners) fn();
  await e.prompt();
  return (await e.userChoice).outcome === 'accepted';
}
/** Running from the home screen (installed)? */
export function isStandalone(win: Pick<Window, 'matchMedia' | 'navigator'> | undefined = typeof window !== 'undefined' ? window : undefined): boolean {
  if (!win) return false;
  return !!win.matchMedia?.('(display-mode: standalone)').matches || (win.navigator as Navigator & { standalone?: boolean }).standalone === true;
}
/** iPhone and iPad Safari install from the Share menu only (no prompt event). */
export function isIos(nav: Pick<Navigator, 'userAgent' | 'maxTouchPoints'> | undefined = typeof navigator !== 'undefined' ? navigator : undefined): boolean {
  if (!nav) return false;
  return /iPad|iPhone|iPod/.test(nav.userAgent) || (/Macintosh/.test(nav.userAgent) && nav.maxTouchPoints > 1);
}
