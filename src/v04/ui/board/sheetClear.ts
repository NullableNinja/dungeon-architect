/**
 * QA 61 #1 (docs/audits/61_QA_V011.md): a bottom sheet that previews something on the board (the build site's work
 * orders) must not cover what it previews. These helpers scroll the raid so the board sits in the room left above the
 * sheet. Layout boxes only (no transforms), so a sheet still folding in is measured where it will come to rest.
 */
export interface Span { top: number; bottom: number }

/**
 * How far to scroll (positive = content moves up) so `target` sits inside `free`. A target that fits is moved just far
 * enough; one taller than the room centres `focus` (the spotlit tile), or the target itself, in it.
 */
export function clearanceScroll(free: Span, target: Span, focus: Span | null): number {
  if (target.bottom - target.top <= free.bottom - free.top) {
    if (target.bottom > free.bottom) return target.bottom - free.bottom;
    if (target.top < free.top) return target.top - free.top;
    return 0;
  }
  const f = focus ?? target;
  return (f.top + f.bottom) / 2 - (free.top + free.bottom) / 2;
}

const MARGIN = 8;
const scrollerOf = (el: HTMLElement | null): HTMLElement | null => {
  for (let p = el?.parentElement ?? null; p; p = p.parentElement) {
    const oy = getComputedStyle(p).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && p.scrollHeight > p.clientHeight) return p;
  }
  return null;
};

/** Scroll the raid so `board` (and the spotlit tile in it) clears a sheet fixed to the bottom of the window. */
export function keepBoardClear(sheet: HTMLElement, board: HTMLElement | null, smooth: boolean): number {
  if (!board || typeof window === 'undefined') return 0;
  const scroller = scrollerOf(board);
  if (!scroller) return 0;
  const sheetTop = window.innerHeight - sheet.offsetHeight; // where the fixed sheet comes to rest
  const top = Math.max(0, scroller.getBoundingClientRect().top);
  const b = board.getBoundingClientRect(), tile = board.querySelector('.v61-spotlight')?.getBoundingClientRect() ?? null;
  const delta = Math.round(clearanceScroll({ top: top + MARGIN, bottom: sheetTop - MARGIN }, b, tile));
  if (delta) scroller.scrollBy({ top: delta, behavior: smooth ? 'smooth' : 'auto' });
  return delta;
}
