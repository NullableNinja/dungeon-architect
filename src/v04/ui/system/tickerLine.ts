/**
 * S5 with S7 (Q3's calm gate, the lead): under `raidCalm` nothing draws over the board, so the raid ticker shows no strip
 * and no floor banner there. It publishes its current line here instead, for S7's status band to show as one short line
 * (or not at all). The ticker still announces each card, so screen readers lose nothing. Tiny and eager.
 */
import { useSyncExternalStore } from 'react';

export interface TickerLine { key: string; text: string; tone: 'good' | 'bad' | 'info' }
let line: TickerLine | null = null;
const listeners = new Set<() => void>();
export function publishTickerLine(next: TickerLine | null): void {
  if (next?.key === line?.key && next?.text === line?.text) return;
  line = next; for (const l of listeners) l();
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
/** The ticker's line now (null between events). For the calm status band. */
export const useTickerLine = (): TickerLine | null => useSyncExternalStore(subscribe, () => line, () => null);
