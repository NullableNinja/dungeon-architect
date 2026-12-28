// S7 · docs/98 (redesign C, Tommy 2026-12-28; `redesignC`): "While you were away" is no longer a pop-up. Coming back after
// at least AWAY_MIN_HOURS with something banked, the takings are collected for the player at once (what the sheet's
// Collect all did), and the Town's Today list shows one receipt line: "While you were away: +890 gold, collected for you".
// Small and in the entry: V04App runs the hook; the Town reads the receipt.
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { AWAY_MIN_HOURS, awaySummary, collectAll } from '../../engine/away';
import type { CompanyState } from '../../engine/company';
import type { Act } from '../act';

/** What the return collected: the sheet's own numbers (gold after the share bonus, souls, gems, gear). */
export interface AwayReceipt { gold: number; souls: number; gems: number; items: number; hours: number; at: number }

let current: AwayReceipt | null = null;
const listeners = new Set<() => void>();
const emit = () => { for (const f of [...listeners]) f(); };
/** The latest receipt this session (null before any return worth one). */
export const awayReceipt = (): AwayReceipt | null => current;
export function setAwayReceipt(r: AwayReceipt | null): void { current = r; emit(); }
/** React: the receipt, kept current. */
export const useAwayReceipt = (): AwayReceipt | null =>
  useSyncExternalStore(f => { listeners.add(f); return () => { listeners.delete(f); }; }, awayReceipt, () => null);

/**
 * With `on`: on the first render and on each return to the page after AWAY_MIN_HOURS, a return worth the old sheet is
 * collected for the player and leaves a receipt. Without it: nothing (the away sheet runs as before).
 */
export function useAutoCollect(company: CompanyState, act: Act, on: boolean): void {
  const latest = useRef(company); latest.current = company;
  const actRef = useRef(act); actRef.current = act;
  useEffect(() => {
    if (!on || typeof document === 'undefined') return;
    const collect = () => {
      const now = Date.now(), s = awaySummary(latest.current, now);
      if (!s.meaningful) return;
      actRef.current(c => collectAll(c, now), 'coin');
      setAwayReceipt({ gold: s.gold, souls: s.souls, gems: s.gems, items: s.items, hours: s.hours, at: now });
    };
    collect();
    let hiddenAt = document.visibilityState === 'hidden' ? Date.now() : 0;
    const change = () => {
      if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); return; }
      const gone = hiddenAt ? (Date.now() - hiddenAt) / 3_600_000 : 0;
      hiddenAt = 0;
      if (gone >= AWAY_MIN_HOURS) collect();
    };
    document.addEventListener('visibilitychange', change);
    return () => document.removeEventListener('visibilitychange', change);
  }, [on]);
}

/** The receipt's words: the haul, biggest first ("+890 gold, 3 souls"), then "collected for you". */
export function receiptLine(r: AwayReceipt, fmt: (n: number) => string): string {
  const parts = [r.gold > 0 ? `+${fmt(r.gold)} gold` : '', r.souls > 0 ? `${r.souls} soul${r.souls === 1 ? '' : 's'}` : '',
    r.gems > 0 ? `${r.gems} gem${r.gems === 1 ? '' : 's'}` : '', r.items > 0 ? `${r.items} item${r.items === 1 ? '' : 's'}` : ''].filter(Boolean);
  return parts.length ? `${parts.join(', ')}, collected for you` : 'Nothing new while you were away';
}
