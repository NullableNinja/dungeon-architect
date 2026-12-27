// Navigation depth in the browser (navigation case study, approved by Tommy 2026-12-26; owner Q3). The route table and
// its rules are src/v04/ui/nav/routes.ts and tests/nav-depth.test.ts; this spec checks rule 2 ("Town is one tap from anywhere:
// the bar stays visible above every sheet, full screen and raid") where only a real layout can tell: the Town button
// must be on screen and actually receive the tap (nothing drawn over it).
//
// K1's GO bar (live since v0.34, the only bar since the lead's 2026-12-27 ruling) is drawn above every sheet and full
// screen, so every surface here is a one-tap check (routes.ts BAR_ABOVE_SHEETS_LANDED). The one exception, by the lead's
// ruling, is the Competitor Analysis Site Visit, a full takeover with its own way back (routes.ts `barException`).
import { readFileSync } from 'node:fs';
import { dismissAway, dismissTip, expect, mainNav, openMenuItem, SAVE_KEY, selectRoom, tapDefend, test } from './session.mjs';

const save = name => readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');
const townButton = page => mainNav(page).locator('.k-gobar-town');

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

/** The room on screen: its title marker is in the page, and on the Town the bar's Town button is the current page. */
async function expectRoom(page, room) {
  await expect(page.locator(`.v10-room[data-room="${room}"]`)).toBeAttached();
  if (room === 'town') await expect(townButton(page)).toHaveAttribute('aria-current', 'page');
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
  for (const tab of ['dungeons', 'crew', 'hq', 'tavern']) {
    test(`from the ${tab} room (bar visible)`, async ({ app: { page } }) => {
      await boot(page);
      await selectRoom(page, { dungeons: 'Dungeons', crew: 'Crew', hq: 'HQ', tavern: 'Tavern' }[tab]); // the Town's places
      await expectRoom(page, tab);
      await dismissTip(page);
      await oneTapToTown(page);
    });
  }

  test('from an open sheet (Settings): the bar is above the sheet', async ({ app: { page } }) => {
    await boot(page);
    await openMenuItem(page, 'Settings');
    await expect(page.getByRole('dialog', { name: /settings/i }).first()).toBeVisible();
    await oneTapToTown(page);
    await expect(page.getByRole('dialog', { name: /settings/i })).toHaveCount(0);
  });

  test('from a raid (full screen): the bar is above the raid', async ({ app: { page } }) => {
    await boot(page);
    await tapDefend(page);
    await expect(page.locator('.v5-raid')).toBeVisible({ timeout: 15_000 });
    await oneTapToTown(page);
    await expect(page.locator('.v5-raid')).toHaveCount(0);
  });
});
