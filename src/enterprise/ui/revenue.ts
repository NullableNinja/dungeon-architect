/**
 * S5, M3 (DA-058, DA-063): the one Revenue formatter. Enterprise Revenue is its own ledger, never adventure Gold, so it
 * is always written with its own word ("Revenue") or "/s", never a coin. Every Enterprise number on screen goes through
 * here; the suffixes are Q2's model's (K, M, B, T, Qa, Qi …), so the UI and the sim read the same.
 */
import { fmt } from '../sim/economy';

/** "1.23M" (the number only, for inside a labelled control). */
export const revenueNum = (x: number): string => fmt(Math.max(0, x));
/** "1.23M Revenue". */
export const revenue = (x: number): string => `${revenueNum(x)} Revenue`;
/** "4.20K/s". */
export const revenueRate = (x: number): string => `${revenueNum(x)}/s`;
