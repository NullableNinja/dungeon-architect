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

/**
 * K1 (the lead's ruling, 2026-12-27): a quiet period. While any reason holds it (E6: the post-clear run of the clear
 * ceremony, the supervisor, the grant and the Crew lesson), no surface may take the turn: unlock memos, explainers,
 * Spotlight tours and tips, the shift report and the away sheet all wait, and show (paced, one at a time) once it ends.
 * A surface already holding the turn keeps it. The quiet period's own voice (E6's IntroLayer) does not queue here.
 */
const quiet = new Set<string>();
let quietNow = false;
/** Hold (on) or release (off) the quiet period for `reason` (idempotent; several reasons may overlap). */
export function setGuideQuiet(reason: string, on: boolean): void {
  if (on === quiet.has(reason)) return;
  if (on) quiet.add(reason); else quiet.delete(reason);
  quietNow = quiet.size > 0;
  notify();
}
/** True while a quiet period holds. */
export const guideQuiet = (): boolean => quietNow;

/** Who has the turn now (null: nobody, any surface may start). */
export const guideHolder = (): GuideHolder | null => holder;
/** True when `kind`/`id` may show now: it already holds the turn, or nobody does and no quiet period holds. */
export const guideFree = (kind: GuideKind, id: string): boolean => same(holder, kind, id) || (holder === null && !quietNow);
/** Take the turn if it is free (or already ours). Returns whether we hold it. */
export function claimGuide(kind: GuideKind, id: string): boolean {
  if (same(holder, kind, id)) return true;
  if (holder || quietNow) return false;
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
/** Tests: forget every claim and every quiet hold. */
export function resetGuide(): void { holder = null; quiet.clear(); quietNow = false; notify(); }

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
/** The current holder, as React state. */
export function useGuideHolder(): GuideHolder | null {
  return useSyncExternalStore(subscribe, () => holder, () => null);
}
/** Whether a quiet period holds, as React state. */
export function useGuideQuiet(): boolean {
  return useSyncExternalStore(subscribe, () => quietNow, () => false);
}
/**
 * Queue a surface: while `want` is true it asks for the turn, and it gives the turn back when `want` goes false or it
 * unmounts. Returns whether it may show now (free or held by it), so a first render (and server markup) is not delayed.
 */
export function useGuideTurn(kind: GuideKind, id: string, want: boolean): boolean {
  const current = useGuideHolder(), hush = useGuideQuiet();
  // Ask again whenever the turn changes hands or a quiet period ends; give it back only when no longer wanted (or on unmount).
  useEffect(() => { if (want) claimGuide(kind, id); }, [kind, id, want, current, hush]);
  useEffect(() => { if (!want) return; return () => releaseGuide(kind, id); }, [kind, id, want]);
  return same(current, kind, id) || (current === null && !hush);
}
