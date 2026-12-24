/*
 * Dungeon Architect service worker (v1.0 W8, docs/46_PLATFORM.md). Generated at build time by scripts/sw-precache.mjs,
 * which replaces the manifest placeholder below with this build's file list. Dependency-free on purpose.
 *
 * - The app shell (index.html, every JS and CSS chunk, the woff2 fonts, the favicon) is precached on install, into a
 *   cache named for this build. Navigations are answered with the cached index.html, so the game opens offline and
 *   always runs one consistent build (its lazy chunks come from the same cache).
 * - Art (webp and the rest of assets/) is cache-first in one long-lived cache: file names carry content hashes, so a
 *   cached file is never stale. Art is cached as it is first shown, and the page asks for the rest in the background
 *   ("warm") once it is idle, unless the browser asks to save data.
 * - A new build installs alongside and WAITS. The page shows "A new version is ready · Reload"; only that tap sends
 *   SKIP_WAITING. Nothing here reloads a page by itself.
 */
/* global self, caches, fetch, URL, Request, Response, setTimeout, crypto */
const MANIFEST = self.__DA_PRECACHE__ /* replaced at build time */;
const NAMESPACE = MANIFEST.channel === 'chatgpt-draft' ? 'da-chatgpt-draft' : 'da';
const SHELL_PREFIX = `${NAMESPACE}-shell-`;
const SHELL = SHELL_PREFIX + MANIFEST.version;
const ART = `${NAMESPACE}-art-v1`;
const scope = new URL(self.registration.scope);
const abs = path => new URL(path, scope).href;
const SHELL_URLS = new Set(MANIFEST.shell.map(abs));
const ART_URLS = new Set(MANIFEST.art.map(abs));
const INDEX = abs('index.html');

/** v1.0 QA V1-01: the page's SHA-256 for this build (its name carries no hash; every chunk name is hashed already). */
const PAGES = new Map(Object.entries(MANIFEST.pages || {}).map(([path, digest]) => [abs(path), digest]));

self.addEventListener('install', event => {
  // `cache: 'reload'` skips the browser's HTTP cache. The page is fetched and checked on its own (freshPage).
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    try {
      await cache.addAll([...SHELL_URLS].filter(url => !PAGES.has(url)).map(url => new Request(url, { cache: 'reload' })));
      for (const [url, digest] of PAGES) await cache.put(url, await freshPage(url, digest));
    } catch (e) {
      await caches.delete(SHELL); // a failed install leaves no half-filled cache behind
      throw e;
    }
  })());
});

async function sha256(res) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', await res.arrayBuffer()));
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}
/**
 * This build's page, never the last one's. Right after a deploy a CDN can still serve the old index.html for minutes
 * (GitHub Pages: max-age=600) while sw.js is already new. Precaching that page with the new chunks would boot a page
 * whose main chunk no longer exists, on every open, until the next deploy. The URL with this build's version in the
 * query string misses the CDN's copy; if even that is not this build's page, the install fails, the old worker keeps
 * serving its own consistent build, and the browser tries the update again later.
 */
async function freshPage(url, digest) {
  for (const candidate of [url, `${url}?v=${MANIFEST.version}`]) {
    const res = await fetch(new Request(candidate, { cache: 'reload' }));
    if (res.ok && (await sha256(res.clone())) === digest) return res;
  }
  throw new Error(`${url}: the server still sends another build's page; the update will be retried`);
}

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith(SHELL_PREFIX) && name !== SHELL) await caches.delete(name);
    // Drop art that is no longer in the build (renamed or removed files).
    const art = await caches.open(ART);
    for (const req of await art.keys()) if (!ART_URLS.has(req.url)) await art.delete(req);
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  const type = event.data && event.data.type;
  if (type === 'SKIP_WAITING') self.skipWaiting();
  else if (type === 'WARM_ART') event.waitUntil(warmArt());
  else if (type === 'STATUS' && event.ports && event.ports[0]) event.waitUntil(status().then(s => event.ports[0].postMessage(s)));
});

async function status() {
  const art = await caches.open(ART);
  return { version: MANIFEST.version, artCached: (await art.keys()).length, artTotal: ART_URLS.size };
}

let warming = null;
/** Seconds between passes over files that failed: right after a deploy the CDN 404s or drops new files for minutes. */
const RETRY_DELAYS = [2000, 8000, 20000, 60000];
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
/**
 * Fetch the art not cached yet, a few files at a time, so the whole game plays offline. A file that fails waits for
 * the next pass (retries skip the HTTP cache, so a cached 404 is not served again); only a device that is offline
 * stops the warm, and the next WARM_ART finishes it.
 */
function warmArt() {
  const conn = self.navigator && self.navigator.connection;
  if (conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ''))) return Promise.resolve();
  if (!warming) warming = (async () => {
    const art = await caches.open(ART);
    for (let pass = 0; ; pass++) {
      const have = new Set((await art.keys()).map(r => r.url));
      const todo = [...ART_URLS].filter(url => !have.has(url));
      if (!todo.length) return;
      let offline = false;
      const next = async () => {
        for (let url = todo.shift(); url && !offline; url = todo.shift()) {
          try {
            const res = await fetch(pass ? new Request(url, { cache: 'reload' }) : url);
            if (res.ok) await art.put(url, res);
          } catch {
            if (self.navigator && self.navigator.onLine === false) offline = true; // offline: stop, the next warm resumes
          }
        }
      };
      await Promise.all([next(), next(), next(), next()]);
      if (offline || pass >= RETRY_DELAYS.length) return;
      await sleep(RETRY_DELAYS[pass]);
    }
  })().finally(() => { warming = null; });
  return warming;
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== scope.origin || !url.href.startsWith(scope.href)) return;
  const key = url.origin + url.pathname; // precache keys carry no query string
  // The game is one page: opening the scope (or its index.html) gets the cached shell; any other page goes to the network.
  if (req.mode === 'navigate') { if (url.pathname === scope.pathname || key === INDEX) event.respondWith(fromShell(INDEX, req)); return; }
  if (SHELL_URLS.has(key)) { event.respondWith(fromShell(key, req)); return; }
  if (ART_URLS.has(key)) { event.respondWith(artFirst(key, req)); return; }
  // Anything else under this scope: the network, then this channel's offline fallback.
  event.respondWith(fetch(req).catch(async () => (await cached(key)) || Response.error()));
});

async function cached(key) {
  for (const name of await caches.keys()) {
    if (name !== ART && !name.startsWith(SHELL_PREFIX)) continue;
    const hit = await caches.match(key, { cacheName: name });
    if (hit) return hit;
  }
}

async function fromShell(key, req) {
  const cache = await caches.open(SHELL);
  const hit = await cache.match(key);
  if (hit) return hit;
  // Not precached yet, or cleared: try the network and then an older copy from this channel.
  try { return await fetch(req); } catch { return (await cached(key)) || Response.error(); }
}

async function artFirst(key, req) {
  const art = await caches.open(ART);
  const hit = await art.match(key);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok && res.type === 'basic') art.put(key, res.clone()).catch(() => { /* storage full: still shown */ });
  return res;
}
