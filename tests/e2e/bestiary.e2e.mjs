// E4 (docs/75): the Bestiary through its Town place (S7's street), in the real browser at the phone sizes.
// The entry backfills the slice from the save, the home shows the ready pages, a wing opens, a tile opens E4b's
// file, Claim all claims through the ceremony, and every surface passes axe (0 serious), no text under 12 px and no
// visible control under 44 px. Runs with the phone smoke (playwright.config.mjs).
import { readFileSync } from 'node:fs';
import { runAxe, tinyText } from './a11y-probe.mjs';
import { dismissAway, dismissTip, enterBuilding, expect, mainNav, PREVIEW, readCompany, SAVE_KEY, selectRoom, test } from './session.mjs';

const save = name => readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');
const serious = violations => violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => `${v.id} (${v.nodes}): ${v.sample.join(' | ')}`);
const small = () => [...document.querySelectorAll('[data-room="bestiary"] button, .bd-file-sheet button, .bd-ceremony button')]
  .filter(el => el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && !el.closest('[inert], [aria-hidden="true"]'))
  .map(el => ({ el, r: el.getBoundingClientRect() })).filter(({ r }) => r.width > 0 && (r.width < 43.5 || r.height < 43.5))
  .map(({ el, r }) => `${(el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 30)} ${Math.round(r.width)}×${Math.round(r.height)}`);

async function check(page, where) {
  await page.waitForFunction(() => document.getAnimations().every(a => a.playState !== 'running'));
  expect(serious(await runAxe(page)), `${where}: axe serious/critical`).toEqual([]);
  expect(await page.evaluate(tinyText), `${where}: text under 12 px`).toEqual([]);
  expect(await page.evaluate(small), `${where}: controls under 44 px`).toEqual([]);
}

async function openBestiary(page, name) {
  await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('bestiary-e2e')) { sessionStorage.setItem('bestiary-e2e', '1'); localStorage.setItem(key, raw); } }, { key: SAVE_KEY, raw: save(name) });
  await page.goto('./?features=bestiary');
  await expect(mainNav(page)).toBeVisible();
  await dismissAway(page);
  await dismissTip(page);
  // The real path (S7): the Bestiary is a place on the Town street. Walking there from the bar also leaves whatever
  // room the save opened on (the 20 h save opens on Dungeons with a raid result up, where the preview hub is hidden).
  await enterBuilding(page, 'bestiary', 'Bestiary');
  await expect(page.locator('[data-room="bestiary"]')).toBeVisible();
}

// H1 h1-019 (the lead): `?features=` works only in the preview build (and vitest), so the Bestiary's walk runs there; the
// live build is checked to ignore the URL instead (below).
if (PREVIEW) test('the Bestiary from its Town place, 20h save: home, a wing, a file, Claim all', async ({ app }) => {
  const { page } = app;
  await openBestiary(page, '20h');
  const room = page.locator('[data-room="bestiary"]');
  await expect(room.locator('.b-grid .b-card')).toHaveCount(5);
  await expect(room.locator('.b-foot')).toContainText('6 pages ready');
  await check(page, 'home');

  await room.locator('[aria-label^="Crew Files"]').tap();
  await expect(room.getByRole('tab')).toHaveCount(5);
  await room.getByRole('tab', { name: /^Mezz\./ }).tap();
  await expect(room.locator('[data-entry^="monster:"]')).toHaveCount(8);
  await check(page, 'Mezzanine');

  await room.locator('[data-entry="monster:kobold_trap_technician"]').tap();
  const file = page.locator('.bd-file[data-entry="monster:kobold_trap_technician"]');
  await expect(file).toBeVisible();
  await expect(file).toHaveAttribute('data-layer', '4');
  await check(page, 'Kobold file');
  await page.keyboard.press('Escape');
  await expect(file).toBeHidden();

  const before = (await readCompany(page)).gems;
  await room.getByRole('button', { name: /^Claim all/ }).tap();
  const cer = page.locator('.bd-ceremony');
  await expect(cer).toBeVisible();
  await expect(cer.getByLabel('85 gems')).toBeVisible();
  // Audit P-05: the room's Claim all is the one tap. The ceremony pays as it opens, then shows the stamp and a way out.
  await expect.poll(async () => (await readCompany(page)).gems).toBe(before + 85);
  await expect(cer.getByRole('status')).toHaveText('Claimed');
  await expect(cer.getByRole('button', { name: /^Claim/ })).toHaveCount(0);
  await expect(cer.getByRole('button', { name: 'Continue' })).toBeVisible();
  await check(page, 'Claim all ceremony');
  // Navigation case study Phase 3: one back pattern. No "Back to the Bestiary" buttons; the bar's ‹ Back closes the
  // ceremony, then steps from the wing to the Bestiary home, still inside the room.
  await expect(cer.getByRole('button', { name: 'Back to the Bestiary' })).toHaveCount(0);
  await expect(room.getByRole('button', { name: 'Back to the Bestiary' })).toHaveCount(0);
  await mainNav(page).locator('.k-gobar-back').tap();
  await expect(cer).toBeHidden();
  await expect(room).toBeVisible();
  if (await room.getByRole('tab').count()) await mainNav(page).locator('.k-gobar-back').tap();
  await expect(room.locator('.b-grid .b-card')).toHaveCount(5);
  expect((await readCompany(page)).gems, 'paid once').toBe(before + 85);
});

if (PREVIEW) test('a page claim never strands you: one tap pays, Continue closes the ceremony (audit P-05)', async ({ app }) => {
  const { page } = app;
  await openBestiary(page, '1h');
  const room = page.locator('[data-room="bestiary"]');
  const before = (await readCompany(page)).gems;
  await room.getByRole('button', { name: /^Claim all/ }).tap();
  const cer = page.locator('.bd-ceremony');
  await expect(cer.getByRole('status')).toHaveText('Claimed');
  await expect.poll(async () => (await readCompany(page)).gems).toBe(before + 10);
  await cer.getByRole('button', { name: 'Continue' }).tap();
  await expect(cer).toBeHidden();
  await expect(room).toBeVisible();
});

if (PREVIEW) test('a fresh company: the Bestiary opens with Day One at 3 of 6 and nothing to claim', async ({ app }) => {
  const { page } = app;
  await openBestiary(page, 'fresh');
  const room = page.locator('[data-room="bestiary"]');
  await expect(room.locator('.b-foot')).toContainText('3/6');
  await expect(room.getByRole('button', { name: /^Claim all/ })).toHaveCount(0);
  await check(page, 'fresh home');
});

if (!PREVIEW) test('the live build ignores ?features=: no Bestiary place on the street, Case Files stays', async ({ app }) => {
  const { page } = app;
  await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('bestiary-e2e')) { sessionStorage.setItem('bestiary-e2e', '1'); localStorage.setItem(key, raw); } }, { key: SAVE_KEY, raw: save('20h') });
  await page.goto('./?features=bestiary,store,endless,liveEvents');
  await expect(mainNav(page)).toBeVisible();
  await dismissAway(page);
  await dismissTip(page);
  await selectRoom(page, 'Town');
  await page.locator('.tw-district').tap();
  const directory = page.getByRole('dialog', { name: 'Town directory' });
  await expect(directory).toBeVisible();
  await expect(directory.locator('[data-go]').first()).toBeVisible();
  for (const id of ['bestiary', 'store', 'endless', 'events']) await expect(directory.locator(`[data-go="${id}"]`), `${id} stays hidden`).toHaveCount(0);
});
