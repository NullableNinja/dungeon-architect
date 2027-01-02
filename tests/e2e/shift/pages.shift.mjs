// K1, M1 hosting (docs/101_SHIFT_HOSTING.md): the shift's build served from a subfolder of the live site, the way
// GitHub Pages will serve it (pages-layout.mjs: the live build at /dungeon-architect/, the shift at .../shift/).
// 1. The live game registers its service worker first (a returning player's browser).
// 2. The shift opens from /dungeon-architect/shift/ and plays: every request stays in /shift/ and none fails.
// 3. The live service worker never caches a /shift/ file, and the live game's own saves are untouched by the shift.
// 4. The live game still opens afterwards, on the same service worker build.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

const SHIFT_DIR = fileURLToPath(new URL('../../../dist-pages/dungeon-architect/shift', import.meta.url));
const bytes = dir => readdirSync(dir).reduce((n, f) => { const p = join(dir, f); const st = statSync(p); return n + (st.isDirectory() ? bytes(p) : st.size); }, 0);
/**
 * Placeholders drawn when a picture's file is not in the build: art.tsx's atlas stand-in, art05's emoji icon and the
 * stage's missing puppet. (`.v5-mon-fallback` is not one: it is the type sprite for a monster drawn without a look.)
 */
const FALLBACKS = '.v4-sprite-atlas, .v5-icon-fallback, .sh-puppet-missing';

const SITE = `http://localhost:${Number(process.env.SHIFT_PAGES_PORT || 4874)}/dungeon-architect/`;
const SHIFT = `${SITE}shift/`;

test('every file in the art list is in the build (M8 release: no art can 404)', () => {
  const list = JSON.parse(readFileSync(fileURLToPath(new URL('../../../src/shift/ui/shiftArt.json', import.meta.url)), 'utf8'));
  const emitted = readdirSync(join(SHIFT_DIR, 'assets'));
  // Vite emits each file as <name>-<hash>.<ext>.
  const missing = list.filter(f => { const base = f.split('/').pop(), dot = base.lastIndexOf('.'), stem = base.slice(0, dot), ext = base.slice(dot);
    return !emitted.some(e => e.endsWith(ext) && e.startsWith(`${stem}-`) && /^[A-Za-z0-9_-]+$/.test(e.slice(stem.length + 1, -ext.length))); });
  expect(missing).toEqual([]);
});

test('the shift build stays small: only the art it can show', () => {
  const mb = bytes(SHIFT_DIR) / 1e6;
  expect(mb, `dist-shift is ${mb.toFixed(1)} MB`).toBeLessThan(16); // the lead (M8 release): flag anything over 16 MB (size-report.mjs)
});

test('the shift runs from /shift/ beside the live game; the live service worker never caches it', async ({ page }) => {
  // 1. The live game, with its service worker installed and in control.
  await page.goto(SITE);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller), { timeout: 20_000 }).toBe(true);
  const liveVersion = await page.evaluate(() => caches.keys().then(k => k.filter(n => n.startsWith('da-shell-')).sort()));
  expect(liveVersion).toHaveLength(1);
  await page.goto('about:blank'); // leave the live page first: it saves its play stats as it closes, and its favicon is its own
  const liveKeys = await page.context().storageState().then(st => Object.fromEntries((st.origins.find(o => SITE.startsWith(o.origin))?.localStorage ?? []).map(e => [e.name, e.value])));

  // 2. The shift from the subfolder: nothing outside it is fetched, nothing fails.
  const requests = [], failures = [];
  page.on('request', r => requests.push(r.url()));
  page.on('requestfailed', r => failures.push(`${r.url()} ${r.failure()?.errorText}`));
  page.on('response', r => { if (r.status() >= 400) failures.push(`${r.url()} ${r.status()}`); });
  const nav = await page.goto(`${SHIFT}?mode=defense`); // the Defense mode directly (M2's mode picker otherwise)
  expect(nav?.status()).toBe(200);
  expect(nav?.fromServiceWorker(), 'the live worker does not answer the shift page').toBe(false);
  await expect(page.locator('[data-screen="prep"]')).toBeVisible();
  // /shift/ is inside the live worker's scope, so it is the page's controller; it passes the page through (above) and
  // sends its files to the network without storing them (checked under 3).
  expect(await page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await page.locator('[data-start]').tap();
  await page.locator('[data-speed]').tap();
  await page.locator('[data-auto]').tap();
  const main = page.locator('main[data-phase]');
  let battles = 0; const fallbacks = [];
  for (const end = Date.now() + 45_000; Date.now() < end && battles < 2;) {
    const phase = await main.getAttribute('data-phase').catch(() => null);
    if (phase === 'report' || phase === null) break;
    if (phase === 'fork') await page.locator('[data-choice="0"]').tap().catch(() => {});
    else if (phase === 'offer') await page.locator('.sh-slot button.sh-card').first().tap().catch(() => {});
    else if (phase === 'battle') { battles++; await page.waitForTimeout(1200); fallbacks.push(...await page.locator(FALLBACKS).evaluateAll(els => els.map(e => e.outerHTML.slice(0, 120)))); await page.locator('[data-skip]').tap().catch(() => {}); await page.waitForTimeout(400); }
    else await page.waitForTimeout(150);
  }
  expect(battles, 'a fight (and its art) was shown').toBeGreaterThan(0);
  expect(fallbacks, 'every fighter drawn with its file (shiftArt.json covers it)').toEqual([]);
  expect(await page.locator(FALLBACKS).count(), 'the board and crew drawn with their files').toBe(0);
  const broken = await page.evaluate(() => [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.src));
  expect(broken, 'every image the shift shows loads from the subfolder').toEqual([]);
  expect(failures, 'no request failed').toEqual([]);
  expect(requests.filter(u => !u.startsWith(SHIFT) && !u.startsWith('data:')), 'every request stays in /shift/').toEqual([]);

  // 3. The live worker cached no shift file; the shift wrote only its own keys.
  const cached = await page.evaluate(async () => (await Promise.all((await caches.keys()).map(async n => (await (await caches.open(n)).keys()).map(r => r.url)))).flat());
  expect(cached.filter(u => u.includes('/shift/')), 'no /shift/ file in any cache').toEqual([]);
  const after = await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])));
  for (const [k, v] of Object.entries(liveKeys)) expect(after[k], `live key ${k} untouched`).toBe(v);
  // The shift's own keys (S5's mode intros, da:intro:1; the modes, the shared roster, the world); the live build uses none of them (K1 build grep).
  const OWN = ['da:intro:', 'da:shift:', 'da:expedition:', 'da:enterprise:', 'da:guild:', 'da:roster:', 'da:world:'];
  expect(Object.keys(after).filter(k => !(k in liveKeys)).every(k => OWN.some(p => k.startsWith(p))), "the shift writes only its own modes' keys").toBe(true);
  expect(await page.evaluate(() => Object.keys(localStorage).some(k => k.startsWith('da:shift:')))).toBe(true);

  // 4. The live game still opens, on the same worker build.
  await page.goto(SITE);
  await expect(page.locator('#root')).not.toBeEmpty();
  expect(await page.evaluate(() => caches.keys().then(k => k.filter(n => n.startsWith('da-shell-')).sort()))).toEqual(liveVersion);
});
