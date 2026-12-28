// S2 (the lead, a11y:144, v0.36.11): once the board has settled every tile button on it keeps a clear 24 px target that
// no other button's box (tile button, name plate, Red Tape tag) covers, and a stop off the board takes no hits at all (it
// was two boxes stacked at the board's right edge, the lower one 48×21 px clear: axe target-size). The stricter reads
// (badges and art too; centres) are logged for the follow-up, not asserted: a neighbour's step coin can sit on a tile.
// The raid board on the raid-roll save at every size; the Dungeons board's read is logged for the follow-up.
import { readFileSync } from 'node:fs';
import { SAVE_KEY, boardSettled, button, dismissAway, dismissTip, expect, resumeRaid, selectRoom, tapsCovered, test } from './session.mjs';

const save = name => readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');
async function boot(page, name) {
  await page.addInitScript(([k, v]) => { if (sessionStorage.getItem('__clear')) return; sessionStorage.setItem('__clear', '1'); localStorage.clear(); localStorage.setItem(k, v); }, [SAVE_KEY, save(name)]);
  await page.goto('./');
  await page.getByRole('dialog', { name: 'While you were away' }).waitFor({ timeout: 5000 }).catch(() => {});
  await dismissAway(page);
}
async function closeExplainers(page) {
  const okay = button(page, /^got it$/i);
  await dismissTip(page);
  for (let i = 0; i < 6 && await okay.first().isVisible().catch(() => false); i++) { await okay.first().tap(); await dismissTip(page); }
}
const onBoard = page => page.evaluate(() => [...document.querySelectorAll('.bs-stage button.bs-tap')].filter(b => !getComputedStyle(b).clipPath.startsWith('inset(50%')).length);

test('the raid board: every tile button keeps a clear target once settled, and off-board stops take no hits', async ({ app }) => {
  const { page } = app;
  await boot(page, 'raid-roll');
  await resumeRaid(page);
  const report = page.getByRole('dialog', { name: /^incident report/i });
  await expect(report).toBeVisible();
  await button(report, /^open the doors$/i).tap();
  await closeExplainers(page);
  await boardSettled(page);
  expect(await onBoard(page), 'tile buttons on the board').toBeGreaterThan(2);
  expect(await tapsCovered(page)).toEqual([]);
  console.log('diagnostic, art:', JSON.stringify(await tapsCovered(page, { art: true })), 'centres:', JSON.stringify(await tapsCovered(page, { centres: true })));
  // The stops the camera fit leaves off the right edge are clipped away, not stacked on the edge.
  const edge = await page.evaluate(() => {
    const st = document.querySelector('.bs-stage').getBoundingClientRect();
    return [...document.querySelectorAll('.bs-stage button.bs-tap')].filter(b => { const r = b.getBoundingClientRect(); return r.left >= st.right - 1 || r.right <= st.left + 1; })
      .filter(b => !getComputedStyle(b).clipPath.startsWith('inset(50%')).map(b => b.getAttribute('aria-label'));
  });
  expect(edge, 'off-board boxes not clipped').toEqual([]);
});

// The Dungeons board on the 20 h save: logged, not yet asserted. Its dense far rows let neighbouring tile buttons and
// plates overlap (axe passes it in a11y's room sweep); S2 follow-up reported to the lead with this read.
test('the Dungeons board on the 20h save: the cover read, for the follow-up', async ({ app }) => {
  const { page } = app;
  await boot(page, '20h');
  await selectRoom(page, 'Dungeons');
  await closeExplainers(page);
  await expect(page.locator('.bs-stage')).toBeVisible({ timeout: 20_000 });
  await boardSettled(page);
  expect(await onBoard(page), 'tile buttons on the board').toBeGreaterThan(2);
  console.log('dungeons 20h cover:', JSON.stringify(await tapsCovered(page)), 'art:', JSON.stringify(await tapsCovered(page, { art: true })));
});
