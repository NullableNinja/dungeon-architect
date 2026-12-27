// S6 (lead-routed, 2026-12-27; Tommy couldn't find Replay): on a cleared dungeon's page Replay is the main action, a big
// button above the chips, and is there even with nobody posted. No chip sits off-screen: the row wraps. Runs on the
// phone (390×844), small (360×640) and small740 (360×740) projects.
import { readFileSync } from 'node:fs';
import { SAVE_KEY, button, dismissAway, dismissTip, expect, selectRoom, test } from './session.mjs';

const fixture = name => { const g = JSON.parse(readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8')); g.company.lastOutcome = null; return JSON.stringify(g); };
async function closeExplainers(page, wait = 0) {
  const okay = page.getByRole('button', { name: /^got it$/i });
  if (wait) await okay.first().waitFor({ timeout: wait }).catch(() => {});
  await dismissTip(page);
  for (let i = 0; i < 6 && await okay.first().isVisible().catch(() => false); i++) { await okay.first().tap(); await dismissTip(page); }
}
/** Open Dungeons on `save`, then step back `back` dungeons with ‹. */
async function openCleared(page, save, back) {
  await page.addInitScript(({ key, raw }) => { if (sessionStorage.getItem('rp-e2e')) return; sessionStorage.setItem('rp-e2e', '1'); localStorage.setItem(key, raw); }, { key: SAVE_KEY, raw: fixture(save) });
  await page.goto('./');
  await dismissAway(page);
  await closeExplainers(page);
  await selectRoom(page, 'Dungeons');
  await closeExplainers(page, 2_000);
  for (let i = 0; i < back; i++) { await button(page, 'Previous dungeon').tap(); await closeExplainers(page); }
}

test('a cleared, staffed dungeon leads with Replay above the chips, and every chip is on screen', async ({ app }) => {
  const { page } = app;
  await openCleared(page, '8h', 1); // the 8-hour save: Dungeon 5 is cleared and staffed, the frontier is 6
  const replay = page.locator('[data-replay]');
  await expect(replay).toBeVisible();
  await expect(replay).toHaveAttribute('data-replay', 'go');
  await expect(replay).toContainText(/gold a raid/);
  await expect(page.locator('[data-dchip="replay"]')).toHaveCount(0); // never a chip
  const vw = page.viewportSize().width;
  const rb = await replay.boundingBox(); const row = await page.locator('[data-dungeon-chips]').boundingBox();
  expect(rb.y + rb.height).toBeLessThanOrEqual(row.y + 1); // above the chip row
  for (const box of await page.locator('[data-dungeon-chips] > *').evaluateAll(els => els.map(e => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, w: r.width }; })))
    if (box.w > 0) { expect(box.l).toBeGreaterThanOrEqual(-1); expect(box.r).toBeLessThanOrEqual(vw + 1); }
});

test('with nobody posted, Replay is still there and opens the staffing tray', async ({ app }) => {
  const { page } = app;
  await openCleared(page, '20h', 1); // the 20-hour save: every cleared dungeon below the frontier stands empty
  const replay = page.locator('[data-replay="crew"]');
  await expect(replay).toBeVisible();
  await expect(replay).toContainText('Replay · post a crew first');
  await replay.tap();
  await expect(page.locator('.df-tray')).toBeVisible();
});
