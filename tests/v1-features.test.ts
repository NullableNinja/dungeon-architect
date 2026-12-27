import { describe, expect, it } from 'vitest';
import { FEATURES, featureOn, setFeature, type FeatureId } from '../src/v04/engine/features';
import { SWITCHES_FORCED } from './econGate';

describe('v1.0 feature switches (doc 78 §3.3)', () => {
  // Guards the default build, so it skips when a run forces the shipping switches on (lead 2026-12-26).
  // v0.34 (Tommy, 2026-12-27) took the GO bar live; the lead then retired its switch (K1, 2026-12-27): the bar is the only bar.
  // v0.36.1 (the lead, for Tommy): the demo set ships on; every other switch still ships off (preview only).
  const LIVE: readonly FeatureId[] = ['intro', 'rivalLadder', 'recruitTiers', 'trueScale', 'names2', 'leapfrog'];
  it.skipIf(SWITCHES_FORCED)('the demo set ships on, every other v1.0 switch ships off (the GO bar has no switch any more)', () => {
    expect('goBar' in FEATURES).toBe(false);
    for (const id of Object.keys(FEATURES) as FeatureId[]) expect(featureOn(id), id).toBe(LIVE.includes(id));
  });
  it('setFeature overrides and null restores', () => {
    setFeature('bestiary', true); expect(featureOn('bestiary')).toBe(true);
    setFeature('bestiary', null); expect(featureOn('bestiary')).toBe(false);
  });
});
