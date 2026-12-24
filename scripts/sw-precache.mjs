// v1.0 W8 (docs/46_PLATFORM.md): writes dist/sw.js after `vite build`, from scripts/sw.template.js and the built files.
// No dependency: a ~60-line Vite plugin instead of Workbox. Pure helpers are exported for tests (tests/v1-platform.test.ts).
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Files the shell never needs offline: source maps, the 512 px install icons (the OS fetches those itself) and woff (every browser that runs the game takes woff2). */
const SKIP = [/\.map$/, /^icons\/(icon|maskable)-512\.png$/, /\.woff$/, /^sw\.js$/];
/** The app shell, precached on install: the page, every chunk and stylesheet, fonts, the manifest and the small icons. */
const SHELL = [/^index\.html$/, /\.(js|css|woff2)$/, /^manifest\.webmanifest$/, /^favicon\.png$/, /^apple-touch-icon\.png$/, /^icons\/icon-192\.png$/];

/** Shell files whose bytes the worker verifies on install (V1-01): the page, which is not content-hashed by name. */
const PINNED = /^index\.html$/;

/**
 * Split the built files (paths relative to dist, forward slashes) into the precached shell and the art cached on use.
 * `version` changes whenever any shell file's bytes change, so each deploy installs a new service worker.
 */
export function precacheManifest(files, readBytes) {
  const list = files.filter(f => !SKIP.some(re => re.test(f))).sort();
  const shell = list.filter(f => SHELL.some(re => re.test(f)));
  const art = list.filter(f => !shell.includes(f));
  const hash = createHash('sha256');
  for (const f of shell) { hash.update(f); hash.update('\0'); hash.update(readBytes(f)); }
  // v1.0 QA V1-01: the page is the one shell file without a content hash in its name, and it names every chunk. The
  // worker checks it against this digest on install, so a CDN copy of the last build's page is never precached.
  const pages = Object.fromEntries(shell.filter(f => PINNED.test(f)).map(f => [f, createHash('sha256').update(readBytes(f)).digest('hex')]));
  return { version: hash.digest('hex').slice(0, 12), shell, art, pages };
}

const PLACEHOLDER = 'self.__DA_PRECACHE__ /* replaced at build time */';
const DRAFT_CHANNEL = 'chatgpt-draft';
const DRAFT_NAME = 'Dungeon Architect Draft';
const DRAFT_SHORT_NAME = 'DA Draft';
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
  let draft = false;
  return {
    name: 'da-service-worker',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir;
      skip = !!config.build.ssr || config.mode === 'test';
      draft = config.mode === DRAFT_CHANNEL;
    },
    transformIndexHtml(html) {
      return !skip && draft ? html.replace(/(name="apple-mobile-web-app-title" content=")[^"]+/, `$1${DRAFT_SHORT_NAME}`) : html;
    },
    closeBundle() {
      if (skip) return;
      if (draft) {
        const path = join(outDir, 'manifest.webmanifest');
        const webManifest = JSON.parse(readFileSync(path, 'utf8'));
        writeFileSync(path, JSON.stringify({ ...webManifest, name: DRAFT_NAME, short_name: DRAFT_SHORT_NAME }, null, 2) + '\n');
      }
      const files = walk(outDir);
      const manifest = precacheManifest(files, f => readFileSync(join(outDir, f)));
      if (draft) manifest.channel = DRAFT_CHANNEL;
      const template = readFileSync(fileURLToPath(new URL('./sw.template.js', import.meta.url)), 'utf8');
      writeFileSync(join(outDir, 'sw.js'), renderServiceWorker(template, manifest));
      console.log(`[sw] ${manifest.shell.length} shell files precached, ${manifest.art.length} art files cached on use (version ${manifest.version})`);
    },
  };
}
