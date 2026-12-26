/**
 * v1.0 build (docs/78 §3.3): one switch per new feature. Every feature lands OFF and stays off until the lead turns it
 * on. A leaf module (no imports), so any engine or UI file can read it at load time. Tests turn a switch on with
 * `setFeature` and must turn it back off (`resetFeatures`) so other suites see the shipped state.
 *
 * Owner: the lead. Streams add their own key in a small separate commit (doc 78 §2).
 */
export const FEATURES = {
  /** E2, the Endless Dungeon, single-player (doc 71 phase 1). */
  endless: false,
};
export type FeatureId = keyof typeof FEATURES;
const SHIPPED: Readonly<Record<FeatureId, boolean>> = { ...FEATURES };
export const featureOn = (id: FeatureId): boolean => FEATURES[id];
export function setFeature(id: FeatureId, on: boolean): void { FEATURES[id] = on; }
/** Put every switch back to its shipped value (test teardown). */
export function resetFeatures(): void { for (const id of Object.keys(SHIPPED) as FeatureId[]) FEATURES[id] = SHIPPED[id]; }
