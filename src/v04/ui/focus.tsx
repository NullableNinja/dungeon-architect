// v0.10 navigation, JUN-21 / R-033: dialogs take, trap and return focus. One hook for every sheet the navigation work
// touches (the shared Drawer, Settings, the promotion ceremony, the away sheet, the Incident Report, Company HQ sheets).
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), summary';

/** Visible, focusable descendants of `root`, in tab order (inert subtrees and hidden ones skipped). */
export function focusablesIn(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(el => !el.closest('[inert], [hidden], [aria-hidden="true"]'));
}

/**
 * Open traps, oldest first: only the newest one handles Tab (a drawer opened from a drawer traps on its own). A trap is
 * one or more roots (v1.0 W5: the Spotlight traps its tip and the control it points at, so tapping that control is
 * still a Tab away).
 */
type Trap = { roots: () => (HTMLElement | null)[]; fallback: HTMLElement };
/** K1 GO bar (navigation case study, rule 2): regions every trap keeps a Tab away, after the trap's own roots. The
 * ‹ Back · GO · Town bar is drawn above every sheet, so a keyboard player reaches Town from a sheet as a finger does. */
const KEEP = '[data-focus-keep]';
const traps: Trap[] = [];
let listening = false;
function itemsOf(roots: HTMLElement[]): HTMLElement[] {
  return roots.flatMap(r => (r.matches(FOCUSABLE) && !r.closest('[inert]') ? [r, ...focusablesIn(r)] : focusablesIn(r)));
}
function onKey(e: KeyboardEvent) {
  if (e.key !== 'Tab') return;
  const trap = traps.at(-1);
  if (!trap) return;
  const roots = [...trap.roots(), ...document.querySelectorAll<HTMLElement>(KEEP)].filter((r): r is HTMLElement => !!r && r.isConnected);
  if (!roots.length) return;
  const items = itemsOf(roots);
  const active = document.activeElement as HTMLElement | null;
  if (!items.length) { e.preventDefault(); trap.fallback.focus(); return; }
  const first = items[0]!, last = items[items.length - 1]!;
  const at = active ? items.indexOf(active) : -1;
  const inside = !!active && roots.some(r => r.contains(active));
  if (e.shiftKey && (!inside || active === first || (at < 0 && roots.includes(active!)))) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && (!inside || active === last)) { e.preventDefault(); first.focus(); }
  else if (roots.length > 1 && at >= 0) { e.preventDefault(); items[at + (e.shiftKey ? -1 : 1)]!.focus(); } // several roots: walk the joined list
}
function pushTrap(t: Trap) { traps.push(t); if (!listening) { document.addEventListener('keydown', onKey); listening = true; } }
function dropTrap(t: Trap) {
  const i = traps.lastIndexOf(t);
  if (i >= 0) traps.splice(i, 1);
  if (!traps.length && listening) { document.removeEventListener('keydown', onKey); listening = false; }
}

/** v1.0 W5: keep Tab inside `roots` while `active` (no focus move; the caller moves focus itself). */
export function useFocusTrap(active: boolean, roots: () => (HTMLElement | null)[], deps: unknown[] = []): void {
  useEffect(() => {
    if (!active || typeof document === 'undefined') return;
    const first = roots().find(Boolean);
    if (!first) return;
    const t: Trap = { roots, fallback: first };
    pushTrap(t);
    return () => dropTrap(t);
  }, [active, ...deps]); // eslint-disable-line react-hooks/exhaustive-deps
}

/**
 * While `open`: move focus into `ref` (to `initial`, else the element itself, which should carry tabIndex -1), keep Tab
 * and Shift+Tab inside it (unless `trap` is false: a non-modal sheet such as the raid's build site), and on close give
 * focus back to whatever had it before (the opener), if it is still there.
 */
export function useDialogFocus(open: boolean, ref: RefObject<HTMLElement | null>, initial?: RefObject<HTMLElement | null>, { trap = true }: { trap?: boolean } = {}): void {
  useEffect(() => {
    if (!open || typeof document === 'undefined') return;
    const el = ref.current;
    if (!el) return;
    const opener = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
    const t: Trap = { roots: () => [el], fallback: el };
    if (trap) pushTrap(t);
    const target = initial?.current ?? el;
    if (!el.contains(document.activeElement)) target.focus({ preventScroll: true });
    return () => {
      if (trap) dropTrap(t);
      // Return focus only when it was inside the closing dialog (or lost to the body): never steal it from a sheet
      // that opened on top in the meantime.
      const now = document.activeElement;
      const lost = !now || now === document.body || el.contains(now) || !now.isConnected;
      if (lost && opener && opener.isConnected) opener.focus({ preventScroll: true });
      // v1.0 W5: no opener to go back to (the sheet opened by itself, e.g. the away sheet over an Incident Report): the
      // dialog still open underneath takes focus, rather than the page body.
      else if (lost && traps.length) {
        const root = traps.at(-1)!.roots().find(r => r?.isConnected);
        const target = root && (root.hasAttribute('tabindex') ? root : root.querySelector<HTMLElement>('[tabindex="-1"]') ?? focusablesIn(root)[0]);
        target?.focus({ preventScroll: true });
      }
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
}

/**
 * v1.0 W5 R-033: focus management for a dialog this code does not own (the lazily loaded Remodel editor): wraps it,
 * waits for its [role="dialog"] to appear, then takes, traps and returns focus exactly like useDialogFocus.
 */
export function DialogScope({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const target = useRef<HTMLElement | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (ready || !el) return;
    const check = () => { const d = el.querySelector<HTMLElement>('[role="dialog"]'); if (d) { target.current = d; setReady(true); } };
    check();
    if (typeof MutationObserver === 'undefined') return;
    const mo = new MutationObserver(check);
    mo.observe(el, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [ready]);
  useDialogFocus(ready, box, target);
  return <div ref={box} style={{ display: 'contents' }}>{children}</div>;
}
