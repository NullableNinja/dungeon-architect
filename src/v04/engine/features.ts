/**
 * v1.0 feature switches (doc 78 §3.3). The lead owns this file. Every v1.0 feature already has its switch here, off until the
 * lead turns it on, so streams never need to edit this file (merge `claude/v1-build` to pick it up).
 *
 * Two equivalent APIs, so both early drafts keep compiling:
 *   featureOn(id) / setFeature(id, on | null)   (tests: setFeature; null restores the default)
 *   FEATURES[id] (mutable defaults object; tests may flip it directly)
 * Preview: `?features=liveEvents,bestiary` in the URL turns those on for that page load (handy for Tommy's playtests).
 */
/** Tommy's preview build (`VITE_PREVIEW=1`, published at /preview/) turns every switch on. */
const P = (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_PREVIEW === '1';
export const FEATURES = {
  /** E2 / E2b (doc 71): the Endless Dungeon, single-player. */
  endless: P,
  /** E3 / E3b / E3c (doc 72): live events, rotation, seasons. */
  liveEvents: P,
  /** E4 / E4b (docs 75, 76): the Bestiary and story spine. */
  bestiary: P,
  /** E5 (doc 73): the in-game Store (no real money). */
  store: P,
  /** E6 (doc 74): the Dungeon 1 walkthrough (new companies only). */
  intro: P,
  /** E8: per-dungeon caps on grades, monster level, gear and rank. */
  caps: P,
  /** E1b (doc 70 option C): economy v2. `ECON_V2.enabled` should read `featureOn('econV2')`. */
  econV2: P,
  /** E9: the five-currency merge (bones into gold, gem dust out). */
  currencyMerge: P,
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
