// Navigation depth in the browser (navigation case study, approved by Tommy 2026-12-26; owner Q3). The route table and
// its rules are src/v04/ui/nav/routes.ts and tests/nav-depth.test.ts; this spec checks rule 2 ("Town is one tap from anywhere:
// the bar stays visible above every sheet, full screen and raid") where only a real layout can tell: the Town button
// must be on screen and actually receive the tap (nothing drawn over it).
//
// Surfaces that break the rule today are the rows with `bar: false` in routes.ts, while BAR_ABOVE_SHEETS_LANDED is false
// (K1, phase 1: the bar is drawn above every sheet and full screen). Their test reaches the surface (that part must work),
// then asserts the Town button is still covered. When K1's bar lands that assertion fails: set the flag, update the rows
// and turn these into one-tap checks, in the same commit.
import { readFileSync } from 'node:fs';
import { dismissAway, dismissTip, expect, mainNav, openMenuItem, SAVE_KEY, test } from './session.mjs';

const save = name => readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');
const townButton = page => mainNav(page).locator('[data-bar="town"]');

/** True when the bar's Town button is visible and the topmost element at its centre is the button (or inside it). */
async function townTappable(page) {
  const town = townButton(page);
  if (!await town.isVisible().catch(() => false)) return false;
  return town.evaluate(el => {
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0 || r.bottom > innerHeight || r.top < 0) return false;
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return !!hit && (hit === el || el.contains(hit));
  });
}
/** One tap on Town lands on the Town. */
async function oneTapToTown(page) {
  expect(await townTappable(page), 'the bar’s Town button is visible and nothing covers it').toBe(true);
  await townButton(page).tap();
  await expectRoom(page, 'town');
}

/** The room on screen: its title marker is in the page and its bar tab is the current page. */
async function expectRoom(page, room) {
  await expect(page.locator(`.v10-room[data-room="${room}"]`)).toBeAttached();
  await expect(mainNav(page).locator(`[data-bar="${room}"]`)).toHaveAttribute('aria-current', 'page');
}
/** Still broken today (a todo row): the surface is up, and the Town button cannot take the tap. */
async function stillCovered(page, row) {
  test.info().annotations.push({ type: 'todo', description: `${row} (src/v04/ui/nav/routes.ts, bar: false)` });
  expect(await townTappable(page), `${row}: Town is one tap away now; set BAR_ABOVE_SHEETS_LANDED, update the row in src/v04/ui/nav/routes.ts and make this a oneTapToTown check`).toBe(false);
}

async function boot(page, name = '3h') {
  await page.addInitScript(([k, v]) => {
    if (sessionStorage.getItem('__seeded')) return;
    sessionStorage.setItem('__seeded', '1');
    localStorage.clear();
    localStorage.setItem(k, v);
    localStorage.setItem('dungeon-architect:v04:settings', JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off' }));
  }, [SAVE_KEY, save(name)]);
  await page.goto('./');
  await dismissAway(page);
  await dismissTip(page);
}

test.describe('rule 2: Town is one tap from every screen', () => {
  for (const tab of ['dungeons', 'crew', 'hq']) {
    test(`from the ${tab} room (bar visible)`, async ({ app: { page } }) => {
      await boot(page);
      await mainNav(page).locator(`[data-bar="${tab}"]`).tap();
      await expectRoom(page, tab);
      await dismissTip(page);
      await oneTapToTown(page);
    });
  }

  test('from an open sheet (Settings): todo, the bar is under the sheet’s scrim today', async ({ app: { page } }) => {
    await boot(page);
    await openMenuItem(page, 'Settings');
    await expect(page.getByRole('dialog', { name: /settings/i }).first()).toBeVisible();
    await stillCovered(page, 'settings');
  });

  test('from a raid (full screen): todo, the raid covers the bar today', async ({ app: { page } }) => {
    await boot(page);
    await mainNav(page).locator('button.v10-defend').tap();
    await expect(page.locator('.v5-raid')).toBeVisible({ timeout: 15_000 });
    await stillCovered(page, 'raid');
  });
});
