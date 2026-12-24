import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { advanceRaid, bigCallCard, firstOffer } from './raid-actions.mjs';
import { barItem, button, checkScreen, defendButton, dismissTip, expect, mainNav, readCompany, recordSkip, roomTitle, SAVE_KEY, selectRoom, test, dismissAway } from './session.mjs';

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
    await okay.first().tap();
    await dismissTip(page);
  }
  await expect(okay.first(), 'required explainers have closed').toBeHidden();
}

async function walkTabs(app, info, prefix) {
  const { page } = app;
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
  const alert = page.getByRole('alert').filter({ hasText: /saved company couldn.t be read/i });
  await expect(alert).toHaveCount(0);

  const outcome = button(page, /^back to the dungeon$/i);
  if (await outcome.isVisible()) await outcome.tap();
  await dismissExplainers(app, info, `${prefix}-home`);
  await checkScreen(app, info, `${prefix}-home`);
  // Dungeons is the root room. Defend stays beside the three management destinations.
  await expect(roomTitle(page)).toHaveText('Dungeons');
  await expect(barItem(page, 'Dungeons')).toHaveAttribute('aria-current', 'page');
  await expect(defendButton(page)).toBeVisible();
  // v0.9 (docs/38): Settings in the header and Help in the room header are 44 px tap targets; so are Defend and the bar.
  const headerButtons = page.locator('.v4-header > .v4-icon-button, .v10-room .v10-room-help, .v10-bar > button, .draft-management-dock .v10-defend');
  await expect(headerButtons).toHaveCount(6);
  for (const box of await Promise.all((await headerButtons.all()).map(b => b.boundingBox()))) {
    expect(box?.width ?? 0, 'nav tap width').toBeGreaterThanOrEqual(44);
    expect(box?.height ?? 0, 'nav tap height').toBeGreaterThanOrEqual(44);
  }
  await openDrawer(app, info, prefix, 'Settings', button(page, 'Settings'), { close: 'Done' });
  await openDrawer(app, info, prefix, 'Daily Shift Briefing', button(page, /^today[’']s briefing/i), {
    optional: 'Home did not offer the Daily Shift Briefing button for this save.',
  });

  await selectRoom(page, 'Crew');
  await expect(defendButton(page)).toBeVisible();
  await dismissExplainers(app, info, `${prefix}-crew`);
  await checkScreen(app, info, `${prefix}-crew`);
  await openDrawer(app, info, prefix, 'Personnel file', page.locator('.v4-monster-list').getByRole('button').first(), {
    optional: 'Crew did not list an employee button for this save.',
  });

  // Company HQ is the office directory, and Crew contains Gear.
  await selectRoom(page, 'HQ');
  await dismissExplainers(app, info, `${prefix}-hq`);
  await checkScreen(app, info, `${prefix}-hq`);
  await openDrawer(app, info, prefix, 'Everything index', page.locator('.v10-hq [data-hq="everything"]'), { dialogName: 'Everything, A to Z' });
  await selectRoom(page, 'Gear');
  await expect(button(page, /^back to crew$/i)).toBeVisible();
  await dismissExplainers(app, info, `${prefix}-gear`);
  await checkScreen(app, info, `${prefix}-gear`);
  await selectRoom(page, 'HQ');
  const treasury = page.locator('button[data-hq="treasury"]');
  // The Treasury opens after Dungeon 1, so a fresh company only sees a locked row.
  if (await treasury.count() === 0) recordSkip(info, `${prefix} Treasury`, 'Gear does not offer the Treasury yet for this save (opens after Dungeon 1).');
  else {
    await treasury.tap();
    await expect(barItem(page, 'HQ')).toHaveAttribute('aria-current', 'true');
    await expect(page.getByRole('tab', { name: 'Treasury' })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('region', { name: 'Treasury' })).toBeVisible();
    await checkScreen(app, info, `${prefix}-treasury`);
  }

  await selectRoom(page, 'Hire');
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
    ['Employee Handbook', 'Employee Handbook'], ['Strategy Board', 'Strategy Board'], ['Case Files', 'Case Files'],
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
  await selectRoom(page, 'Gear');
  await dismissExplainers(app, info, 'back-gear');
  // A sheet over Gear: Back closes it, and the room stays.
  await page.locator('.v10-room .v10-room-help').tap();
  const help = page.getByRole('dialog', { name: 'Employee Handbook' });
  await expect(help).toBeVisible();
  await page.goBack();
  await expect(help).toBeHidden();
  await expect(roomTitle(page)).toHaveText('Gear');
  // Then up one level at a time: Gear → Crew → Dungeons.
  await page.goBack();
  await expect(roomTitle(page)).toHaveText('Crew');
  await page.keyboard.press('Escape');
  await expect(roomTitle(page)).toHaveText('Dungeons');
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
