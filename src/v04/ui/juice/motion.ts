/** v1 juice: shared timing rules for the moments (reduced motion, Auto-continue beats). */
export function prefersReducedMotion(): boolean {
  try { return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
}
/** How long a ceremony stays up under Auto-continue before it files itself (a short beat, faster at higher speed). */
export const autoBeatMs = (speed: number) => Math.max(1800, Math.round(3600 / Math.max(1, speed)));
/** R-009: the die's tumble before it settles (~450 ms at 1×, scaled with speed; instant at 4× and under reduced motion). */
export const tumbleMs = (speed: number, reduced: boolean) => (reduced || speed >= 4 ? 0 : Math.round(450 / Math.max(1, speed)));
