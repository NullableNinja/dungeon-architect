// The Town asks another room to open something as it arrives (Tommy: every feature two taps from the Town). A request
// is remembered until the room mounts and takes it, and an event reaches a room that is already on screen.
import { useEffect } from 'react';

const REMODEL = 'da:town-remodel';
let remodelPending = false;
/** Open Remodel when the Dungeons tab next shows (or now, if it is on screen). */
export function requestRemodel(): void { remodelPending = true; if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(REMODEL)); }
/** Take a pending Remodel request (once). */
export function takeRemodelRequest(): boolean { const p = remodelPending; remodelPending = false; return p; }
/** Run `open` when the Town asks for Remodel while the Dungeons tab is on screen. */
export function useRemodelRequest(open: () => void): void {
  useEffect(() => {
    const on = () => { remodelPending = false; open(); };
    window.addEventListener(REMODEL, on);
    return () => window.removeEventListener(REMODEL, on);
  }, [open]);
}
