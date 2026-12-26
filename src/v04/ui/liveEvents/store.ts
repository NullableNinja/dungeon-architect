/** Live events · UI glue: who has the hub open, and the local clock the engine is handed (it never reads one itself). */
import { useEffect, useState, useSyncExternalStore } from 'react';
import { clockOf, type LocalClock } from '../../engine/liveEvents';

export type HubTab = 'week' | 'track' | 'shredder' | (string & {});
let open: HubTab | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach(f => f());
/** Open the Events hub from anywhere (the raid strip, the Town, the Memo). */
export function openEvents(tab: HubTab = 'week'): void { open = tab; emit(); }
export function closeEvents(): void { open = null; emit(); }
export const useEventsOpen = (): HubTab | null => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f); }, () => open, () => null);

/** The device's local clock, refreshed every 30 s (and the ms it was read at). */
export function useClock(): { clock: LocalClock; now: number } {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const id = window.setInterval(() => setNow(Date.now()), 30_000); return () => window.clearInterval(id); }, []);
  return { clock: clockOf(new Date(now)), now };
}
export const nowClock = (): { clock: LocalClock; now: number } => { const now = Date.now(); return { clock: clockOf(new Date(now)), now }; };
