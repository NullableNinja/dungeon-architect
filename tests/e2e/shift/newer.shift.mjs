// K1, the lead's newer-build ruling (H1's src/saves/guard.ts): a save from a newer build is never overwritten. The shell's
// one store skips writes to such a key, and a mode whose save (or the shared roster it banks into) is newer opens
// read-only with NEWER_SAVE_MESSAGE and a way back. Other modes play as usual.
import { expect, test } from '@playwright/test';
import { AXE_SOURCE, AXE_TAGS } from '../a11y-probe.mjs';

const MESSAGE = 'This save is from a newer version of the game. Update to keep playing.';
async function axe(page, where) {
  if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ content: AXE_SOURCE });
  const out = await page.evaluate(tags => window.axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] }), AXE_TAGS);
  return out.violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => `${where}: ${v.id} ${v.nodes.slice(0, 3).map(n => n.target).join(' ')}`);
}
const seed = (page, entries) => page.evaluate(e => {
  localStorage.clear();
  localStorage.setItem('da:intro:1', JSON.stringify(['defense', 'expedition', 'enterprise', 'guild']));
  for (const [k, v] of Object.entries(e)) localStorage.setItem(k, v);
}, entries);
const FUTURE = JSON.stringify({ v: 99, fromTheFuture: true });

test('a newer Guild save opens read-only, is never overwritten, and Town goes back', async ({ page }) => {
  await page.goto('./');
  await seed(page, { 'da:guild:1': FUTURE, 'da:shift:mode:1': 'guild' });
  await page.reload();
  await expect(page.locator('[data-screen="newer-save"] [data-newer-save]')).toHaveText(MESSAGE);
  await expect(page.locator('main[data-mode="guild"]')).toHaveCount(0);
  expect(await axe(page, 'newer save')).toEqual([]);
  await page.waitForTimeout(2500); // longer than the Guild's save clock
  expect(await page.evaluate(() => localStorage.getItem('da:guild:1'))).toBe(FUTURE);
  await page.locator('[data-modes]').tap();
  await expect(page.locator('[data-screen="world"]')).toBeVisible();
  await page.reload();
  expect(await page.evaluate(() => localStorage.getItem('da:guild:1'))).toBe(FUTURE);
});

test('a newer shared roster makes the modes that bank into it read-only; the District still plays', async ({ page }) => {
  await page.goto('./');
  await seed(page, { 'da:roster:1': FUTURE, 'da:shift:mode:1': 'defense' });
  await page.reload();
  await expect(page.locator('[data-newer-save]')).toHaveText(MESSAGE);
  await expect(page.locator('[data-screen="prep"]')).toHaveCount(0);
  await page.evaluate(() => localStorage.setItem('da:shift:mode:1', 'enterprise')); await page.reload();
  await expect(page.locator('main[data-mode="enterprise"]')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('da:roster:1'))).toBe(FUTURE);
});

test('the map keeps a newer world save as it is', async ({ page }) => {
  await page.goto('./');
  await seed(page, { 'da:world:1': FUTURE });
  await page.reload();
  await expect(page.locator('[data-screen="world"]')).toBeVisible();
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => localStorage.getItem('da:world:1'))).toBe(FUTURE);
});
