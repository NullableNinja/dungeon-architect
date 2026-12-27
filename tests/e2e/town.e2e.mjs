// Home is the Town (Redesign v2, town-d): one place per screen. On a phone a swipe snaps one place at a time (native
// scroll-snap) and never opens a place; ‹ › step one place and carry the to-dos that way; the arrow keys walk; the
// Directory walks to any place; Go in opens it and Back returns to the same place; during Dungeon 1 closed places are
// hidden. The frame-time probe with CPU throttling is tests/e2e/town-perf-probe.mjs (a measurement, not a gate).
import { readFileSync } from 'node:fs';
import { barItem, button, checkScreen, dismissAway, dismissTip, expect, featureOn, GO_BAR, mainNav, roomTitle, SAVE_KEY, selectRoom, test } from './session.mjs';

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
const card = page => page.locator('.tw-ticket b');
/** A finger swipe across the street, right to left by `px` (raw touch events, so the browser scrolls and snaps natively). */
async function swipe(page, px) {
  const box = await page.locator('.tw-street').boundingBox();
  const cdp = await page.context().newCDPSession(page);
  const y = Math.round(box.y + box.height * 0.5); let x = Math.round(box.x + box.width * 0.8);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let i = 0; i < 12; i++) { x -= Math.round(px / 12); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] }); await page.waitForTimeout(16); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}

test('the Town: swipe, arrows, keys, Directory and Back on the 8-hour save', async ({ app }, info) => {
  const { page } = app;
  await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('t')) { sessionStorage.setItem('t', '1'); localStorage.setItem(key, raw); } }, { key: SAVE_KEY, raw: save('8h') });
  await page.goto('./');
  await expect(mainNav(page)).toBeVisible();
  await dismissAway(page);
  await dismissTip(page);
  // The 8-hour save was closed on a raid statement, so it opens on Dungeons where the statement is read. Under the GO bar
  // (K1, rule 1) the game opens to the Town; the statement waits on Dungeons.
  if (GO_BAR) { await expect(roomTitle(page)).toHaveText('Town'); await selectRoom(page, 'Dungeons'); }
  await expect(roomTitle(page)).toHaveText('Dungeons');
  await button(page, /^back to the dungeon$/i).tap();
  await gotIt(page, 'Appoint a supervisor');
  await selectRoom(page, 'Town');
  await expect(roomTitle(page)).toHaveText('Town');
  await expect(page.getByRole('region', { name: 'Town' })).toBeVisible();
  const slots = await page.locator('.tw-slot').count();
  expect(slots).toBeGreaterThan(5);
  await expect(page.locator('.tw-line')).toContainText(` of ${slots} · `);
  await checkScreen(app, info, 'town-8h');

  // The arrows step one place; the head and the card follow. Home goes to the first place.
  await page.locator('.tw-b[tabindex="0"]').focus();
  await page.keyboard.press('Home');
  await expect(card(page)).toHaveText('Dungeons');
  await expect(page.locator('.tw-line')).toHaveText(new RegExp(`^1 of ${slots} · `));
  await expect(page.locator('.k-arrow[data-dir="prev"]')).toHaveAttribute('aria-disabled', 'true');
  await page.locator('.k-arrow[data-dir="next"]').tap();
  await expect(card(page)).toHaveText('Tavern');
  await page.keyboard.press('ArrowRight');
  await expect(card(page)).toHaveText('Branch Offices');
  await page.locator('.k-arrow[data-dir="prev"]').tap();
  await expect(card(page)).toHaveText('Tavern');

  // A swipe snaps to the next place (the strip scrolls; nothing lays the scene out) and opens nothing.
  const at = () => page.locator('.tw-street').evaluate(el => el.scrollLeft);
  const before = await at();
  await swipe(page, 260);
  await expect(roomTitle(page)).toHaveText('Town'); // the swipe opened nothing
  await expect.poll(at).toBeGreaterThan(before + 100);
  await expect(card(page)).toHaveText('Branch Offices');
  const w = await page.locator('.tw-slot').first().evaluate(el => el.offsetWidth);
  await expect.poll(async () => Math.abs((await at()) % w)).toBeLessThan(3); // snapped on a place

  // The case study, Phase 1: a Directory row opens its place in one tap; Back returns to the Town on that place.
  await page.locator('.tw-district').tap();
  const dir = page.getByRole('dialog', { name: 'Town directory' });
  await expect(dir).toBeVisible();
  await dir.locator('[data-go="forge"]').tap();
  await expect(dir).toBeHidden();
  await expect(roomTitle(page)).toHaveText('Gear');
  await expect(page.getByRole('tab', { name: 'Forge' })).toHaveAttribute('aria-selected', 'true');
  await expect(button(page, 'Back to Town')).toBeVisible();
  await gotIt(page, 'New jobs at the Forge');
  await dismissTip(page);
  await page.goBack(); // the phone's Back: Gear goes back to where it was opened
  await expect(roomTitle(page)).toHaveText('Town');
  await expect(card(page)).toHaveText('Forge');

  // A tap on the place in the middle opens it (the Tavern), and its title bar goes back to the Town.
  await page.locator('.tw-district').tap();
  await page.getByRole('dialog', { name: 'Town directory' }).locator('[data-go="tavern"]').tap();
  await expect(roomTitle(page)).toHaveText('Tavern');
  await gotIt(page);
  await button(page, 'Back to Town').tap();
  await expect(roomTitle(page)).toHaveText('Town');
  await expect(card(page)).toHaveText('Tavern');
  await page.locator('.tw-b[data-b="tavern"]').tap();
  await expect(roomTitle(page)).toHaveText('Tavern');
  await checkScreen(app, info, 'town-tavern');
  await button(page, 'Back to Town').tap();
  await expect(roomTitle(page)).toHaveText('Town');

  // Tommy: the Town is the front door. Branch Offices (third on the street) opens its room (S5) straight from its row.
  await page.locator('.tw-district').tap();
  await page.getByRole('dialog', { name: 'Town directory' }).locator('[data-go="branches"]').tap();
  await expect(roomTitle(page)).toHaveText('Branch Offices');
});

