import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { advanceRaid, bigCallCard, firstOffer } from './raid-actions.mjs';
import { barItem, button, checkScreen, defendButton, dismissTip, expect, featureOn, GO_BAR, mainNav, openMenuItem, readCompany, recordSkip, roomTitle, SAVE_KEY, selectRoom, test, dismissAway } from './session.mjs';

const fixtureDirectory = process.env.C4_SAVE_DIR ?? fileURLToPath(new URL('../fixtures/saves/', import.meta.url));
const fixtures = existsSync(fixtureDirectory)
  ? readdirSync(fixtureDirectory).filter(file => file.endsWith('.json')).sort()
  : [];

async function openDrawer(app, info, prefix, name, trigger, { dialogName = name, close = 'Close', optional } = {}) {
  const { page } = app;
  if (optional && !await trigger.isVisible()) {
    recordSkip(info, name, optional);
    return;
  }
  await expect(trigger, `${name} control`).toBeVisible();
  await trigger.tap();
  const dialog = page.getByRole('dialog', { name: dialogName });
  await expect(dialog).toBeVisible();
  await checkScreen(app, info, `${prefix}-${name.toLowerCase().replaceAll(' ', '-')}`);
  await button(dialog, close).tap();
  await expect(dialog).toBeHidden();
}

async function dismissExplainers(app, info, prefix) {
  const { page } = app;
  const okay = button(page, /^got it$/i);
  await dismissTip(page);
  for (let i = 0; i < 6 && await okay.first().isVisible(); i++) {
    await checkScreen(app, info, `${prefix}-explainer-${i + 1}`);
    // the locator handler (walkTabs) may close this card first, as a player's tap would: then there is nothing to tap
    await okay.first().tap({ timeout: 4_000 }).catch(async e => { if (await okay.first().isVisible()) throw e; });
    await dismissTip(page);
  }
  await expect(okay.first(), 'required explainers have closed').toBeHidden();
}

