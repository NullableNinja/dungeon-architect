// K1, M1 robustness (H1's readShift / readProfile in the shell): a save that can't be read back opens prep with a
// one-line note and is cleared, never a blank page or a crash; a damaged profile keeps what is sound.
import { expect, test } from '@playwright/test';

const KEY = 'da:shift:1', PROFILE = 'da:shift:profile:1';

// (A newer build's save is kept and opens read-only instead: the lead's ruling of 2 January, in newer.shift.mjs.)
for (const [why, text] of [['corrupt', '{not json'], ['gone board', JSON.stringify({ v: 1, boardId: 'gone' })]]) {
  test(`a ${why} save opens prep with a note, clears it, and the next shift starts clean`, async ({ page }) => {
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto('./');
    await page.evaluate(([k, p, t]) => { localStorage.clear(); localStorage.setItem('da:shift:mode:1', 'defense'); localStorage.setItem(k, t); localStorage.setItem(p, JSON.stringify({ v: 1, gold: 40, ore: 2, xp: { goblin_grunt: 30, slime_intern: 'x' }, settled: [], clears: 0 })); }, [KEY, PROFILE, text]);
    await page.reload();
    await expect(page.locator('[data-screen="prep"]')).toBeVisible();
    await expect(page.locator('[data-resume-note]')).toHaveText("Couldn't resume your last shift, so this one starts fresh.");
    await expect(page.locator('[data-screen="prep"]')).toContainText('40 Gold banked');
    await expect.poll(() => page.evaluate(k => localStorage.getItem(k), KEY)).toBeNull();
    await page.locator('[data-start]').tap();
    await expect(page.locator('main[data-phase="ready"]')).toBeVisible();
    await page.reload(); // the new shift resumes, with no note
    await expect(page.locator('main[data-phase="ready"]')).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('a newer version shift save is kept: Defense opens read-only and the save stays as it was', async ({ page }) => {
  const future = JSON.stringify({ v: 99 });
  await page.goto('./');
  await page.evaluate(([k, t]) => { localStorage.clear(); localStorage.setItem('da:shift:mode:1', 'defense'); localStorage.setItem(k, t); }, [KEY, future]);
  await page.reload();
  await expect(page.locator('[data-newer-save]')).toHaveText('This save is from a newer version of the game. Update to keep playing.');
  await expect(page.locator('[data-screen="prep"]')).toHaveCount(0);
  expect(await page.evaluate(k => localStorage.getItem(k), KEY)).toBe(future);
});
