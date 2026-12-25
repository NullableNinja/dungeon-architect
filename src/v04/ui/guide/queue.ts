// v1.0 W4 (R-023, JUN-05): one guidance queue. Tours, department memos, first-time explainers and the orientation offer
// take turns: one voice at a time, so they never stack on top of each other. Presentation only, nothing is saved.
import { useEffect, useSyncExternalStore } from 'react';

/** The guidance surfaces that queue (priority is "first come, first served"; each waits while another holds the turn). */
export type GuideKind = 'memo' | 'explainer' | 'spotlight' | /** v1.0 polish (R-026): the shift report */ 'report' | /** v1.0 QA V1-09: the away sheet */ 'away';
export interface GuideHolder { kind: GuideKind; id: string }

let holder: GuideHolder | null = null;
const listeners = new Set<() => void>();
const notify = () => { for (const l of listeners) l(); };
const same = (a: GuideHolder | null, kind: GuideKind, id: string) => !!a && a.kind === kind && a.id === id;

/** Who has the turn now (null: nobody, any surface may start). */
export const guideHolder = (): GuideHolder | null => holder;
/** True when `kind`/`id` may show now: nobody has the turn, or it already holds it. */
export const guideFree = (kind: GuideKind, id: string): boolean => holder === null || same(holder, kind, id);
/** Take the turn if it is free (or already ours). Returns whether we hold it. */
export function claimGuide(kind: GuideKind, id: string): boolean {
  if (same(holder, kind, id)) return true;
  if (holder) return false;
  holder = { kind, id };
  notify();
  return true;
}
/** Give the turn back (no-op unless we hold it). */
export function releaseGuide(kind: GuideKind, id: string): void {
  if (!same(holder, kind, id)) return;
  holder = null;
  notify();
}
/** Tests: forget every claim. */
export function resetGuide(): void { holder = null; notify(); }

/** The current holder, as React state. */
export function useGuideHolder(): GuideHolder | null {
  return useSyncExternalStore(l => { listeners.add(l); return () => listeners.delete(l); }, () => holder, () => null);
}
/**
 * Queue a surface: while `want` is true it asks for the turn, and it gives the turn back when `want` goes false or it
 * unmounts. Returns whether it may show now (free or held by it), so a first render (and server markup) is not delayed.
 */
export function useGuideTurn(kind: GuideKind, id: string, want: boolean): boolean {
  const current = useGuideHolder();
  // Ask again whenever the turn changes hands; give it back only when no longer wanted (or on unmount).
  useEffect(() => { if (want) claimGuide(kind, id); }, [kind, id, want, current]);
  useEffect(() => { if (!want) return; return () => releaseGuide(kind, id); }, [kind, id, want]);
  return current === null || same(current, kind, id);
}
