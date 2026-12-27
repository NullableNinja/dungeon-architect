// names2 off the entry chunk (I1, perf-budget-bundle): the name pools load as their own chunk, and only when the `names2`
// switch is on. The app loads them before its first render (main.tsx), so every party and recruit made in play is named
// from them; until they are loaded, or with the switch off, callers keep today's names.
import { featureOn } from './features';

type Names2 = typeof import('./names2');
let mod: Names2 | null = null;
/** The names2 module when the switch is on and it has loaded, else null (callers keep today's names). */
export const names2 = (): Names2 | null => (featureOn('names2') ? mod : null);
/** Load the names2 chunk (idempotent). */
export const loadNames2 = (): Promise<void> => (mod ? Promise.resolve() : import('./names2').then(m => { mod = m; }));
