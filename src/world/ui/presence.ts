/**
 * S7, M6/M8: when the map shows the Welcome-back card (S5 builds the card; the map decides where and when, the lead
 * 2027-01-02): after an hour or more away from the game, once per return.
 * "Away" is the game being hidden or closed, not time spent in another mode, so the moment the page goes away is recorded
 * (visibilitychange to hidden, pagehide) by a listener installed once; it stays while the player is inside a mode.
 * A return is due when that moment is at least WELCOME_AFTER_MS ago and has not been welcomed yet.
 */
import type { KV } from '../../shift/ui/store';

export const PRESENCE_KEY = 'da:world:presence:1';
export const WELCOME_AFTER_MS = 60 * 60 * 1000;

interface Presence { left: number | null; welcomed: number | null }
const read = (kv: Pick<KV, 'getItem'>): Presence => {
  try {
    const o = JSON.parse(kv.getItem(PRESENCE_KEY) ?? 'null') as Partial<Presence> | null;
    return { left: typeof o?.left === 'number' ? o.left : null, welcomed: typeof o?.welcomed === 'number' ? o.welcomed : null };
  } catch { return { left: null, welcomed: null }; }
};
const write = (kv: KV, p: Presence) => { try { kv.setItem(PRESENCE_KEY, JSON.stringify(p)); } catch { /* storage full or blocked */ } };

/** The game went away now (hidden or closed). */
export const markLeft = (kv: KV, now: number): void => write(kv, { ...read(kv), left: now });

/** How long the player was away, when a welcome is due for this return; null otherwise (first run, under an hour,
 *  or this return already welcomed). */
export function welcomeDue(kv: Pick<KV, 'getItem'>, now: number): number | null {
  const p = read(kv);
  if (p.left === null || p.welcomed === p.left) return null;
  const away = now - p.left;
  return away >= WELCOME_AFTER_MS ? away : null;
}
/** This return has been welcomed (the card was shown): not again until the next time away. */
export const markWelcomed = (kv: KV): void => { const p = read(kv); write(kv, { ...p, welcomed: p.left }); };

let installed = false;
/** Install the page listeners once (idempotent; they stay for the page's life, whichever mode is open). */
export function installPresence(kv: KV, now: () => number = Date.now): void {
  if (installed || typeof document === 'undefined') return;
  installed = true;
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') markLeft(kv, now()); });
  window.addEventListener('pagehide', () => markLeft(kv, now()));
}
/** Tests only: forget that the listeners were installed. */
export const resetPresenceForTests = (): void => { installed = false; };

/** "3 h 12 min", "1 h", "2 days 4 h" (for the placeholder card's line and the card's label). */
export function awayText(ms: number): string {
  const min = Math.floor(ms / 60_000), h = Math.floor(min / 60), d = Math.floor(h / 24);
  if (d > 0) return `${d} day${d === 1 ? '' : 's'}${h % 24 ? ` ${h % 24} h` : ''}`;
  return `${h} h${min % 60 ? ` ${min % 60} min` : ''}`;
}
