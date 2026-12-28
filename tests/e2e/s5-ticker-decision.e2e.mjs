// S5 (audit B01, blocker): transient UI never takes pointer events over a decision. A landing's ticker card that is still
// showing when the next roll opens the Red Tape choice (keep the roll, or bend it by one) must not cover the choice: the
// card is held back while the choice is open, and the choice takes a plain tap.
import { readFileSync } from 'node:fs';
import { button, dismissAway, dismissSpeaker, expect, PREVIEW, readCompany, SAVE_KEY, test, backToWhereItWas } from './session.mjs';
import { firstOffer } from './raid-actions.mjs';

const save = name => readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');
const SETTINGS_KEY = 'dungeon-architect:v04:settings';

test('a ticker card never covers the Red Tape choice; the choice takes a plain tap', async ({ app }, info) => {
  if (info.project.name !== 'phone') return;
  // The live path: under raidCalm (preview builds) S7's tap-to-land replaces the Red Tape cards and Roll, and no strip draws.
  test.skip(PREVIEW, 'raidCalm replaces the Red Tape cards (S7); this pins the live path');
  test.setTimeout(240_000);
  const { page } = app;
  const env = JSON.parse(save('raid-roll'));
  env.company.raid.redTape = 9; // tokens to spend: every roll opens the choice
  await page.addInitScript(({ key, raw, skey, settings }) => {
    if (sessionStorage.getItem('b01')) return;
    sessionStorage.setItem('b01', '1'); localStorage.setItem(key, raw); localStorage.setItem(skey, settings);
  }, { key: SAVE_KEY, raw: JSON.stringify(env), skey: SETTINGS_KEY, settings: JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off', board: 'diorama' }) });
  await page.goto('./');
  await dismissAway(page);
  await backToWhereItWas(page);
  const doors = button(page, /^open the doors$/i);
  if (await doors.isVisible().catch(() => false)) await doors.tap();
  for (const name of [/^got it$/i, /^skip tip$/i, /^skip$/i]) { const b = button(page, name).first(); if (await b.isVisible().catch(() => false)) await b.tap(); }
  await dismissSpeaker(page);
  const roll = button(page, /^(?:boss! )?roll dice$/i);
  const ticker = page.locator('[data-testid="raid-ticker"]');
  const keep = page.locator('.v9-rt-chip[data-nudge="0"]');
  let covered = 0;
  for (let i = 0; i < 16 && covered < 2; i++) {
    // Roll; the choice opens; keep the roll with a plain tap (no force: a covering ticker fails the actionability check).
    await expect(roll).toBeEnabled({ timeout: 20_000 });
    const before = (await readCompany(page)).raid?.turn ?? 0;
    const cardUp = await ticker.isVisible().catch(() => false); // a landing's card still showing as the next roll starts
    await roll.tap();
    await expect(keep).toBeVisible({ timeout: 8_000 });
    if (cardUp) covered++;
    expect(await ticker.isVisible().catch(() => false), 'no ticker card while the choice is open').toBe(false);
    await keep.tap({ timeout: 3_000 });
    await expect.poll(async () => (await readCompany(page)).raid?.turn ?? 0, { timeout: 10_000 }).toBeGreaterThan(before);
    // Anything but a roll (a fork, a fight, a pick): play it as a player would, then roll on. The end stops the walk.
    for (let k = 0; k < 40; k++) {
      const c = await readCompany(page);
      if (!c.raid || c.raid.stage === 'roll') break;
      const opt = c.raid.stage === 'fork' ? page.locator('.ux2-bigcall-option[data-recommended], .ux2-bigcall-option, .s2-choice-opt').first() : firstOffer(page, c.raid.stage);
      if (await opt.isVisible().catch(() => false) && await opt.isEnabled().catch(() => false)) await opt.tap({ timeout: 3_000 }).catch(() => {});
      if (c.raid.stage === 'build') await button(page, /^sign off on this job$/i).tap({ timeout: 2_000 }).catch(() => {});
      await page.waitForTimeout(500);
    }
    if (!(await readCompany(page)).raid) break;
  }
  info.annotations.push({ type: 'rolls with a card up', description: String(covered) });
  expect(covered, 'the walk rolled at least once with a landing card still up (the case under test)').toBeGreaterThan(0);
});
