/**
 * A completed rival-ladder trip's pay, in a leaf module (lazy: the rival ladder and the Farm credit read it; the entry
 * bundle only needs rivalLadderGold.ts's gold multiplier). Rules in rivalLadder.ts.
 */
import type { CompanyState } from './company';
import { raidPot } from './data05';

/**
 * A completed trip's pay (rivalLadder.ts `LADDER` reads these): gold = the frontier's first-raid pot × min(1 + L/100,
 * ×2.5), under a raid's gold a minute; Intel = 20 × (1 + 0.02 L). Here so the Farm credit (on open) stays off the Site Visit chunk.
 */
export const LADDER_PAY = { top: 1000, goldPerLevel: 0.01, goldCap: 2.5, intelBase: 20, intelPerLevel: 0.02 } as const;
const levelOf = (level: number) => Math.max(1, Math.min(LADDER_PAY.top, Math.floor(Number.isFinite(level) ? level : 1)));
export const ladderGold = (n: number, level: number): number => Math.round(raidPot(n, 1, false) * Math.min(LADDER_PAY.goldCap, 1 + LADDER_PAY.goldPerLevel * levelOf(level)));
export const ladderIntel = (level: number): number => Math.round(LADDER_PAY.intelBase * (1 + LADDER_PAY.intelPerLevel * levelOf(level)));
/** "Auto only after a clear" (Tommy's two sides, 2026-12-27): a trip above the best cleared level is played by hand. */
export const ladderAutoAllowed = (c: Pick<CompanyState, 'rivalLadder'>, level: number): boolean => levelOf(level) <= (c.rivalLadder?.best ?? 0);
