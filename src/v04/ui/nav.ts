import { useEffect, useRef } from 'react';

/**
 * Phone/browser Back for an app without routes (design §13): every open drawer or mode registers a handler; Back
 * runs the most recent one. One history entry is kept "armed" while anything is registered.
 */
/** Why a handler runs: the phone's or the GO bar's Back (one step), or Town (close completely; audit P-01). */
export type BackReason = 'back' | 'town';
type Handler = (reason: BackReason) => void;
const stack: { id: number; run: Handler }[] = [];
let nextId = 1;
let armed = false;
const hasWindow = () => typeof window !== 'undefined' && typeof window.history?.pushState === 'function';
function arm() { if (!armed && stack.length && hasWindow()) { window.history.pushState({ da: true }, ''); armed = true; } }

export const backStack = {
  push(run: Handler): number { const id = nextId++; stack.push({ id, run }); arm(); return id; },
  remove(id: number) { const i = stack.findIndex(h => h.id === id); if (i >= 0) stack.splice(i, 1); },
  /** Run the most recent handler; false when nothing is registered. */
  pop(): boolean { const top = stack.pop(); if (!top) return false; top.run('back'); return true; },
  /**
   * Close everything registered, newest first (audit P-01, the lead's rule: Town always closes the top overlay). The GO
   * bar's Town runs this before it changes room. A handler that registers again while running is not re-run.
   */
  popAll(): number { let n = 0; for (let guard = stack.length; guard > 0 && stack.length; guard -= 1) { stack.pop()!.run('town'); n += 1; } return n; },
  /** How many handlers are registered (tests). */
  get size() { return stack.length; },
};
if (hasWindow()) window.addEventListener('popstate', () => { armed = false; backStack.pop(); arm(); });
/**
 * v0.10 navigation (docs/42): Escape is the keyboard's Back. It runs the same stack as the phone's Back, so the top
 * sheet closes first, then the room goes up one level. A handler that already used the key (a tooltip calling
 * preventDefault) keeps it.
 */
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented || !stack.length) return;
    e.preventDefault();
    backStack.pop();
  });
}

/** While `active`, Back calls `onBack` (latest-registered wins); Town calls it with 'town' (close completely). */
export function useBack(active: boolean, onBack: (reason: BackReason) => void) {
  const ref = useRef(onBack); ref.current = onBack;
  useEffect(() => {
    if (!active) return;
    const id = backStack.push(reason => ref.current(reason));
    return () => backStack.remove(id);
  }, [active]);
}
