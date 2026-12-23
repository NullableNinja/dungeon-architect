// v1.0 W5 R-087 (docs/47_ACCESSIBILITY.md): one polite live region for the raid (rolls, landings, hits, fights, win or
// lose) and the toasts. Rate-limited so a screen reader keeps up, and silent for raid news under Auto-continue at 4×
// (the raid plays itself faster than speech; the statement waits for the player anyway).
//
// The region is a single visually hidden element made once at start-up and never re-keyed: assistive tech only reads
// changes to a live region that already exists. Raid screens no longer carry their own live regions (the ticker, the
// dice result, the battle caption, the callouts), so nothing is read twice.

export type AnnounceKind = 'raid' | 'toast';
/** 0 = chatter (a callout, a combo), 1 = normal (a landing, a fight), 2 = must not be dropped (win or lose, a toast). */
export type AnnouncePriority = 0 | 1 | 2;
/** Minimum time between two announcements; anything in between is coalesced (the most important, then the newest). */
export const ANNOUNCE_GAP_MS = 1400;

let region: HTMLElement | null = null;
let quiet = false;
let lastAt = -Infinity;
let pending: { text: string; priority: AnnouncePriority } | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
const history: string[] = [];
let clock: () => number = () => Date.now();

/** Make the live region (idempotent). Called once by the app shell; `announce` makes it too if needed. */
export function ensureLiveRegion(doc: Document | undefined = typeof document === 'undefined' ? undefined : document): HTMLElement | null {
  if (!doc?.body) return null;
  if (region?.isConnected) return region;
  region = doc.getElementById('a11y-live') ?? doc.createElement('div');
  region.id = 'a11y-live';
  region.className = 'a11y-sr';
  region.setAttribute('role', 'status');
  region.setAttribute('aria-live', 'polite');
  region.setAttribute('aria-atomic', 'true');
  if (!region.isConnected) doc.body.appendChild(region);
  return region;
}

/** Raid news is silent while true (Auto-continue at 4×). Toasts still speak. */
export function setAnnounceQuiet(on: boolean): void {
  quiet = on;
  if (on && pending && pending.priority < 2) pending = null;
}
/** Auto-continue at 4× is the only setting fast enough to need silence. */
export const quietFor = (autopilot: string, speed: number): boolean => autopilot === 'continue' && speed >= 4;

function speak(text: string) {
  const el = ensureLiveRegion();
  lastAt = clock();
  history.push(text);
  if (history.length > 50) history.shift();
  if (!el) return;
  // Clear, then write on the next task: the same line twice in a row (two "Spikes!" landings) is still read.
  el.textContent = '';
  setTimeout(() => { if (el.isConnected) el.textContent = text; }, 30);
}
function flush() {
  timer = null;
  if (!pending) return;
  const { text } = pending;
  pending = null;
  speak(text);
}

/**
 * Say `text` politely. Raid news is dropped while quiet; within ANNOUNCE_GAP_MS of the last line, the line waits, and
 * a later, more important (or equally important, newer) line replaces it.
 */
export function announce(text: string | null | undefined, { kind = 'raid', priority = 1 }: { kind?: AnnounceKind; priority?: AnnouncePriority } = {}): void {
  const line = (text ?? '').replace(/\s+/g, ' ').trim();
  if (!line) return;
  if (kind === 'raid' && quiet) return;
  const p: AnnouncePriority = kind === 'toast' ? 2 : priority;
  if (pending && pending.priority > p) return;
  pending = { text: line, priority: p };
  const wait = lastAt + ANNOUNCE_GAP_MS - clock();
  if (wait <= 0 && !timer) { flush(); return; }
  if (!timer) timer = setTimeout(flush, Math.max(0, wait));
}

/** Tests: what was said, and a reset (with an optional fake clock). */
export const announcer = {
  said: () => [...history],
  reset(now?: () => number) {
    if (timer) clearTimeout(timer);
    timer = null; pending = null; quiet = false; lastAt = -Infinity; history.length = 0;
    clock = now ?? (() => Date.now());
    if (region) region.textContent = '';
  },
  get quiet() { return quiet; },
};
