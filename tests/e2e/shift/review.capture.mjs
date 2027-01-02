// K1, M8: the 390×844 review screenshots at deviceScaleFactor 2 (the lead's list for Tommy's review), one JPEG each in
// REVIEW_SHOTS. Run with review.config.mjs against a preview of the build under review. Staging, test-only: the trip is
// dropped before the Guild (L-18), a two-hour absence is set for welcome-back, a Regions district is opened with the
// Revenue for it, the Guild's clock is fast-forwarded to the return, and a first Defense clear is recorded for the later
// town when the run's own shift was lost (shift seeds vary).
import { expect, test } from '@playwright/test';
const OUT = process.env.REVIEW_SHOTS;
const shot = async (page, name, full = false, settle = 700) => { await page.waitForTimeout(settle); await page.screenshot({ path: `${OUT}/${name}.jpg`, type: 'jpeg', quality: 82, fullPage: full }); };
const SEEN = JSON.stringify(['defense', 'expedition', 'enterprise', 'guild']);
const fresh = async page => { await page.goto('./'); await page.evaluate(s => { localStorage.clear(); localStorage.setItem('da:intro:1', s); }, SEEN); await page.reload(); };
const mode = async (page, m) => { await page.evaluate(x => localStorage.setItem('da:shift:mode:1', x), m); await page.reload(); };
const town = async page => { await page.evaluate(() => localStorage.removeItem('da:shift:mode:1')); await page.reload(); await expect(page.locator('[data-screen="world"]')).toBeVisible(); };
const errors = page => { const e = []; page.on('pageerror', x => e.push(x.message)); return e; };

