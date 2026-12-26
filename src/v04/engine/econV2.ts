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
  /**
   * E1b option C (doc 78 E1b; Tommy 2026-12-26): one level curve for rank, traps, crew, gear, branches and Remodel,
   * read by engine/progression.ts. PLACEHOLDERS until the economy designer's option C numbers land; read only when
   * `enabled`. A level-L price in home dungeon n is 10^decades(n) × weight × levelGrowth^(min(L, par) − 1) ×
   * wallGrowth^(max(0, L − par)): the dungeon's magnitude, the gentle climb to the soft wall, then a steep climb
   * that never stops (no cap, no message).
   */
  curve: {
    /**
     * Price decades of D1… (lead decision 2026-12-26, Tommy's bands): ×100 D1→D2, ×100 D2→D3, then ×1,000 a dungeon
     * to D13 (1e36), then ×10 a dungeon (D200 1e223); D1 starts at 1e2 so the D2 median lands in 10K–100K (Q2). D1 hundreds–thousands, D2 10K–100K, D3 millions, D4 billions,
     * D5 trillions.
     */
    decades: [2, 4, 6] as number[],
    /** Decades a dungeon after the table, up to `cycleEnd` (the first cycle): ×1,000. */
    cycleStep: 3,
    cycleEnd: 13,
    /** The taper: decades a dungeon past `cycleEnd`: ×10. */
    taperStep: 1,
    /** Hard ceiling on decades, so every price stays finite (FINITE_MAX is 1e300). */
    maxDecades: 280,
    levelGrowth: 1.15,
    /** The soft wall: the par level in every dungeon, and the growth a level past it. */
    par: 25,
    wallGrowth: 1.6,
    /** "Near the wall" from this share of par. */
    nearAt: 0.8,
    weight: { rank: 1, trap: 1, crew: 1.5, gear: 1.2, branch: 2, remodel: 3 } as Record<string, number>,
    /** Ready for Dungeon N: this share of the frontier's tracks at the wall, or gold ≥ `goldTimes` × the next level-1 price. */
    readyShare: 0.6,
    goldTimes: 10,
  },
  /** Option C partners (placeholders): offer ⌊(D − base)^power⌋, +sharePct% each; sell when the sale at least doubles the bonus. */
  partners: { base: 3, power: 2.5, sharePct: 4, unlockDungeon: 5 },
};
/** Dungeon n's step over Dungeon 1 for a curve that grows `early` a dungeon (today) and, when enabled, `late` past `lateFrom`. */
export function tierStep(n: number, early: number, late: number): number {
  if (!ECON_V2.enabled) return early ** (n - 1);
  return early ** (Math.min(n, ECON_V2.lateFrom) - 1) * late ** Math.max(0, n - ECON_V2.lateFrom);
}
