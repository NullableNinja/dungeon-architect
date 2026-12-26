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
   * The magnitude ladder (docs/70 §3.6), simulator only: crew level and rank cap by the deepest dungeon open
   * (`levelCapAt`, `rankCapAt`). Off = today's caps (25 levels a rank, ranks by review) exactly.
   */
  caps: false,
};
/** Dungeon n's step over Dungeon 1 for a curve that grows `early` a dungeon (today) and, when enabled, `late` past `lateFrom`. */
export function tierStep(n: number, early: number, late: number): number {
  if (!ECON_V2.enabled) return early ** (n - 1);
  return early ** (Math.min(n, ECON_V2.lateFrom) - 1) * late ** Math.max(0, n - ECON_V2.lateFrom);
}

// ---------- the magnitude ladder (docs/70 §3.6): pure tables, used by the simulator and the proposal's tests ----------
/** log10 of Dungeon n's raid-1 win takings: 150 at D1; ×100 to D3; ×1,000 to D13; ×100 to D26; ×10 to D52; then ×1.42. */
export function magnitudeLog10(n: number): number {
  const k = Math.max(1, Math.floor(Number.isFinite(n) ? n : 1));
  const seg = (a: number, b: number) => Math.max(0, Math.min(k, b) - a + 1); // dungeons in [a, b] up to k
  return Math.log10(150) + 2 * seg(2, 3) + 3 * seg(4, 13) + 2 * seg(14, 26) + 1 * seg(27, 52) + Math.log10(1.42) * Math.max(0, k - 52);
}
/** Dungeon n's raid-1 win takings on the magnitude ladder. */
export const magnitudePot = (n: number) => 10 ** magnitudeLog10(n);
/** Crew and gear level cap with Dungeon n open: +15 a dungeon to 90 at D6, +10 a dungeon after (200 at D17, so L100 opens at D7 and L200 at D17). */
export const levelCapAt = (n: number) => { const k = Math.max(1, Math.floor(n)); return k <= 6 ? 15 * k : 90 + 10 * (k - 6); };
/** Rank cap with Dungeon n open: 2 at D1–D2, then 1 + ⌈n / 2⌉ (Forge rank 4 at D5, rank 8 at D13). */
export const rankCapAt = (n: number) => { const k = Math.max(1, Math.floor(n)); return Math.max(2, 1 + Math.ceil(k / 2)); };
/** Highest crew grade with Dungeon n open (index into common…mythic): a grade every two dungeons from D1; all open from D11. */
export const crewGradeAt = (n: number) => Math.min(5, Math.floor((Math.max(1, Math.floor(n)) - 1) / 2));
/** Highest gear grade (common…absurd): the same, and absurd at D13. */
export const gearGradeAt = (n: number) => Math.min(6, Math.floor((Math.max(1, Math.floor(n)) - 1) / 2));
/** The deepest dungeon open on a company's track (the cap key). Leaf-safe: takes the dungeon list. */
export const deepestOpen = (dungeons: readonly { n: number }[]) => dungeons.reduce((m, d) => Math.max(m, d.n), 1);
/** The first dungeon deeper than n that raises the rank cap (for the lock chip "Rank cap 3 · rises at Dungeon 5"). */
export const rankCapRisesAt = (n: number) => { let k = Math.max(1, Math.floor(n)) + 1; while (rankCapAt(k) <= rankCapAt(n)) k++; return k; };

/**
 * Magnitude-ladder levels (docs/70 §3.6.3). Every levelled thing in Dungeon n (branch, rooms, traps; the company-wide
 * tracks key to the deepest dungeon open) prices level L → L + 1 at `magnitudePot(n)` × `tau` × `growth`^(L − 1): one
 * geometric rate for every level, so there is no seam where a dungeon "maxes" and keeps levelling into the next
 * magnitude. Takings keep Package C's shape (B·L·2^m). The soft wall is the first level that costs more than
 * `wallHours` of frontier raid income (`raidsPerHour` raid-1 wins an hour), the measured time to clear the next dungeon.
 */
export const LADDER = { tau: 0.25, growth: 1.1, branchShare: 0.04, milestones: [25, 50, 100, 200, 300, 400, 500] as readonly number[], raidsPerHour: 10, wallHours: 1 };
const LADDER_MAX = 1e300;
const capped = (x: number) => (Number.isFinite(x) ? Math.min(x, LADDER_MAX) : LADDER_MAX);
export const ladderMilestones = (level: number) => LADDER.milestones.filter(m => level >= m).length;
/** Gold an hour Dungeon n's branch pays at level L (L25 ≈ two raid-1 wins an hour). */
export const ladderTakings = (n: number, level: number) => capped(magnitudePot(n) * LADDER.branchShare * Math.max(1, level) * 2 ** ladderMilestones(level));
/** Gold for level L → L + 1 in Dungeon n. */
export const ladderLevelPrice = (n: number, level: number) => capped(magnitudePot(n) * LADDER.tau * LADDER.growth ** (Math.max(1, level) - 1));
/** Hours of Dungeon n's frontier raid income the next level costs (what the soft-wall line shows as "~X h"). */
export const ladderLevelHours = (n: number, level: number) => ladderLevelPrice(n, level) / (LADDER.raidsPerHour * magnitudePot(n));
/** The soft wall: the first level that costs more than `wallHours` of income (the same level in every dungeon). */
export function ladderSoftWall(n: number): number {
  for (let l = 1; l < 5000; l++) if (ladderLevelHours(n, l) > LADDER.wallHours) return l;
  return 5000;
}
/**
 * Hours of Dungeon n income it takes to level its branch until the extra takings equal what moving on adds: Dungeon
 * n + 1's raids over Dungeon n's (`raidsPerHour` raid-1 wins) plus a level-1 branch there.
 */
export function ladderHoursToMatchNext(n: number): number {
  const gain = LADDER.raidsPerHour * (magnitudePot(n + 1) - magnitudePot(n)) + ladderTakings(n + 1, 1);
  let h = 0;
  for (let l = 1; l < 5000 && ladderTakings(n, l) - ladderTakings(n, 1) < gain; l++) h += ladderLevelHours(n, l);
  return h;
}