test('the Town during Dungeon 1: only open places, the free hire first, nothing closed in the Directory', async ({ app }, info) => {
  const { page } = app;
  await page.goto('./');
  await expect(mainNav(page)).toBeVisible();
  await dismissAway(page);
  // E6 (docs/74): with the `intro` switch on (the preview build), a new company opens on the walkthrough's premise card,
  // and the Town opens on Dungeons alone until the Tavern's beat (b4). This spec is about the Town itself, so it skips the
  // tour (the fixture's handler or the card's own link), lets the save flush, and reloads: the street then opens as a
  // fresh visit to a company without the walkthrough would, on the free hire. Switch off: nothing changes.
  if (featureOn('intro')) {
    const premise = page.getByRole('dialog', { name: 'Welcome to middle management' });
    if (await premise.isVisible().catch(() => false)) {
      await premise.getByRole('button', { name: /skip the tour/ }).tap().catch(() => {});
      await page.getByRole('alertdialog').getByRole('button', { name: 'Skip tour' }).tap().catch(() => {});
    }
    await expect(premise).toBeHidden();
    await page.waitForTimeout(300);
    await page.evaluate(() => window.dispatchEvent(new Event('pagehide'))); // flush the coalesced save
    await page.reload();
    await expect(mainNav(page)).toBeVisible();
    await dismissAway(page);
  }
  await dismissTip(page);
  await expect(barItem(page, 'Town')).toHaveAttribute('aria-current', 'page'); // a new company's home is the Town
  await expect(roomTitle(page)).toHaveText('Town');
  await expect(card(page)).toHaveText('Tavern'); // it opens on the free hire
  await expect(page.locator('.tw-slot.is-lot')).toHaveCount(0);
  await expect(page.locator('.tw-b[data-b="forge"]')).toHaveCount(0);
  await expect(page.locator('.tw-b[data-b="tavern"]')).toHaveAttribute('aria-label', /^Tavern\. .+\. Free hire$/);
  await checkScreen(app, info, 'town-fresh');
  await page.locator('.tw-district').tap();
  const dir = page.getByRole('dialog', { name: 'Town directory' });
  await expect(dir.locator('[data-closed]')).toHaveCount(0);
  await expect(dir).toContainText('More places open as you clear dungeons');
  await page.keyboard.press('Escape');
  await expect(dir).toBeHidden();
  // Hiring is at the Tavern and stays one tap from Crew (under the GO bar Crew is a Town place; K1).
  if (GO_BAR) await selectRoom(page, 'Crew'); else await barItem(page, 'Crew').tap();
  await page.locator('[data-crew-hire]').tap();
  await expect(roomTitle(page)).toHaveText('Tavern');
  if (!GO_BAR) await expect(barItem(page, 'Crew')).toHaveAttribute('aria-current', 'true');
});
