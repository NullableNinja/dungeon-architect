// v1.0 (docs/78 §3.3): feature switches. The lead owns this file. Every new v1.0 feature lands behind its switch, off
// until the lead turns it on. Tests may flip a switch for their own run and must put it back.
export type FeatureSwitch = /** E6, docs/74: the Dungeon 1 walkthrough for new companies */ 'intro';
export const FEATURES: Record<FeatureSwitch, boolean> = { intro: false };
export const featureOn = (id: FeatureSwitch): boolean => FEATURES[id] === true;