async function walkTabs(app, info, prefix) {
  const { page } = app;
  // A first-time card (e.g. a monster's new Title) can open at any moment while the tour taps around; close it whenever
  // it blocks a tap. The explainers themselves are checked by their own tests.
  await page.addLocatorHandler(page.getByRole('button', { name: /^got it$/i }).first(), async b => { await b.tap().catch(() => b.click()); }, { noWaitAfter: true });
  const nav = mainNav(page);
  // v0.10: raid mode's way out is "‹ Dungeons" (the bar's Dungeons item has no ‹, and raid mode hides the bar).
  const hq = button(page, /^‹\s*Dungeons$/i);
  await expect(nav.or(hq).first()).toBeVisible();
  await dismissAway(page);
  if (await hq.isVisible()) {
    const incident = button(page, /^open the doors$/i);
    if (await incident.isVisible()) await incident.tap();
    for (let i = 0; i < 8 && await hq.isVisible(); i++) {
      await dismissExplainers(app, info, `${prefix}-resume-${i}`);
      const company = await readCompany(page);
      const stage = company?.raid?.stage;
      // v1.0 UX pass 2: the Big Call is a modal choice card at its fork; make the call, then leave at the next stop.
      if (stage === 'fork' && await bigCallCard(page).isVisible()) {
        await advanceRaid(page, company, firstOffer(page, 'fork'));
        continue;
      }
      if (!stage || stage === 'roll' || stage === 'fork') {
        await hq.tap();
        break;
      }
      const action = firstOffer(page, stage);
      await checkScreen(app, info, `${prefix}-resume-${stage}`);
      await advanceRaid(page, company, action);
    }
  }
  await expect(nav).toBeVisible();
  const alert = page.getByRole('alert').filter({ hasText: /saved company (?:couldn.t be read|comes from a newer version)/i });
  await expect(alert).toHaveCount(0);

  // Package D / B: Home is the Town; a raid statement still on the desk opens on Dungeons, where it is read.
  const outcome = button(page, /^back to the dungeon$/i);
  const statement = await outcome.isVisible();
  if (statement) await outcome.tap();
  await expect(roomTitle(page)).toHaveText(statement ? 'Dungeons' : 'Town');
  await expect(barItem(page, statement ? 'Dungeons' : 'Town')).toHaveAttribute('aria-current', 'page');
  if (!statement) {
    await dismissExplainers(app, info, `${prefix}-town`);
    await checkScreen(app, info, `${prefix}-town`);
    await openDrawer(app, info, prefix, 'Town directory', page.locator('.tw-district'));
  }
  await dismissExplainers(app, info, `${prefix}-before-dungeons`); // the statement's Dungeons may show its first explainer
  await selectRoom(page, 'Dungeons');
  await dismissExplainers(app, info, `${prefix}-home`);
  await checkScreen(app, info, `${prefix}-home`);
  await expect(defendButton(page)).toBeVisible();
  // Package D's shell: the HUD (rank, two currencies, Menu), the five slots and the raised Defend are all 44 px targets.
  // K1 GO bar (case study): ‹ Back · GO · Town, three 44 px targets.
  const headerButtons = page.locator(GO_BAR ? '.ds-hud button, .k-gobar-btn' : '.ds-hud button, .v10-bar > button, .v10-bar .v10-defend');
  await expect(headerButtons).toHaveCount(GO_BAR ? 7 : 9);
  await expect(mainNav(page).getByRole('button')).toHaveCount(GO_BAR ? 3 : 5);
  for (const box of await Promise.all((await headerButtons.all()).map(b => b.boundingBox()))) {
    expect(box?.width ?? 0, 'nav tap width').toBeGreaterThanOrEqual(44);
    expect(box?.height ?? 0, 'nav tap height').toBeGreaterThanOrEqual(44);
  }
  // Every currency fits at 390 px: the HUD shows two, the wallet sheet shows all five (v1.0 S4: Gold, Souls, Red Tape,
  // Partners, Gems; plus Bones while they are still their own currency).
  await expect(page.locator('.ds-hud .ds-coin')).toHaveCount(2);
  await page.locator('.ds-hud .ds-coin').first().tap();
  const wallet = page.getByRole('dialog', { name: 'Wallet' });
  await expect(wallet).toBeVisible();
  for (const id of ['gold', 'souls', 'redTape', 'partners', 'gems']) await expect(wallet.locator(`[data-wallet-row="${id}"]`)).toHaveCount(1);
  await checkScreen(app, info, `${prefix}-wallet`);
  await button(wallet, 'Close').tap();
  await expect(wallet).toBeHidden();
  await openMenuItem(page, 'Settings');
  const settings = page.getByRole('dialog', { name: 'Settings' });
  await expect(settings).toBeVisible();
  await checkScreen(app, info, `${prefix}-settings`);
  await button(settings, 'Done').tap();
  await expect(settings).toBeHidden();
  await openDrawer(app, info, prefix, 'Briefing', button(page, /^today[’']s briefing/i), {
    optional: 'Home did not offer the Briefing button for this save.',
  });

  await selectRoom(page, 'Crew');
  await expect(defendButton(page)).toBeVisible();
  await dismissExplainers(app, info, `${prefix}-crew`);
  await checkScreen(app, info, `${prefix}-crew`);
  await openDrawer(app, info, prefix, 'Personnel file', page.locator('.v4-monster-list').getByRole('button').first(), {
    optional: 'Crew did not list an employee button for this save.',
  });

  // v0.10: Company HQ is the directory; Gear and Company are its rooms.
  await selectRoom(page, 'HQ');
  await dismissExplainers(app, info, `${prefix}-hq`);
  await checkScreen(app, info, `${prefix}-hq`);
  await openDrawer(app, info, prefix, 'Everything index', page.locator('.v10-hq [data-hq="everything"]'), { dialogName: 'Everything, A to Z' });
  await selectRoom(page, 'Blacksmith');
  await expect(button(page, /^back to head office$/i)).toBeVisible();
  await dismissExplainers(app, info, `${prefix}-gear`);
  await checkScreen(app, info, `${prefix}-gear`);
  // v1.0 S4 (the Blacksmith page): the Treasury is a section of the one page, not a tab. v0.8 rollout
  // (docs/35_FEATURE_ROLLOUT.md): it opens after Dungeon 1, so a fresh company has no Treasury section yet.
  const treasury = page.locator('#bs-treasury');
  if (await treasury.count() === 0) recordSkip(info, `${prefix} Treasury`, 'Gear does not offer the Treasury yet for this save (opens after Dungeon 1).');
  else {
    await treasury.scrollIntoViewIfNeeded();
    await expect(page.getByRole('region', { name: 'Treasury' }).first()).toBeVisible();
    await checkScreen(app, info, `${prefix}-treasury`);
  }

  // v1.0 S3: the Tavern is the adventurers' place (monster hiring is the Monster Mixer's Recruit section).
  await selectRoom(page, 'Tavern');
  await dismissExplainers(app, info, `${prefix}-hire`);
  await checkScreen(app, info, `${prefix}-hire`);
  await openDrawer(app, info, prefix, 'Hire handbook', button(page, /^help: tavern/i), {
    dialogName: 'Employee Handbook',
    optional: 'Hire did not expose its header Handbook button for this save.',
  });

  await selectRoom(page, 'Company');
  await dismissExplainers(app, info, `${prefix}-company`);
  await checkScreen(app, info, `${prefix}-company`);
  for (const [name, title] of [
    // H1: with E4's Bestiary on, Case Files lives in the Bestiary (the button routes there).
    // the Strategy Board is a section of Head Office now (six buildings), not a drawer
    ['Employee Handbook', 'Employee Handbook'], ['Case Files', featureOn('bestiary') ? 'Bestiary' : 'Case Files'],
  ]) {
    await openDrawer(app, info, prefix, name, button(page, new RegExp(name, 'i')).first(), {
      dialogName: title,
      optional: `Company did not expose a ${name} button for this save.`,
    });
  }
}

test('each Main tab and drawer opens for a fresh company', async ({ app }, info) => {
  await app.page.goto('./');
  await walkTabs(app, info, 'tabs-fresh');
  await backAndEscape(app, info);
});

/** v0.10 navigation (docs/42): Back and Escape close the top sheet first, then go up one level. */
async function backAndEscape(app, info) {
  const { page } = app;
  await selectRoom(page, 'Blacksmith');
  await dismissExplainers(app, info, 'back-gear');
  // A sheet over Gear: Back closes it, and the room stays.
  await page.locator('.v10-room .v10-room-help').tap();
  const help = page.getByRole('dialog', { name: 'Employee Handbook' });
  await expect(help).toBeVisible();
  if (GO_BAR) {
    // K1 GO bar: the bar stays above the sheet; its ‹ Back closes the sheet, then goes back one level at a time: the
    // Blacksmith → Head Office (where it was opened) → the Town.
    const back = mainNav(page).locator('.k-gobar-back');
    await back.tap();
    await expect(help).toBeHidden();
    await expect(roomTitle(page)).toHaveText('Blacksmith');
    await back.tap();
    await expect(roomTitle(page)).toHaveText('Head Office');
    await back.tap();
    await expect(roomTitle(page)).toHaveText('Town');
    await expect(back).toHaveAttribute('aria-disabled', 'true');
    await checkScreen(app, info, 'back-done');
    return;
  }
  await page.goBack();
  await expect(help).toBeHidden();
  await expect(roomTitle(page)).toHaveText('Blacksmith');
  // Then up one level at a time: Gear → Company HQ (where it was opened) → the Town (the phone's Back, then Escape).
  await page.goBack();
  await expect(roomTitle(page)).toHaveText('Head Office');
  await page.keyboard.press('Escape');
  await expect(roomTitle(page)).toHaveText('Town');
  await checkScreen(app, info, 'back-done');
}

if (fixtures.length === 0) {
  test('C2 save corpus', async ({}, info) => {
    const reason = 'No tests/fixtures/saves/*.json found. C2 must land before corpus coverage can run.';
    recordSkip(info, 'C2 save corpus', reason);
    test.skip(true, reason);
  });
}

for (const file of fixtures) {
  test(`each Main tab and drawer opens for save ${file}`, async ({ app }, info) => {
    const raw = readFileSync(join(fixtureDirectory, file), 'utf8');
    const seed = JSON.parse(raw).company?.seed;
    expect(seed, `${file}: fixture seed`).toBeTruthy();
    await app.page.addInitScript(({ key, raw }) => localStorage.setItem(key, raw), { key: SAVE_KEY, raw });
    await app.page.goto('./');
    await walkTabs(app, info, `save-${file.replace(/\.json$/, '')}`);
    expect((await readCompany(app.page))?.seed, `${file}: loaded the fixture`).toBe(seed);
  });
}
