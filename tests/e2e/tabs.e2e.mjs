import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { advanceRaid, firstOffer } from './raid-actions.mjs';
import { button, checkScreen, dismissTip, expect, mainNav, readCompany, recordSkip, SAVE_KEY, selectTab, test, dismissAway } from './session.mjs';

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
  const hq = button(page, /^(?:‹\s*)?HQ$/i);
  await expect(nav.or(hq).first()).toBeVisible();
  await dismissAway(page);
  if (await hq.isVisible()) {
    const incident = button(page, /^open the doors$/i);
    if (await incident.isVisible()) await incident.tap();
    for (let i = 0; i < 8 && await hq.isVisible(); i++) {
      await dismissExplainers(app, info, `${prefix}-resume-${i}`);
      const company = await readCompany(page);
      const stage = company?.raid?.stage;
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
  // v0.9 (docs/38): the Help and Settings header buttons are 44 px tap targets (the drawn button can stay smaller).
  const headerButtons = page.locator('.v4-header > .v4-icon-button');
  await expect(headerButtons).toHaveCount(2);
  for (const box of await Promise.all((await headerButtons.all()).map(b => b.boundingBox()))) {
    expect(box?.width ?? 0, 'header button tap width').toBeGreaterThanOrEqual(44);
    expect(box?.height ?? 0, 'header button tap height').toBeGreaterThanOrEqual(44);
  }
  await openDrawer(app, info, prefix, 'Settings', button(page, 'Settings'), { close: 'Done' });
  await openDrawer(app, info, prefix, 'Daily Shift Briefing', button(page, /^today[’']s briefing/i), {
    optional: 'Home did not offer the Daily Shift Briefing button for this save.',
  });

  await selectTab(page, 'Crew');
  await dismissExplainers(app, info, `${prefix}-crew`);
  await checkScreen(app, info, `${prefix}-crew`);
  await openDrawer(app, info, prefix, 'Personnel file', page.locator('.v4-monster-list').getByRole('button').first(), {
    optional: 'Crew did not list an employee button for this save.',
  });

  await selectTab(page, 'Gear');
  await dismissExplainers(app, info, `${prefix}-gear`);
  await checkScreen(app, info, `${prefix}-gear`);
  const treasury = page.getByRole('tab', { name: 'Treasury' });
  // v0.8 rollout (docs/35_FEATURE_ROLLOUT.md): the Treasury opens after Dungeon 1, so a fresh company has no tab yet.
  if (await treasury.count() === 0) recordSkip(info, `${prefix} Treasury`, 'Gear does not offer the Treasury yet for this save (opens after Dungeon 1).');
  else {
    await treasury.tap();
    await expect(treasury).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('region', { name: 'Treasury' })).toBeVisible();
    await checkScreen(app, info, `${prefix}-treasury`);
  }

  await selectTab(page, 'Hire');
  await dismissExplainers(app, info, `${prefix}-hire`);
  await checkScreen(app, info, `${prefix}-hire`);
  await openDrawer(app, info, prefix, 'Hire handbook', button(page, /^help: tavern/i), {
    dialogName: 'Employee Handbook',
    optional: 'Hire did not expose its header Handbook button for this save.',
  });

  await selectTab(page, 'Company');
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
});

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
