// Audit P-01 (E3, 2026-12-28): in the preview build, the "New in preview" menu's Live events screen must never trap the
// player. The lead's general rule: Back, Town and Escape always close the top overlay. The bar's Back steps out one level
// (Live events → the menu → closed); Town closes it all and lands on the Town. Preview builds only (the menu is preview's).
import { readFileSync } from 'node:fs';
import { backToWhereItWas, dismissAway, dismissTip, expect, mainNav, PREVIEW, SAVE_KEY, test } from './session.mjs';

const save = readFileSync(new URL('../fixtures/saves/3h.json', import.meta.url), 'utf8');
const sheet = page => page.locator('.pv-sheet');
const hub = page => page.locator('.pv-sheet .le-hub--embedded');

async function boot(page) {
  await page.addInitScript(([k, v]) => {
    if (sessionStorage.getItem('__seeded')) return;
    sessionStorage.setItem('__seeded', '1');
    localStorage.clear();
    localStorage.setItem(k, v);
    localStorage.setItem('dungeon-architect:v04:settings', JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off' }));
  }, [SAVE_KEY, save]);
  await page.goto('./');
  await dismissAway(page);
  await dismissTip(page);
}
async function openLiveEvents(page) {
  await page.locator('.pv-fab').tap();
  await page.locator('.pv-row', { hasText: 'Live events' }).tap();
  await expect(hub(page)).toBeVisible();
}

test.describe('audit P-01: preview Live events always lets you out', () => {
  test.skip(!PREVIEW, 'The New in preview menu exists only in the preview build (VITE_PREVIEW=1).');

  test('the bar’s Back steps out: Live events, then the menu', async ({ app: { page } }, info) => {
    await boot(page);
    await openLiveEvents(page);
    const back = mainNav(page).locator('.k-gobar-back');
    await expect(back).toBeEnabled();
    await page.screenshot({ path: `out/${info.project.name}/e3-preview-live-events.png` });
    await back.tap();
    await expect(hub(page)).toHaveCount(0);
    await expect(page.locator('.pv-sheet .pv-list')).toBeVisible();
    await back.tap();
    await expect(sheet(page)).toHaveCount(0);
  });

  test('Town closes it all in one tap', async ({ app: { page } }) => {
    await boot(page);
    await openLiveEvents(page);
    await mainNav(page).locator('.k-gobar-town').tap();
    await expect(sheet(page)).toHaveCount(0);
    await expect(page.locator('.v10-room[data-room="town"]')).toBeAttached();
  });

  test('Escape steps out too', async ({ app: { page } }) => {
    await boot(page);
    await openLiveEvents(page);
    await page.keyboard.press('Escape');
    await expect(hub(page)).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(sheet(page)).toHaveCount(0);
  });
});

test('preview Live events fits above the bar: the Shredder’s play row is on screen', async ({ app: { page } }, info) => {
  test.skip(!PREVIEW, 'Preview build only.');
  await boot(page);
  await openLiveEvents(page);
  await page.locator('.le-hub--embedded .k-tabs').getByRole('tab').nth(2).tap();
  const play = page.locator('.le-hub--embedded .k-footbar').first();
  await expect(play).toBeVisible();
  const [playBottom, barTop] = await Promise.all([
    play.evaluate(el => el.getBoundingClientRect().bottom),
    mainNav(page).evaluate(el => el.getBoundingClientRect().top),
  ]);
  expect(playBottom, 'the play row ends above the GO bar').toBeLessThanOrEqual(barTop + 1);
  await page.screenshot({ path: `out/${info.project.name}/e3-preview-shredder.png` });
});

// Q3 (2026-12-28): in the non-calm raid layout the strip's event name overflowed at 360 wide ("Shred Week": 80 px of text
// in a 73 px box). It steps down to caption size and ellipsises; nothing in the strip may overflow its box.
test('the raid strip’s event name fits its box', async ({ app: { page } }, info) => {
  test.skip(!PREVIEW, 'Live events run in the preview build only.');
  await page.addInitScript(([key, raw]) => {
    if (sessionStorage.getItem('rr')) return;
    sessionStorage.setItem('rr', '1'); localStorage.setItem(key, raw);
    localStorage.setItem('dungeon-architect:v04:settings', JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off', board: 'classic' }));
  }, [SAVE_KEY, readFileSync(new URL('../fixtures/saves/raid-roll.json', import.meta.url), 'utf8')]);
  await page.goto('./');
  await dismissAway(page);
  await backToWhereItWas(page);
  const doors = page.getByRole('button', { name: /^open the doors$/i });
  await doors.waitFor({ timeout: 20_000 });
  await doors.tap();
  for (const name of [/^got it$/i, /^skip tip$/i, /^skip$/i, /^continue$/i]) { const b = page.getByRole('button', { name }).first(); if (await b.isVisible().catch(() => false)) await b.tap(); }
  // Preview raids are calm (raidCalm on): the same strip opens from the status band's event chip, in a sheet. Q3 saw it in
  // the non-calm raid column, as wide as the screen; the sheet is held to that width here so the measure is the same.
  await page.locator('[data-raid-event-chip]').tap();
  // Held to the raid column's width, and narrower: the name never runs past its button, and in the column it shows whole.
  const name = page.locator('.le-strip .le-strip-name');
  for (const w of [page.viewportSize().width - 30, 290]) {
    await page.locator('.le-strip').evaluate((el, px) => { el.style.width = `${px - 16}px`; el.style.boxSizing = 'border-box'; }, w); // the raid column's strip: the screen less its 8 px margins
    await expect(name).toBeVisible();
    const fit = await name.evaluate(el => {
      const b = el.querySelector('b'), r = el.getBoundingClientRect(), t = b.getBoundingClientRect();
      return { box: Math.round(r.width), nameRight: Math.round(t.right - r.left), text: b.scrollWidth, shown: b.clientWidth };
    });
    console.log(`[${info.project.name}] ${w}px strip name`, JSON.stringify(fit));
    expect(fit.nameRight, `at ${w}px the name stays inside its button`).toBeLessThanOrEqual(fit.box + 1);
    // The raid column's strip is about 30 px under the screen's width (Q3 at 360: a 73 px name box): there the whole name shows.
    if (w !== 290) expect(fit.text, 'in the raid column the whole name shows, not "Shred We…"').toBeLessThanOrEqual(fit.shown + 1);
  }
  await page.locator('.le-strip').evaluate((el, px) => { el.style.width = `${px - 16}px`; }, page.viewportSize().width);
  await page.locator('.le-strip').screenshot({ path: `out/${info.project.name}/e3-raid-strip.png` });
});
