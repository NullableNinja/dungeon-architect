/**
 * Economy v2 PROPOSAL (docs/70_ECONOMY_V2.md), OFF. A leaf module (no imports) so data05, branchRules and treasury can
 * read it without a cycle. With `enabled` false (the shipped game) every formula is today's exactly: the raid pot, the
 * ticket booth and the Supply Crate grow `RAID.potDungeonGrowth` a dungeon from Dungeon 1, Branch Offices `BRANCH.growth`.
 *
 * With `enabled` (the simulator only, until Tommy decides): Dungeons 1 to `lateFrom` keep today's growth (the on-ramp and
 * its walls), and each dungeon past it grows `potLateGrowth` (raids) and `branchLateGrowth` (branch takings and prices)
 * over the last, so every new dungeon visibly earns more than the one before.
 */
export const ECON_V2 = {
  enabled: false,
  /** The last dungeon on today's growth. */
  lateFrom: 4,
  /** Raid pot, tickets and the Supply Crate: × this a dungeon past `lateFrom`. */
  potLateGrowth: 1.42,
  /** Branch Offices base takings (and so their prices): × this a dungeon past `lateFrom`. */
  branchLateGrowth: 1.42,
};
/** Dungeon n's step over Dungeon 1 for a curve that grows `early` a dungeon (today) and, when enabled, `late` past `lateFrom`. */
export function tierStep(n: number, early: number, late: number): number {
  if (!ECON_V2.enabled) return early ** (n - 1);
  return early ** (Math.min(n, ECON_V2.lateFrom) - 1) * late ** Math.max(0, n - ECON_V2.lateFrom);
}
