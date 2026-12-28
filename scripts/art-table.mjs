// v1.0 W8 C10 (docs/46_PLATFORM.md §6): a compact build-time URL table for src/v04/art/v05/** (artFiles.ts).
//
// In dev and in tests artFiles.ts keeps its eager `import.meta.glob`. That glob costs the first-load chunk two lines per
// file for ~2,400 files: a `new URL("<name>-<hash>.webp", import.meta.url).href` constant evaluated at start-up and a
// "../art/v05/<group>/<id>.webp" key, about 260 kB of the entry chunk. For a build this plugin emits the same files
// itself (content-hashed names, as Vite would) and swaps the glob for one string per group, "<id>:<hash> <id>:<hash>…",
// which artFiles.ts expands into the same keys and URLs. Lookups stay synchronous, so no sprite waits or flashes.
// Pure helpers are exported for tests (tests/v1-art-table.test.ts).
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';

const TARGET = /[\\/]src[\\/]v04[\\/]ui[\\/]artFiles\.ts$/;
/** The glob statement in artFiles.ts this plugin replaces (a change to it must update the plugin). */
export const GLOB_STATEMENT = /const files = import\.meta\.glob\(\[?'\.\.\/art\/v05\/\*\*\/\*\.webp'[^;]*\) as Record<string, string>;/;
/**
 * Groups that artFiles.ts leaves out of its glob (a `!` pattern) because one lazy chunk owns them and globs them itself:
 * the Site Visit's portrait stages (siteVisit/visitArt.tsx, S5). The table leaves them out too, so the entry stays smaller.
 */
export const SKIP_GROUPS = ['stages/portrait'];
/** artFiles.ts's dev `loadLazyArt` (a resolved promise: the dev glob already has every group), swapped in builds. */
export const LAZY_STATEMENT = /export const loadLazyArt = \(\): Promise<void> => Promise\.resolve\(\);/;
/**
 * K1 (bundle budget, the lead's ruling 2026-12-27): groups only lazy screens draw stay out of the entry chunk. Their part of
 * the table is a small chunk of its own (`virtual:da-art-lazy`), and those screens wait for `loadLazyArt()` before they
 * render (the Competitor Analysis screen, hq/CompetitorRoom.tsx), so a lookup never misses.
 */
// A1 (bundle size, the lead 2026-12-28): the Bestiary's art too: only the lazy Bestiary chunk draws it (bestiary/Bestiary.tsx,
// dossier/EntryFile.tsx), and both its loaders (bestiary/previewEntry.tsx, BestiaryButton.tsx) await loadLazyArt(). The
// `events` group stays eager: the raid layer (liveEvents/RaidLayer.tsx, binIcon.tsx), in the entry chunk, draws its stickers.
export const LAZY_GROUPS = ['competitor', 'bestiary'];
export const LAZY_ID = 'virtual:da-art-lazy';
/** The table split into what the entry needs and what waits for `loadLazyArt()`. */
export function splitTable(table, lazy = LAZY_GROUPS) {
  const eager = {}, late = {};
  for (const [g, list] of Object.entries(table)) (lazy.includes(g) ? late : eager)[g] = list;
  return { eager, late };
}

function walk(dir, root = dir) {
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path, root) : [relative(root, path).split(sep).join('/')];
  });
}

/**
 * Content hash: 5 base64url characters of SHA-256 (30 bits). K1 (bundle budget, the lead, 2026-12-27): the hashes are the
 * table's only incompressible part, and with ~2,400 files 8 characters (Vite's default) cost the entry chunk about 7 KB
 * gzip more than 5. The hash only has to change when a file's bytes change (cache busting; names are unique per id):
 * a changed image keeps its old 5-character hash with odds of about one in a billion.
 */
export const HASH_LENGTH = 5;
export const contentHash = bytes => createHash('sha256').update(bytes).digest('base64url').slice(0, HASH_LENGTH);

/**
 * Group the art files (paths relative to src/v04/art/v05, forward slashes) into the compact table.
 * Returns the table ({ group: "id:hash id:hash" }) and the files to emit ({ fileName, source }).
 */
export function buildArtTable(files, readBytes, assetsDir = 'assets') {
  const groups = {};
  const emit = [];
  for (const rel of files.filter(f => f.endsWith('.webp') && !SKIP_GROUPS.includes(f.slice(0, f.lastIndexOf('/')))).sort()) {
    const cut = rel.lastIndexOf('/');
    const group = rel.slice(0, cut), id = rel.slice(cut + 1, -'.webp'.length);
    if (cut < 0 || /[\s:]/.test(id)) throw new Error(`art-table: unexpected art path ${rel}`);
    const source = readBytes(rel);
    const hash = contentHash(source);
    emit.push({ fileName: `${assetsDir}/${id}-${hash}.webp`, source });
    (groups[group] ??= []).push(`${id}:${hash}`);
  }
  return { table: Object.fromEntries(Object.entries(groups).map(([g, list]) => [g, list.join(' ')])), emit };
}

/** The statement that replaces the glob: the same `files` record, built from the eager table at start-up. */
export function tableSource(table, lazy = LAZY_GROUPS) {
  const { eager } = splitTable(table, lazy);
  return `const files: Record<string, string> = {};
const artBase = import.meta.url.slice(0, import.meta.url.lastIndexOf('/') + 1); // the chunk's folder (assets/)
const expandArt = (table: Record<string, string>) => {
  for (const group in table) for (const entry of table[group]!.split(' ')) {
    const cut = entry.lastIndexOf(':'), id = entry.slice(0, cut);
    files['../art/v05/' + group + '/' + id + '.webp'] = artBase + id + '-' + entry.slice(cut + 1) + '.webp';
  }
};
expandArt(${JSON.stringify(eager)});`;
}
/** The statement that replaces the dev `loadLazyArt`: the lazy groups' table, loaded once and expanded into `files`. */
export const lazyLoaderSource = () => `let lazyArt: Promise<void> | undefined;
export const loadLazyArt = (): Promise<void> => (lazyArt ??= import('${LAZY_ID}').then(m => expandArt(m.default)));`;

/** Vite plugin (build only): see the header. */
export function artTablePlugin() {
  let assetsDir = 'assets';
  let late = {};
  return {
    name: 'da-art-table',
    apply: 'build',
    enforce: 'pre',
    configResolved(config) { assetsDir = config.build.assetsDir || 'assets'; },
    resolveId(id) { return id === LAZY_ID ? `\0${LAZY_ID}` : null; },
    load(id) { return id === `\0${LAZY_ID}` ? `export default ${JSON.stringify(late)};` : null; },
    transform(code, id) {
      if (!TARGET.test(id.split('?')[0])) return null;
      if (!GLOB_STATEMENT.test(code)) throw new Error('art-table: artFiles.ts no longer has the expected glob; update scripts/art-table.mjs');
      const root = join(dirname(id.split('?')[0]), '../art/v05');
      const { table, emit } = buildArtTable(walk(root), rel => readFileSync(join(root, rel)), assetsDir);
      const seen = new Set();
      for (const f of emit) if (!seen.has(f.fileName)) { seen.add(f.fileName); this.emitFile({ type: 'asset', fileName: f.fileName, source: f.source }); }
      if (!LAZY_STATEMENT.test(code)) throw new Error('art-table: artFiles.ts no longer has the expected loadLazyArt; update scripts/art-table.mjs');
      late = splitTable(table).late;
      return { code: code.replace(GLOB_STATEMENT, () => tableSource(table)).replace(LAZY_STATEMENT, () => lazyLoaderSource()), map: null };
    },
  };
}
