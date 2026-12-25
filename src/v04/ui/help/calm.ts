// v0.8 WP-04: explainers wait for calm moments. The raid screen and the statement under an autopilot are never calm.
import { createContext } from 'react';

/**
 * The autopilot setting and whether a raid (or its statement) is on screen. Provided by DungeonsScreen. v0.9.2 R-023
 * (REX-11): `overlay` is true while the app shell has a sheet up (the "While you were away" sheet, Settings, the
 * promotion ceremony, a wallet sheet, the unlock memo), provided by V04App.
 */
export interface Calm { autopilot: string; raidOnScreen: boolean; overlay?: boolean; /** v1.0 QA V1-09: the away sheet is up (the raid's Incident Report waits under it) */ away?: boolean }
export const CalmContext = createContext<Calm>({ autopilot: 'off', raidOnScreen: false });
/** Explainers never show while Auto-path or Auto-continue is running a raid, or while an app sheet is up. */
export const explainersBlocked = (calm: Calm) => !!calm.overlay || (calm.raidOnScreen && (calm.autopilot === 'path' || calm.autopilot === 'continue'));
// end v0.8 WP-04
