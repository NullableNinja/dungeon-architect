import { button, defendButton, dismissAway, dismissTip, expect, mainNav, PREVIEW, readCompany, test, tapDefend } from './session.mjs';

/**
 * v1.0 W8 (docs/46_PLATFORM.md, C11): the built game installs its service worker, then opens and plays with the
 * network gone. A player's first visit installs the worker; the art is fetched in the background ("warm"). The test
 * asks for the warm at once instead of waiting the in-game 12 seconds, then goes offline, reloads and plays.
 */
const swStatus = page => page.evaluate(() => new Promise(resolve => {
  const sw = navigator.serviceWorker.controller;
  if (!sw) { resolve(null); return; }
  const channel = new MessageChannel();
  channel.port1.onmessage = e => resolve(e.data);
  sw.postMessage({ type: 'STATUS' }, [channel.port2]);
}));

test('the game opens and plays offline after one online visit, and the save persists', async ({ app, context }) => {
  // H1 (20261226-claude-h1-007): the preview build registers no service worker, by design (src/previewIsolation.ts).
  test.skip(PREVIEW, 'The preview build (VITE_PREVIEW=1) registers no service worker by design (src/previewIsolation.ts); offline play is checked on the normal build.');
  test.setTimeout(420_000); // a cold CDN right after a deploy can take minutes to serve all 29 MB of art
  const { page } = app;
  await page.goto('./');
  await expect(mainNav(page)).toBeVisible();
  // The worker registers a few seconds after load, precaches the shell and takes control of the page.
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 30_000 });
  await page.evaluate(() => navigator.serviceWorker.controller.postMessage({ type: 'WARM_ART' }));
  await expect.poll(async () => { const s = await swStatus(page); return s && s.artTotal > 0 && s.artCached === s.artTotal; }, { timeout: 300_000, intervals: [1000] }).toBe(true);
  const before = await swStatus(page);
  expect(before.version).toMatch(/^[0-9a-f]{12}$/);

  await context.setOffline(true);
  await page.reload();
  await expect(mainNav(page)).toBeVisible();
  await dismissAway(page);
  const defend = defendButton(page);
  await expect(defend).toBeVisible();
  await expect(defend).not.toHaveAttribute('aria-disabled', 'true');
  await dismissTip(page);
  await tapDefend(page); // the bar's Defend; under the GO bar (v0.34) GO on the Dungeons page
  // A fresh company's first raid opens with the incident report; opening the doors starts the raid.
  const report = page.getByRole('dialog', { name: /^incident report/i });
  await expect(report).toBeVisible();
  await button(report, /^open the doors$/i).tap();
  await expect.poll(async () => (await readCompany(page))?.raid?.seed ?? null).not.toBeNull();
  const raid = (await readCompany(page)).raid.seed;

  // Still offline: reload again; the raid in progress was saved and resumes.
  await page.reload();
  await expect.poll(async () => (await readCompany(page))?.raid?.seed ?? null).toBe(raid);
  await expect(page.getByRole('button', { name: /^‹\s*Dungeons$/i }).or(mainNav(page)).first()).toBeVisible();

  // Back online: the same build is still current, so no update toast.
  await context.setOffline(false);
  await page.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r?.update()));
  await page.waitForTimeout(1000);
  await expect(page.locator('[data-update-toast]')).toHaveCount(0);
  expect((await swStatus(page)).version).toBe(before.version);
});
