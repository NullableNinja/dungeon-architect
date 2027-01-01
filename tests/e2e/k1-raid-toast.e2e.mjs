// K1, the toast lane (the lead's audit 2026-12-28, B13/B33): in a raid the toast sits in one lane just above the action
// dock, never over Roll/Autopilot, the ticker or the board's top, and it waits out a decision prompt (the Incident
// Report, the speaker card); it waits while the Quarterly Statement is open too. And the Incident Report's party title
// wraps to two lines instead of truncating. Measured at 390x844, 360x640 and 360x740.
import { readFileSync } from 'node:fs';
import { PREVIEW, SAVE_KEY, backToWhereItWas, dismissAway, dismissTip, expect, goButton, resumeRaid, test } from './session.mjs';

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

test('in a raid the toast waits out the Incident Report, then sits just above the dock, off the board top and the action zone', async ({ app: { page } }) => {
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
  // S7's calm raid (docs/96, raidCalm: on in preview) has its own band and no ticker: both are optional here.
  const box = async sel => ((await page.locator(sel).count()) ? page.locator(sel).first().boundingBox() : null);
  const [t, board, status, dock, ticker] = await Promise.all([toast.boundingBox(), box('.v5-board-wrap'), box('.v5-raid :is(.rr-status, .rc-band)'), box('.v5-raid-controls'), box('.rr-ticker')]);
  const zone = Math.min(dock.y, ticker ? ticker.y : Infinity); // the action zone starts at the ticker when there is one
  expect(t.y + t.height, 'just above the action zone').toBeLessThanOrEqual(zone);
  expect(zone - (t.y + t.height), 'in the lane next to the action zone').toBeLessThanOrEqual(24);
  expect(t.y, 'off the board\u2019s top half').toBeGreaterThanOrEqual(board.y + board.height / 2);
  if (status) expect(overlap(t, status), 'not over the status band').toBe(false);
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

// Audit B33: a career notice raised before the Statement does not sit on its Next raid / Do it row: it waits.
test('the toast waits while the Quarterly Statement is open', async ({ app: { page } }) => {
  const loss = JSON.parse(readFileSync(new URL('../fixtures/saves/8h.json', import.meta.url), 'utf8')); // its last raid was lost: the Statement opens
  loss.company.careerNotice = [{ uid: loss.company.monsters[0].uid, career: 'enforcer' }];
  await page.addInitScript(([k, v]) => { if (sessionStorage.getItem('__s')) return; sessionStorage.setItem('__s', '1'); localStorage.clear(); localStorage.setItem(k, v);
    localStorage.setItem('dungeon-architect:v04:settings', JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off' })); }, [SAVE_KEY, JSON.stringify(loss)]);
  await page.goto('./');
  await dismissAway(page);
  await expect(goButton(page)).toBeVisible();
  const toasts = page.locator('.ds-toast');
  const town = await toasts.count();
  await backToWhereItWas(page);
  await expect(page.locator(".pa-sheet[data-kind='statement']")).toBeVisible();
  await page.waitForTimeout(500);
  await expect(toasts, `no toast over the Statement (one was up on the Town: ${town})`).toHaveCount(0);
});

// S7 / S2 (docs/96, calm raid): nothing transient over the board's choice targets. At a calm build site the choice cards
// fill the dock and a tile is spotlit on the board: the toast (here a career notice raised on the Town) waits.
if (PREVIEW) test('in a calm raid the toast waits while the build site\u2019s choice cards are up', async ({ app: { page } }) => {
  const build = JSON.parse(readFileSync(new URL('../fixtures/saves/raid-build.json', import.meta.url), 'utf8'));
  build.company.careerNotice = [{ uid: build.company.monsters[0].uid, career: 'enforcer' }];
  await page.addInitScript(([k, v]) => { if (sessionStorage.getItem('__s')) return; sessionStorage.setItem('__s', '1'); localStorage.clear(); localStorage.setItem(k, v);
    localStorage.setItem('dungeon-architect:v04:settings', JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off' })); }, [SAVE_KEY, JSON.stringify(build)]);
  await page.goto('./');
  await dismissAway(page);
  await expect(page.locator('.ds-toast')).toBeVisible(); // the career notice, on the Town
  await resumeRaid(page);
  await expect(page.locator('[data-calm-cards]')).toBeVisible();
  await page.waitForTimeout(500);
  await expect(page.locator('.ds-toast'), 'no toast while the choice is open').toHaveCount(0);
});
