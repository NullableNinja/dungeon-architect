import { describe, expect, it } from 'vitest';
import { FEATURES, featureOn, setFeature, type FeatureId } from '../src/v04/engine/features';

describe('v1.0 feature switches (doc 78 §3.3)', () => {
  it('every v1.0 feature ships off', () => {
    for (const id of Object.keys(FEATURES) as FeatureId[]) expect(featureOn(id)).toBe(false);
  });
  it('setFeature overrides and null restores', () => {
    setFeature('bestiary', true); expect(featureOn('bestiary')).toBe(true);
    setFeature('bestiary', null); expect(featureOn('bestiary')).toBe(false);
  });
});
