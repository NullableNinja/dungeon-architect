// v1.0 Q2: guards on "two sides" (Tommy, 2026-12-27; the navigation case study's "Two sides" section). E9 builds the
// leapfrog caps: the hero level cap rises with dungeons cleared; the monster cap and the top recruit rarity rise with
// rival-ladder classes cleared. When one side is capped, GO points at the other.
// The lead's guards (2026-12-27), on the realistic player over 40 h (8 seeds, LONG_GUARDS):
//  1. each side is the leader for 25–75% of active time (neither side permanently ahead);
//  2. no stall: while one side is capped, the other side's next step comes within 30 min of active play;
//  3. the gap between the sides: |villain steps − hero steps| ≤ 2 at every sample (lead's definition, 2026-12-27: one cap
//     step is one dungeon cleared on the villain side and one 10th-level ladder milestone on the hero side; each step
//     raises the other side's cap one notch; the top recruit rarity rises at classification clears; when heroes are
//     capped the driver defends and upgrades on the villain side, and vice versa);
//  4. Farm mode: an away trip pays at most 8 h, and away hero pay is at most away supervisor pay.
// E9's module is not built yet. Q2's proposed contract (sent to E9, 2026-12-27) is loaded optionally, so this file
// collects today and shows the guards as todos. Rename in one place when E9 publishes the real names.
import { describe, it } from 'vitest';

/** Q2's proposed contract for E9's `src/v04/engine/leapfrog.ts`. */
interface Leapfrog {
  heroCap(c: unknown): number;
  monsterCap(c: unknown): number;
  capSteps(c: unknown): { villain: number; hero: number };
  leader(c: unknown): 'villain' | 'hero' | 'even';
  farmAway(c: unknown, awayMs: number): { gold: number; hours: number };
}
const mod = Object.values(import.meta.glob('../src/v04/engine/leapfrog.ts', { eager: true }))[0] as Partial<Leapfrog> | undefined;
const F: Leapfrog | null = mod?.heroCap && mod.monsterCap && mod.capSteps && mod.leader && mod.farmAway ? mod as Leapfrog : null;

describe.runIf(!F)('two sides (waiting on E9’s leapfrog caps)', () => {
  it.todo('guard 1: each side leads 25–75% of active time over 40 h (8 seeds, realistic player, a trip every 10 min)');
  it.todo('guard 2: no stall: while one side is capped, the other side’s next step (a dungeon clear, a ladder level) comes within 30 min of play');
  it.todo('guard 3: |dungeons cleared − 10th-level milestones cleared| ≤ 2 at every sample (after every raid and trip)');
  it.todo('guard 4a: Farm mode: an away trip pays at most 8 h, however long the player was away');
  it.todo('guard 4b: Farm mode: away hero gold ≤ away supervisor gold for the same absence, at every frontier D1–D200, and on 40 h idle runs');
});
