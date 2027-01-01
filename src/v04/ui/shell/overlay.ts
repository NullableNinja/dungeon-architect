// The one overlay queue (Package D §9, prototype 07): sheets, pop-ups, takeovers and toasts take turns, so two never
// stack on top of each other. Presentation only: nothing here is saved.
//
// Rules:
// - The modal lane shows one surface at a time. A sheet the player opens with a tap shows at once (it answers the tap);
//   a sheet opened from inside a sheet joins it (the Drawer stack shows only the top one, with a way back). A takeover
//   the player's tap asks for (a reveal) shows at once too, over whatever sheet the tap came from (Package D 07).
// - Surfaces the game opens by itself (the away sheet, the unlock memo, the shift report, the promotion) wait while
//   anything modal is up, then show in tier order: takeover > popup > sheet; first come, first served on a tie.
//   The boot order (promotion, away sheet, memos, the shift report, toasts) is the TIER table below.
// - Toasts take turns too (one at a time, repeats with the same key collapse into a count) and wait while a popup or a
//   takeover holds the screen. Over a sheet a one-line toast may show: it is the feedback for the tap in that sheet.
// - Back follows the queue: only a surface that is showing registers with the back stack (nav.ts), so the phone's Back
//   and Escape close what is on top, and a waiting surface cannot be closed before it was seen.
import { useEffect, useLayoutEffect, useSyncExternalStore } from 'react';

export type OverlayKind = 'toast' | 'sheet' | 'popup' | 'takeover';
export type OverlayOrigin = 'player' | 'game';
/** Higher shows first. Away sheet 2.5: after a promotion, before memos (doc 42 boot order). */
export const TIER: Record<OverlayKind, number> = { toast: 0, sheet: 1, popup: 2, takeover: 3 };
export interface OverlayEntry { id: string; kind: OverlayKind; origin: OverlayOrigin; tier: number; seq: number; key?: string; count: number }
interface State { modal: OverlayEntry[]; toast: OverlayEntry | null; waiting: OverlayEntry[] }

let state: State = { modal: [], toast: null, waiting: [] };
let seq = 0;
const listeners = new Set<() => void>();
const set = (next: State) => { state = next; for (const l of listeners) l(); };
const byTurn = (a: OverlayEntry, b: OverlayEntry) => b.tier - a.tier || a.seq - b.seq;

/** Promote waiting surfaces: the best modal when the lane is free, then a toast when nothing blocks it. */
function settle(s: State): State {
  let { modal, toast } = s;
  let waiting = [...s.waiting].sort(byTurn);
  if (modal.length === 0) {
    const next = waiting.find(w => w.kind !== 'toast');
    if (next) { modal = [next]; waiting = waiting.filter(w => w !== next); }
  }
  const blocked = modal.some(m => m.tier >= TIER.popup);
  // A toast already showing when a popup or a takeover takes the screen steps back to the front of the queue and shows
  // again after it (Q3's C1 rerun via I1: "3 level-ups" sat over the unlock memo's title). ToastHost says it only once.
  if (toast && blocked) { waiting = [toast, ...waiting]; toast = null; }
  if (!toast && !blocked) {
    const next = waiting.find(w => w.kind === 'toast');
    if (next) { toast = next; waiting = waiting.filter(w => w !== next); }
  }
  return { modal, toast, waiting };
}

export const overlays = {
  /** Ask for a turn. Returns the entry id. A toast with the key of one already waiting or showing adds to its count. */
  request(id: string, kind: OverlayKind, opts: { origin?: OverlayOrigin; tier?: number; key?: string } = {}): void {
    if (overlays.isShown(id) || state.waiting.some(w => w.id === id)) return;
    const origin = opts.origin ?? (kind === 'sheet' ? 'player' : 'game');
    const entry: OverlayEntry = { id, kind, origin, tier: opts.tier ?? TIER[kind], seq: seq++, key: opts.key, count: 1 };
    if (kind === 'toast' && entry.key) {
      const same = [state.toast, ...state.waiting].find(e => e?.key === entry.key);
      if (same) { set({ ...state, toast: state.toast === same ? { ...same, count: same.count + 1 } : state.toast, waiting: state.waiting.map(w => (w === same ? { ...w, count: w.count + 1 } : w)) }); return; }
    }
    // The player's own tap opens its sheet at once; inside another sheet it joins the stack (shown one at a time). A
    // takeover the player's tap asked for (a reward reveal after a Claim in a sheet) covers the whole screen at once.
    if (origin === 'player' && (kind === 'takeover' || (kind === 'sheet' && state.modal.every(m => m.kind === 'sheet')))) { set(settle({ ...state, modal: [...state.modal, entry] })); return; }
    set(settle({ ...state, waiting: [...state.waiting, entry] }));
  },
  /** Give the turn back (closed, or no longer wanted while waiting). */
  release(id: string): void {
    if (!overlays.isShown(id) && !state.waiting.some(w => w.id === id)) return;
    set(settle({ modal: state.modal.filter(m => m.id !== id), toast: state.toast?.id === id ? null : state.toast, waiting: state.waiting.filter(w => w.id !== id) }));
  },
  isShown: (id: string): boolean => state.modal.some(m => m.id === id) || state.toast?.id === id,
  /** Is anything modal on screen (a sheet, a popup or a takeover)? */
  modalOpen: (): boolean => state.modal.length > 0,
  /** The toast showing now, with its collapsed count. */
  toast: (): OverlayEntry | null => state.toast,
  /** Tests and diagnostics: the lanes as they are. */
  snapshot: (): State => state,
  /** Tests: forget everything. */
  reset(): void { seq = 0; set({ modal: [], toast: null, waiting: [] }); },
  subscribe(l: () => void): () => void { listeners.add(l); return () => { listeners.delete(l); }; },
};

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
/** The queue as React state (re-renders when any lane changes). */
export function useOverlayState(): State {
  return useSyncExternalStore(overlays.subscribe, () => state, () => state);
}
/**
 * Queue a surface. While `want` is true it holds (or waits for) its turn; it gives the turn back when `want` goes false
 * or it unmounts. Returns whether it is showing now. Requested in a layout effect, so a player's sheet shows in the
 * same frame as the tap.
 */
export function useOverlay(id: string, kind: OverlayKind, want: boolean, opts: { origin?: OverlayOrigin; tier?: number; key?: string } = {}): boolean {
  useSyncExternalStore(overlays.subscribe, () => state, () => state);
  const { origin, tier, key } = opts;
  useIsoLayoutEffect(() => {
    if (!want) return;
    overlays.request(id, kind, { origin, tier, key });
    return () => overlays.release(id);
  }, [id, kind, want, origin, tier, key]);
  // Not asked yet (the first render): show it now if the queue would show it at once, so a tapped sheet paints in the
  // tap's frame and a surface decided on the first render (the away sheet, R-023) opens before anything else can.
  if (want && !overlays.isShown(id) && !state.waiting.some(w => w.id === id)) {
    if (kind === 'toast') return false;
    if (kind === 'sheet' && (origin ?? 'player') === 'player') return state.modal.every(m => m.kind === 'sheet');
    if (kind === 'takeover' && origin === 'player') return true;
    return state.modal.length === 0 && state.waiting.every(w => w.kind === 'toast');
  }
  return want && overlays.isShown(id);
}
