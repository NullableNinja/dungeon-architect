/**
 * E2 · what the Endless Dungeon pays (doc 71 §2.3) and the brake that keeps farming from out-earning moving on (§2.6).
 *
 * Per floor held at tier k, floor f:
 * - gold: 10% of the tier's raid-1 pay P(k) × (1 + 4% × (f − 1));
 * - souls: Overtime's (1 × `soulsPerHero` × growth^(k − 1)), unchanged;
 * - a Supply Crate every 5th floor; the raider floor (every other 10th) pays Takeover's milestone crates; the
 *   Nemesis floor (every 25th) a Rare Crate. No gems, ever.
 *
 * P(k) comes from the **curve**. Until economy stream E1 lands its selectors in `engine/progression.ts`, the curve is
 * a swappable placeholder: today's `raidPot(k, 1)` (the shipped economy, which the golden saves hold), with doc 70's
 * magnitude ladder as `DOC70_PLACEHOLDER` for the guard tests. E1 swaps it with `setEndlessCurve`.
 *
 * **The brake** (the guards in tests/endless-pay.test.ts hold all three for every tier, on both curves):
 * 1. The tier lags the frontier: the Endless Dungeon pays P(k), the frontier k + 1 pays P(k + 1). Only a clear raises k.
 * 2. Per shift: the bank's gold never passes `runCapPots` × the frontier's raid-1 pay P(k + 1). Past it, floors still
 *    count for the best floor, souls and crates, but add no gold.
 * 3. Per day: the most tickets one day can hold (the cap plus a day's refills) × the shift cap stays under the gold of
 *    `dayGuardRaids` frontier raids (one dungeon's clear quota). And a shift's gold per minute played stays at or under
 *    60% of a frontier raid's (`rateGuardPct`), at the doc's 30 s a floor.
 */
import { finiteCap } from '../finite';
import { raidPot } from '../data05';
import { floorPay as overtimeFloorPay } from '../projects';
import type { ChestId } from '../treasury';
import { ENDLESS } from './state';
import type { EndlessBank } from './contract';

export interface EndlessCurve { id: string; /** The raid-1 pay of dungeon n (gold). */ raidOnePay(n: number): number }
/** Today's curve (the shipped economy): `raidPot(n, 1)`. */
export const TODAY_CURVE: EndlessCurve = { id: 'today', raidOnePay: n => raidPot(Math.max(1, n), 1, false) };
/** Doc 70's magnitude ladder: D1 150; ×100 into D2–D3; ×1,000 into D4–D13; ×100 into D14–D26; ×10 into D27–D52; ×1.42 after. */
const ladderStep = (n: number) => (n <= 3 ? 100 : n <= 13 ? 1_000 : n <= 26 ? 100 : n <= 52 ? 10 : 1.42);
const doc70 = (() => { const p = [0, 150]; for (let n = 2; n <= 400; n++) p.push(finiteCap(p[n - 1]! * ladderStep(n))); return p; })();
export const DOC70_PLACEHOLDER: EndlessCurve = { id: 'doc70-placeholder', raidOnePay: n => doc70[Math.min(400, Math.max(1, Math.floor(n)))]! };
let curve: EndlessCurve = TODAY_CURVE;
export const endlessCurve = () => curve;
/** E1's seam: swap the curve the pay reads (pass `TODAY_CURVE` to put it back). */
export function setEndlessCurve(next: EndlessCurve): void { curve = next; }

export const PAY = {
  goldPotPct: 10, goldStepPct: 4,
  crateEvery: 5, crate: 'supply' as ChestId,
  /** Takeover's milestone crates at 25 / 50 / 75 / 100% of the raider's HP (E2b opens them as reached). */
  raiderMilestones: [25, 50, 75, 100] as const,
  raiderCrates: ['supply', 'supply', 'rare', 'rare'] as const satisfies readonly ChestId[],
  nemesisCrate: 'rare' as ChestId,
  raiderEvery: 10, nemesisEvery: 25,
  /** Shift cap: gold banked in one shift ≤ this × the frontier's raid-1 pay. */
  runCapPots: 1.5,
  /** Guards (tests): a day's Endless gold < this many frontier raid-1 pays; gold a minute ≤ this % of a frontier raid's. */
  dayGuardRaids: 10, rateGuardPct: 60, floorSeconds: 30, frontierRaidSeconds: 180,
} as const;

export type FloorKind = 'party' | 'raider' | 'nemesis';
/** Every 25th floor is the Nemesis (it wins on 50, 100, …); every other 10th is the corporate raider. */
export const floorKind = (floor: number): FloorKind => (floor % PAY.nemesisEvery === 0 ? 'nemesis' : floor % PAY.raiderEvery === 0 ? 'raider' : 'party');

/** The cap on one shift's gold at tier k: `runCapPots` × the frontier's raid-1 pay. */
export const runGoldCap = (tier: number) => Math.max(1, Math.round(finiteCap(PAY.runCapPots * curve.raidOnePay(Math.max(1, tier) + 1))));
export interface FloorPay { gold: number; souls: number; crates: number; rareCrates: number }
/** What holding floor f at tier k adds to the bank (before the shift cap). */
export function floorPayOf(tier: number, floor: number): FloorPay {
  const k = Math.max(1, tier), f = Math.max(1, Math.floor(floor));
  const gold = Math.max(1, Math.round(finiteCap((PAY.goldPotPct / 100) * curve.raidOnePay(k) * (1 + (PAY.goldStepPct * (f - 1)) / 100))));
  const kind = floorKind(f);
  return {
    gold,
    souls: overtimeFloorPay(k, f).souls,
    crates: f % PAY.crateEvery === 0 ? 1 : 0,
    rareCrates: kind === 'nemesis' ? 1 : 0,
  };
}
/** Add a held floor to the bank; gold stops at the shift cap. */
export function bankFloor(bank: EndlessBank, tier: number, floor: number): EndlessBank {
  const p = floorPayOf(tier, floor);
  return { gold: Math.min(runGoldCap(tier), bank.gold + p.gold), souls: bank.souls + p.souls, crates: bank.crates + p.crates, rareCrates: bank.rareCrates + p.rareCrates };
}
/** A whole shift that holds floors 1…F (the guards' and the forecast's sum). */
export const shiftBank = (tier: number, floors: number): EndlessBank => {
  let b: EndlessBank = { gold: 0, souls: 0, crates: 0, rareCrates: 0 };
  for (let f = 1; f <= floors; f++) b = bankFloor(b, tier, f);
  return b;
};
/** The most shifts one day can hold: a full rack plus a day's refills. */
export const shiftsPerDayMax = () => ENDLESS.tickets.cap + Math.floor(86_400_000 / ENDLESS.tickets.refillMs);
/** Extra Remodel permits from the best floor: +1 per 25, at most +4 (doc 71 §2.5; the Nemesis's first beat is that +1). */
export const bonusPermits = (best: number) => Math.min(ENDLESS.permitMax, Math.floor(Math.max(0, best) / ENDLESS.permitEvery));
