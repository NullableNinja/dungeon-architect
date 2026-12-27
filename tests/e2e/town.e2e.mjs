// Home is the Town hub (the navigation case study, Tommy 2026-12-27): the painted street at the top and six building
// cards under it. On a phone a swipe snaps one building at a time (native scroll-snap) and never opens one; ‹ › step
// one building and carry what waits that way; a card body opens its building in one tap and Back returns to the Town on
// that building; a card's action works on the card; the Directory lists the six and the places inside each; during
// Dungeon 1 closed buildings are hidden. The frame-time probe is tests/e2e/town-perf-probe.mjs (a measurement, not a gate).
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
const here = page => page.locator('.tw-slot.is-here .tw-b');
const body = (page, id) => page.locator(`.tw-card[data-hub="${id}"] .tw-card-body`);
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

test('the Town hub: cards, swipe, arrows, keys, Directory and Back on the 8-hour save', async ({ app }, info) => {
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
  // Six buildings in the fixed order, on the street and as cards; the street is about a third of the screen.
  const order = ['dungeons', 'mixer', 'tavern', 'blacksmith', 'headoffice', 'noticeboard'];
  await expect(page.locator('.tw-card')).toHaveCount(6);
  expect(await page.locator('.tw-card').evaluateAll(els => els.map(e => e.dataset.hub))).toEqual(order);
  expect(await page.locator('.tw-b').evaluateAll(els => els.map(e => e.dataset.b))).toEqual(order);
  const vh = page.viewportSize().height; const scene = await page.locator('.tw-scene').boundingBox();
  expect(scene.height / vh).toBeGreaterThan(0.22); expect(scene.height / vh).toBeLessThan(0.42);
  await checkScreen(app, info, 'town-8h');

  // The arrows step one building; Home goes to the first.
  await page.locator('.tw-b[tabindex="0"]').focus();
  await page.keyboard.press('Home');
  await expect(here(page)).toHaveAttribute('data-b', 'dungeons');
  await expect(page.locator('.k-arrow[data-dir="prev"]')).toHaveAttribute('aria-disabled', 'true');
  await page.locator('.k-arrow[data-dir="next"]').tap();
  await expect(here(page)).toHaveAttribute('data-b', 'mixer');
  await page.keyboard.press('ArrowRight');
  await expect(here(page)).toHaveAttribute('data-b', 'tavern');
  await page.locator('.k-arrow[data-dir="prev"]').tap();
  await expect(here(page)).toHaveAttribute('data-b', 'mixer');

  // A swipe snaps to the next building (the strip scrolls; nothing lays the scene out) and opens nothing.
  const at = () => page.locator('.tw-street').evaluate(el => el.scrollLeft);
  const before = await at();
  await swipe(page, 260);
  await expect(roomTitle(page)).toHaveText('Town'); // the swipe opened nothing
  await expect.poll(at).toBeGreaterThan(before + 100);
  await expect(here(page)).toHaveAttribute('data-b', 'tavern');
  const w = await page.locator('.tw-slot').first().evaluate(el => el.offsetWidth);
  await expect.poll(async () => Math.abs((await at()) % w)).toBeLessThan(3); // snapped on a building

  // A card body opens its building in one tap; Back returns to the Town on that building.
  await body(page, 'blacksmith').tap();
  await expect(roomTitle(page)).toHaveText('Blacksmith');
  await gotIt(page);
  await dismissTip(page);
  await page.goBack(); // the phone's Back: Gear goes back to where it was opened
  await expect(roomTitle(page)).toHaveText('Town');
  await expect(here(page)).toHaveAttribute('data-b', 'blacksmith');

  // The Directory: the six, and the places inside each open directly (Forge, inside the Blacksmith).
  await page.locator('.tw-district').tap();
  const dir = page.getByRole('dialog', { name: 'Town directory' });
  await expect(dir).toBeVisible();
  expect(await dir.locator('.tw-dir-row').evaluateAll(els => els.map(e => e.dataset.go))).toEqual(order);
  await dir.locator('[data-go="forge"]').tap();
  await expect(dir).toBeHidden();
  await expect(roomTitle(page)).toHaveText('Blacksmith');
  await expect(page.locator('#bs-forge')).toBeVisible(); // v1.0 S4: the Blacksmith page scrolls to its Forge section (no tabs)
  await expect(button(page, 'Back to Town')).toBeVisible();
  await gotIt(page, 'New jobs at the Forge');
  await dismissTip(page);
  await button(page, 'Back to Town').tap();
  await expect(roomTitle(page)).toHaveText('Town');

  // The Tavern's card opens today's Tavern room; its title bar goes back to the Town.
  await body(page, 'tavern').tap();
  await expect(roomTitle(page)).toHaveText('Tavern');
  await gotIt(page);
  await checkScreen(app, info, 'town-tavern');
  await button(page, 'Back to Town').tap();
  await expect(roomTitle(page)).toHaveText('Town');

  // Head Office takes in Branch Offices: its link opens the room (S5) straight from the Directory.
  await page.locator('.tw-district').tap();
  await page.getByRole('dialog', { name: 'Town directory' }).locator('[data-go="branches"]').tap();
  await expect(roomTitle(page)).toHaveText('Branch Offices');
});

test('a card’s action works on the card: Equip best on the Blacksmith', async ({ app }) => {
  const { page } = app;
  await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('t')) { sessionStorage.setItem('t', '1'); localStorage.setItem(key, raw); } }, { key: SAVE_KEY, raw: save('20h') });
  await page.goto('./');
  await expect(mainNav(page)).toBeVisible();
  await dismissAway(page);
  await dismissTip(page);
  await selectRoom(page, 'Town');
  const equip = page.locator('.tw-card[data-hub="blacksmith"] .tw-act');
  await expect(equip).toHaveText(/^Equip best · \d+$/);
  await equip.tap();
  await expect(roomTitle(page)).toHaveText('Town'); // done right here
  await expect(equip).toHaveCount(0);
  await expect(page.locator('.tw-card[data-hub="blacksmith"] .tw-st')).toHaveText(/items in the stockroom/);
});

test('the Town during Dungeon 1: only open buildings, the Tavern’s free hire, nothing closed', async ({ app }, info) => {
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
  await expect(page.locator('.tw-card[data-hub="tavern"] .tw-act')).toHaveText('Hire · Free'); // the free hire, on the card
  await expect(page.locator('.tw-slot.is-lot')).toHaveCount(0);
  await expect(page.locator('.tw-card[data-hub="noticeboard"]')).toHaveCount(0); // closed during Dungeon 1: hidden
  await checkScreen(app, info, 'town-fresh');
  await page.locator('.tw-district').tap();
  const dir = page.getByRole('dialog', { name: 'Town directory' });
  await expect(dir.locator('.tw-dir-row.is-locked')).toHaveCount(0);
  await expect(dir).toContainText('More buildings open as you clear dungeons');
  await page.keyboard.press('Escape');
  await expect(dir).toBeHidden();
  // v1.0 S3 (the six-buildings plan): monster hiring is the Monster Mixer's Recruit section; Crew's Hire scrolls to it.
  if (GO_BAR) await selectRoom(page, 'Crew'); else await barItem(page, 'Crew').tap(); // K1: no Crew tab under the GO bar
  await page.locator('[data-crew-hire]').tap();
  await expect(page.locator('[data-mixer] #mx-recruit [data-candidate]').first()).toBeInViewport();
  if (!GO_BAR) await expect(barItem(page, 'Crew')).toHaveAttribute('aria-current', 'page');
});
