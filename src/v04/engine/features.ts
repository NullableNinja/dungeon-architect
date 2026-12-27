/**
 * v1.0 feature switches (doc 78 §3.3). The lead owns this file. Every v1.0 feature already has its switch here, off until the
 * lead turns it on, so streams never need to edit this file (merge `claude/v1-build` to pick it up).
 *
 * Two equivalent APIs, so both early drafts keep compiling:
 *   featureOn(id) / setFeature(id, on | null)   (tests: setFeature; null restores the default)
 *   FEATURES[id] (mutable defaults object; tests may flip it directly)
 * Preview: `?features=liveEvents,bestiary` in the URL turns those on for that page load (handy for Tommy's playtests).
 * Only in the preview build and under vitest (H1 h1-019, the lead): the live game ignores it, so a shared link can never
 * switch on an unfinished feature, or change a save through one (currencyMerge, econV2).
 */
const ENV = (import.meta as { env?: Record<string, string | undefined> }).env;
/** Tommy's preview build (`VITE_PREVIEW=1`, published at /preview/) turns every switch on. */
const P = ENV?.VITE_PREVIEW === '1';
/** Where the URL may turn switches on: the preview build and the unit tests, never the live game. */
export const QUERY_SWITCHES = P || ENV?.MODE === 'test';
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
  /** Competitor Analysis as a 1,000-level rival ladder of 30-day trips (Tommy, 2026-12-27; engine/rivalLadder.ts). */
  rivalLadder: P,
  /** K1, the navigation case study Phase 1: the ‹ Back · GO · Town bar in place of the tab bar (Tommy approved 2026-12-27; on for everyone from v0.34). */
  goBar: true,
  /** v1.0 S3 (doc 43, Tommy's model): Recruit tiers at the Monster Mixer (engine/recruitTiers.ts); no economy change until Q2 signs off. */
  recruitTiers: P,
  /** A1 (Tommy, 2026-12-27): characters at true relative heights (content/looks/sizes.json) where a caller asks for `trueScale`. */
  trueScale: P,
  /** names2 (lead, from Tommy 2026-12-27): new name pools, tagged hero names and titles that match them (engine/names2.ts). New names only. */
  names2: P,
  /** E9, the lead's item 3: leapfrog caps between the two sides (engine/leapfrog.ts). The lead approved P once Q2's guards are green; on the
   * v0.34.3 merge LONG_GUARDS guard 2 reads a 2.06 h wait (limit 2 h), so it stays off until Q2 re-runs it on this tree (DEMO-1). */
  leapfrog: false,
};
export type FeatureId = keyof typeof FEATURES;
/** Alias kept for streams that drafted against `FeatureSwitch`. */
export type FeatureSwitch = FeatureId;
export const FEATURE_DEFAULTS: Readonly<Record<FeatureId, boolean>> = { ...FEATURES };

const overrides: Partial<Record<FeatureId, boolean>> = {};
function fromQuery(): Partial<Record<FeatureId, boolean>> {
  if (!QUERY_SWITCHES) return {};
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
