// A1 (lead, 2026-12-27): Brimstone's CEO keeps the CSS papercraft outline. Its silhouette reaches the cell border, so
// tools/bake-paper-outline.py leaves it unbaked ("skip:" in the lock) and the runtime list omits it: the sprite gets no
// `data-baked` and v06.css draws the full outline stack. New art or a re-bake must not drop that fallback.
import { describe, expect, it } from 'vitest';
import baked from '../src/v04/art/paper-baked.json';
import lockJson from '../tools/paper-baked.lock.json';
import { bakedAttr, isBaked } from '../src/v04/ui/paperBaked';

const lock = lockJson as Record<string, string>;

describe('Brimstone keeps its CSS outline fallback', () => {
  it('the bake lock leaves the Brimstone CEO for the CSS fallback', () => {
    expect(lock['v05/competitor/ceo_brimstone.webp']).toMatch(/^skip:/);
  });
  it('the runtime list omits it, so the sprite gets no data-baked and keeps the CSS outline', () => {
    expect((baked as Record<string, string[]>)['v05/competitor'] ?? []).not.toContain('ceo_brimstone');
    expect(isBaked('v05/competitor', 'ceo_brimstone')).toBe(false);
    expect(bakedAttr('v05/competitor', 'ceo_brimstone')).toEqual({});
  });
  it('every lock skip is absent from the runtime list (no fallback is lost), and baked ones carry data-baked', () => {
    for (const [file, v] of Object.entries(lock)) {
      const m = /^(.*)\/([^/]+)\.webp$/.exec(file)!;
      expect(isBaked(m[1]!, m[2]!), file).toBe(!v.startsWith('skip:'));
    }
    expect(bakedAttr('v05/competitor', 'ceo_brimstone_bust')).toEqual({ 'data-baked': '' }); // the bust is baked
  });
});
