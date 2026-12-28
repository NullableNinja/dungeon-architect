// S2 (audit B02, the lead: "file it after one viewing"): on the 8 h save a lost raid's statement waits on the Dungeons
// page. Leaving it by the bar's Back files it (Dungeons then opens on the board, not the same statement again), and its
// own "Back to the dungeon" stays on the Dungeons page (not the Town) with the statement filed.
import { readFileSync } from 'node:fs';
import { SAVE_KEY, button, dismissAway, expect, readCompany, selectRoom, test } from './session.mjs';

const save = name => readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');
async function boot(page) {
  await page.addInitScript(([k, v]) => { if (sessionStorage.getItem('__st')) return; sessionStorage.setItem('__st', '1'); localStorage.clear(); localStorage.setItem(k, v); }, [SAVE_KEY, save('8h')]);
  await page.goto('./');
  await page.getByRole('dialog', { name: 'While you were away' }).waitFor({ timeout: 4000 }).catch(() => {});
  await dismissAway(page);
  expect((await readCompany(page)).lastOutcome, 'the save holds a statement').toBeTruthy();
  await selectRoom(page, 'Dungeons');
  await expect(button(page, /^back to the dungeon$/i)).toBeVisible();
}
const room = page => page.locator('.v10-room').getAttribute('data-room');

test('leaving a statement by the bar files it: Dungeons opens on the board next time', async ({ app: { page } }) => {
  await boot(page);
  await page.locator('nav.k-gobar .k-gobar-back').first().tap();
  await expect.poll(() => room(page)).toBe('town');
  await expect.poll(async () => !!(await readCompany(page)).lastOutcome, { message: 'the statement is filed' }).toBe(false);
  await selectRoom(page, 'Dungeons');
  await expect(page.locator('[data-board-first]')).toBeVisible({ timeout: 15_000 });
  await expect(button(page, /^back to the dungeon$/i)).toHaveCount(0);
});

test('"Back to the dungeon" stays on the Dungeons page and files the statement', async ({ app: { page } }) => {
  await boot(page);
  await button(page, /^back to the dungeon$/i).tap();
  await expect.poll(async () => !!(await readCompany(page)).lastOutcome).toBe(false);
  expect(await room(page)).toBe('dungeons');
});
