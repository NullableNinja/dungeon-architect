// Package A 06 (docs/proposals/pkg-A §06): the one-screen Quarterly Statement, a win and a loss, at both phone sizes.
// The sheet and its dock fit the room without scrolling; Details and Get stronger open as sheets; Next raid starts the
// raid in one tap. axe (serious/critical) and the 12 px text floor are checked on each statement.
import { readFileSync } from 'node:fs';
import { runAxe, tinyText } from './a11y-probe.mjs';
import { button, checkScreen, dismissAway, dismissTip, expect, readCompany, SAVE_KEY, test, backToWhereItWas } from './session.mjs';

const save = name => readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');
const serious = violations => violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => `${v.id} (${v.nodes}): ${v.sample.join(' | ')}`);

async function seed(page, raw) {
  const env = JSON.parse(raw);
  env.company.lastActive = Date.now(); for (const d of env.company.dungeons) d.lastClaim = Date.now(); // no away sheet over the statement
  await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('pkga')) { sessionStorage.setItem('pkga', '1'); localStorage.setItem(key, raw); } }, { key: SAVE_KEY, raw: JSON.stringify(env) });
  await page.goto('./');
  await dismissAway(page);
  await dismissTip(page);
  await backToWhereItWas(page); // GO bar (K1): the game opens to the Town; GO resumes the raid, Dungeons shows the statement
}
async function closeExplainers(page) {
  const okay = button(page, /^got it$/i);
  for (let i = 0; i < 6 && await okay.first().isVisible().catch(() => false); i++) { await okay.first().tap(); await dismissTip(page); }
}
/** The statement's sheet and dock are inside the viewport and the room does not scroll. */
async function fitsOneScreen(page) {
  return page.evaluate(() => {
    const room = document.querySelector('.v4-content'); const dock = document.querySelector('.pa-dock'); const sheet = document.querySelector('.pa-sheet');
    return { scrolls: room.scrollHeight - room.clientHeight, dockBottom: dock.getBoundingClientRect().bottom, roomBottom: room.getBoundingClientRect().bottom, sheetTop: sheet.getBoundingClientRect().top };
  });
}

test('06: a win statement fits one screen; Details opens as a sheet; Next raid starts the next raid', async ({ app }, info) => {
  const { page } = app;
  await seed(page, save('state-outcome'));
  // S5, the raid-won moment: a seasoned win is a banner above GO (no statement to dismiss); tapping it opens the statement
  const banner = page.locator('[data-win-banner]');
  await expect(banner).toBeVisible();
  await expect(banner).toContainText('Raid repelled');
  await expect(page.locator('.pa-outcome')).toHaveCount(0);
  const [b, go] = await Promise.all([banner.boundingBox(), page.locator('nav[data-gobar]:visible').first().boundingBox()]);
  if (go) expect(b.y + b.height, 'the banner sits above GO').toBeLessThanOrEqual(go.y + 1);
  await checkScreen(app, info, 's5-win-banner');
  await banner.tap();
  await expect(page.getByRole('heading', { name: 'Quarterly Statement' })).toBeVisible();
  await expect(page.locator('.pa-outcome.won')).toBeVisible();
  await expect(page.getByRole('img', { name: 'Approved' })).toBeVisible();
  await expect(page.locator('.pa-num')).toHaveCount(3);
  await expect(page.locator('.pa-prog')).toContainText('parties repelled');
  await closeExplainers(page);
  const fit = await fitsOneScreen(page);
  expect(fit.scrolls, 'the room does not scroll').toBeLessThanOrEqual(2);
  expect(fit.dockBottom, 'the dock is on screen').toBeLessThanOrEqual(fit.roomBottom + 1);
  expect(serious(await runAxe(page)), 'axe on the win statement').toEqual([]);
  expect(await page.evaluate(tinyText), 'text under 12 px').toEqual([]);
  await checkScreen(app, info, 'pkga-06-win');
  await button(page, /^details$/i).tap();
  const details = page.getByRole('dialog', { name: 'Statement details' });
  await expect(details).toBeVisible();
  await expect(details).toContainText('Raid pot, loot sack & hero purses');
  await page.keyboard.press('Escape');
  await expect(details).toBeHidden();
  const raids = (await readCompany(page)).counters.raids;
  await page.locator('.pa-dock .pa-next').tap();
  await expect.poll(async () => (await readCompany(page)).counters.raids).toBe(raids + 1);
});

test('06: a loss statement says why with one fix, and Get stronger opens as a sheet', async ({ app }, info) => {
  const { page } = app;
  const lost = JSON.parse(save('state-outcome'));
  lost.company.lastOutcome = { ...lost.company.lastOutcome, won: false, abandoned: false, cleared: false, newDungeon: null, gold: 40, stolenGold: 120 };
  await seed(page, JSON.stringify(lost));
  await expect(page.locator('.pa-outcome.lost')).toBeVisible();
  await expect(page.getByRole('img', { name: 'Written off' })).toBeVisible();
  await expect(page.locator('.pa-why')).toHaveCount(1);
  await expect(page.locator('.pa-why [data-loss-reason]')).toContainText('Why:');
  await closeExplainers(page);
  const fit = await fitsOneScreen(page);
  expect(fit.scrolls, 'the room does not scroll').toBeLessThanOrEqual(2);
  expect(serious(await runAxe(page)), 'axe on the loss statement').toEqual([]);
  expect(await page.evaluate(tinyText), 'text under 12 px').toEqual([]);
  await checkScreen(app, info, 'pkga-06-loss');
  await page.locator('[data-get-stronger]').tap();
  await expect(page.getByRole('dialog', { name: 'Get stronger' })).toBeVisible();
  await page.keyboard.press('Escape');
  await button(page, /^back to the dungeon$/i).tap();
  await expect(page.locator('.pa-outcome')).toHaveCount(0);
});
