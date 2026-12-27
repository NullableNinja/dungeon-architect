// v1.0 W8 (docs/46_PLATFORM.md): writes dist/sw.js after `vite build`, from scripts/sw.template.js and the built files.
// No dependency: a ~60-line Vite plugin instead of Workbox. Pure helpers are exported for tests (tests/v1-platform.test.ts).
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { featureDefaults, liveChunkFiles } from './live-chunks.mjs';

/** Files the shell never needs offline: source maps, the 512 px install icons (the OS fetches those itself) and woff (every browser that runs the game takes woff2). */
const SKIP = [/\.map$/, /^icons\/(icon|maskable)-(512|1024)\.png$/, /\.woff$/, /^sw\.js$/]; // 1024: the store-listing icon (PR #87), never needed offline
/** The app shell, precached on install: the page, every chunk and stylesheet, fonts, the manifest and the small icons. */
const SHELL = [/^index\.html$/, /\.(js|css|woff2)$/, /^manifest\.webmanifest$/, /^favicon\.png$/, /^apple-touch-icon\.png$/, /^icons\/icon-192\.png$/];

/** Shell files whose bytes the worker verifies on install (V1-01): the page, which is not content-hashed by name. */
const PINNED = /^index\.html$/;

/**
 * Split the built files (paths relative to dist, forward slashes) into the precached shell and the art cached on use.
 * `version` changes whenever any shell file's bytes change, so each deploy installs a new service worker.
 * `previewOnly`: chunks this build can never load (K1, lead 2026-12-27: the live build leaves the preview switches'
 * chunks out; scripts/live-chunks.mjs). They are neither precached nor fetched in the background, and are listed.
 */
export function precacheManifest(files, readBytes, previewOnly = new Set()) {
  const list = files.filter(f => !SKIP.some(re => re.test(f)) && !previewOnly.has(f)).sort();
  const shell = list.filter(f => SHELL.some(re => re.test(f)));
  const art = list.filter(f => !shell.includes(f));
  const hash = createHash('sha256');
  for (const f of shell) { hash.update(f); hash.update('\0'); hash.update(readBytes(f)); }
  // v1.0 QA V1-01: the page is the one shell file without a content hash in its name, and it names every chunk. The
  // worker checks it against this digest on install, so a CDN copy of the last build's page is never precached.
  const pages = Object.fromEntries(shell.filter(f => PINNED.test(f)).map(f => [f, createHash('sha256').update(readBytes(f)).digest('hex')]));
  return { version: hash.digest('hex').slice(0, 12), shell, art, pages, previewOnly: files.filter(f => previewOnly.has(f)).sort() };
}

const PLACEHOLDER = 'self.__DA_PRECACHE__ /* replaced at build time */';
/** The service worker source for a manifest. */
export function renderServiceWorker(template, manifest) {
  if (!template.includes(PLACEHOLDER)) throw new Error('sw.template.js lost its manifest placeholder');
  return template.replace(PLACEHOLDER, JSON.stringify(manifest));
}

function walk(dir, root = dir) {
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path, root) : [relative(root, path).split(sep).join('/')];
  });
}

/** Vite plugin: after the bundle and public/ are written, add sw.js to the output directory. */
export function serviceWorkerPlugin() {
  let outDir = 'dist';
  let skip = false;
  let root = '.';
  let preview = false;
  let chunks = [];
  return {
    name: 'da-service-worker',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir; skip = !!config.build.ssr || config.mode === 'test';
      root = config.root; preview = (config.env?.VITE_PREVIEW ?? process.env.VITE_PREVIEW) === '1';
    },
    // the chunk graph, for which chunks this build can load (the same rule as the bundle budget's liveJs)
    generateBundle(_options, bundle) { chunks = Object.values(bundle).filter(f => f.type === 'chunk'); },
    closeBundle() {
      if (skip) return;
      const files = walk(outDir);
      const defaults = featureDefaults(readFileSync(join(root, 'src/v04/engine/features.ts'), 'utf8'), preview);
      const live = liveChunkFiles(chunks, defaults);
      const previewOnly = new Set(chunks.map(c => c.fileName).filter(f => !live.has(f)));
      const manifest = precacheManifest(files, f => readFileSync(join(outDir, f)), previewOnly);
      const template = readFileSync(fileURLToPath(new URL('./sw.template.js', import.meta.url)), 'utf8');
      writeFileSync(join(outDir, 'sw.js'), renderServiceWorker(template, manifest));
      console.log(`[sw] ${manifest.shell.length} shell files precached, ${manifest.art.length} art files cached on use, ${manifest.previewOnly.length} preview-only chunks left out (version ${manifest.version})`);
    },
  };
}