test('map, Defense, Expedition, District, roster, journal, welcome-back', async ({ page }) => {
  const errs = errors(page);
  await fresh(page); await expect(page.locator('[data-screen="world"]')).toBeVisible();
  await shot(page, '01-map-new-town');
  // Defense: mid-lap after a few rolls, then the report on Auto at 4×.
  await mode(page, 'defense'); await page.locator('[data-start]').tap();
  const phase = () => page.locator('main[data-phase]').getAttribute('data-phase').catch(() => null);
  const answer = async () => {
    const p = await phase();
    if (p === 'fork') await page.locator('[data-choice="0"]').tap().catch(() => {});
    if (p === 'offer') await page.locator('.sh-slot .sh-card').first().tap().catch(() => {});
    if (p === 'battle') { const skip = page.locator('[data-skip]'); if (await skip.isVisible().catch(() => false)) await skip.tap().catch(() => {}); }
    const cont = page.getByRole('button', { name: /continue/i }); if (await cont.count()) await cont.first().tap().catch(() => {});
  };
  for (let rolls = 0; rolls < 4;) {
    if (await phase() === 'ready') { await page.locator('[data-roll]').tap(); rolls++; }
    await answer(); await page.waitForTimeout(700);
  }
  for (let i = 0; i < 30 && await phase() !== 'ready'; i++) { await answer(); await page.waitForTimeout(500); }
  await shot(page, '02-defense-board-mid-lap');
  await page.locator('[data-speed]').tap(); await page.locator('[data-speed]').tap(); await page.locator('[data-auto]').tap();
  for (let i = 0; i < 900 && !(await page.locator('[data-report]').count()); i++) { await answer(); await page.waitForTimeout(200); }
  await expect(page.locator('[data-report]')).toBeVisible();
  await shot(page, '03-defense-report');
  // Expedition: prep and the road.
  await mode(page, 'expedition'); await expect(page.locator('[data-screen="expedition-prep"]')).toBeVisible();
  await shot(page, '04-expedition-prep');
  await page.locator('[data-set-out]').tap(); await page.locator('[data-roll]').tap(); await page.waitForTimeout(3500);
  for (let i = 0; i < 20 && await phase() !== 'ready'; i++) { await answer(); await page.waitForTimeout(500); }
  await shot(page, '05-expedition-road');
  await page.evaluate(() => localStorage.removeItem('da:expedition:1')); // L-18: free the traveler for the Guild shots
  // The District, then a Regions quote (a district open, with the Revenue for it, edited while closed).
  await mode(page, 'enterprise'); await expect(page.locator('main[data-mode="enterprise"]')).toBeVisible();
  const run = page.locator('[data-run]').first(); if (await run.count()) { await run.tap().catch(() => {}); await page.waitForTimeout(2500); }
  await shot(page, '06-district');
  await town(page);
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('da:enterprise:1')); s.econ.regions = { open: ['r2'], acquired: [] }; s.econ.cash = Math.max(s.econ.cash, 6e13); localStorage.setItem('da:enterprise:1', JSON.stringify(s)); });
  await mode(page, 'enterprise'); await page.locator('[data-en-tab="regions"]').tap();
  await page.locator('[data-district="r2"] button').tap(); await page.locator('[data-choice]').first().tap().catch(() => {});
  await shot(page, '07-regions-quote-sheet');
  // The roster: Hire and the Blacksmith.
  await mode(page, 'roster'); await page.locator('[data-tab-btn="hire"]').tap(); await shot(page, '11-roster-hire');
  await page.locator('[data-tab-btn="smith"]').tap(); await shot(page, '12-blacksmith');
  // The journal, a later town, and welcome-back after two hours away.
  await town(page);
  await page.locator('[data-journal-open]').tap(); await expect(page.locator('[data-journal]')).toBeVisible();
  await shot(page, '13-journal');
  await page.keyboard.press('Escape');
  await page.context().addInitScript(() => {
    if (sessionStorage.getItem('away-set')) return; sessionStorage.setItem('away-set', '1');
    try { const w = JSON.parse(localStorage.getItem('da:world:1') || '{"v":1,"seen":[]}'); w.presence = { left: Date.now() - 2 * 3600_000, welcomed: null }; localStorage.setItem('da:world:1', JSON.stringify(w)); } catch { /* none */ }
  });
  await page.reload(); await expect(page.locator('[data-screen="world"]')).toBeVisible();
  await shot(page, '14-map-welcome-back');
  const close = page.getByRole('button', { name: /close/i }); if (await close.count()) await close.first().tap();
  // The later town: a first Defense clear opens the Guild Hall (staged when this run's shift was lost; seeds vary).
  await page.evaluate(() => { const p = JSON.parse(localStorage.getItem('da:shift:profile:1')); if (p && !p.clears) { p.clears = 1; p.threat = Math.max(1, p.threat || 0); localStorage.setItem('da:shift:profile:1', JSON.stringify(p)); } });
  await page.reload(); await expect(page.locator('[data-screen="world"]')).toBeVisible();
  await page.locator('.wm [data-mode="guild"]').scrollIntoViewIfNeeded(); await shot(page, '15-map-later-town'); // the Guild Hall and the District, open
  expect(errs).toEqual([]);
});

test('the Guild: formation, away, the return', async ({ page }) => {
  const errs = errors(page);
  await page.clock.install();
  await fresh(page); await mode(page, 'guild');
  await expect(page.locator('main[data-mode="guild"]')).toHaveAttribute('data-guild', 'home');
  await page.locator('[data-dest="mushroom_grotto"]').tap();
  await shot(page, '08-guild-formation');
  await page.locator('[data-send]').tap();
  await expect(page.locator('main[data-mode="guild"]')).toHaveAttribute('data-guild', 'away');
  await page.clock.fastForward('03:30'); await page.waitForTimeout(500);
  await shot(page, '09-guild-away');
  await page.clock.fastForward('12:00');
  await expect(page.locator('main[data-mode="guild"]')).toHaveAttribute('data-guild', 'back', { timeout: 20_000 });
  await shot(page, '10-guild-return', false, 2500); // after the card's reveal
  expect(errs).toEqual([]);
});
