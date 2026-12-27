import { describe, expect, it } from 'vitest';
import { FEATURES, featureOn, setFeature, type FeatureId } from '../src/v04/engine/features';
import { SWITCHES_FORCED } from './econGate';

describe('v1.0 feature switches (doc 78 §3.3)', () => {
  // Guards the default build, so it skips when a run forces the shipping switches on (lead 2026-12-26).
  // v0.34 (Tommy, 2026-12-27): the GO bar and the six buildings go live, so `goBar` ships on; every other switch stays off.
  // v0.36.1 (lead, 2026-12-27): trueScale goes live with the demo set (A1).
  const LIVE: readonly FeatureId[] = ['goBar', 'trueScale'];
  it.skipIf(SWITCHES_FORCED)('every v1.0 feature ships off, except those live since v0.34 (the GO bar)', () => {
    for (const id of Object.keys(FEATURES) as FeatureId[]) expect(featureOn(id), id).toBe(LIVE.includes(id));
  });
  it('setFeature overrides and null restores', () => {
    setFeature('bestiary', true); expect(featureOn('bestiary')).toBe(true);
    setFeature('bestiary', null); expect(featureOn('bestiary')).toBe(false);
  });
});
