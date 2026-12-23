// v1.0 W5 (docs/47_ACCESSIBILITY.md), C9: axe-core in the real browser on every room, the main drawers and the raid, at
// the phone sizes; no text under 12 px; dialog focus (take, trap, return); the live region; the readable-text setting.
// Runs with the phone smoke (playwright.config.mjs). The measuring helpers are shared with the manual a11y-probe.mjs.
import { readFileSync } from 'node:fs';
import { runAxe, tinyText } from './a11y-probe.mjs';
import { barItem, button, defendButton, dismissAway, dismissTip, expect, mainNav, SAVE_KEY, selectRoom, test } from './session.mjs';

const save = name => readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');
const serious = violations => violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => `${v.id} (${v.nodes}): ${v.sample.join(' | ')}`);

async function closeExplainers(page) {
  const okay = button(page, /^got it$/i);
  await dismissTip(page);
  for (let i = 0; i < 6 && await okay.first().isVisible().catch(() => false); i++) { await okay.first().tap(); await dismissTip(page); }
}

async function checkHere(page, where) {
  expect(serious(await runAxe(page)), `${where}: axe serious/critical`).toEqual([]);
  expect(await page.evaluate(tinyText), `${where}: text under 12 px`).toEqual([]);
}

test('every room and the main drawers pass axe (0 serious) with no text under 12 px, on the 20-hour save', async ({ app }, info) => {
  const { page } = app;
  await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('a11y')) { sessionStorage.setItem('a11y', '1'); localStorage.setItem(key, raw); } }, { key: SAVE_KEY, raw: save('20h') });
  await page.goto('./');
  await expect(mainNav(page)).toBeVisible();
  const away = page.getByRole('dialog', { name: 'While you were away' });
  if (await away.isVisible().catch(() => false)) await checkHere(page, 'away sheet');
  await dismissAway(page);
  await closeExplainers(page);
  for (const room of ['Dungeons', 'Crew', 'Gear', 'Hire', 'HQ', 'Company']) {
    await selectRoom(page, room);
    await closeExplainers(page);
    await checkHere(page, `${info.project.name} ${room}`);
  }
  // Drawers: Settings, the Handbook, Everything, a Personnel file, the board legend.
  await page.getByRole('button', { name: 'Settings' }).tap();
  await checkHere(page, 'Settings');
  await button(page, 'Done').tap();
  await selectRoom(page, 'HQ');
  await page.locator('.v10-hq [data-hq="everything"]').tap();
  await checkHere(page, 'Everything, A to Z');
  await page.keyboard.press('Escape');
  await selectRoom(page, 'Crew');
  await closeExplainers(page);
  await page.locator('.v4-monster-list').getByRole('button').first().tap();
  await expect(page.getByRole('dialog', { name: 'Personnel file' })).toBeVisible();
  await checkHere(page, 'Personnel file');
  await page.keyboard.press('Escape');
  await page.locator('.v10-room .v10-room-help').tap();
  await expect(page.getByRole('dialog', { name: 'Employee Handbook' })).toBeVisible();
  await checkHere(page, 'Handbook');
  await page.keyboard.press('Escape');
});

test('the raid: axe on the Incident Report and the board, and the live region reads the landing', async ({ app }, info) => {
  const { page } = app;
  await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('a11y')) { sessionStorage.setItem('a11y', '1'); localStorage.setItem(key, raw); } }, { key: SAVE_KEY, raw: save('raid-roll') });
  await page.goto('./');
  const report = page.getByRole('dialog', { name: /^incident report/i });
  await expect(report).toBeVisible();
  await dismissAway(page); // this save comes back with supervisor income waiting: the away sheet opens over the report
  // R-033: the report takes focus and keeps Tab inside it.
  await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))).toBe(true);
  for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
  expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]')), 'Tab stays in the report').toBe(true);
  await checkHere(page, `${info.project.name} Incident Report`);
  await button(report, /^open the doors$/i).tap();
  await closeExplainers(page);
  await checkHere(page, `${info.project.name} raid board`);
  // The board legend shows the ring patterns as well as colours (R-056).
  await page.locator('.v8b-legend-btn').tap();
  const legend = page.getByRole('dialog', { name: 'Board legend' });
  await expect(legend).toBeVisible();
  await expect(legend).toContainText('dashed: loot');
  await checkHere(page, 'Board legend');
  await page.keyboard.press('Escape');
  // R-087: one polite live region; a roll is read once the token lands.
  const live = page.locator('#a11y-live');
  await expect(live).toHaveAttribute('aria-live', 'polite');
  const coach = page.getByRole('button', { name: /^skip$/i });
  if (await coach.first().isVisible().catch(() => false)) await coach.first().tap();
  await button(page, /^(?:boss! )?roll dice$/i).tap();
  await expect(live).toHaveText(/Rolled \d/, { timeout: 10_000 });
});

test('dialog focus is taken, trapped and returned (Settings), and the readable-text setting swaps the fonts', async ({ app }) => {
  const { page } = app;
  await page.goto('./');
  await expect(mainNav(page)).toBeVisible();
  await dismissAway(page);
  await dismissTip(page);
  const gear = page.getByRole('button', { name: 'Settings' });
  await gear.focus();
  await page.keyboard.press('Enter');
  const sheet = page.getByRole('dialog', { name: 'Settings' });
  await expect(sheet).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.activeElement?.closest('[role="dialog"]')?.getAttribute('aria-label'))).toBe('Settings');
  for (let i = 0; i < 40; i++) await page.keyboard.press('Tab');
  expect(await page.evaluate(() => document.activeElement?.closest('[role="dialog"]')?.getAttribute('aria-label')), 'Tab stays in Settings').toBe('Settings');
  // R-042: the readable font and the large size, saved in settings.
  const before = await page.evaluate(() => getComputedStyle(document.querySelector('.v10-dialog-title')).fontFamily);
  expect(before).toMatch(/Caveat Brush/);
  await sheet.getByRole('checkbox', { name: 'Readable text' }).check();
  await sheet.getByRole('radio', { name: 'Large' }).check();
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.querySelector('.v10-dialog-title')).fontFamily)).toMatch(/^Nunito/);
  expect(await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize))).toBe(18);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('dungeon-architect:v04:settings')))).toMatchObject({ font: 'readable', textSize: 'large' });
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute('aria-label'))).toBe('Settings');
  // Still usable at the large size: no sideways scrolling, the bar and Defend in view.
  expect(await page.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(defendButton(page)).toBeInViewport();
  await expect(barItem(page, 'Crew')).toBeInViewport();
});
