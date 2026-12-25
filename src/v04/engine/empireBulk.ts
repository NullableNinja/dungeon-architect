import type { CompanyState } from './company';

/**
 * Package C (docs/proposals/pkg-C §8): the ×1 / ×10 / Next / Max plan for one buy family, as N calls of the engine's own
 * action in one step, so every rule (prices, banking, determinism) is exactly the single buy's. Package C's own
 * stand-in behind `{ mode, setMode, plan }`; the Crew economy team's shared `engine/bulk.ts` replaces it at merge.
 */
export type BulkMode = 'x1' | 'x10' | 'next' | 'max';
export const BULK_MODES: readonly BulkMode[] = ['x1', 'x10', 'next', 'max'];
/** One purchase: its price now and the company after it, or null when nothing more can be bought (cap, gate). */
export type BulkStep = (c: CompanyState) => { cost: number; next: CompanyState } | null;
export interface BulkPlan {
  /** Purchases the plan makes, and their total price. */
  count: number; cost: number;
  /** The wallet covers the whole plan (Max always fits; ×1 / ×10 / Next show their full price either way). */
  affordable: boolean;
  /** The company after the plan (only meaningful when affordable). */
  after: CompanyState;
}
/** Up to this many purchases a plan; a safety net, never a design number. */
export const BULK_LIMIT = 1000;
const RICH = Number.MAX_VALUE / 4;

/**
 * Plan `mode` for `step`. `toTarget` is how many purchases reach the next target (the next ×2, review or tier; Next
 * buys that many, at least one). ×1 / ×10 / Next are priced in full even when the wallet is short (the button shows
 * what it would cost); Max buys as many as the wallet covers now.
 */
export type BulkCurrency = 'gold' | 'souls';
export function bulkPlan(c: CompanyState, step: BulkStep, mode: BulkMode, toTarget = 1, currency: BulkCurrency = 'gold'): BulkPlan {
  const want = mode === 'x1' ? 1 : mode === 'x10' ? 10 : mode === 'next' ? Math.max(1, toTarget) : BULK_LIMIT;
  const wallet = c[currency];
  let probe: CompanyState = mode === 'max' ? c : { ...c, [currency]: RICH };
  let count = 0, cost = 0;
  for (; count < Math.min(want, BULK_LIMIT); count++) {
    let s: ReturnType<BulkStep> = null;
    try { s = step(probe); } catch { s = null; }
    if (!s || !Number.isFinite(s.cost) || (mode === 'max' && s.cost > probe[currency])) break;
    cost += s.cost; probe = s.next;
  }
  const affordable = count > 0 && cost <= wallet;
  return { count, cost, affordable, after: mode === 'max' ? probe : { ...probe, [currency]: wallet - cost } };
}
/** Run a plan for real: the step applied `count` times on the real wallet (stops early if anything refuses). */
export function runPlan(c: CompanyState, step: BulkStep, count: number, currency: BulkCurrency = 'gold'): CompanyState {
  for (let i = 0; i < count; i++) {
    let s: ReturnType<BulkStep> = null;
    try { s = step(c); } catch { s = null; }
    if (!s || s.cost > c[currency]) break;
    c = s.next;
  }
  return c;
}
