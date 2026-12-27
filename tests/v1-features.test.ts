import { describe, expect, it } from 'vitest';
import { FEATURES, featureOn, setFeature, type FeatureId } from '../src/v04/engine/features';
import { SWITCHES_FORCED } from './econGate';

describe('v1.0 feature switches (doc 78 §3.3)', () => {
  // Guards the default build, so it skips when a run forces the shipping switches on (lead 2026-12-26).
  // v0.34 (Tommy, 2026-12-27) took the GO bar live; the lead then retired its switch (K1, 2026-12-27): the bar is the only bar.
  // v0.36.1 (the lead, 2026-12-27): the demo set ships live: the walkthrough, names2, Recruit tiers, true scale, leapfrog
  // and the rival ladder. Every other switch still ships off.
  // v0.36.2 (Tommy): the three acts join them.
  const LIVE: readonly FeatureId[] = ['intro', 'names2', 'recruitTiers', 'trueScale', 'leapfrog', 'rivalLadder', 'acts'];
  it.skipIf(SWITCHES_FORCED)('every v1.0 feature switch ships off except the v0.36.1 demo set (the GO bar has no switch any more)', () => {
    expect('goBar' in FEATURES).toBe(false);
    for (const id of Object.keys(FEATURES) as FeatureId[]) expect(featureOn(id), id).toBe(LIVE.includes(id));
  });
  it('setFeature overrides and null restores', () => {
    setFeature('bestiary', true); expect(featureOn('bestiary')).toBe(true);
    setFeature('bestiary', null); expect(featureOn('bestiary')).toBe(false);
  });
});
