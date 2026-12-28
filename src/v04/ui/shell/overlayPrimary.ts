// H1 (20261227-claude-h1-038, the lead's extension of B2): while anything holds the overlay queue's modal lane at popup
// tier or above (a popup, a takeover such as the Performance review, the away sheet), GO's task is that surface's own
// primary action, and GO never starts a raid or acts behind it.
//
// The surface is read off the page, so no popup or takeover has to register anything: the top `aria-modal` popup or
// takeover, and in it the primary button (`.ds-btn--primary`, `.v4-primary`, else the first of a popup's actions). GO shows its label and its disabled
// state, kept current while the surface changes (a perk picked turns "Choose a perk" into "Accept · open the crate"),
// and a GO tap clicks it, so it runs exactly what the surface's own button runs. With no primary found GO is disabled,
// named for the surface: it waits, it never falls through to Defend.
import { useLayoutEffect, useRef, useState } from 'react';
import { TIER, overlays } from './overlay';

export interface OverlayPrimary { label: string; disabled: boolean }
const SURFACE = '.ds-popup[aria-modal="true"], .ds-takeover[aria-modal="true"]';
const PRIMARY = '.ds-btn--primary, .v4-primary, .k-btn--primary'; // K1: the kit's KitButton primary

/** The surface on top: the last open popup or takeover in the document (portals append, so the newest is last). */
function topSurface(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  const all = document.querySelectorAll<HTMLElement>(SURFACE);
  return all.length ? all[all.length - 1]! : null;
}
/** The primary: the red button, else the first of a popup's action stack (primary first, Popup's own contract): a memo
 * whose "Got it" is styled secondary because GO is the screen's one red primary. */
const primaryOf = (el: HTMLElement | null): HTMLButtonElement | null => el?.querySelector<HTMLButtonElement>(PRIMARY) ?? el?.querySelector<HTMLButtonElement>('.ds-popup-actions button')
  // H1 h1-048 (E6's first-run strip): a takeover's one action styled secondary, "Tap to file" on "Welcome aboard": the
  // surface's first kit button that is not a ghost (a takeover has no action stack). Without one, GO is named for the surface.
  ?? el?.querySelector<HTMLButtonElement>('button.ds-btn:not(.ds-btn--ghost), button.k-btn:not(.k-btn--ghost)') ?? null;
const isDisabled = (b: HTMLButtonElement) => b.disabled || b.getAttribute('aria-disabled') === 'true';
/** The surface's name, for GO's line while it has no primary to run. */
function surfaceName(el: HTMLElement | null): string {
  if (!el) return 'Finish what is open first';
  const named = el.getAttribute('aria-label') ?? (el.getAttribute('aria-labelledby') ? document.getElementById(el.getAttribute('aria-labelledby')!)?.textContent : null);
  return named?.trim() || 'Finish what is open first';
}

function read(): OverlayPrimary {
  const el = topSurface(), b = primaryOf(el);
  if (!b) return { label: surfaceName(el), disabled: true };
  return { label: (b.textContent ?? '').replace(/\s+/g, ' ').trim() || surfaceName(el), disabled: isDisabled(b) };
}

/** A popup or takeover is painted now (GO's tap never acts behind one, even before GO's label has caught up). */
export const overlaySurfaceUp = (): boolean => topSurface() !== null;
/** How long a surface must stay painted before GO mirrors it: a surface that flaps (paints and unmounts every frame or
 *  two) never flips GO, so GO cannot feed its loop (h1-042). Closing is immediate. */
export const SETTLE_MS = 150;

/** GO's tap while a surface holds the lane: click its primary (if it can be clicked). True when it ran. */
export function runOverlayPrimary(): boolean {
  const b = primaryOf(topSurface());
  if (!b || isDisabled(b)) return false;
  b.click();
  return true;
}

/**
 * Whether a popup or takeover holds the modal lane (popup tier or above). The away sheet sits at popup tier too, but it
 * is a sheet with its own route (GO's "Collect all", `awayOpen`), so it is not read here.
 */
export const laneHeld = (modal: readonly { tier: number; kind: string }[]): boolean => modal.some(m => m.tier >= TIER.popup && m.kind !== 'sheet');

/**
 * The primary GO mirrors while a popup or takeover holds the lane AND its surface is painted, else null.
 *
 * H1 h1-042 (Q3, the lead: a render loop in raids, live in v0.36.2): a surface that asks for the lane and lets go every
 * render without ever painting (the Champion intro's takeover did) used to flip GO between its task and a disabled
 * placeholder, and every flip moved the slim bar and the layout, which re-rendered the asker. So:
 * - only a painted `aria-modal` popup or takeover counts: until one paints, GO keeps its own task (no placeholder);
 * - the effect re-runs only when "held" changes, not on every lane change (toasts, counts), and re-reads the page only
 *   when nodes come or go or the surface itself changes;
 * - state is set only when the label or the disabled state really changed.
 */
export function useOverlayPrimary(): OverlayPrimary | null {
  const [p, setP] = useState<OverlayPrimary | null>(null);
  const last = useRef<OverlayPrimary | null>(null);
  useLayoutEffect(() => {
    if (typeof MutationObserver === 'undefined' || typeof document === 'undefined') return;
    const put = (next: OverlayPrimary | null) => {
      const prev = last.current;
      if (prev === next || (prev && next && prev.label === next.label && prev.disabled === next.disabled)) return;
      last.current = next; setP(next);
    };
    let held = false, watched: HTMLElement | null = null, settled = false, timer = 0;
    const inner = new MutationObserver(() => { if (settled && watched) put(read()); });
    const watch = () => {
      const el = topSurface();
      if (el !== watched) {
        inner.disconnect(); window.clearTimeout(timer); watched = el; settled = false;
        if (!el) { put(null); return; } // nothing painted (or it closed): GO keeps its own task, at once
        inner.observe(el, { subtree: true, childList: true, attributes: true, characterData: true });
        // Mirror it once it has stayed painted SETTLE_MS (a surface that flaps never gets there).
        timer = window.setTimeout(() => { if (watched === el && el.isConnected) { settled = true; put(read()); } }, SETTLE_MS);
      }
    };
    const outer = new MutationObserver(watch); // a surface painted or closed (portals add and remove nodes)
    // The lane is read here, not in render: a lane change (a toast, a count, a surface asking and letting go) re-renders
    // nothing unless the mirrored primary itself changes.
    const sync = () => {
      const now = laneHeld(overlays.snapshot().modal);
      if (now === held) return;
      held = now;
      if (held) { outer.observe(document.body, { subtree: true, childList: true }); watch(); }
      else { outer.disconnect(); inner.disconnect(); window.clearTimeout(timer); watched = null; settled = false; put(null); }
    };
    sync();
    const unsubscribe = overlays.subscribe(sync);
    return () => { unsubscribe(); outer.disconnect(); inner.disconnect(); window.clearTimeout(timer); };
  }, []);
  return p;
}
