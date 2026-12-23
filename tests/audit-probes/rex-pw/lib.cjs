// Rex QA (docs/audits/2026-12-24-rex-qa.md). Playwright helpers: run from this folder after `npm run build && npx vite preview --port 4220`.
// Screenshots go to ./shots (create it first). URL defaults to http://localhost:4220/.
const { chromium } = require('playwright');
const KEY = 'dungeon-architect:v04:company';
const SKEY = 'dungeon-architect:v04:settings';
const URL = process.env.URL || 'http://localhost:4220/';
async function launch() { return chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--enable-precise-memory-info', '--js-flags=--expose-gc'] }); }
async function ctx(browser, { w = 390, h = 844, save = null, settings = null, reducedMotion } = {}) {
  const context = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion });
  await context.addInitScript(([KEY, SKEY, save, settings]) => {
    if (sessionStorage.getItem('__seeded')) return;
    sessionStorage.setItem('__seeded', '1');
    if (save !== null) localStorage.setItem(KEY, save);
    if (settings !== null) localStorage.setItem(SKEY, settings);
  }, [KEY, SKEY, save, settings]);
  return context;
}
function watch(page, tag = '') {
  const errors = [];
  page.on('pageerror', e => errors.push(`${tag} pageerror: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`${tag} console.${m.type()}: ${m.text()}`); });
  return errors;
}
async function company(page) { return page.evaluate(k => { const t = localStorage.getItem(k); return t ? JSON.parse(t).company : null; }, KEY); }
module.exports = { launch, ctx, watch, company, KEY, SKEY, URL };
/** Seed localStorage on the origin without running the app (a blank page on the same origin). */
async function seed(context, entries) {
  const p = await context.newPage();
  await p.route('**/__seed', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<html><body>seed</body></html>' }));
  await p.goto(module.exports.URL + '__seed');
  await p.evaluate(e => { for (const [k, v] of Object.entries(e)) { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } }, entries);
  await p.close();
}
module.exports.seed = seed;
