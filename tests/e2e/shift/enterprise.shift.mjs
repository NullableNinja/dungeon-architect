// K1, M3 (docs/103 M3): the Enterprise shell on the isolated build, at 320, 390 and 430 px.
// S5's district over H1's engine: open from the picker, run and buy, the clock ticks, a reload resumes the company,
// away more than a minute welcomes back with what the supervisors earned, a bad save opens fresh with a note, and the
// screen passes axe (serious and critical). Only Revenue: nothing here touches another mode's save.
import { expect, test } from '@playwright/test';
import { AXE_SOURCE, AXE_TAGS } from '../a11y-probe.mjs';
import { coveredByControls } from './guard.mjs';

const KEY = 'da:enterprise:1';
const saved = page => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? 'null'), KEY);
const noSideScroll = page => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
/** Edit the save while the company is closed (the open district saves itself every 2 s and on page hide). */
async function editClosed(page, edit) {
  await page.locator('header [data-modes]').tap();
  await expect(page.locator('[data-screen="world"]')).toBeVisible();
  const out = await page.evaluate(([k, f]) => { const s = JSON.parse(localStorage.getItem(k)); const r = new Function('s', f)(s); localStorage.setItem(k, JSON.stringify(s)); return r; }, [KEY, edit]);
  await page.locator('.wm [data-mode="enterprise"]').tap();
  await expect(page.locator('main[data-mode="enterprise"]')).toBeVisible();
  return out;
}
async function open(page) {
  await page.goto('./');
  // A new town keeps this place locked (S7's world); open the mode directly, and its save opens the place on the map.
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('da:shift:mode:1', 'enterprise'); });
  await page.reload();
  await expect(page.locator('main[data-mode="enterprise"]')).toBeVisible();
}

test('run, buy, the clock ticks, a reload resumes the company; axe clean', async ({ page }, info) => {
  await open(page);
  expect(await noSideScroll(page), 'the district fits').toBe(true);
  const biz = page.locator('[data-biz]').first();
  await biz.locator('.en-facade').tap();
  await expect(page.locator('[data-announce]')).toHaveText('Batch started.');
  await expect.poll(async () => (await saved(page))?.econ.cash ?? 0, { timeout: 20_000 }).toBeGreaterThan(0);
  if (info.project.name === 'w390') await page.screenshot({ path: info.outputPath('en-1-district.png') });
  // The clock ticks: settled time moves on while the page is open.
  const t1 = (await saved(page)).lastSettled;
  await expect.poll(async () => (await saved(page)).lastSettled, { timeout: 6_000 }).toBeGreaterThan(t1);
  // Buy: the first affordable purchase, or the engine's reason on the status line.
  const buy = biz.locator('[data-buy]');
  if (await buy.isEnabled()) { await buy.tap(); await expect(page.locator('[data-announce]')).toHaveText(/^Bought /); }
  const before = await saved(page);
  await page.reload();
  await expect(page.locator('main[data-mode="enterprise"]')).toBeVisible();
  const after = await saved(page);
  expect(after.econ.ops).toBeTruthy();
  expect(after.econ.lifetime).toBeGreaterThanOrEqual(before.econ.lifetime);
  expect(Object.values(after.econ.ops).map(o => o.level)).toEqual(Object.values(before.econ.ops).map(o => o.level));
  await expect(page.locator('[data-welcome-back]')).toHaveCount(0); // a quick reload is not "away"
  // axe on the district.
  await page.addScriptTag({ content: AXE_SOURCE });
  const out = await page.evaluate(tags => window.axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] }), AXE_TAGS);
  expect(out.violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => `${v.id} ${v.nodes.map(n => n.target).join(' ')}`)).toEqual([]);
  expect(await page.locator('[aria-live], [role="status"]').count(), 'one live line (ticking numbers are not live)').toBe(1);
});

