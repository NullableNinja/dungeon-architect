/**
 * E2 ↔ E2b contract: the Overtime shift on the Endless board (doc 71 §2.2), stored in `company.endless.run`.
 *
 * E2 (this stream) owns the slice, the board, the crew lock, the tickets and the pay (`pay.ts`). E2b owns the run
 * (`engine/endless/run*`): one floor = a party walks the Endless board once (`board.walk`), traps fire, staffed minion
 * rooms fight, then the three boss rooms; the crew's HP carries between floors; each floor's party is 8% stronger.
 *
 * What E2b may rely on from E2:
 * - `endlessDungeon(c)` (state.ts): the floor plan synced to the tier, a plain `DungeonState` whose `n` is the tier.
 * - `endlessCrew(c)` (lock.ts): the monsters posted here (on notice included), in post order.
 * - `spendTicket(c, now)` / `ticketsNow(c, now)` (tickets.ts): one ticket per shift; throws when none is left.
 * - `floorPayOf(tier, floor)` and `bankFloor(bank, tier, floor)` (pay.ts): what a held floor adds, with the run cap.
 * - `payBank(c, bank, floorsHeld)` (pay.ts): Clock out, or the floor the crew can't hold: pays the bank and records
 *   the best floor, milestone boards and permits. Call it once per shift.
 * - `floorKind(floor)` (pay.ts): 'nemesis' every 25th, 'raider' every other 10th, else 'party'.
 * - `buildLocked(c)` (build.ts) reads `run` to lock the builder during a shift.
 *
 * What E2 relies on from E2b: `run` absent, or present with `done` once paid. Nothing else of the run is read here.
 */
import type { BossGate } from '../types';

export interface EndlessBank { gold: number; souls: number; crates: number; rareCrates: number }
export interface EndlessRun {
  /** The shift number (1, 2, …) and its seed: everything is deterministic from these. */
  run: number; seed: string;
  /** The tier the shift started at (it does not change mid-shift). */
  tier: number;
  /** The floor being played next (1-based). */
  floor: number;
  /** The crew stationed when the shift started; only they fight. */
  crew: string[];
  crewHp: Record<string, number>;
  bank: EndlessBank;
  last?: { floor: number; held: boolean; gate: BossGate | null };
  done?: true;
}
export const emptyBank = (): EndlessBank => ({ gold: 0, souls: 0, crates: 0, rareCrates: 0 });
