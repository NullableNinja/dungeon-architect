/**
 * v1.0 feature switches (doc 78 §3.3). Owned by the lead: each stream's new feature lands behind its switch, off until
 * the lead turns it on. A leaf module (no imports) so engine tables can read it when they load.
 *
 * Flip at run time with `setFeature` (tests, the dev panel); `withFeature` runs a block with a switch set and restores it.
 */
export type FeatureId = 'store';
export const FEATURES: Record<FeatureId, boolean> = {
  /** E5, the in-game Store with no real money (doc 73 §1.3, §9): the gem rules, the Store drill-in, the season-pass hook. */
  store: false,
};
export const feature = (id: FeatureId) => FEATURES[id];
export function setFeature(id: FeatureId, on: boolean) { FEATURES[id] = on; }
/** Run `fn` with switch `id` set to `on`, then put it back (also when `fn` throws). */
export function withFeature<T>(id: FeatureId, on: boolean, fn: () => T): T {
  const was = FEATURES[id];
  FEATURES[id] = on;
  try { return fn(); } finally { FEATURES[id] = was; }
}
