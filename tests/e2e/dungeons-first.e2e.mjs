// Package A prototype 03, "Dungeons, board first", with staffing on the board (change 20261225-claude-dungeons-first-001),
// on a phone and a small phone. The board takes most of the screen; the break room tray stages idle monsters; drag one
// onto a post, or tap it and then a post; Best team fills this dungeon; Upgrade posts ×10 commits ten steps; sizes and
// axe hold mid-carry. On the 20-hour save's dense frontier board, a tap in two far stops' overlap goes to the nearer one.
import { readFileSync } from 'node:fs';
import { runAxe } from './a11y-probe.mjs';
import { SAVE_KEY, dismissAway, dismissTip, expect, readCompany, selectRoom, test } from './session.mjs';

const fixture = name => { const g = JSON.parse(readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8')); g.company.lastOutcome = null; return JSON.stringify(g); };
const serious = violations => violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => `${v.id} (${v.nodes}): ${v.sample.join(' | ')}`);
/** Who sits where in every dungeon, order-free. */
const roster = company => JSON.stringify(company.dungeons.map(d => [...Object.entries(d.bosses).flatMap(([g, l]) => l.map(u => `${d.n}:boss:${g}:${u}`)), ...Object.entries(d.rooms).flatMap(([t, l]) => l.map(u => `${d.n}:room:${t}:${u}`))].sort()));
const postOf = (company, uid, n) => {
  const d = company.dungeons.find(x => x.n === n);
  for (const [g, list] of Object.entries(d.bosses)) if (list.includes(uid)) return `boss:${g}`;
  for (const [t, list] of Object.entries(d.rooms)) if (list.includes(uid)) return `room:${t}`;
  return null;
};

async function closeExplainers(page, wait = 0) {
  const okay = page.getByRole('button', { name: /^got it$/i });
  if (wait) await okay.first().waitFor({ timeout: wait }).catch(() => {});
  await dismissTip(page);
  for (let i = 0; i < 6 && await okay.first().isVisible().catch(() => false); i++) { await okay.first().tap(); await dismissTip(page); }
}
async function openDungeons(page, save = '8h') {
  await page.addInitScript(({ key, raw }) => {
    if (sessionStorage.getItem('df-e2e')) return;
    sessionStorage.setItem('df-e2e', '1');
    localStorage.setItem(key, raw);
  }, { key: SAVE_KEY, raw: fixture(save) });
  await page.goto('./');
  await dismissAway(page);
  await closeExplainers(page);
  await selectRoom(page, 'Dungeons');
  await closeExplainers(page, 2_000);
  const home = page.locator('[data-board-first]');
  await expect(home).toBeVisible();
  return home;
}
const centre = async loc => { const b = await loc.boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
/** A post on screen (inside the board, not under its floating pills) matching `filter` (run in the page). */
async function postOnScreen(page, kind = 'open') {
  return page.evaluate(kind => {
    const view = document.querySelector('.df-board').getBoundingClientRect();
    const pills = [...document.querySelectorAll('.df-float > *')].map(e => e.getBoundingClientRect());
    const inside = r => r.top > view.top + 4 && r.bottom < view.bottom - 4 && r.left > view.left && r.right < view.right && !pills.some(p => !(r.right < p.left || r.left > p.right || r.bottom < p.top || r.top > p.bottom));
    for (const el of document.querySelectorAll('[data-post]')) {
      const r = el.getBoundingClientRect();
      if (el.style.opacity === '0' || !inside(r) || !el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))) continue;
      let open;
      if (el.dataset.post.startsWith('boss:')) open = !!el.querySelector('.df-empty');
      else { const [a, b] = (el.querySelector('.bs-staff')?.dataset.badge ?? '0/0').split('/').map(Number); open = a < b; }
      if (kind === 'open' ? open : !open) return el.dataset.post;
    }
    return null;
  }, kind);
}
/** Open the break room with an open post on screen: on a small phone the board may need a pan (tray closed) first. */
async function trayWithOpenPost(page, home) {
  for (let i = 0; i < 6; i++) {
    await home.locator('[data-break-room-open]').tap();
    const key = await postOnScreen(page, 'open');
    if (key) return key;
    await home.locator('[data-break-room-open]').tap(); // Done: the tray closes, the board pans freely again
    const s = await home.locator('.bs-stage').boundingBox();
    const [from, to] = i % 2 ? [0.2, 0.8] : [0.8, 0.2];
    await page.mouse.move(s.x + s.width / 2, s.y + s.height * from); await page.mouse.down();
    await page.mouse.move(s.x + s.width / 2 + 20, s.y + s.height * to, { steps: 8 }); await page.mouse.up();
    await page.waitForTimeout(300);
  }
  return null;
}
async function checkSizes(page, where) {
  const r = await page.evaluate(() => {
    const roots = [...document.querySelectorAll('[data-break-room], .df-head, .df-float, .df-tools, .v1p-desk-row')];
    const visible = el => el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
    const all = sel => roots.flatMap(root => [...root.querySelectorAll(sel)]);
    const small = all('button').filter(visible).map(el => { const b = el.getBoundingClientRect(); return { t: (el.getAttribute('aria-label') ?? el.textContent).slice(0, 40), w: Math.round(b.width), h: Math.round(b.height) }; }).filter(b => b.w < 44 || b.h < 44);
    const tiny = all('*').filter(el => visible(el) && [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(el => ({ t: el.textContent.trim().slice(0, 30), px: parseFloat(getComputedStyle(el).fontSize) })).filter(x => x.px < 12);
    return { small, tiny };
  });
  expect(r.small, `${where}: controls under 44 px`).toEqual([]);
  expect(r.tiny, `${where}: text under 12 px`).toEqual([]);
}

test.describe('Dungeons, board first', () => {
  test('tall phones are board-first too (Tommy\'s v0.33 shot: the old stack above a 20% board)', async ({ page }) => {
    for (const [w, h] of [[412, 915], [430, 932]]) {
      const p = await page.context().newPage();
      await p.setViewportSize({ width: w, height: h });
      await openDungeons(p, '20h');
      await expect(p.locator('[data-board-first]')).toBeVisible();
      const share = await p.evaluate(() => document.querySelector('.df-board').getBoundingClientRect().height / innerHeight);
      expect(share, `${w}x${h}: board share`).toBeGreaterThan(0.55);
      await p.close();
    }
  });
  test('the board takes most of the screen on every save', async ({ page }, info) => {
    for (const save of ['fresh', '3h', '20h']) {
      const p = await page.context().newPage();
      await openDungeons(p, save);
      const share = await p.evaluate(() => document.querySelector('.df-board').getBoundingClientRect().height / innerHeight);
      // 390 x 844: over half the screen (61% measured); 360 x 640 keeps 45% under the same HUD, header and nav.
      expect(share, `${save}: board share`).toBeGreaterThan(info.project.name === 'small' ? 0.45 : 0.55);
      await checkSizes(p, `${save} board`);
      expect(serious(await runAxe(p, { include: '[data-board-first]' })), `${save} axe`).toEqual([]);
      await p.close();
    }
  });

  test('drag a monster from the break room onto an open desk; Undo puts it back', async ({ page }) => {
    const home = await openDungeons(page);
    // the 8 h save: the frontier (D6) is full, Dungeon 5 has open desks
    await home.getByRole('button', { name: 'Previous dungeon' }).tap();
    const key = await trayWithOpenPost(page, home);
    expect(key, 'an open post on screen').toBeTruthy();
    const idle = home.locator('[data-idle]').first();
    const uid = await idle.getAttribute('data-idle');
    const a = await centre(idle);
    await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(a.x + 10, a.y - 6, { steps: 2 });
    await expect(home).toHaveAttribute('data-carrying', 'true');
    await expect(home.locator(`[data-post="${key}"] .df-fit`)).toBeVisible();
    await checkSizes(page, 'mid-drag');
    const b = await centre(home.locator(`[data-post="${key}"]`));
    await page.mouse.move(b.x, b.y, { steps: 12 }); await page.mouse.up();
    await expect(home).not.toHaveAttribute('data-carrying', 'true');
    await expect.poll(async () => postOf(await readCompany(page), uid, 5)).toBe(key);
    await home.locator('[data-staff-undo]').tap();
    await expect.poll(async () => postOf(await readCompany(page), uid, 5)).toBeNull();
  });

  test('REX22-01: a drag released off the board cancels and leaves staffing open', async ({ page }) => {
    const home = await openDungeons(page);
    await home.locator('[data-break-room-open]').tap();
    await expect(home).toHaveAttribute('data-staffing', 'true');
    const before = JSON.stringify((await readCompany(page)).dungeons.map(d => [d.rooms, d.bosses]));
    const { width, height } = page.viewportSize();
    for (const [x, y] of [[5, 5], [width - 5, 5], [width / 2, height - 5]]) {
      const idle = home.locator('[data-idle]').first();
      const a = await centre(idle);
      await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(a.x + 10, a.y - 6, { steps: 2 });
      await expect(home).toHaveAttribute('data-carrying', 'true');
      await page.mouse.move(x, y, { steps: 10 }); await page.mouse.up();
      await expect(home).not.toHaveAttribute('data-carrying', 'true');
      await page.waitForTimeout(150);
      await expect(page.locator('[data-board-first]'), `released at ${x},${y}: still on the board`).toBeVisible();
      await expect(home, `released at ${x},${y}: staffing stays open`).toHaveAttribute('data-staffing', 'true');
    }
    expect(JSON.stringify((await readCompany(page)).dungeons.map(d => [d.rooms, d.bosses])), 'nothing moved').toBe(before);
  });

  test('tap a monster, then a post; axe and sizes hold mid-carry', async ({ page }) => {
    const home = await openDungeons(page);
    await home.getByRole('button', { name: 'Previous dungeon' }).tap();
    const key = await trayWithOpenPost(page, home);
    expect(key, 'an open post on screen').toBeTruthy();
    const idle = home.locator('[data-idle]').first();
    const uid = await idle.getAttribute('data-idle');
    await idle.tap();
    await expect(idle).toHaveAttribute('aria-pressed', 'true');
    await checkSizes(page, 'tap-carry');
    expect(serious(await runAxe(page, { include: '[data-board-first]' })), 'axe mid-carry').toEqual([]);
    await home.locator(`[data-post="${key}"]`).tap();
    await expect.poll(async () => postOf(await readCompany(page), uid, 5)).toBe(key);
  });

  test('Upgrade posts ×10 commits up to ten swaps (Undo restores); Best team fills this dungeon', async ({ page }) => {
    const home = await openDungeons(page);
    await home.getByRole('button', { name: 'Previous dungeon' }).tap();
    await home.locator('[data-break-room-open]').tap();
    // Upgrade posts: every dungeon, frontier first; ×10 lists at most ten swaps and commits them
    await home.locator('[data-upgrade-posts]').tap();
    const sheet = page.locator('[data-bulk="upgrade-posts"]');
    await expect(sheet).toBeVisible();
    await sheet.locator('[data-bulk-size="10"]').tap();
    await expect(sheet).toHaveAttribute('data-size', '10');
    const rows = await page.locator('.df-swaps > li').count();
    expect(rows).toBeGreaterThan(0);
    expect(rows).toBeLessThanOrEqual(10);
    const was = roster(await readCompany(page));
    await sheet.locator('[data-bulk-commit]').tap();
    await expect(sheet).toBeHidden();
    await expect.poll(async () => roster(await readCompany(page))).not.toBe(was);
    await expect(home.locator('[data-staff-undo]')).toContainText(`Upgrade posts (${rows})`);
    await home.locator('[data-staff-undo]').tap();
    await expect.poll(async () => roster(await readCompany(page))).toBe(was);
    const best = home.locator('[data-best-team]');
    await expect(best).toBeEnabled();
    await expect(best).toContainText(/move/);
    const before = JSON.stringify((await readCompany(page)).dungeons.find(d => d.n === 5));
    await best.tap();
    await expect(best).toBeDisabled();
    await expect.poll(async () => JSON.stringify((await readCompany(page)).dungeons.find(d => d.n === 5))).not.toBe(before);
  });

  test('far rows: a tap in two stops\' overlap goes to the nearer stop', async ({ page }) => {
    const home = await openDungeons(page, '20h');
    // Pan to the far rows (drag the board down), then find two overlapping tap boxes.
    const stage = home.locator('.bs-stage');
    const s = await stage.boundingBox();
    await page.mouse.move(s.x + s.width / 2, s.y + 60); await page.mouse.down();
    await page.mouse.move(s.x + s.width / 2, s.y + s.height - 20, { steps: 10 }); await page.mouse.up();
    await page.waitForTimeout(400);
    const pick = await page.evaluate(() => {
      const view = document.querySelector('.df-board').getBoundingClientRect();
      const pills = [...document.querySelectorAll('.df-float > *')].map(e => e.getBoundingClientRect());
      const free = (x, y) => y > view.top + 8 && y < view.bottom - 8 && x > view.left + 8 && x < view.right - 8 && !pills.some(p => x >= p.left && x <= p.right && y >= p.top && y <= p.bottom);
      const taps = [...document.querySelectorAll('button.bs-tap')].filter(e => e.style.opacity !== '0').map(e => ({ e, r: e.getBoundingClientRect() }));
      for (const A of taps) for (const B of taps) {
        if (A === B) continue;
        const l = Math.max(A.r.left, B.r.left), r = Math.min(A.r.right, B.r.right), t = Math.max(A.r.top, B.r.top), b = Math.min(A.r.bottom, B.r.bottom);
        if (r - l < 6 || b - t < 6) continue;
        // a point in the overlap that is nearer A's centre, where B's box is drawn on top
        const ac = [A.r.left + A.r.width / 2, A.r.top + A.r.height / 2], bc = [B.r.left + B.r.width / 2, B.r.top + B.r.height / 2];
        for (let k = 1; k < 8; k++) {
          const x = l + ((r - l) * k) / 8, y = t + ((b - t) * k) / 8;
          if (!free(x, y)) continue;
          if (Math.hypot(x - ac[0], y - ac[1]) + 2 >= Math.hypot(x - bc[0], y - bc[1])) continue;
          if (document.elementFromPoint(x, y)?.closest('.bs-tap') !== B.e) continue;
          return { x, y, want: A.e.getAttribute('aria-label'), top: B.e.getAttribute('aria-label') };
        }
      }
      return null;
    });
    test.skip(!pick, 'no overlapping far stops on screen at this size');
    await page.touchscreen.tap(pick.x, pick.y);
    // the sheet that opens is the nearer stop's (named after it), not the one drawn on top
    const want = pick.want.replace(/^Manage /, '').split(',')[0];
    await expect(page.getByRole('dialog').filter({ hasText: want }).first()).toBeVisible();
  });
});
