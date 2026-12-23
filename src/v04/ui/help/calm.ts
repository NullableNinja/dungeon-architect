// v0.8 WP-04: explainers wait for calm moments. The raid screen and the statement under an autopilot are never calm.
import { createContext } from 'react';

/** The autopilot setting and whether a raid (or its statement) is on screen. Provided by DungeonsScreen. */
export interface Calm { autopilot: string; raidOnScreen: boolean }
export const CalmContext = createContext<Calm>({ autopilot: 'off', raidOnScreen: false });
/** Explainers never show while Auto-path or Auto-continue is running a raid. */
export const explainersBlocked = (calm: Calm) => calm.raidOnScreen && (calm.autopilot === 'path' || calm.autopilot === 'continue');
// end v0.8 WP-04
