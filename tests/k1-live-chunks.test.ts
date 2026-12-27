// K1 (lead, 2026-12-27): one rule for which built chunks the live game can load, shared by the bundle budget (liveJs)
// and the service worker's precache (scripts/live-chunks.mjs). The live service worker precaches nothing preview-only.
import { describe, expect, it } from 'vitest';
// @ts-ignore -- Node built-in
import { readFileSync } from 'node:fs';
import { FEATURE_DEFAULTS, FEATURES } from '../src/v04/engine/features';
import { featureDefaults, liveChunkFiles, PREVIEW_ONLY } from '../scripts/live-chunks.mjs';
import { precacheManifest } from '../scripts/sw-precache.mjs';

const SOURCE = readFileSync('src/v04/engine/features.ts', 'utf8') as string;
const chunk = (fileName: string, mods: string[], o: { isEntry?: boolean; imports?: string[] } = {}) =>
  ({ fileName, isEntry: !!o.isEntry, imports: o.imports ?? [], modules: Object.fromEntries(mods.map(m => [`/repo/${m}`, { renderedLength: 10 }])) });

describe('the switches as the build plugin reads them', () => {
  it('equal FEATURE_DEFAULTS in the live build, so the precache and the budget agree with the game', () => {
    expect(featureDefaults(SOURCE, false)).toEqual(FEATURE_DEFAULTS);
  });
  it('the preview build turns every preview switch on (and reads every switch)', () => {
    const p = featureDefaults(SOURCE, true);
    expect(Object.keys(p).sort()).toEqual(Object.keys(FEATURES).sort());
    for (const id of Object.keys(PREVIEW_ONLY)) expect(p[id], id).toBe(true);
  });
  it('every PREVIEW_ONLY key is a real switch', () => {
    for (const id of Object.keys(PREVIEW_ONLY)) expect(id in FEATURES, id).toBe(true);
  });
});

describe('liveChunkFiles', () => {
  const chunks = [
    chunk('assets/index.js', ['src/main.tsx'], { isEntry: true }),
    chunk('assets/Bestiary.js', ['src/v04/ui/bestiary/Bestiary.tsx', 'src/v04/engine/bestiary/next.ts']),
    chunk('assets/Crew.js', ['src/v04/ui/CrewScreen.tsx'], { imports: ['assets/sprite.js'] }),
    chunk('assets/sprite.js', ['src/v04/ui/trueScaleSprite.tsx']), // preview code, but a live chunk imports it
    chunk('assets/mixed.js', ['src/v04/ui/bestiary/x.ts', 'src/v04/ui/other.ts']),
  ];
  it('leaves out a chunk made only of a switched-off feature; keeps one a live chunk imports, and mixed ones', () => {
    const live = liveChunkFiles(chunks, { bestiary: false, trueScale: false });
    expect([...live].sort()).toEqual(['assets/Crew.js', 'assets/index.js', 'assets/mixed.js', 'assets/sprite.js']);
  });
  it('with the switches on (the preview build) every chunk is live', () => {
    expect(liveChunkFiles(chunks, featureDefaults(SOURCE, true)).size).toBe(chunks.length);
  });
});

describe('the precache', () => {
  it('a preview-only chunk is neither precached nor fetched in the background, and is listed', () => {
    const files = ['index.html', 'assets/index.js', 'assets/Bestiary.js', 'assets/a.webp'];
    const m = precacheManifest(files, f => f, new Set(['assets/Bestiary.js']));
    expect(m.shell).toEqual(['assets/index.js', 'index.html']);
    expect(m.art).toEqual(['assets/a.webp']);
    expect(m.previewOnly).toEqual(['assets/Bestiary.js']);
  });
});
