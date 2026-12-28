// A1 (bundle size, the lead's ruling 2026-12-28): the art library (src/v04/engine/artLibrary.json, written by
// tools/process-v05-art.py) grows with every art PR, and the whole file loaded with the entry chunk. In a build this
// plugin keeps in the entry only the parts the entry's code reads (EAGER below: the raid stages and tiles, gear and trap
// looks, the paper theme and the Town), inlined as one JSON.parse string. Everything else, the Site Visit's portrait
// stages and the parts no screen reads today (the board kit, Competitor Analysis, Bestiary, Events and v1 icon lists ...),
// goes to a small lazy chunk (`virtual:da-art-library-lazy`) that `loadArtLibrary()` merges in; the screens that read
// a lazy part await it before they render (the Site Visit: hq/CompetitorRoom.tsx, siteVisit/SiteVisitDesk.tsx).
// Dev and vitest keep the plain JSON import, so every lookup there sees the whole library. The processor and its file
// are unchanged. Pure helpers are exported for tests (tests/a1-art-library-split.test.ts).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const TARGET = /[\\/]src[\\/]v04[\\/]engine[\\/]artLibrary\.ts$/;
/** The import in artLibrary.ts this plugin replaces (a change to it must update the plugin). */
export const IMPORT_STATEMENT = /import data from '\.\/artLibrary\.json';/;
/** artLibrary.ts's dev `loadArtLibrary` (a resolved promise: dev and tests import the whole file), swapped in builds. */
export const LOADER_STATEMENT = /export const loadArtLibrary = \(\): Promise<void> => Promise\.resolve\(\);/;
export const LAZY_ID = 'virtual:da-art-library-lazy';
/**
 * The library parts the entry chunk keeps: a key whose whole value stays (`true`), or the sub-keys of it that stay.
 * tests/a1-art-library-split.test.ts fails when code reads an `ART_LIBRARY` part that is not here and is not awaited.
 */
export const EAGER = {
  biome: ['stages', 'tiles', 'divisions', 'variants'],
  gear: true,
  traps: true,
  theme: true,
  town: true,
};

const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);

/** The library split into what the entry keeps and what waits for `loadArtLibrary()`; merging them gives the library back. */
export function splitLibrary(lib, eager = EAGER) {
  const now = {}, late = {};
  for (const [k, v] of Object.entries(lib)) {
    const keep = eager[k];
    if (keep === true) now[k] = v;
    else if (Array.isArray(keep) && isObj(v)) {
      for (const [s, sv] of Object.entries(v)) ((keep.includes(s) ? (now[k] ??= {}) : (late[k] ??= {})))[s] = sv;
    } else late[k] = v;
  }
  return { eager: now, late };
}

/** Merges the lazy part into the library in place, one level deep (a split key keeps its object). */
export function mergeLibrary(target, late) {
  for (const [k, v] of Object.entries(late)) {
    if (isObj(target[k]) && isObj(v)) Object.assign(target[k], v);
    else target[k] = v;
  }
  return target;
}

/** The statement that replaces the JSON import: the eager part as one JSON.parse string (cheaper to parse than a literal). */
export const eagerSource = eager => `const data = JSON.parse(${JSON.stringify(JSON.stringify(eager))});`;
/** The statement that replaces the dev `loadArtLibrary`: the lazy part, loaded once and merged into ART_LIBRARY. */
export const loaderSource = () => `const mergeLate = ${mergeLibrary.toString()};
const isObj = (v: unknown): boolean => !!v && typeof v === 'object' && !Array.isArray(v);
let lateLibrary: Promise<void> | undefined;
export const loadArtLibrary = (): Promise<void> => (lateLibrary ??= import('${LAZY_ID}').then(m => { mergeLate(ART_LIBRARY as unknown as Record<string, unknown>, m.default); }));`;

/** Vite plugin (build only): see the header. */
export function artLibrarySplitPlugin() {
  let late = {};
  return {
    name: 'da-art-library-split',
    apply: 'build',
    enforce: 'pre',
    resolveId(id) { return id === LAZY_ID ? `\0${LAZY_ID}` : null; },
    load(id) { return id === `\0${LAZY_ID}` ? `export default JSON.parse(${JSON.stringify(JSON.stringify(late))});` : null; },
    transform(code, id) {
      const file = id.split('?')[0];
      if (!TARGET.test(file)) return null;
      if (!IMPORT_STATEMENT.test(code)) throw new Error('art-library-split: artLibrary.ts no longer imports artLibrary.json as expected; update scripts/art-library-split.mjs');
      if (!LOADER_STATEMENT.test(code)) throw new Error('art-library-split: artLibrary.ts no longer has the expected loadArtLibrary; update scripts/art-library-split.mjs');
      const json = join(dirname(file), 'artLibrary.json');
      this.addWatchFile(json);
      const split = splitLibrary(JSON.parse(readFileSync(json, 'utf8')));
      late = split.late;
      return { code: code.replace(IMPORT_STATEMENT, () => eagerSource(split.eager)).replace(LOADER_STATEMENT, () => loaderSource()), map: null };
    },
  };
}
