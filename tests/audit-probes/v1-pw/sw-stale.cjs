// v1 readiness QA, finding V1-01 (docs/audits/2026-12-25-v1-readiness-qa.md): a deploy where the CDN still serves the old
// index.html while sw.js is already new. The new worker precaches the OLD page with the NEW chunks; the old page's
// main chunk is gone from the server, so once that worker takes over the game never boots, online or offline, until
// the next deploy. Emulates GitHub Pages: the game under /dungeon-architect/, an edge cache that keys on the full URL
// (a query string misses it).
//   NODE_PATH=../../e2e/node_modules node sw-stale.cjs <distA> <distB> [port]
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const [distA, distB] = [process.argv[2], process.argv[3]].map(p => path.resolve(p));
const PORT = Number(process.argv[4] || 4393);
const BASE = `http://localhost:${PORT}/dungeon-architect/`;
let mode = 'A'; // A | B-stale-index (edge serves A's index.html for the plain URL) | B-stale-all (even with a query) | B
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (!u.pathname.startsWith('/dungeon-architect/')) { res.writeHead(404); res.end(); return; }
  let rel = u.pathname.slice('/dungeon-architect/'.length) || 'index.html';
  let root = mode === 'A' ? distA : distB;
  if (rel === 'index.html' && (mode === 'B-stale-all' || (mode === 'B-stale-index' && !u.search))) root = distA;
  const file = path.join(root, rel);
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream', 'cache-control': 'max-age=600' });
  fs.createReadStream(file).pipe(res);
});
const boots = async page => page.getByRole('navigation', { name: 'Main' }).waitFor({ timeout: 15_000 }).then(() => true, () => false);
async function run(staleMode) {
  mode = 'A';
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message.slice(0, 120)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 120)); });
  const out = { staleMode };
  await page.goto(BASE);
  out.bootA = await boots(page);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 30_000 });
  out.buildA = await page.evaluate(() => document.querySelector('script[type=module]')?.getAttribute('src'));
  // The deploy: sw.js is new; the edge still has the old index.html.
  mode = staleMode;
  out.installed = await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    await reg.update().catch(e => e.message);
    const w = reg.installing || reg.waiting;
    if (!w) return 'no new worker';
    if (w.state !== 'installed') await new Promise(r => { const t = setTimeout(r, 20_000); w.addEventListener('statechange', () => { if (w.state === 'installed' || w.state === 'redundant') { clearTimeout(t); r(); } }); });
    return w.state;
  });
  out.toast = await page.locator('[data-update-toast]').isVisible().catch(() => false);
  // The player taps Reload (the toast's applyUpdate: SKIP_WAITING, then reload on controllerchange).
  if (out.installed === 'installed') {
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      await new Promise(r => { navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }); reg.waiting.postMessage({ type: 'SKIP_WAITING' }); setTimeout(r, 4000); });
    });
  }
  // The next day: the browser's HTTP cache (max-age=600) no longer holds the old chunks.
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.clearBrowserCache');
  await page.reload();
  out.bootAfterUpdate = await boots(page);
  out.pageScriptAfterUpdate = await page.evaluate(() => document.querySelector('script[type=module]')?.getAttribute('src'));
  // Ten minutes later the edge has the new page too. Does the game recover on its own?
  mode = 'B';
  await cdp.send('Network.clearBrowserCache');
  await page.reload();
  out.bootAfterEdgeRefresh = await boots(page);
  out.caches = await page.evaluate(async () => { const names = await caches.keys(); return Promise.all(names.map(async n => `${n}:${(await (await caches.open(n)).keys()).length}`)); });
  await context.setOffline(true);
  await page.reload().catch(() => {});
  out.bootOffline = await boots(page);
  out.errors = [...new Set(errors)].slice(0, 4);
  await browser.close();
  return out;
}
(async () => {
  await new Promise(r => server.listen(PORT, r));
  for (const m of ['B-stale-index', 'B-stale-all']) console.log(JSON.stringify(await run(m)));
  server.close();
})();
