// Staffing drag-and-drop (Package A prototype 04, change 20261225-claude-staffdrag-001) on a phone, on the 8-hour golden
// save (9 idle monsters; Dungeon 5 has open desks, the frontier Dungeon 6 is full): Crew › Staffing plan › Arrange posts.
// Drag a break-room monster onto an open desk (posted), drag a guard onto another full post (a swap), tap-tap a monster
// onto a post, then bench a guard by tap-tap; Undo. Every visible control on the board is at least 44 px and every text
// at least 12 px, mid-carry included, and axe finds nothing serious.
import { readFileSync } from 'node:fs';
import { runAxe } from './a11y-probe.mjs';
import { SAVE_KEY, dismissAway, dismissTip, expect, readCompany, selectRoom, test } from './session.mjs';

const golden = JSON.parse(readFileSync(new URL('../fixtures/saves/8h.json', import.meta.url), 'utf8'));
golden.company.lastOutcome = null;
const save = JSON.stringify(golden);
const serious = violations => violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => `${v.id} (${v.nodes}): ${v.sample.join(' | ')}`);

async function closeExplainers(page, wait = 0) {
  const okay = page.getByRole('button', { name: /^got it$/i });
  if (wait) await okay.first().waitFor({ timeout: wait }).catch(() => {});
  await dismissTip(page);
  for (let i = 0; i < 6 && await okay.first().isVisible().catch(() => false); i++) { await okay.first().tap(); await dismissTip(page); }
}
async function openBoard(page) {
  await page.addInitScript(({ key, raw }) => {
    if (sessionStorage.getItem('staff-e2e')) return;
    sessionStorage.setItem('staff-e2e', '1');
    localStorage.setItem(key, raw);
  }, { key: SAVE_KEY, raw: save });
  await page.goto('./');
  await dismissAway(page);
  await closeExplainers(page);
  await selectRoom(page, 'Crew');
  await closeExplainers(page, 2_000);
  // v1.0 S3: the Staffing plan is a section of the Monster Mixer page that expands in place
  await page.locator('[data-mx-toggle="staffing"]').scrollIntoViewIfNeeded();
  await page.locator('[data-mx-toggle="staffing"]').tap();
  await page.locator('[data-arrange-open]').tap();
  const board = page.locator('[data-staffing-board]');
  await expect(board).toBeVisible();
  await expect(page.getByRole('dialog'), 'v1.0 S3: Arrange opens in place on the Mixer page, not in a sheet').toHaveCount(0);
  return board;
}
const centre = async loc => { const b = await loc.boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
/** A mouse drag through the drag layer: press, a small move lifts, glide, release. */
async function drag(page, from, to) {
  await from.scrollIntoViewIfNeeded();
  const a = await centre(from);
  await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(a.x + 10, a.y - 4, { steps: 2 });
  await expect(page.locator('[data-staffing-board].sb-carrying')).toBeVisible();
  const b = await centre(to);
  await page.mouse.move(b.x, b.y, { steps: 10 });
  await page.mouse.up();
  await expect(page.locator('[data-staffing-board].sb-carrying')).toHaveCount(0);
}
const postOf = (company, uid, n) => {
  const d = company.dungeons.find(x => x.n === n);
  for (const [g, list] of Object.entries(d.bosses)) if (list.includes(uid)) return `boss:${g}`;
  for (const [t, list] of Object.entries(d.rooms)) if (list.includes(uid)) return `room:${t}`;
  return null;
};
async function checkSizes(page, where) {
  const r = await page.evaluate(() => {
    const root = document.querySelector('[data-staffing-board]');
    const visible = el => el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
    const small = [...root.querySelectorAll('button')].filter(visible).map(el => { const b = el.getBoundingClientRect(); return { t: (el.getAttribute('aria-label') ?? el.textContent).slice(0, 40), w: Math.round(b.width), h: Math.round(b.height) }; }).filter(b => b.w < 44 || b.h < 44);
    const tiny = [...root.querySelectorAll('*')].filter(el => visible(el) && [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(el => ({ t: el.textContent.trim().slice(0, 30), px: parseFloat(getComputedStyle(el).fontSize) })).filter(x => x.px < 12);
    return { small, tiny };
  });
  expect(r.small, `${where}: controls under 44 px`).toEqual([]);
  expect(r.tiny, `${where}: text under 12 px`).toEqual([]);
}

test.describe('staffing drag-and-drop', () => {
  test('drag a break-room monster onto an open desk, then swap two guards by drag', async ({ page }) => {
    const board = await openBoard(page);
    // Dungeon 5 has open desks: step back from the frontier.
    await board.getByRole('button', { name: 'Previous dungeon' }).tap();
    await expect(board).toHaveAttribute('data-staffing-board', '5');
    const idle = board.locator('[data-idle]').first();
    const uid = await idle.getAttribute('data-idle');
    const open = board.locator('[data-post]').filter({ has: page.locator('.sb-empty') }).first();
    const key = await open.getAttribute('data-post');
    await drag(page, idle, open);
    await expect(board.locator(`[data-post="${key}"] [data-guard="${uid}"]`)).toBeVisible();
    await expect.poll(async () => postOf(await readCompany(page), uid, 5)).toBe(key);
    // Swap: a guard dragged onto another full post trades places with that post's weakest guard.
    const full = board.locator('[data-post]').filter({ has: page.locator('[data-guard]') }).filter({ hasNot: page.locator('.sb-empty') });
    const a = full.nth(0), b = full.nth(1);
    const aKey = await a.getAttribute('data-post'), bKey = await b.getAttribute('data-post');
    const mover = await a.locator('[data-guard]').first().getAttribute('data-guard');
    const before = (await b.locator('[data-guard]').evaluateAll(els => els.map(e => e.dataset.guard)));
    // Mid-carry: every post is lit with its fit badge; sizes and axe hold.
    await a.evaluate(e => e.scrollIntoView({ block: 'center' }));
    const m = await centre(a.locator('[data-guard]').first());
    await page.mouse.move(m.x, m.y); await page.mouse.down(); await page.mouse.move(m.x + 10, m.y - 4, { steps: 2 });
    await expect(board.locator('[data-post] [data-drop]')).toHaveCount(await board.locator('[data-post]').count());
    await expect(board.locator('[data-drop="bench"]')).toBeVisible();
    await expect(board.locator(`[data-drop="${bKey}"]`)).toContainText(/PWR/);
    await checkSizes(page, 'mid-drag');
    const c = await centre(b);
    await page.mouse.move(c.x, c.y, { steps: 10 }); await page.mouse.up();
    await expect(board.locator(`[data-post="${bKey}"] [data-guard="${mover}"]`)).toBeVisible();
    const company = await readCompany(page);
    expect(postOf(company, mover, 5)).toBe(bKey);
    expect(before.some(u => postOf(company, u, 5) === aKey)).toBe(true); // the weakest took the old desk
  });

  test('REX22-01: a drag released off the board cancels and leaves the board open', async ({ page }) => {
    const board = await openBoard(page);
    const before = JSON.stringify((await readCompany(page)).dungeons.map(d => [d.rooms, d.bosses]));
    for (const from of [board.locator('[data-idle]').first(), board.locator('[data-guard]').first()]) {
      await from.scrollIntoViewIfNeeded();
      const a = await centre(from);
      await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(a.x + 10, a.y - 4, { steps: 2 });
      await expect(page.locator('[data-staffing-board].sb-carrying')).toBeVisible();
      // (5,5) is off the board (the HUD now that Arrange is inline on the Mixer page; it was a sheet's scrim): the release
      // cancels, and its click must not land anywhere.
      await page.mouse.move(5, 5, { steps: 10 }); await page.mouse.up();
      await expect(page.locator('[data-staffing-board].sb-carrying')).toHaveCount(0);
      await page.waitForTimeout(150);
      await expect(board, 'the board stays open').toBeVisible();
    }
    expect(JSON.stringify((await readCompany(page)).dungeons.map(d => [d.rooms, d.bosses])), 'nothing moved').toBe(before);
  });

  test('tap-tap: post a monster, bench a guard, then Undo', async ({ page }) => {
    const board = await openBoard(page);
    const idle = board.locator('[data-idle]').first();
    const uid = await idle.getAttribute('data-idle');
    await idle.tap();
    await expect(idle).toHaveAttribute('aria-pressed', 'true');
    await checkSizes(page, 'tap-carry');
    expect(serious(await runAxe(page, { include: '[data-staffing-board]' })), 'axe mid-carry').toEqual([]);
    // The frontier is full: the Heart's badge says who the swap sends to the break room.
    const heart = board.locator('[data-drop="boss:final"]');
    await expect(heart).toContainText(/Swap with/);
    await heart.tap();
    await expect(board.locator(`[data-post="boss:final"] [data-guard="${uid}"]`)).toBeVisible();
    await expect.poll(async () => postOf(await readCompany(page), uid, 6)).toBe('boss:final');
    // Bench that guard again by tap-tap on the break room.
    await board.locator(`[data-guard="${uid}"]`).tap();
    await board.locator('[data-drop="bench"]').tap();
    await expect(board.locator(`[data-idle="${uid}"]`)).toBeVisible();
    await expect.poll(async () => postOf(await readCompany(page), uid, 6)).toBeNull();
    await board.locator('[data-staff-undo]').tap();
    await expect(board.locator(`[data-post="boss:final"] [data-guard="${uid}"]`)).toBeVisible();
  });
});
