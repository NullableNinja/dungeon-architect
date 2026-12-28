// Home is the Town hub (the navigation case study, Tommy 2026-12-27): the painted street at the top and six building
// cards under it. On a phone a swipe snaps one building at a time (native scroll-snap) and never opens one; ‹ › step
// one building and carry what waits that way; a card body opens its building in one tap and Back returns to the Town on
// that building; a card's action works on the card; the Directory lists the six and the places inside each; during
// Dungeon 1 closed buildings are hidden. The frame-time probe is tests/e2e/town-perf-probe.mjs (a measurement, not a gate).
import { readFileSync } from 'node:fs';
import { barItem, button, checkScreen, dismissAway, dismissTip, expect, featureOn, mainNav, roomTitle, SAVE_KEY, selectRoom, test, expectRoom, roomBack, ROOM_ID } from './session.mjs';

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
/** docs/93 (`townCompact`, preview first): a line of tabs and one detail card instead of six cards. */
const COMPACT = featureOn('townCompact');
/** docs/98 (`redesignC`): no detail card; the Today list carries GO's task and the next two, and the facade opens its building. */
const REDESIGN = COMPACT && featureOn('redesignC');
/** A building's card: the compact Town selects its tab first, then shows it in the one detail card. */
async function card(page, id) {
  if (!COMPACT) return page.locator(`.tw-card[data-hub="${id}"]`);
  const tab = page.locator(`[role="tab"][data-hub-tab="${id}"]`);
  if (await tab.getAttribute('aria-selected') !== 'true') await tab.tap();
  await expect(tab).toHaveAttribute('aria-selected', 'true');
  if (REDESIGN) return page.locator('.tw-slot.is-here'); // the selected building's facade
  return page.locator(`[role="tabpanel"] .tw-dcard[data-hub="${id}"]`);
}
const body = async (page, id) => (await card(page, id)).locator(REDESIGN ? '.tw-b' : '.tw-card-body');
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
  // The 8-hour save was closed on a raid statement. The live build opens on Dungeons where the statement is read; the
  // case study (K1, in preview) opens on the Town, always.
  await expect(roomTitle(page)).toHaveText(/^(Dungeons|Town)$/);
  if (await roomTitle(page).textContent() === 'Dungeons') {
    await button(page, /^back to the dungeon$/i).tap();
    await gotIt(page, 'Appoint a supervisor');
  }
  await selectRoom(page, 'Town');
  await expectRoom(page, 'town');
  await expect(page.getByRole('region', { name: 'Town' })).toBeVisible();
  // Six buildings in the fixed order, on the street and as cards; the street is about a third of the screen.
  const order = ['dungeons', 'mixer', 'tavern', 'blacksmith', 'headoffice', 'noticeboard', ...(featureOn('store') ? ['store'] : []), ...(featureOn('liveEvents') ? ['events'] : [])]; // the Store and (A1, #144) Events in preview
  if (COMPACT) { // docs/93: the hero facade fills most of the screen; one tab per building; one detail card
    const six = order.filter(id => id !== 'store' && id !== 'events'); // the lead: exactly the six; the Store and Events stay on the street
    await expect(page.locator('[role="tablist"] [role="tab"]')).toHaveCount(six.length);
    expect(await page.locator('[role="tab"]').evaluateAll(els => els.map(e => e.dataset.hubTab))).toEqual(six);
    if (REDESIGN) await expect(page.locator('[data-today-list]')).toHaveCount(1); // docs/98: the Today list replaces the detail card
    else await expect(page.locator('[role="tabpanel"]')).toHaveCount(1);
    for (const t of await page.locator('[role="tab"]').all()) expect((await t.boundingBox()).height).toBeGreaterThanOrEqual(44);
  } else {
    await expect(page.locator('.tw-card')).toHaveCount(order.length);
    expect(await page.locator('.tw-card').evaluateAll(els => els.map(e => e.dataset.hub))).toEqual(order);
  }
  expect(await page.locator('.tw-b').evaluateAll(els => els.map(e => e.dataset.b))).toEqual(order);
  const vh = page.viewportSize().height; const scene = await page.locator('.tw-scene').boundingBox();
  const [lo, hi] = REDESIGN ? [0.2, 0.4] /* docs/98: a shorter facade over the Today list */ : COMPACT ? [0.3, 0.66] : [0.22, 0.42];
  expect(scene.height / vh).toBeGreaterThan(lo); expect(scene.height / vh).toBeLessThan(hi);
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
  await expectRoom(page, 'town'); // the swipe opened nothing
  await expect.poll(at).toBeGreaterThan(before + 100);
  await expect(here(page)).toHaveAttribute('data-b', 'tavern');
  const w = await page.locator('.tw-slot').first().evaluate(el => el.offsetWidth);
  await expect.poll(async () => Math.abs((await at()) % w)).toBeLessThan(3); // snapped on a building

  // A card body opens its building in one tap; Back returns to the Town on that building.
  await (await body(page, 'blacksmith')).tap();
  await expectRoom(page, 'gear');
  await gotIt(page);
  await dismissTip(page);
  await page.goBack(); // the phone's Back: Gear goes back to where it was opened
  await expectRoom(page, 'town');
  await expect(here(page)).toHaveAttribute('data-b', 'blacksmith'); // the lead (docs/93 too): Back returns to the building left from
  if (COMPACT) await expect(page.locator('[role="tab"][aria-selected="true"]')).toHaveAttribute('data-hub-tab', 'blacksmith');

  // The Directory: the six, and the places inside each open directly (Forge, inside the Blacksmith).
  await page.locator('.tw-district').tap();
  const dir = page.getByRole('dialog', { name: 'Town directory' });
  await expect(dir).toBeVisible();
  expect(await dir.locator('.tw-dir-row').evaluateAll(els => els.map(e => e.dataset.go))).toEqual(order);
  await dir.locator('[data-go="forge"]').tap();
  await expect(dir).toBeHidden();
  await expectRoom(page, 'gear');
  await expect(page.locator('#bs-forge')).toBeVisible(); // v1.0 S4: the Blacksmith page scrolls to its Forge section (no tabs)
  await expect(roomBack(page, 'town')).toBeVisible();
  await gotIt(page, 'New jobs at the Forge');
  await dismissTip(page);
  await roomBack(page, 'town').tap();
  await expectRoom(page, 'town');

  // The Tavern's card opens S5's Tavern page; its title bar goes back to the Town.
  await (await body(page, 'tavern')).tap();
  await expectRoom(page, 'tavern'); // S7 (lead ruling): the Tavern card opens S5's Tavern room
  await gotIt(page);
  await checkScreen(app, info, 'town-tavern');
  await roomBack(page, 'town').tap();
  await expectRoom(page, 'town');

  // Head Office takes in Branch Offices: its link opens the Head Office page on its Branch Offices section (S5).
  await page.locator('.tw-district').tap();
  await page.getByRole('dialog', { name: 'Town directory' }).locator('[data-go="branches"]').tap();
  await expectRoom(page, 'hq');
  await expect(page.locator('[data-section="branches"]')).toBeInViewport();
});

