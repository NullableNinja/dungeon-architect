// v1.0 readiness audit (docs/audits/2026-12-25-v1-readiness-experience.md): a persistent "player" browser for a
// fresh-company session. Run from tests/e2e (for its Playwright), after `npm run build && npx vite preview --port 4291`:
//   V1R_DRIVER=1 URL=http://localhost:4291/ SHOTS=/path/to/shots node ../audit-probes/v1r-pw/driver.cjs 4392
// Then POST a JS body to http://localhost:4392/ ; it runs as `async (page, S, shot, txt, ctx) => …` and returns JSON.
// The page clock is Playwright's fake clock (installed at load), so `page.clock.runFor(ms)` compresses play time:
// the game's timers and Date see the full span; only the wall-clock wait is skipped. Gated on V1R_DRIVER.
if (!process.env.V1R_DRIVER) { console.log('set V1R_DRIVER=1'); process.exit(0); }
const http = require('http');
const { chromium } = require('playwright');
const URL = process.env.URL || 'http://localhost:4291/';
const SHOTS = process.env.SHOTS || './shots';
const PORT = Number(process.argv[2] || 4392);
const fs = require('fs');
const KEY = 'dungeon-architect:v04:company', SKEY = 'dungeon-architect:v04:settings';
// Crash recovery: every command's end writes the save, the settings and the page clock to STATE; a restart with the
// same STATE seeds them back before the app loads (the browser can be killed under heavy load).
const STATE = process.env.STATE || '';
const prior = STATE && fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : null;
const T0 = prior?.clock ?? Date.UTC(2026, 11, 25, 18, 0, 0);
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => { delete Navigator.prototype.vibrate; });
  if (prior) await ctx.addInitScript(([KEY, SKEY, save, settings]) => {
    if (sessionStorage.getItem('__seeded')) return;
    sessionStorage.setItem('__seeded', '1');
    if (save) localStorage.setItem(KEY, save);
    if (settings) localStorage.setItem(SKEY, settings);
  }, [KEY, SKEY, prior.save, prior.settings]);
  const page = await ctx.newPage();
  const S = { errors: [], log: [] };
  page.on('pageerror', e => S.errors.push(`pageerror: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') S.errors.push(`console: ${m.text()}`); });
  await page.clock.install({ time: T0 });
  await page.goto(URL);
  await page.waitForTimeout(1500);
  const shot = async name => { await page.screenshot({ path: `${SHOTS}/${name}.png` }); return name; };
  const txt = async (sel = 'body') => (await page.locator(sel).first().innerText().catch(() => '')).replace(/\s+/g, ' ').trim();
  const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;
  http.createServer((req, res) => {
    let body = '';
    req.on('data', d => body += d);
    req.on('end', async () => {
      try {
        const out = await new AsyncFunction('page', 'S', 'shot', 'txt', 'ctx', body)(page, S, shot, txt, ctx);
        res.end(JSON.stringify(out ?? null, null, 1));
        if (STATE && !page.isClosed()) {
          const st = await page.evaluate(([KEY, SKEY]) => { window.dispatchEvent(new Event('pagehide')); return { save: localStorage.getItem(KEY), settings: localStorage.getItem(SKEY), clock: Date.now() }; }, [KEY, SKEY]).catch(() => null);
          if (st && st.save) fs.writeFileSync(STATE, JSON.stringify(st));
        }
      } catch (e) { res.statusCode = 500; res.end(String(e && e.stack || e)); }
    });
  }).listen(PORT, () => console.log(`driver on ${PORT}`));
})();
