// v1.0 polish (JUN-12, R-063): on a short screen the Dungeons room folds its header cards (next party, supervisor, the
// goals, the staffing plan and the department chips) into one desk row, so the top of the board is on screen at 360×640
// without scrolling. Presentation only; nothing is saved.
import { useEffect, useState, useSyncExternalStore } from 'react';
import { useTour } from '../guide/Spotlight';

/** Screens this short or shorter fold the cards (360×640, 375×667, a phone held sideways). 390×844 keeps them open. */
export const DESK_FOLD_QUERY = '(max-height: 900px)'; // lead: fold on regular phones too (a 20 h save at 390×844 put the board top 37 px above the bar)

const media = () => (typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(DESK_FOLD_QUERY) : null);
/** True while the viewport is short enough to fold Home's cards (false where matchMedia is missing, e.g. jsdom). */
export function useShortScreen(): boolean {
  return useSyncExternalStore(l => {
    const m = media();
    if (!m) return () => {};
    m.addEventListener?.('change', l);
    return () => m.removeEventListener?.('change', l);
  }, () => !!media()?.matches, () => false);
}

/**
 * Controls a tour may point at that live in the folded panel: the panel opens while such a step is up (the Staffing plan
 * and its Fill all, the Temp Agency, Remodel, a goal cell, the Director's Chair, the to-do list).
 */
export const DESK_TARGETS = /data-staffing-chip|data-fill-all|v61-temps-chip|data-remodel-open|data-goal|v7-chair|vg-next-open|data-next-steps/;
export const tourWantsDesk = (target: string | undefined): boolean => !!target && DESK_TARGETS.test(target);

/** The player's last choice survives room changes for this session (not saved). */
let remembered = false;
/** Whether the desk panel is open: the player's toggle, or a tour pointing into it. */
export function useDeskFold(): { fold: boolean; open: boolean; toggle: () => void } {
  const fold = useShortScreen();
  const [open, setOpen] = useState(remembered);
  const run = useTour();
  const touring = tourWantsDesk(run?.tour.steps[run.index]?.target);
  // A tour that opened the panel leaves it open (a drawer it led into must not lose its opener when the tour ends).
  useEffect(() => { if (touring) setOpen(true); }, [touring]);
  return { fold, open: open || touring, toggle: () => setOpen(o => (remembered = !o)) };
}
/** Tests: forget the remembered choice. */
export const resetDeskFold = () => { remembered = false; };
