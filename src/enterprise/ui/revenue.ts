/**
 * S5, M3 (DA-058, DA-063): the one Revenue formatter. Enterprise Revenue is its own ledger, never adventure Gold, so it
 * is always written with its own word ("Revenue") or "/s", never a coin. Every Enterprise number on screen goes through
 * here, and it wraps Q2's `formatRevenue` (the model's one formatter), so the UI and the sim read the same.
 */
import { formatRevenue, formatRevenueShort } from '../sim/economy';

/** "1.23M" (the number only, for inside a labelled control): the model's one formatter (`formatRevenue`). */
export const revenueNum = (x: number): string => formatRevenue(Math.max(0, x));
/** The short form for tight spots (Q2-124): "2.70 oct." where `revenueNum` spells out "2.70 octillion"; K–T the same. */
export const revenueShort = (x: number): string => formatRevenueShort(Math.max(0, x));
/** "1.23M Revenue". */
export const revenue = (x: number): string => `${revenueNum(x)} Revenue`;
/** "4.20K/s". */
export const revenueRate = (x: number): string => `${revenueNum(x)}/s`;
