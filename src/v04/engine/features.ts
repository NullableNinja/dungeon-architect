/**
 * v1.0 build (docs/78 §3.3): feature switches. New features land here switched off; the lead turns each one on.
 * Owned by the lead; each stream adds its own switch in a small separate commit.
 */
export const FEATURES = {
  /** E4 (docs/75): the Bestiary and the story spine. Off: no `bestiary` slice is created and no room shows. */
  bestiary: false,
};
export type FeatureId = keyof typeof FEATURES;
/** Read a switch (tests flip `FEATURES` directly). */
export const featureOn = (id: FeatureId): boolean => FEATURES[id] === true;
