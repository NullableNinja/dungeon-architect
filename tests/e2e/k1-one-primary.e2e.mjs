// K1, one red primary per screen (the lead's ruling with S2, 2026-12-27): GO is the one constant primary. A page button
// that does what GO's task does goes secondary; a page button for a different action stays primary and GO turns
// neutral (shell/GoBar.tsx usePagePrimary, v2-gobar.css). Counted in the real layout on the 20 h save.
import { readFileSync } from 'node:fs';
import { SAVE_KEY, backToWhereItWas, dismissAway, dismissTip, expect, goButton, redPrimaries, test } from './session.mjs';

const save = readFileSync(new URL('../fixtures/saves/20h.json', import.meta.url), 'utf8');
/** The red primaries once the screen has settled: entrances fade buttons in, so count until two reads 300 ms apart agree. */
async function settledReds(page) {
  let last = await redPrimaries(page);
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(300);
    const now = await redPrimaries(page);
    if (JSON.stringify(now) === JSON.stringify(last)) return now;
    last = now;
  }
  return last;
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
  expect((await settledReds(page)).length, 'red primaries on the statement').toBeLessThanOrEqual(1);
});
