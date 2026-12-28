// K1 (the lead's ruling, 2026-12-27, from Q3): in a raid the toast sits just under the status band (or, in S7's calm
// raid, which has none, the header), at the top of the board, and never over the action zone (Roll, Autopilot, the ticker) or a decision prompt; while the Incident Report
// card is up it waits. And the Incident Report's party title wraps to two lines instead of truncating. Measured at
// 390x844, 360x640 and 360x740.
import { readFileSync } from 'node:fs';
import { SAVE_KEY, dismissAway, dismissTip, expect, goButton, resumeRaid, test } from './session.mjs';

const raw = JSON.parse(readFileSync(new URL('../fixtures/saves/raid-roll.json', import.meta.url), 'utf8'));
// A real toast: a career notice the game turns into a toast on the next action (collecting the away pay), still up
// when GO opens the raid.
raw.company.careerNotice = [{ uid: 'm:1', career: 'enforcer' }];
const LONG_PARTY = 'A cleric and their enthusiastic bodyguard'; // a real party name (the 20 h save's last raid)

async function boot(page) {
  await page.addInitScript(([k, v]) => { if (sessionStorage.getItem('__s')) return; sessionStorage.setItem('__s', '1'); localStorage.clear(); localStorage.setItem(k, v);
    localStorage.setItem('dungeon-architect:v04:settings', JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off' })); }, [SAVE_KEY, JSON.stringify(raw)]);
  await page.goto('./');
  await dismissAway(page);
  await expect(goButton(page)).toBeVisible();
}
const overlap = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

test('in a raid the toast waits out the Incident Report, then sits under the status band, clear of the action zone', async ({ app: { page } }) => {
  await boot(page);
  await expect(page.locator('.ds-toast')).toBeVisible(); // the career notice, on the Town
  await resumeRaid(page);
  const card = page.locator('.v5-intro.s2-first');
  await expect(card).toBeVisible();
  await page.waitForTimeout(400);
  await expect(page.locator('.ds-toast'), 'no toast over the Incident Report').toHaveCount(0);
  await card.getByRole('button', { name: 'Open the doors' }).tap();
  // S5 (v1-s5 0a69270b): a fresh raid's first turn opens a speaker card (a popup in the modal lane). The toast waits
  // behind it too (toasts yield to popups), and shows once the player continues.
  const speaker = page.locator('[data-speaker-continue]');
  if (await speaker.waitFor({ timeout: 1_500 }).then(() => true, () => false)) {
    await expect(page.locator('.ds-toast'), 'no toast over the speaker card').toHaveCount(0);
    await speaker.tap();
  }
  const toast = page.locator('.ds-toast');
  await expect(toast).toBeVisible();
  await page.waitForTimeout(300); // its place settles with the board
  // S7's calm raid (docs/96, raidCalm: on in preview) has no status band and no ticker: the board starts where the band
  // was. So the toast is measured against the board's top, and against the band and the ticker when they are there.
  const box = async sel => ((await page.locator(sel).count()) ? page.locator(sel).first().boundingBox() : null);
  const [t, board, status, dock, ticker] = await Promise.all([toast.boundingBox(), box('.v5-board-wrap'), box('.rr-status'), box('.v5-raid-controls'), box('.rr-ticker')]);
  expect(t.y, 'at the top of the board').toBeGreaterThanOrEqual(board.y);
  if (status) expect(t.y, 'under the status band').toBeGreaterThanOrEqual(status.y + status.height);
  expect(overlap(t, dock), 'not over Roll / Autopilot').toBe(false);
  if (ticker) expect(overlap(t, ticker), 'not over the ticker').toBe(false);
  expect(t.y + t.height, 'on screen').toBeLessThanOrEqual(page.viewportSize().height);
});

test('the Incident Report shows a long party title in full, on at most two lines', async ({ app: { page } }) => {
  await boot(page);
  await resumeRaid(page); await dismissTip(page);
  const h2 = page.locator('.v5-intro.s2-first h2');
  await expect(h2).toBeVisible();
  const m = await h2.evaluate((el, name) => {
    el.textContent = name;
    const cs = getComputedStyle(el), lh = parseFloat(cs.lineHeight);
    return { clipped: el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1, ellipsis: cs.textOverflow === 'ellipsis' && cs.whiteSpace === 'nowrap',
      lines: Math.round(el.getBoundingClientRect().height / lh) };
  }, LONG_PARTY);
  expect(m.ellipsis, 'no single-line ellipsis').toBe(false);
  expect(m.clipped, 'nothing cut off').toBe(false);
  expect(m.lines, 'two lines at most').toBeLessThanOrEqual(2);
});
