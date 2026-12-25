// Doc 60 §1 (queue item 20, PR #71): the redesign extras are in the build under their ids, and every dungeon theme has a
// supervisor bust for the Branch Offices rows (doc 57's seven, doc 60's six originals).
// @ts-ignore -- Node built-ins for the manifest; the browser project has no Node types.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { v05File } from '../src/v04/ui/artFiles';
import { supervisorPortraitUrl } from '../src/v04/ui/art05';
import { THEME_IDS } from '../src/v04/engine/types';

const manifest = JSON.parse(readFileSync('art-source/ui-kit/manifest.json', 'utf8')) as { redesign: { id: string }[] };

describe('doc 60 redesign extras', () => {
  it('all 23 are in the build as ui/<id>.webp', () => {
    expect(manifest.redesign).toHaveLength(23);
    for (const { id } of manifest.redesign) expect(v05File('ui', id), id).toBeTruthy();
  });
  it('every theme has a supervisor bust', () => {
    for (const t of THEME_IDS) expect(supervisorPortraitUrl(t), t).toBeTruthy();
    expect(supervisorPortraitUrl('crypt')).toBe(v05File('ui', 'bust-supervisor-crypt'));
  });
});
