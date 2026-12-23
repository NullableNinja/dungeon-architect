// v0.10 navigation, JUN-21 / R-033: dialogs take, trap and return focus. One hook for every sheet the navigation work
// touches (the shared Drawer, Settings, the promotion ceremony, the away sheet, the Incident Report, Company HQ sheets).
import { useEffect, type RefObject } from 'react';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), summary';

/** Visible, focusable descendants of `root`, in tab order (inert subtrees and hidden ones skipped). */
export function focusablesIn(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(el => !el.closest('[inert], [hidden], [aria-hidden="true"]'));
}

/** Open traps, oldest first: only the newest one handles Tab (a drawer opened from a drawer traps on its own). */
const traps: HTMLElement[] = [];
let listening = false;
function onKey(e: KeyboardEvent) {
  if (e.key !== 'Tab') return;
  const el = traps.at(-1);
  if (!el || !el.isConnected) return;
  const items = focusablesIn(el);
  const active = document.activeElement as HTMLElement | null;
  if (!items.length) { e.preventDefault(); el.focus(); return; }
  const first = items[0]!, last = items[items.length - 1]!;
  const inside = !!active && el.contains(active);
  if (e.shiftKey && (!inside || active === first || active === el)) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && (!inside || active === last)) { e.preventDefault(); first.focus(); }
}

/**
 * While `open`: move focus into `ref` (to `initial`, else the element itself, which should carry tabIndex -1), keep Tab
 * and Shift+Tab inside it, and on close give focus back to whatever had it before (the opener), if it is still there.
 */
export function useDialogFocus(open: boolean, ref: RefObject<HTMLElement | null>, initial?: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    if (!open || typeof document === 'undefined') return;
    const el = ref.current;
    if (!el) return;
    const opener = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
    traps.push(el);
    if (!listening) { document.addEventListener('keydown', onKey); listening = true; }
    const target = initial?.current ?? el;
    if (!el.contains(document.activeElement)) target.focus({ preventScroll: true });
    return () => {
      const i = traps.lastIndexOf(el);
      if (i >= 0) traps.splice(i, 1);
      if (!traps.length && listening) { document.removeEventListener('keydown', onKey); listening = false; }
      // Return focus only when it was inside the closing dialog (or lost to the body): never steal it from a sheet
      // that opened on top in the meantime.
      const now = document.activeElement;
      if (opener && opener.isConnected && (!now || now === document.body || el.contains(now) || !now.isConnected)) opener.focus({ preventScroll: true });
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
}
