/**
 * v0.9.2 R-002 (MARCUS-04): the engine's numbers stay finite. Compounding curves (hero power, pots, income) are
 * bounded by design, and these guards are the backstop: a value past FINITE_MAX, Infinity or NaN never reaches a
 * company, a hero or a save (JSON writes Infinity and NaN as null, which used to refuse the whole save).
 */
export const FINITE_MAX = 1e300;
/** `x` clamped to [-FINITE_MAX, FINITE_MAX]; NaN becomes `fallback` (0). */
export function finiteCap(x: number, fallback = 0): number {
  if (Number.isNaN(x)) return fallback;
  return Math.max(-FINITE_MAX, Math.min(FINITE_MAX, x));
}
