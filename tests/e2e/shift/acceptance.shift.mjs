// K1, M1 (docs/99): the lead's acceptance scenario, on the dev server (the Test Lab is dev only):
// Test Lab "Fork · 38% HP" → a reload at the fork restores the identical state → choose a path → exactly 3 steps →
// the landing resolves once → play on to the report → a reload after the report pays exactly once.
// Every save is recorded (localStorage.setItem on the shift key), so "exactly" and "once" are read from what was written.
import { expect, test } from '@playwright/test';

const DEV = `http://localhost:${Number(process.env.SHIFT_DEV_PORT || 4873)}/`;
const KEY = 'da:shift:1', PROFILE = 'da:shift:profile:1';

test('acceptance: fork at 38% HP, reload, choose, 3 steps, resolve once, report pays once', async ({ page }) => {
  test.setTimeout(360_000); // a whole shift on the (unbundled) dev server
  await page.addInitScript(key => {
    const saves = JSON.parse(sessionStorage.getItem('__saves') || '[]');
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (this === window.localStorage && k === key) { saves.push(JSON.parse(v)); set.call(sessionStorage, '__saves', JSON.stringify(saves)); }
      return set.call(this, k, v);
    };
    window.__saves = () => JSON.parse(sessionStorage.getItem('__saves') || '[]');
  }, KEY);
  await page.goto(`${DEV}shift.html`);
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto(`${DEV}shift.html?lab`);
  await page.locator('[data-scenario="fork-38"]').tap();

  // At the fork: rolled 5, 3 steps left, the crew at 38%.
  const main = page.locator('main[data-phase]');
  await expect(main).toHaveAttribute('data-phase', 'fork');
  const atFork = await page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
  expect(atFork.phase).toMatchObject({ t: 'fork', roll: 5, stepsLeft: 3 });
  for (const c of atFork.crew) expect(c.hp).toBe(Math.max(1, Math.round(c.maxHp * 0.38)));
  await expect(page.locator('[data-choice]')).toHaveCount(2);

  // Reload at the fork: identical state, the same fork on screen, nothing applied by itself.
  await page.goto(`${DEV}shift.html`);
  await expect(main).toHaveAttribute('data-phase', 'fork');
  await expect(main).toHaveAttribute('data-seq', String(atFork.seq));
  await page.waitForTimeout(1500); // longer than any game wait: a fork never moves on its own
  expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY)).toEqual(atFork);
  await expect(main).toHaveAttribute('data-seq', String(atFork.seq));

  // Choose path A: one move of exactly 3 steps, then the landing resolves exactly once.
  const n0 = (await page.evaluate(() => window.__saves())).length;
  await page.locator('[data-choice="0"]').tap();
  await expect.poll(async () => (await page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY)).seq).toBe(atFork.seq + 2);
  await page.waitForTimeout(600);
  const after = (await page.evaluate(() => window.__saves())).slice(n0);
  const moved = after.filter(s => s.phase.t === 'landed');
  expect(moved, 'one move').toHaveLength(1);
  expect(moved[0].phase.path, 'exactly 3 steps').toHaveLength(3);
  expect(moved[0].seq).toBe(atFork.seq + 1);
  const resolved = after.filter(s => s.seq === atFork.seq + 2);
  expect(resolved.length, 'resolved once').toBeGreaterThanOrEqual(1);
  expect(new Set(resolved.map(s => JSON.stringify(s))).size, 'one resolution (saves of it agree)').toBe(1);
  expect(after.every(s => s.seq <= atFork.seq + 2), 'nothing past the resolution before a roll').toBe(true);
  const landed = resolved[0];
  expect(landed.at).toBe(moved[0].phase.at);
  expect(landed.phase.t).toBe('ready');
  expect(landed.crew[0].hp, 'the landing did something to the crew (sanctuary heals)').toBeGreaterThan(atFork.crew[0].hp);

  // Play on with Auto to the report; the player answers forks and offers.
  await page.locator('[data-speed]').tap();
  await page.locator('[data-auto]').tap();
  for (const end = Date.now() + 240_000; Date.now() < end;) {
    const phase = await main.getAttribute('data-phase').catch(() => null);
    if (phase === 'report' || phase === null) break;
    if (phase === 'fork') await page.locator('[data-choice="0"]').tap().catch(() => {});
    else if (phase === 'offer') await page.locator('.sh-slot button.sh-card, .sh-slot [data-offer] button').first().tap().catch(() => {});
    else if (phase === 'battle') { const skip = page.locator('[data-skip]'); if (await skip.isVisible().catch(() => false)) await skip.tap().catch(() => {}); else await page.waitForTimeout(150); }
    else await page.waitForTimeout(150);
  }
  await expect(main).toHaveAttribute('data-phase', 'report', { timeout: 60_000 });

  // The report pays once; a reload after it does not pay again.
  const paid = await page.evaluate(k => JSON.parse(localStorage.getItem(k)), PROFILE);
  expect(paid.settled).toHaveLength(1);
  await page.goto(`${DEV}shift.html`);
  await expect(main).toHaveAttribute('data-phase', 'report');
  await page.waitForTimeout(500);
  const again = await page.evaluate(k => JSON.parse(localStorage.getItem(k)), PROFILE);
  expect(again.gold, 'no second payment').toBe(paid.gold);
  expect(again.settled).toEqual(paid.settled);
  expect(again.xp).toEqual(paid.xp);
});
