/**
 * v1.0 E2b (docs/71 §2.3 and §2.6): what an Endless (Overtime) floor pays, and the brakes that keep farming from ever
 * out-earning moving on in the main game.
 *
 * The curve: a floor's gold is `goldPct`% of the tier's raid-1 pay P(k), growing `growthPct`% a floor. P(n) comes from
 * `raidOnePay`, the ONE swap point for the economy v2 curve (E1b's `engine/progression.ts`): until it lands, P(n) is
 * today's raid-1 pot (`raidPot(n, 1)`), the curve the golden saves hold.
 *
 * The brakes (docs/71 §2.6), enforced in code rather than hoped for:
 *  1. The tier lags the frontier: tier k is the deepest CLEARED dungeon, the frontier k + 1 pays P(k + 1).
 *  2. Rate brake: a floor never pays more than `ratePct`% of what the same minutes earn in frontier raids
 *     (P(k + 1) every `raidSeconds`, a floor taking `floorSeconds`). On doc 70's ladder (×1,000 a dungeon) it never binds;
 *     on today's ×1.42 curve it caps the 4%-a-floor growth from about floor 12.
 *  3. Volume brake: one run's gold never passes `runCapRaids` frontier raid-1 pays. With 3 tickets a day at most
 *     (one every 8 h), a day of Endless gold stays under the gold of `dayCapRaids` frontier raids.
 * Souls stay at Overtime's rate (doc 44 §9 tuned them down hard). No gems, ever. Bones fold into gold (merge map).
 */
import { RAID, raidPot } from '../data05';
import { finiteCap } from '../finite';

/**
 * PLACEHOLDER for E1b's progression curve: the raid-1 pay of dungeon n. When progression.ts lands, point `PAY_CURVE.raidOnePay`
 * at it (one line). Tests swap it to check the brakes on doc 70's ladder too; restore it after.
 */
export const TODAY_CURVE = (n: number): number => raidPot(Math.max(1, n), 1, false);
export const PAY_CURVE: { raidOnePay: (n: number) => number } = { raidOnePay: TODAY_CURVE };
export const raidOnePay = (n: number): number => PAY_CURVE.raidOnePay(Math.max(1, n));

export const ENDLESS_PAY = {
  /** Floor gold: this % of the tier's raid-1 pay (docs/71 §2.3: 10%). */
  goldPct: 10,
  /** ... growing this % a floor (docs/71 §2.3: 4%). */
  growthPct: 4,
  /** Souls a floor: this many downed-hero souls of the tier (Overtime's 1, unchanged). */
  soulsPerFloor: 1,
  /** A Supply Crate on every Nth floor (docs/71 §2.3: every 5th; Overtime was every 8th). */
  crateEvery: 5,
  /** Crew XP a held floor: this share of a won raid's XP at the tier (banked, paid with the bank). */
  xpShare: 0.25,
  /** Rate brake (§2.6 rule 2): at most this % of frontier gold per minute. */
  ratePct: 60,
  /** The clock the rate brake is measured on: a watched floor at 4× and a frontier raid (docs/71 §2.2 and §2.6). */
  floorSeconds: 30, raidSeconds: 180,
  /** Volume brake (§2.6 rule 3): one run pays at most this many frontier raid-1 pays in gold. */
  runCapRaids: 3,
  /** ... so a full day (3 runs) stays under this many frontier raids (one dungeon's clear quota, docs/71). */
  dayCapRaids: 10,
} as const;

/** The floor's growth multiplier: 1 + 4% × (f − 1). */
export const payGrowth = (floor: number) => 1 + (ENDLESS_PAY.growthPct * (Math.max(1, floor) - 1)) / 100;
/** The rate brake: the most one floor may pay at tier k. */
export const floorGoldCap = (tier: number) => (ENDLESS_PAY.ratePct / 100) * raidOnePay(tier + 1) * (ENDLESS_PAY.floorSeconds / ENDLESS_PAY.raidSeconds);
/** The volume brake: the most one run may pay at tier k. */
export const runGoldCap = (tier: number) => Math.floor(finiteCap(ENDLESS_PAY.runCapRaids * raidOnePay(tier + 1)));

export interface FloorPay { gold: number; souls: number; xp: number; crate: boolean }
/** What holding floor f at tier k pays (before the run cap, which `bankFloor` applies). */
export function floorPay(tier: number, floor: number): FloorPay {
  const k = Math.max(1, tier);
  const raw = (ENDLESS_PAY.goldPct / 100) * raidOnePay(k) * payGrowth(floor);
  return {
    gold: Math.max(1, Math.min(Math.round(finiteCap(raw)), Math.floor(finiteCap(floorGoldCap(k))))),
    souls: Math.max(1, Math.round(finiteCap(ENDLESS_PAY.soulsPerFloor * RAID.soulsPerHero * RAID.soulsDungeonGrowth ** (k - 1)))),
    xp: Math.max(1, Math.round(finiteCap(RAID.xpPerRaid * RAID.xpDungeonGrowth ** (k - 1) * ENDLESS_PAY.xpShare))),
    crate: floor % ENDLESS_PAY.crateEvery === 0,
  };
}
/** Gold actually banked for a floor: the floor's pay, cut so the run never passes its cap. */
export const cappedGold = (tier: number, banked: number, gold: number) => Math.max(0, Math.min(gold, runGoldCap(tier) - banked));