test('a card’s action works on the card: Equip best on the Blacksmith', async ({ app }) => {
  const { page } = app;
  await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('t')) { sessionStorage.setItem('t', '1'); localStorage.setItem(key, raw); } }, { key: SAVE_KEY, raw: save('20h') });
  await page.goto('./');
  await expect(mainNav(page)).toBeVisible();
  await dismissAway(page);
  await dismissTip(page);
  await selectRoom(page, 'Town');
  if (REDESIGN) { // docs/98: the building's one action is GO's; the Today row with the GO mark does what GO does
    const today = page.locator('[data-today-list]');
    await expect(today).toBeVisible();
    await expect(today.locator('.tw-today-row.is-go')).toHaveCount(1);
    expect(await today.locator('.tw-today-row').count()).toBeLessThanOrEqual(3);
    await expect(page.locator('.tw-dot.is-go')).toHaveCount(1); // rule 2: one lit thing
    const before = await page.locator('nav.k-gobar .k-gobar-go').getAttribute('data-go');
    await today.locator('.tw-today-row.is-go').tap();
    await expect.poll(async () => (await page.locator('nav.k-gobar .k-gobar-go').getAttribute('data-go')) !== before || await roomTitle(page).textContent() !== 'Town', { message: 'GO did its job' }).toBe(true);
    return;
  }
  const bs = await card(page, 'blacksmith');
  const equip = bs.locator('.tw-act');
  // Building levels (docs/92, preview): a ready level-up is the card's one tap first. Expand (an instant level), then Equip best.
  for (let i = 0; i < 4 && featureOn('buildingLevels') && /^Expand/.test(await equip.textContent()); i++) {
    await equip.tap(); await page.waitForTimeout(200); // instant levels land at once; a timed one starts upgrading
  }
  if (featureOn('buildingLevels')) await expect(bs.locator(COMPACT ? '.tw-lvchip [aria-hidden]' : '.tw-lv')).not.toHaveText('Lv 1');
  await expect(equip).toHaveText(/^Equip best · \d+$/);
  await equip.tap();
  await expectRoom(page, 'town'); // done right here
  await expect(equip).not.toHaveText(/^Equip best/); // done; S4's card then offers the Forge's upgrade, or Open (never blank)
  await expect(bs.locator('.tw-st')).toHaveText(/\d+ \/ 200 items/);
});

