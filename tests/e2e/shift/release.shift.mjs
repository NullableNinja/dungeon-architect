// K1, M8 release build (the lead's checklist): at 320, 360, 390 and 430 every screen of the four-mode preview loads with
// no failed request (no art 404), no page error and axe clean; at 390×844 the walk for Tommy's review is captured at
// deviceScaleFactor 2 (RELEASE_SHOTS=<folder> to write it; the release worklog folder holds the set).
import { expect, test } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { AXE_SOURCE, AXE_TAGS } from '../a11y-probe.mjs';

test.setTimeout(240_000);
async function axe(page, where) {
  if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ content: AXE_SOURCE });
  const out = await page.evaluate(tags => window.axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] }), AXE_TAGS);
  return out.violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => `${where}: ${v.id} ${v.nodes.slice(0, 3).map(n => n.target).join(' ')}`);
}
/** Record every failed request and page error from here on. */
function watch(page) {
  const bad = [];
  page.on('response', r => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
  // A load the walk's own navigation cancels (net::ERR_ABORTED) is not a missing file; any other failure is.
  page.on('requestfailed', r => { const why = r.failure()?.errorText ?? ''; if (!/ERR_ABORTED/.test(why)) bad.push(`failed ${r.url()} ${why}`); });
  page.on('pageerror', e => bad.push(`pageerror ${e.message}`));
  return bad;
}
const mode = async (page, m) => { await page.evaluate(x => localStorage.setItem('da:shift:mode:1', x), m); await page.reload(); };
const town = async page => { await page.evaluate(() => localStorage.removeItem('da:shift:mode:1')); await page.reload(); await expect(page.locator('[data-screen="world"]')).toBeVisible(); };
const okIntro = async page => { const b = page.locator('[data-intro-ok]'); if (await b.count()) await b.tap(); };

/** Every screen of the preview, in the order a new player meets them; `at(name)` is called on each. */
async function walk(page, at) {
  await page.goto('./'); await page.evaluate(() => localStorage.clear()); await page.reload();
  await expect(page.locator('[data-screen="world"]')).toBeVisible();
  await at('01-map');
  await at('01b-map-full', { fullPage: true }); // the whole map, down to the build label
  await page.locator('[data-journal-open]').tap(); await expect(page.locator('[data-journal]')).toBeVisible();
  await at('02-journal');
  await page.keyboard.press('Escape'); await page.reload();
  await mode(page, 'defense'); await expect(page.locator('[data-screen="prep"]')).toBeVisible();
  await at('03-defense-prep'); await okIntro(page);
  await page.locator('[data-start]').tap(); await page.locator('[data-roll]').tap(); await page.waitForTimeout(3000);
  await at('04-defense-board');
  await mode(page, 'expedition'); await expect(page.locator('[data-screen="expedition-prep"]')).toBeVisible();
  await okIntro(page); await at('05-expedition-prep');
  await page.locator('[data-set-out]').tap(); await page.locator('[data-roll]').tap(); await page.waitForTimeout(3000);
  await at('06-expedition-road');
  // L-18: the traveler is one of the Guild's four, so the test trip is dropped (test-only) for the Guild to set out.
  await page.evaluate(() => localStorage.removeItem('da:expedition:1'));
  await mode(page, 'enterprise'); await okIntro(page); await expect(page.locator('main[data-mode="enterprise"]')).toBeVisible();
  await at('07-district');
  await page.locator('[data-en-tab="regions"]').tap(); await expect(page.locator('[data-screen="regions"]')).toBeVisible();
  await at('08-regions');
  await mode(page, 'guild'); await okIntro(page); await expect(page.locator('main[data-mode="guild"]')).toBeVisible();
  await at('09-guild-home');
  await page.locator('[data-dest="mushroom_grotto"]').tap();
  await page.locator('[data-send]').tap(); await expect(page.locator('main[data-mode="guild"]')).toHaveAttribute('data-guild', 'away');
  await at('10-guild-away');
  await mode(page, 'roster'); await expect(page.locator('main[data-mode="roster"]')).toBeVisible();
  await at('11-roster');
  await page.locator('[data-tab-btn="hire"]').tap(); await at('12-hire');
  await page.locator('[data-tab-btn="smith"]').tap(); await at('13-blacksmith');
  await page.locator('[data-tab-btn="training"]').tap(); await at('14-training');
  // Welcome back: the game was away two hours (set before the app reads it; closing the page would record "now").
  await page.context().addInitScript(() => {
    if (sessionStorage.getItem('away-set')) return; sessionStorage.setItem('away-set', '1');
    try { const w = JSON.parse(localStorage.getItem('da:world:1') || '{"v":1,"seen":[]}'); w.presence = { left: Date.now() - 2 * 3600_000, welcomed: null }; localStorage.setItem('da:world:1', JSON.stringify(w)); } catch { /* none */ }
  });
  await page.evaluate(() => localStorage.removeItem('da:shift:mode:1')); await page.reload();
  await expect(page.locator('[data-screen="world"]')).toBeVisible();
  await at('15-map-welcome-back');
}

test('every screen loads with no failed request or page error, axe clean', async ({ page }) => {
  const bad = watch(page), issues = [];
  await walk(page, async name => { if (!name.includes('full')) issues.push(...await axe(page, name)); });
  expect(bad, 'failed requests and page errors').toEqual([]);
  expect(issues).toEqual([]);
});

test.describe('the 390×844 walk for the review', () => {
  test.use({ deviceScaleFactor: 2 });
  test('screens at deviceScaleFactor 2', async ({ page }, info) => {
    test.skip(info.project.name !== 'w390' || !process.env.RELEASE_SHOTS, 'the capture runs at 390 with RELEASE_SHOTS set');
    const dir = process.env.RELEASE_SHOTS; mkdirSync(dir, { recursive: true });
    const bad = watch(page);
    await walk(page, async (name, opts = {}) => { await page.waitForTimeout(600); await page.screenshot({ path: `${dir}/${name}.jpg`, type: 'jpeg', quality: 82, ...opts }); });
    expect(bad).toEqual([]);
  });
});
