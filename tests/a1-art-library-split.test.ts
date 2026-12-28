/**
 * A1 (bundle size, the lead's ruling 2026-12-28): a build keeps only the art library's EAGER parts in the entry chunk and
 * loads the rest with `loadArtLibrary()` (scripts/art-library-split.mjs). The split must give the library back whole,
 * and no code may read a lazy part without awaiting it: a lookup that missed would draw a fallback, a visual change.
 */
// @ts-ignore -- Node built-in test fixture; the browser app deliberately has no Node type dependency.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { EAGER, IMPORT_STATEMENT, LOADER_STATEMENT, eagerSource, mergeLibrary, splitLibrary } from '../scripts/art-library-split.mjs';
import { ART_LIBRARY, loadArtLibrary } from '../src/v04/engine/artLibrary';

const LIB = JSON.parse(readFileSync('src/v04/engine/artLibrary.json', 'utf8')) as Record<string, unknown>;
function walk(dir: string): string[] {
  return (readdirSync(dir) as string[]).flatMap(name => {
    const path = `${dir}/${name}`;
    return statSync(path).isDirectory() ? walk(path) : /\.tsx?$/.test(name) ? [path] : [];
  });
}
const SRC = walk('src').map(path => ({ path, text: readFileSync(path, 'utf8') as string }));
/** The lazy parts that are read, each by one function, and the only modules allowed to call it (behind the loader). */
const LAZY_READERS: Record<string, { fn: string; callers: string[] }> = {
  portraitStages: { fn: 'portraitStage', callers: ['src/v04/ui/siteVisit/visitArt.tsx'] },
};

describe('the art library split (build only)', () => {
  const { eager, late } = splitLibrary(LIB);

  it('artLibrary.ts still has the JSON import and the loadArtLibrary statement the plugin replaces', () => {
    const src = readFileSync('src/v04/engine/artLibrary.ts', 'utf8');
    expect(src).toMatch(IMPORT_STATEMENT);
    expect(src).toMatch(LOADER_STATEMENT);
  });
  it('the eager and lazy parts merge back into exactly the library', () => {
    const merged = mergeLibrary(JSON.parse(JSON.stringify(eager)), JSON.parse(JSON.stringify(late)));
    expect(merged).toEqual(LIB);
    expect(Object.keys(late).length).toBeGreaterThan(0);
  });
  it('the entry keeps the raid stages and tiles, gear and trap looks, the theme and the Town; the portrait stages wait', () => {
    expect(Object.keys(eager).sort()).toEqual(Object.keys(EAGER).filter(k => k in LIB).sort());
    expect(Object.keys((eager as { biome: object }).biome).sort()).toEqual([...EAGER.biome].filter(k => k in (LIB.biome as object)).sort());
    expect(late).toHaveProperty('portraitStages');
    // the eager statement parses back to the eager part
    expect(new Function(`${eagerSource(eager)}\nreturn data;`)()).toEqual(eager);
  });
  it('code reads only eager parts of ART_LIBRARY directly', () => {
    const reads = SRC.flatMap(({ path, text }) => [...text.matchAll(/ART_LIBRARY\??\.(\w+)(?:\??\.(\w+))?/g)].map(m => ({ path, key: m[1]!, sub: m[2] })));
    expect(reads.length).toBeGreaterThan(5);
    for (const r of reads) {
      const keep = (EAGER as Record<string, true | string[]>)[r.key];
      if (LAZY_READERS[r.key]) { expect(r.path, `${r.key} is read outside its reader`).toBe('src/v04/engine/artLibrary.ts'); continue; }
      expect(keep, `${r.path} reads ART_LIBRARY.${r.key}, which a build loads lazily: add it to EAGER or await loadArtLibrary()`).toBeTruthy();
      if (Array.isArray(keep) && r.sub) expect(keep, `${r.path} reads ART_LIBRARY.${r.key}.${r.sub}`).toContain(r.sub);
    }
  });
  it('a lazy part\'s reader is called only from the Site Visit, whose every loader awaits loadArtLibrary()', () => {
    for (const { fn, callers } of Object.values(LAZY_READERS)) {
      const users = SRC.filter(f => f.path !== 'src/v04/engine/artLibrary.ts' && new RegExp(`\\b${fn}\\(`).test(f.text)).map(f => f.path);
      expect(users.sort()).toEqual(callers);
    }
    const loaders = SRC.flatMap(({ path, text }) => text.split('\n').filter(l => /lazy\(\(\) =>.*import\('[^']*SiteVisitScreen'\)/.test(l)).map(l => ({ path, l })));
    expect(loaders.length).toBeGreaterThanOrEqual(2);
    for (const { path, l } of loaders) expect(l, path).toMatch(/loadArtLibrary\(\)/);
  });
  it('in dev and tests the whole library is already loaded', async () => {
    await expect(loadArtLibrary()).resolves.toBeUndefined();
    expect(ART_LIBRARY.portraitStages).toEqual(LIB.portraitStages);
  });
});
