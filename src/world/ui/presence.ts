/**
 * S7, M6/M8: when the map shows the Welcome-back card (S5 builds the card; the map decides where and when, the lead
 * 2027-01-02): after an hour or more away from the game, once per return.
 * "Away" is the game being hidden or closed, not time spent in another mode, so the moment the page goes away is recorded
 * (visibilitychange to hidden, pagehide) by a listener installed once; it stays while the player is inside a mode.
 * The rule and its record are H1's, in the world save (`WorldState.presence` in da:world:1: `markLeft`, `markWelcomed`,
 * `welcomeDue`). Every write here re-reads the world save first, because the listener writes while a mode is open and
 * must never put back a stale copy. The older map's own key (LEGACY_PRESENCE_KEY) is folded in once and removed.
 */
import type { KV } from '../../shift/ui/store';
import {
  WELCOME_AFTER_MS, WORLD_KEY, markLeft as leftIn, markWelcomed as welcomedIn, newWorld, readWorld, serializeWorld, welcomeDue as dueIn,
  type WorldState,
} from '../engine/world';

export { WELCOME_AFTER_MS };
/** The older map's own record, before the world save carried presence: folded in once, then removed. */
export const LEGACY_PRESENCE_KEY = 'da:world:presence:1';

const current = (kv: Pick<KV, 'getItem'>): WorldState => { try { return readWorld(kv.getItem(WORLD_KEY)).state ?? newWorld(); } catch { return newWorld(); } };
/** Apply `f` to the world save as it is now (re-read, then write once when it changed). */
function update(kv: KV, f: (w: WorldState) => WorldState): void {
  const w = current(kv), next = f(w);
  if (next !== w) { try { kv.setItem(WORLD_KEY, serializeWorld(next)); } catch { /* storage full or blocked */ } }
}

/** Fold the older key into the world save once (only when the world save has no presence yet), then remove it. */
export function migratePresence(kv: KV): void {
  let raw: string | null;
  try { raw = kv.getItem(LEGACY_PRESENCE_KEY); } catch { return; }
  if (raw === null) return;
  let o: { left?: unknown; welcomed?: unknown } | null = null;
  try { o = JSON.parse(raw); } catch { /* unreadable: nothing to fold in */ }
  const left = typeof o?.left === 'number' ? o.left : null, welcomed = typeof o?.welcomed === 'number' ? o.welcomed : null;
  update(kv, w => (w.presence || left === null ? w : { ...w, presence: { left, welcomed } }));
  try { kv.removeItem(LEGACY_PRESENCE_KEY); } catch { /* try again next time */ }
}

/** The game went away now (hidden or closed). */
export const markLeft = (kv: KV, now: number): void => update(kv, w => leftIn(w, now));
/** How long the player was away, when a welcome is due for this return; null otherwise (first run, under an hour, or
 *  this return already welcomed). */
export const welcomeDue = (kv: Pick<KV, 'getItem'>, now: number): number | null => dueIn(current(kv), now);
/** This return has been welcomed (the card was shown): not again until the next time away. */
export const markWelcomed = (kv: KV): void => update(kv, welcomedIn);

let installed = false;
/** Migrate the older key, then install the page listeners once (idempotent; they stay for the page's life, whichever
 *  mode is open). */
export function installPresence(kv: KV, now: () => number = Date.now): void {
  migratePresence(kv);
  if (installed || typeof document === 'undefined') return;
  installed = true;
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') markLeft(kv, now()); });
  window.addEventListener('pagehide', () => markLeft(kv, now()));
}
/** Tests only: forget that the listeners were installed. */
export const resetPresenceForTests = (): void => { installed = false; };

/** "3 h 12 min", "1 h", "2 days 4 h" (the stand-in card's line). */
export function awayText(ms: number): string {
  const min = Math.floor(ms / 60_000), h = Math.floor(min / 60), d = Math.floor(h / 24);
  if (d > 0) return `${d} day${d === 1 ? '' : 's'}${h % 24 ? ` ${h % 24} h` : ''}`;
  return `${h} h${min % 60 ? ` ${min % 60} min` : ''}`;
}
