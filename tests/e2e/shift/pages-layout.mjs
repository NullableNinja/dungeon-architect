// K1, M1 hosting (docs/101_SHIFT_HOSTING.md): a local copy of the GitHub Pages layout the shift will be published into,
// and a plain static server over it (no SPA fallback, like Pages):
//   dist-pages/dungeon-architect/        the live game's own build (`vite build`: its index.html, sw.js, manifest)
//   dist-pages/dungeon-architect/shift/  the shift's build (`vite build --config vite.shift.config.ts`)
// pages.shift.mjs then checks the shift loads from the subfolder, and that the live service worker never caches it.
// Usage (the shift Playwright config starts it): node tests/e2e/shift/pages-layout.mjs [port]
import { execSync } from 'node:child_process';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../..', import.meta.url));
const port = Number(process.argv[2] || process.env.SHIFT_PAGES_PORT || 4874);
const site = join(root, 'dist-pages');
const run = cmd => execSync(cmd, { cwd: root, stdio: 'inherit', env: { ...process.env, VITE_PREVIEW: '' } });
run('npx vite build --outDir dist-pages/dungeon-architect --emptyOutDir');
run('npx vite build --config vite.shift.config.ts --outDir dist-pages/dungeon-architect/shift --emptyOutDir');

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav' };
createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = normalize(join(site, path));
  if (!file.startsWith(site)) { res.writeHead(403).end(); return; }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) { res.writeHead(404, { 'content-type': 'text/plain' }).end('404'); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'max-age=0' });
  createReadStream(file).pipe(res);
}).listen(port, () => console.log(`pages layout on http://localhost:${port}/dungeon-architect/`));
