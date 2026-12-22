import { useEffect, useRef } from 'react';

/**
 * Phone/browser Back for an app without routes (design §13): every open drawer or mode registers a handler; Back
 * runs the most recent one. One history entry is kept "armed" while anything is registered.
 */
type Handler = () => void;
const stack: { id: number; run: Handler }[] = [];
let nextId = 1;
let armed = false;
const hasWindow = () => typeof window !== 'undefined' && typeof window.history?.pushState === 'function';
function arm() { if (!armed && stack.length && hasWindow()) { window.history.pushState({ da: true }, ''); armed = true; } }

export const backStack = {
  push(run: Handler): number { const id = nextId++; stack.push({ id, run }); arm(); return id; },
  remove(id: number) { const i = stack.findIndex(h => h.id === id); if (i >= 0) stack.splice(i, 1); },
  /** Run the most recent handler; false when nothing is registered. */
  pop(): boolean { const top = stack.pop(); if (!top) return false; top.run(); return true; },
};
if (hasWindow()) window.addEventListener('popstate', () => { armed = false; backStack.pop(); arm(); });

/** While `active`, Back calls `onBack` (latest-registered wins). */
export function useBack(active: boolean, onBack: () => void) {
  const ref = useRef(onBack); ref.current = onBack;
  useEffect(() => {
    if (!active) return;
    const id = backStack.push(() => ref.current());
    return () => backStack.remove(id);
  }, [active]);
}
