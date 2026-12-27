import { barItem, button, checkScreen, defendButton, dismissTip, expect, mainNav, readCompany, roomTitle, selectRoom, test, dismissAway, expectRoom } from './session.mjs';
import { advanceRaid, firstOffer } from './raid-actions.mjs';

const MAX_ROLLS = 80;
const MAX_ACTIONS = MAX_ROLLS * 5;
const SESSION_STAGES = new Set(['roll', 'fork', 'pick', 'build', 'memo', 'battle']);

async function dismissCoach(page) {
  const skip = button(page, /^skip tour$/i);
  if (await skip.isVisible()) await skip.tap();
}

test('a fresh phone session finishes a raid and returns Home', async ({ app }, info) => {
  test.setTimeout(180_000);
  const { page } = app;
  await page.goto('./');
  await expect(mainNav(page)).toBeVisible();
  await dismissAway(page);
  // v0.10 navigation (docs/42) and K1's GO bar: GO is Defend on the Dungeons page, one Town place away.
  await selectRoom(page, 'Dungeons');
  const start = defendButton(page);
  await expect(start).toBeVisible();
  await expect(start).not.toHaveAttribute('aria-disabled', 'true');
  await checkScreen(app, info, 'first-home');
  const fresh = await readCompany(page);
  expect(fresh?.counters.raids).toBe(0);
  info.annotations.push({ type: 'seed', description: fresh.seed });

  await dismissTip(page);
  await start.tap();
  const report = page.getByRole('dialog', { name: /^incident report/i });
  await expect(report).toBeVisible();
  await checkScreen(app, info, 'first-incident');
  await button(report, /^open the doors$/i).tap();
  // S5: the party's leader says their opening line in the speaker card (once per raid); the player taps Continue.
  const speaker = page.getByRole('dialog').filter({ has: page.locator('[data-speaker-continue]') });
  await expect(speaker).toBeVisible();
  await expect(page.locator('[data-speaker-continue]')).toBeFocused();
  await checkScreen(app, info, 's5-speaker-card');
  await page.locator('[data-speaker-continue]').tap();
  await expect(speaker).toBeHidden();
  await dismissCoach(page);
  // Raid room: the speed lives in the mode chip's pop-over beside Roll.
  await page.locator('[data-raid-mode-chip]').tap();
  await button(page.getByRole('group', { name: 'Speed', exact: true }), '4×').tap();
  await button(page, /^done$/i).tap();

  let rolls = 0;
  const seen = new Set();
  for (let actions = 0; actions < MAX_ACTIONS; actions++) {
    const company = await readCompany(page);
    if (!company?.raid) break;
    const stage = company.raid.stage;
    expect(SESSION_STAGES.has(stage), `raid stage ${stage}`).toBe(true);

    const explainer = button(page, /^got it$/i);
    if (await explainer.isVisible()) await explainer.tap();
    await dismissCoach(page);
    const action = firstOffer(page, stage);
    if (stage !== 'battle') await expect(action, `${stage}: first action is available`).toBeEnabled();
    if (!seen.has(stage)) {
      await checkScreen(app, info, `first-${stage}`);
      seen.add(stage);
    }
    if (stage === 'roll') {
      expect(rolls, 'raid ended within the roll budget').toBeLessThan(MAX_ROLLS);
      rolls++;
    }
    await advanceRaid(page, company, action);
  }

  const home = button(page, /^back to the dungeon$/i);
  await expect(home, `outcome after ${rolls} rolls (seed ${fresh.seed})`).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Quarterly Statement' })).toBeVisible();
  expect((await readCompany(page)).counters.raids).toBe(1);
  expect(rolls).toBeGreaterThan(0);
  await checkScreen(app, info, 'first-outcome');
  await home.tap();
  await expectRoom(page, 'dungeons');
  await expect(start).not.toHaveAttribute('aria-disabled', 'true');
  await checkScreen(app, info, 'first-home-return');
  console.log(`[${info.project.name}] fresh seed ${fresh.seed}, ${rolls} roll taps, ${[...seen].join(', ')}`);
});
