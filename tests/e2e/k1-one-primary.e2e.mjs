// K1, one red primary per screen (the lead's ruling with S2, 2026-12-27): GO is the one constant primary. A page button
// that does what GO's task does goes secondary; a page button for a different action stays primary and GO turns
// neutral (shell/GoBar.tsx usePagePrimary, v2-gobar.css). Counted in the real layout on the 20 h save.
import { readFileSync } from 'node:fs';
import { SAVE_KEY, backToWhereItWas, dismissAway, dismissTip, expect, goButton, redPrimaries, test } from './session.mjs';

const save = readFileSync(new URL('../fixtures/saves/20h.json', import.meta.url), 'utf8');
/**
 * The red primaries once the screen has settled, so the count is deterministic under load (I1, I2: a first attempt
 * could count during load). Waits for the web fonts, the network to go quiet (lazy chunks; capped) and every finite
 * animation and transition to end (entrances fade and slide buttons in; GO's colour eases to neutral), then reads until
 * the list has stayed the same for 500 ms (five reads 125 ms apart). Never longer than about 10 s.
 */
async function settledReds(page) {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await page.waitForLoadState('networkidle', { timeout: 5_000 }).catch(() => { /* art streams on use: quiet enough */ });
  const finite = () => page.evaluate(() => Promise.race([
    Promise.all(document.getAnimations().filter(a => a.effect?.getComputedTiming().iterations !== Infinity).map(a => a.finished.catch(() => undefined))),
    new Promise(r => setTimeout(r, 3_000)),
  ]).then(() => undefined));
  await finite();
  let last = JSON.stringify(await redPrimaries(page)), same = 0;
  for (let i = 0; i < 60 && same < 4; i++) {
    await page.waitForTimeout(125);
    const now = JSON.stringify(await redPrimaries(page));
    if (now === last) same++; else { same = 0; last = now; await finite(); }
  }
  return JSON.parse(last);
}
async function boot(page) {
  await page.addInitScript(([k, v]) => { if (sessionStorage.getItem('__s')) return; sessionStorage.setItem('__s', '1'); localStorage.clear(); localStorage.setItem(k, v);
    localStorage.setItem('dungeon-architect:v04:settings', JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off' })); }, [SAVE_KEY, save]);
  await page.goto('./');
  await page.getByRole('dialog', { name: 'While you were away' }).waitFor({ timeout: 5000 }).catch(() => {});
  await dismissAway(page); await dismissTip(page);
  await expect(goButton(page)).toBeVisible();
}

test('the Town shows at most one red primary (GO, or the page’s own with GO neutral)', async ({ app: { page } }) => {
  await boot(page);
  expect(await settledReds(page), 'red primaries on the Town').toHaveLength(1);
});

test('the 20 h statement shows at most one red primary', async ({ app: { page } }) => {
  // S2 applies the ruling on the Statement ("Next raid" is GO's Defend, so it goes secondary). Until that lands this is
  // an expected failure; S2 removes the next line in the same commit.
  test.fail(true, 'S2: the Statement’s Next raid is still red beside GO (lead ruling, 2026-12-27)');
  await boot(page);
  await backToWhereItWas(page); // the statement is read on Dungeons
  await expect(page.locator('.pa-next')).toBeVisible();
  await expect(goButton(page)).toBeVisible();
  expect((await settledReds(page)).length, 'red primaries on the statement').toBeLessThanOrEqual(1);
});
