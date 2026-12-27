// Tommy (2026-12-27, the case study's "Two sides"): auto-play only after a clear. A dungeon's auto-continue (the next
// raid starting by itself) works only once the company has cleared that dungeon itself; on the frontier each raid waits
// for the player to start it. In-raid autopilot (rolls, forks, picks) is unchanged. H1's GO and K1's bar read this too.
import type { CompanyState } from './company';
import { isReclear } from './dungeon';

/** Whether auto-continue may start dungeon n's next raid: cleared at least once (a buyout's re-clear counts). */
export function autoAllowed(c: CompanyState, n: number): boolean {
  const d = c.dungeons.find(x => x.n === n);
  return !!d && (d.cleared || isReclear(c, n));
}

/** The one line shown where the countdown would be, on a dungeon not yet cleared. */
export const AUTO_LOCKED_LINE = 'Auto-continue unlocks once you clear this dungeon.';
