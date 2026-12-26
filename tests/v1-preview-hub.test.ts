// doc 78 §6: the "New in preview" hub lists only features whose switch is on; with every switch off it is empty, so the
// normal build shows no menu row and renders nothing.
import { afterEach, describe, expect, it } from 'vitest';
import { FEATURE_DEFAULTS, setFeature, type FeatureId } from '../src/v04/engine/features';
import { previewFeatures } from '../src/v04/ui/preview/PreviewHub';

const ALL = Object.keys(FEATURE_DEFAULTS) as FeatureId[];
afterEach(() => { for (const id of ALL) setFeature(id, null); });

describe('New in preview hub', () => {
  it('is empty with every switch off (normal build: no menu row)', () => {
    for (const id of ALL) setFeature(id, false);
    expect(previewFeatures()).toEqual([]);
  });
  it('lists each switched-on feature, in order', () => {
    for (const id of ALL) setFeature(id, true);
    expect(previewFeatures().map(e => e.id)).toEqual(['store', 'bestiary', 'endless', 'liveEvents', 'season']);
  });
  it('one switch, one entry (liveEvents brings events and the season pass)', () => {
    for (const id of ALL) setFeature(id, false);
    setFeature('store', true);
    expect(previewFeatures().map(e => e.id)).toEqual(['store']);
    setFeature('store', false); setFeature('liveEvents', true);
    expect(previewFeatures().map(e => e.id)).toEqual(['liveEvents', 'season']);
  });
});
