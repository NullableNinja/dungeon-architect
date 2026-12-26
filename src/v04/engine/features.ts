/**
 * v1.0 feature switches (doc 78 §3.3). The lead owns this file. Every v1.0 feature already has its switch here, off until the
 * lead turns it on, so streams never need to edit this file (merge `claude/v1-build` to pick it up).
 *
 * Two equivalent APIs, so both early drafts keep compiling:
 *   featureOn(id) / setFeature(id, on | null)   (tests: setFeature; null restores the default)
 *   FEATURES[id] (mutable defaults object; tests may flip it directly)
 * Preview: `?features=liveEvents,bestiary` in the URL turns those on for that page load (handy for Tommy's playtests).
 */
export const FEATURES = {
  /** E2 / E2b (doc 71): the Endless Dungeon, single-player. */
  endless: false,
  /** E3 / E3b / E3c (doc 72): live events, rotation, seasons. */
  liveEvents: false,
  /** E4 / E4b (docs 75, 76): the Bestiary and story spine. */
  bestiary: false,
  /** E5 (doc 73): the in-game Store (no real money). */
  store: false,
  /** E6 (doc 74): the Dungeon 1 walkthrough (new companies only). */
  intro: false,
  /** E8: per-dungeon caps on grades, monster level, gear and rank. */
  caps: false,
  /** E9: the five-currency merge (bones into gold, gem dust out). */
  currencyMerge: false,
};
export type FeatureId = keyof typeof FEATURES;
/** Alias kept for streams that drafted against `FeatureSwitch`. */
export type FeatureSwitch = FeatureId;
export const FEATURE_DEFAULTS: Readonly<Record<FeatureId, boolean>> = { ...FEATURES };

const overrides: Partial<Record<FeatureId, boolean>> = {};
function fromQuery(): Partial<Record<FeatureId, boolean>> {
  try {
    const q = new URLSearchParams((globalThis as { location?: { search?: string } }).location?.search ?? '').get('features');
    return Object.fromEntries((q ?? '').split(',').filter((id): id is FeatureId => id in FEATURES).map(id => [id, true]));
  } catch { return {}; }
}
const query = fromQuery();

/** Read a switch: a test override, then the URL preview, then FEATURES. */
export const featureOn = (id: FeatureId): boolean => overrides[id] ?? query[id] ?? FEATURES[id] === true;
/** Tests: force a switch on or off; null restores the default. */
export function setFeature(id: FeatureId, on: boolean | null): void { if (on === null) delete overrides[id]; else overrides[id] = on; }
