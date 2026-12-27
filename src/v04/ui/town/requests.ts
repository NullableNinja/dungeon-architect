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

// ---------------------------------------------------------------- the case study's Phase 1: places open their own thing
// Temp Agency (Dungeons): HomeScreen opens the Office on its Staff tab, and the Temp Agency chip there opens its sheet.
let tempPending = false;
/** Open the Temp Agency when the Dungeons tab next shows. */
export function requestTempAgency(): void { tempPending = true; }
/** HomeScreen: is a Temp Agency request waiting (without taking it; the Temp Agency takes it)? */
export const tempAgencyRequested = (): boolean => tempPending;
/** TempAgency.tsx (S3): take a pending request (once): `useState(() => takeTempAgencyRequest())` as its open state. */
export function takeTempAgencyRequest(): boolean { const p = tempPending; tempPending = false; return p; }

// Crew (HR, Careers): the Crew room opens on the merger review, or filtered to who has something to do.
export type CrewRequest = 'merge' | 'careers' | 'recruit'; // 'recruit' (S3 with S7's OK): the Mixer's Recruit section
let crewPending: CrewRequest | null = null;
/** Open Crew on the merger review ('merge', HR) or filtered to career-ready ('careers', Careers). */
export function requestCrew(kind: CrewRequest): void { crewPending = kind; }
/** CrewScreen.tsx (S3): take a pending request of this kind (once). */
export function takeCrewRequest(kind: CrewRequest): boolean { if (crewPending !== kind) return false; crewPending = null; return true; }
