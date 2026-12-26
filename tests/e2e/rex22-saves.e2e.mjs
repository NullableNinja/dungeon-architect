// Rex's v0.22 stress pass, REX22-02 (change 20261225-claude-qa-fix-002): a save from a newer version of the game in
// storage says so (not "Not a Dungeon Architect save"), keeps the stored text untouched while the player plays on,
// and offers the usual options (update, restore a backup, or start a new company in Settings).
import { readFileSync } from 'node:fs';
import { SAVE_KEY, dismissAway, expect, mainNav, test } from './session.mjs';

const golden = JSON.parse(readFileSync(new URL('../fixtures/saves/3h.json', import.meta.url), 'utf8'));

test.describe('REX22-02: a newer save in storage', () => {
  for (const version of [3, '3']) {
    test(`version ${JSON.stringify(version)} reads as a newer version's save and is never overwritten`, async ({ page }) => {
      const raw = JSON.stringify({ ...golden, version });
      await page.addInitScript(({ key, raw }) => {
        if (sessionStorage.getItem('rex22-02')) return;
        sessionStorage.setItem('rex22-02', '1');
        localStorage.setItem(key, raw);
      }, { key: SAVE_KEY, raw });
      await page.goto('./');
      await dismissAway(page);
      const banner = page.getByRole('alert').filter({ hasText: /newer version of the game/ });
      await expect(banner).toBeVisible();
      await expect(banner).toContainText('It has not been changed');
      await expect(banner).toContainText(/restore a backup or start a new company in Settings/);
      await expect(page.getByText(/Not a Dungeon Architect save/)).toHaveCount(0);
      // Play on: tap around the bar, hide the page (a flush), reload. The stored text is the newer game's, byte for byte.
      for (const room of ['Dungeons', 'Crew', 'Town']) await mainNav(page).getByRole('button', { name: new RegExp(`^${room}`, 'i') }).tap().catch(() => {});
      await page.evaluate(() => { window.dispatchEvent(new Event('pagehide')); document.dispatchEvent(new Event('visibilitychange')); });
      expect(await page.evaluate(k => localStorage.getItem(k), SAVE_KEY)).toBe(raw);
      await page.reload();
      await expect(page.getByRole('alert').filter({ hasText: /newer version of the game/ })).toBeVisible();
      expect(await page.evaluate(k => localStorage.getItem(k), SAVE_KEY)).toBe(raw);
    });
  }
});
