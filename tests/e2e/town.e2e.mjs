// Home is the Town (Package B §2, Package D §5): on a phone the street drags with the finger (transform only), a drag
// never opens a building, a tap does, the arrow keys walk it, the directory walks to any building, Back returns to the
// same building, and the town fills in as departments open. The frame-time probe with CPU throttling is
// tests/e2e/town-perf-probe.mjs (a measurement, not a pass/fail gate).
import { readFileSync } from 'node:fs';
import { barItem, button, checkScreen, dismissAway, dismissTip, expect, mainNav, roomTitle, SAVE_KEY, selectRoom, test } from './session.mjs';

const save = name => readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');
/**
 * First-time explainers (Gear's Forge page, the Supervisor) are read and closed, as a player would. `title` names the one
 * this step is due to show: it opens a frame after its screen (v1.0 QA V1-04), later on a loaded machine, so wait for it
 * before tapping on (a busy run tapped the bar under it).
 */
async function gotIt(page, title) {
  if (title) await page.getByRole('dialog', { name: title }).waitFor({ timeout: 5_000 }).catch(() => {});
  for (let i = 0; i < 4 && await button(page, /^got it$/i).first().isVisible().catch(() => false); i++) { await button(page, /^got it$/i).first().tap(); await page.waitForTimeout(150); }
}
const streetX = page => page.locator('.tw-street').evaluate(el => new DOMMatrix(getComputedStyle(el).transform).m41);

test('the Town: drag, tap, keys, directory and Back on the 8-hour save', async ({ app }, info) => {
  const { page } = app;
  await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('t')) { sessionStorage.setItem('t', '1'); localStorage.setItem(key, raw); } }, { key: SAVE_KEY, raw: save('8h') });
  await page.goto('./');
  await expect(mainNav(page)).toBeVisible();
  await dismissAway(page);
  await dismissTip(page);
  // The 8-hour save was closed on a raid statement, so it opens on Dungeons where the statement is read.
  await expect(roomTitle(page)).toHaveText('Dungeons');
  await button(page, /^back to the dungeon$/i).tap();
  await gotIt(page, 'Appoint a supervisor');
  await selectRoom(page, 'Town');
  await expect(roomTitle(page)).toHaveText('Town');
  await expect(page.getByRole('region', { name: 'Town' })).toBeVisible();
  await expect(page.locator('.tw-b')).toHaveCount(14);
  await checkScreen(app, info, 'town-8h');

  // A drag moves the street (a transform, no layout) and does not open the building it started on.
  const view = page.locator('.tw-view');
  const box = await view.boundingBox();
  const before = await streetX(page);
  const y = box.y + box.height * 0.55;
  await page.mouse.move(box.x + box.width * 0.8, y);
  await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(box.x + box.width * (0.8 - i * 0.07), y, { steps: 2 });
  await page.mouse.up();
  await expect(roomTitle(page)).toHaveText('Town'); // the drag opened nothing
  await expect.poll(() => streetX(page)).toBeLessThan(before - 100);
  expect(await page.locator('.tw-street').evaluate(el => getComputedStyle(el).transform)).toMatch(/^matrix/);

  // The arrow keys walk the street one building at a time; focus follows.
  const current = () => page.evaluate(() => document.activeElement?.getAttribute('data-b'));
  await page.locator('.tw-b[tabindex="0"]').focus();
  const start = await current();
  await page.keyboard.press('Home');
  await expect.poll(current).toBe('elevator');
  await page.keyboard.press('ArrowRight');
  await expect.poll(current).toBe('tavern');
  expect(start).toBeTruthy();

  // The directory walks to any building; Go in opens it; Back returns to the Town on the same building.
  await page.locator('.tw-district').tap();
  const dir = page.getByRole('dialog', { name: 'Town directory' });
  await expect(dir).toBeVisible();
  await dir.locator('[data-go="forge"]').tap();
  await expect(dir).toBeHidden();
  await expect(page.locator('.tw-ticket b')).toHaveText('Forge');
  await page.locator('.tw-ticket').getByRole('button', { name: /^Go in/ }).tap();
  await expect(roomTitle(page)).toHaveText('Gear');
  await expect(page.getByRole('tab', { name: 'Forge' })).toHaveAttribute('aria-selected', 'true');
  await expect(button(page, 'Back to Town')).toBeVisible();
  await gotIt(page, 'New jobs at the Forge');
  await dismissTip(page);
  await page.goBack(); // the phone's Back: Gear goes back to where it was opened
  await expect(roomTitle(page)).toHaveText('Town');
  await expect(page.locator('.tw-ticket b')).toHaveText('Forge');

  // A tap on a facade opens its screen (the Tavern), and its title bar goes back to the Town.
  await page.locator('.tw-district').tap();
  await page.getByRole('dialog', { name: 'Town directory' }).locator('[data-go="tavern"]').tap();
  await page.locator('.tw-b[data-b="tavern"]').tap();
  await expect(roomTitle(page)).toHaveText('Tavern');
  await gotIt(page);
  await checkScreen(app, info, 'town-tavern');
  await button(page, 'Back to Town').tap();
  await expect(roomTitle(page)).toHaveText('Town');
});

test('the Town fills in: a fresh company sees lots that say when they open', async ({ app }, info) => {
  const { page } = app;
  await page.goto('./');
  await expect(mainNav(page)).toBeVisible();
  await dismissAway(page);
  await dismissTip(page);
  await expect(barItem(page, 'Town')).toHaveAttribute('aria-current', 'page'); // a new company's home is the Town
  await expect(roomTitle(page)).toHaveText('Town');
  await expect(page.locator('.tw-b.is-locked')).not.toHaveCount(0);
  await expect(page.locator('.tw-b[data-b="forge"]')).toHaveAttribute('aria-label', 'Forge: Opens after Dungeon 1');
  await expect(page.locator('.tw-b[data-b="tavern"]')).toHaveAttribute('aria-label', /^Tavern, Recruiting Office\. Free hire\. .+\. Free$/);
  await checkScreen(app, info, 'town-fresh');
  // Hiring is at the Tavern and stays one tap from Crew.
  await barItem(page, 'Crew').tap();
  await page.locator('[data-crew-hire]').tap();
  await expect(roomTitle(page)).toHaveText('Tavern');
  await expect(barItem(page, 'Crew')).toHaveAttribute('aria-current', 'true');
});
