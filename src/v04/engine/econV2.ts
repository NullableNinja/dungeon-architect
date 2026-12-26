/**
 * Economy v2, option C (docs/70; doc 78 E1b). A leaf module (its only import is the leaf features.ts) so data05,
 * branchRules, economy and treasury can read it without a cycle.
 *
 * `ECON_V2.enabled` reads `featureOn('econV2')` (off in the shipped game, on in Tommy's preview). A test or the
 * simulator may set it (`ECON_V2.enabled = true`, or `Object.assign`), which overrides the switch until set again.
 * Off, every formula is today's exactly.
 *
 * On (option 2, E1b 2026-12-26): each dungeon's gold prices and gold income are today's Dungeon 1 values ×
 * `magStep(n)` = 10^(decades(n) − decades(1)): ×100 D1→D2, ×100 D2→D3, ×1,000 a dungeon to D13, ×10 after (the lead's
 * decision). Price and income move together, so a dungeon's combat pacing stays today's, while the money in each new
 * dungeon is in a new magnitude and the old dungeons become cheap ("smoked"). Room and trap levels past `par` climb
 * `wallGrowth` more a level: the soft wall. Levelling never stops and shows no message.
 */
import { featureOn } from './features';

let enabledOverride: boolean | null = null;
export const ECON_V2 = {
  get enabled(): boolean { return enabledOverride ?? featureOn('econV2'); },
  set enabled(on: boolean) { enabledOverride = on; },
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
    /** Dungeons a rank: rank r trains at the magnitude of Dungeon 1 + rankDungeons × (r − 1). */
    rankDungeons: 1.7,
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
/** Tests: drop a set override, so `enabled` reads the feature switch again. */
export function resetEconV2Override(): void { enabledOverride = null; }

/** Price decades of dungeon n: the table, then the first cycle's ×1,000 steps, then the ×10 taper; capped (finite). */
export function decades(n: number): number {
  const c = ECON_V2.curve, k = Math.max(1, Number.isFinite(n) ? Math.floor(n) : 1), table = c.decades, last = table.length;
  if (k <= last) return table[k - 1]!;
  const inCycle = Math.max(0, Math.min(k, c.cycleEnd) - last);
  const tapered = Math.max(0, k - Math.max(c.cycleEnd, last));
  return Math.min(c.maxDecades, table[last - 1]! + c.cycleStep * inCycle + c.taperStep * tapered);
}
/** Dungeon n's magnitude step over Dungeon 1 (×1 at D1): 10^(decades(n) − decades(1)); fractional n interpolates. */
export const magStep = (n: number) => {
  const x = Math.max(1, Number.isFinite(n) ? n : 1), k = Math.floor(x), f = x - k;
  return 10 ** (decades(k) + f * (decades(k + 1) - decades(k)) - decades(1));
};
/** The dungeon whose magnitude prices rank r's training: today a rank lags the frontier (rank 3 at about D5). */
export const rankDungeon = (rank: number) => 1 + ECON_V2.curve.rankDungeons * (Math.max(1, rank) - 1);
/** A dungeon step: today's `growth`^(n − 1) while off, `magStep(n)` when on. */
export const dungeonStep = (n: number, growth: number) => (ECON_V2.enabled ? magStep(n) : growth ** (Math.max(1, n) - 1));
/** The soft wall on a level price: ×1 off, and ×`wallGrowth` a level past `par` when on. */
export const wallMult = (level: number) => (ECON_V2.enabled ? ECON_V2.curve.wallGrowth ** Math.max(0, Math.floor(level) - ECON_V2.curve.par) : 1);
/** Dungeon n's step over Dungeon 1 for a curve that grows `early` a dungeon today; `magStep(n)` when enabled. */
export function tierStep(n: number, early: number, _late?: number): number {
  return ECON_V2.enabled ? magStep(n) : early ** (n - 1);
}
