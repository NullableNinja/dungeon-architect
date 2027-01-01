/**
 * H1 h1-059 (redesign C step 1): a request to open GO's hold card from elsewhere (the Town's Today list: its GO row and
 * "See all"). Its own module so GoBar can listen without importing the card (no import cycle).
 */
import { useSyncExternalStore } from 'react';

export type GoCardMode = 'why' | 'all';
export interface GoCardRequest { mode: GoCardMode; n: number; /** When it was made (ms): a request waits for the card at most `REQUEST_MS`. */ at: number }
/** A request made while GO cannot show its card (the Menu still closing) waits this long for it. */
export const REQUEST_MS = 2000;

let request: GoCardRequest | null = null;
const listeners = new Set<() => void>();
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };

/** Open GO's card: 'why' (the reason, the odds change and two alternatives) or 'all' (every row). */
export function openGoCard(mode: GoCardMode): void {
  request = { mode, n: (request?.n ?? 0) + 1, at: Date.now() };
  for (const f of [...listeners]) f();
}
/** The newest request (its `n` moves on each one), or null before any. */
export const goCardRequest = (): GoCardRequest | null => request;
/** React: the newest request. */
export const useGoCardRequest = (): GoCardRequest | null => useSyncExternalStore(subscribe, goCardRequest, () => null);
