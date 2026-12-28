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
  intro: true,
  /** E8: per-dungeon caps on grades, monster level, gear and rank. */
  caps: P,
  /** E1b (doc 70 option C): economy v2. `ECON_V2.enabled` should read `featureOn('econV2')`. */
  econV2: P,
  /** E9: the five-currency merge (bones into gold, gem dust out). */
  currencyMerge: P,
  /** Competitor Analysis as a 1,000-level rival ladder of 30-day trips (Tommy, 2026-12-27; engine/rivalLadder.ts). */
  rivalLadder: true,
  /** v1.0 S3 (doc 43, Tommy's model): Recruit tiers at the Monster Mixer (engine/recruitTiers.ts); no economy change until Q2 signs off. */
  recruitTiers: true,
  /** A1 (Tommy, 2026-12-27): characters at true relative heights (content/looks/sizes.json) where a caller asks for `trueScale`. */
  trueScale: true,
  /** names2 (lead, from Tommy 2026-12-27): new name pools, tagged hero names and titles that match them (engine/names2.ts). New names only. */
  names2: true,
  /** E9, the lead's item 3: leapfrog caps between the two sides (engine/leapfrog.ts). On in preview, off live: Q2's guards 36/36 with the
   * lead's wait tolerance and E6's names2 determinism fix (lead, 2026-12-27; v0.34.4). */
  leapfrog: true,
  /** H1 h1-035 (docs/92, Tommy 2026-12-27): building levels drive unlocks (engine/buildings.ts, content/buildings/levels.json). */
  buildingLevels: P,
  /** C3 (Tommy, 2026-12-27; docs/90): the three acts, soft gates (engine/acts). */
  acts: true, // v0.36.1 (Tommy, 2026-12-27): live, the seventh of the demo set
  /** S7 (docs/93, Tommy 2026-12-27): the Town as a hero facade, a compact line of six tabs and one detail card. */
  townCompact: true, // Q3's gate passed (2026-12-28: 300-tap ×6, Back 955/955, a11y 63/63); the lead: live in the release after the audit
  /** S7 (docs/96, Tommy 2026-12-27): the raid screen in three zones (status band, board, one action), decisions on the board. */
  raidCalm: P,
  /** S7/K1/H1/S5 (docs/98, Tommy 2026-12-28): redesign C, step 1 (the six rules; the Town's Today list and away receipt). */
  redesignC: P,
  /** S3 (the lead, Tommy's ask and Q2's change, 2026-12-28): commons hire free (a free hire needs an open desk); uncommon 100,
   *  rare 200, epic 400, legendary 800, mythic 1,600 gold, flat × the careers / Strategy Board discount, no head-count growth,
   *  no 5-free-hire grant; Refill desks. Preview for one round, live after Q2's LONG guards. */
  flatHires: P,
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