test('the Town during Dungeon 1: only open buildings, the Tavern’s free hire, nothing closed', async ({ app }, info) => {
  const { page } = app;
  await page.goto('./');
  await expect(mainNav(page)).toBeVisible();
  await dismissAway(page);
  // E6 (docs/74): with the `intro` switch on (the preview build), a new company opens on the walkthrough's premise card.
  // This spec is about the Town itself, so it skips the tour (the fixture's handler or the card's own link); the street
  // then moves to the newly opened free hire by itself (S7, 6e0a7b9). Switch off: nothing changes.
  if (featureOn('intro')) {
    const premise = page.getByRole('dialog', { name: 'Welcome to middle management' });
    if (await premise.isVisible().catch(() => false)) {
      await premise.getByRole('button', { name: /skip the tour/ }).tap().catch(() => {});
      await page.getByRole('alertdialog').getByRole('button', { name: 'Skip tour' }).tap().catch(() => {});
    }
    await expect(premise).toBeHidden();
  }
  await dismissTip(page);
  await expect(barItem(page, 'Town')).toHaveAttribute('aria-current', 'page'); // a new company's home is the Town
  await expectRoom(page, 'town');
  await expect(page.locator('.tw-slot.is-lot')).toHaveCount(0);
  await expect(page.locator('[data-hub="noticeboard"], [data-hub-tab="noticeboard"]')).toHaveCount(0); // closed during Dungeon 1: hidden (building levels never reveal it, the lead)
  await checkScreen(app, info, 'town-fresh');
  await page.locator('.tw-district').tap();
  const dir = page.getByRole('dialog', { name: 'Town directory' });
  await expect(dir.locator('.tw-dir-row.is-locked')).toHaveCount(0);
  await expect(dir).toContainText('More buildings open as you clear dungeons');
  await page.keyboard.press('Escape');
  await expect(dir).toBeHidden();
  // The six buildings: monster hiring is the Monster Mixer's Recruit section. The free hire is one tap from the Mixer
  // card (K1's GO bar, in preview, has no Crew tab to go through).
  if (REDESIGN) await (await body(page, 'mixer')).tap(); // docs/98: the facade opens the Mixer (its free hire is GO's job and Today's)
  else {
    const mixer = (await card(page, 'mixer')).locator('.tw-act');
    await expect(mixer).toHaveText('Hire · Free');
    await mixer.tap();
  }
  await expectRoom(page, 'crew');
  await expect(page.locator('[data-mixer] #mx-recruit')).toBeAttached();
});
