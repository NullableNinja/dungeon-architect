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
import { TIER, useOverlayState } from './overlay';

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
const primaryOf = (el: HTMLElement | null): HTMLButtonElement | null => el?.querySelector<HTMLButtonElement>(PRIMARY) ?? el?.querySelector<HTMLButtonElement>('.ds-popup-actions button') ?? null;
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
 * The primary GO mirrors while a popup or takeover holds the lane, else null. While held but not yet painted it is a
 * disabled placeholder, so GO never shows (or runs) the task behind for even one frame. Cheap: it re-reads only when
 * the page gains or loses nodes or the surface itself changes, and sets state only when the label or state moved
 * (a state set per mutation re-rendered the whole app, which mutated the page again).
 */
export function useOverlayPrimary(): OverlayPrimary | null {
  const lane = useOverlayState();
  const held = laneHeld(lane.modal);
  const [p, setP] = useState<OverlayPrimary | null>(null);
  const last = useRef<OverlayPrimary | null>(null);
  useLayoutEffect(() => {
    const put = (next: OverlayPrimary | null) => {
      const prev = last.current;
      if (prev === next || (prev && next && prev.label === next.label && prev.disabled === next.disabled)) return;
      last.current = next; setP(next);
    };
    if (!held || typeof MutationObserver === 'undefined') { put(null); return; }
    let watched: HTMLElement | null = null;
    const inner = new MutationObserver(() => put(read()));
    const watch = () => {
      const el = topSurface();
      if (el !== watched) { inner.disconnect(); watched = el; if (el) inner.observe(el, { subtree: true, childList: true, attributes: true, characterData: true }); }
      put(read());
    };
    watch();
    const outer = new MutationObserver(watch); // a surface painted or closed (portals add and remove nodes)
    outer.observe(document.body, { subtree: true, childList: true });
    return () => { outer.disconnect(); inner.disconnect(); };
  }, [held, lane]);
  if (!held) return null;
  return p ?? { label: 'Finish what is open first', disabled: true };
}
