/**
 * v1.0 feature switches (docs/78 §3.3). The lead owns this file; each stream adds its switch in a small separate
 * commit. A leaf module (no imports) so any engine table can read it at load. Every switch is off until the lead turns
 * it on, and the game is identical while it is off.
 */
export const FEATURES = {
  /** E9 currency merge (docs/78 §1.5, LANGUAGE §2b): bones fold into gold, gem dust into gems (engine/currency.ts). */
  currencyMerge: false,
};
export type FeatureId = keyof typeof FEATURES;
/** Turn a switch on or off at run time (tests and the lead's release flip). Returns the previous value. */
export function setFeature(id: FeatureId, on: boolean): boolean {
  const was = FEATURES[id];
  FEATURES[id] = on;
  return was;
}
export const featureOn = (id: FeatureId): boolean => FEATURES[id] === true;