test('away more than a minute: Welcome back with what the supervisor earned, focus on its button', async ({ page }) => {
  await open(page);
  // A company with a supervisor on its first business (the save edited to afford one), then five minutes away.
  await editClosed(page, 's.econ.cash = 1e9;');
  const biz = page.locator('[data-biz]').first();
  if (await biz.locator('[data-buy]').isEnabled()) await biz.locator('[data-buy]').tap();
  await biz.locator('[data-super="hire"]').tap();
  await expect(biz.locator('[data-super="hired"]')).toBeVisible();
  await page.waitForTimeout(500);
  const cash = await editClosed(page, 's.lastSettled -= 5 * 60_000; return s.econ.cash;');
  const sheet = page.locator('[data-welcome-back]'); // S5's sheet: the total and who earned it
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('[data-away-total]')).toContainText('+');
  await expect(sheet.locator('[data-away]').first()).toBeVisible();
  await expect(page.locator('[data-away-ok]')).toBeFocused();
  expect((await saved(page)).econ.cash).toBeGreaterThan(cash); // already banked by the settle
  await page.keyboard.press('Enter');
  await expect(sheet).toHaveCount(0);
});

test('a save that cannot be read opens a fresh company with a note; Modes goes back and keeps it', async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('./');
  await page.evaluate(k => { localStorage.clear(); localStorage.setItem('da:shift:mode:1', 'enterprise'); localStorage.setItem(k, '{nope'); }, KEY);
  await page.reload();
  await expect(page.locator('[data-resume-note]')).toHaveText("Couldn't read your last company, so this one starts fresh.");
  await expect.poll(async () => (await saved(page))?.v).toBe(1);
  await page.locator('header [data-modes]').tap();
  await expect(page.locator('.wm [data-mode="enterprise"]')).toContainText(/business(es)? open/);
  expect(errors).toEqual([]);
});

test('the Regions tab: rivals on the ladder; an open district quotes and signs through the company save, once; axe; nothing covered', async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await open(page);
  await page.locator('[data-en-tab="regions"]').tap();
  await expect(page.locator('[data-screen="regions"]')).toBeVisible();
  await expect(page.locator('[data-district="r2"]')).toBeVisible();
  const issues = [];
  if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ content: AXE_SOURCE });
  const scan = async where => (await page.evaluate(tags => window.axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] }), AXE_TAGS))
    .violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => `${where}: ${v.id} ${v.nodes.slice(0, 3).map(n => n.target).join(' ')}`);
  issues.push(...await scan('regions'));
  expect(await coveredByControls(page)).toEqual([]);
  // A district the company can buy: open, with the Revenue for it (edited while the company is closed).
  await page.locator('[data-en-tab="district"]').tap();
  await editClosed(page, "s.econ.regions = { open: ['r2'], acquired: [] }; s.econ.cash = 1e15;");
  await page.locator('[data-en-tab="regions"]').tap();
  await page.locator('[data-district="r2"] button').tap();
  await page.locator('[data-choice]').first().tap();
  issues.push(...await scan('quote'));
  await page.locator('[data-sign]').tap();
  await expect.poll(async () => (await saved(page))?.econ.regions?.acquired).toEqual(['r2']);
  const cash = (await saved(page)).econ.cash;
  expect(cash).toBeLessThan(1e15);
  await expect(page.locator('[data-district="r2"]')).toHaveClass(/is-owned/);
  // S7's embedded screen says what it signed on the shell's one live line.
  await expect(page.locator('[data-announce]')).toContainText('Signed:');
  expect(await page.locator('[aria-live], [role="status"]').count(), 'one live line').toBe(1);
  expect(await page.locator('main').count(), 'one main').toBe(1);
  // A reload keeps the signing and pays nothing twice.
  await page.reload();
  expect((await saved(page)).econ.regions.acquired).toEqual(['r2']);
  expect(issues).toEqual([]);
  expect(errors).toEqual([]);
});
