/**
 * K1, release fix (Q3 item 3): a report shows progress against what the units had before this run banked. The shell
 * keeps that "before" when the report is first made, keyed by the run's id, so a revisit (a reload, or back from Town)
 * shows the same "Lv 1 → 2" or "Rank 0 → 2" and never recomputes it from the levels the run already paid.
 */
import type { KV } from './store';

export const SHIFT_REPORT_KEY = 'da:shift:report:1';
export const TRIP_REPORT_KEY = 'da:expedition:report:1';

/** Keep `before` for the report of run `id` (one at a time: each mode has one report open). */
export function keepBefore<T>(kv: KV, key: string, id: string, before: T): void {
  try { kv.setItem(key, JSON.stringify({ id, before })); } catch { /* storage full or blocked: the revisit falls back */ }
}
/** The kept `before` for run `id`, or null (another run's, none, or unreadable). */
export function keptBefore<T>(kv: KV, key: string, id: string): T | null {
  try { const o = JSON.parse(kv.getItem(key) ?? 'null') as { id?: unknown; before?: T } | null; return o && o.id === id && o.before ? o.before : null; } catch { return null; }
}
