// K1 (k1-069): Everything, A to Z on an early save, where many rooms are still locked (more of them with building
// levels on). The locked rows' text passes contrast (axe color-contrast, AA 4.5:1) inside the Directory drawer.
import { readFileSync } from 'node:fs';
import { runAxe } from './a11y-probe.mjs';
import { dismissAway, dismissTip, expect, mainNav, SAVE_KEY, selectRoom, test } from './session.mjs';

const save = name => readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');

test('the A to Z locked rows pass colour contrast on the half-hour save', async ({ app }) => {
  const { page } = app;
  await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('k1ix')) { sessionStorage.setItem('k1ix', '1'); localStorage.setItem(key, raw); } }, { key: SAVE_KEY, raw: save('0.5h') });
  await page.goto('./');
  await expect(mainNav(page)).toBeVisible();
  await dismissAway(page);
  await dismissTip(page);
  await selectRoom(page, 'HQ');
  await dismissTip(page);
  await page.locator('.v10-hq [data-hq="everything"]').tap();
  const sheet = page.getByRole('dialog', { name: 'Everything, A to Z' });
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('.v10-index-row.locked').first()).toBeAttached();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await page.waitForTimeout(400); // the drawer's open motion has finished
  // Bring every locked row into view in turn: content-visibility skips rows off screen.
  const rows = sheet.locator('.v10-index-row.locked');
  const bad = [];
  for (let i = 0; i < await rows.count(); i++) {
    await rows.nth(i).scrollIntoViewIfNeeded();
    const v = (await runAxe(page, { include: `.v10-index li:nth-child(${await rows.nth(i).evaluate(el => [...el.closest('ul').children].indexOf(el.closest('li')) + 1)})` })).filter(x => x.id === 'color-contrast');
    bad.push(...v.flatMap(x => x.sample));
  }
  expect(bad).toEqual([]);
});
