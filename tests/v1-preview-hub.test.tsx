import { describe, expect, it } from 'vitest';
import { PREVIEW_ENTRIES } from '../src/v04/ui/preview/PreviewHub';
import { FEATURES } from '../src/v04/engine/features';

describe('doc 78 §6: the preview hub', () => {
  it('every previewEntry is gated by a real switch', () => {
    for (const e of PREVIEW_ENTRIES) expect(Object.keys(FEATURES)).toContain(e.id);
  });
});
