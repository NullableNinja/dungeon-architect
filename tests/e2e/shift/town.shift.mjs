// K1, M6 + M5: the world map is the shell's home (S7's World in place of the temporary picker), and the Blacksmith
// place opens the roster host (S5's screens over H1's roster). At 320, 360, 390 and 430 px: the map's five places open
// their modes and "Town" comes back; the roster's tabs render, hiring refuses without Gold and says why, an evolution
// opens from a monster's card; axe clean; one live line outside S5's screens; nothing under the controls.
import { expect, test } from '@playwright/test';
import { AXE_SOURCE, AXE_TAGS } from '../a11y-probe.mjs';
import { coveredByControls } from './guard.mjs';

async function axe(page, where) {
  if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ content: AXE_SOURCE });
  const out = await page.evaluate(tags => window.axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] }), AXE_TAGS);
  return out.violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => `${where}: ${v.id} ${v.nodes.slice(0, 3).map(n => n.target).join(' ')}`);
}

test('the town map opens every mode and Town comes back; the map says what is waiting', async ({ page }) => {
  await page.goto('./');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.locator('[data-screen="world"]')).toBeVisible();
  await expect(page.locator('.wm [data-mode]')).toHaveCount(5);
  // M8: the release label under the map names the build (the preview server serves `npm run build:shift`).
  await expect(page.locator('footer[data-build]')).toHaveText(/^Foldhaven preview · build [0-9a-f]{7,}\+? · \d{4}-\d{2}-\d{2}$/);
  const issues = [...await axe(page, 'map')];
  // A new town: the Guild and the District are locked with the world engine's reasons, and a tap opens nothing.
  await expect(page.locator('.wm [data-mode="guild"]')).toHaveAttribute('aria-disabled', 'true');
  await expect(page.locator('.wm [data-mode="enterprise"]')).toHaveAttribute('aria-disabled', 'true');
  await expect(page.locator('.wm')).toContainText('Opens after your first Defense clear.');
  // A first Defense clear opens the Guild; a District save opens the District.
  await page.evaluate(() => {
    localStorage.setItem('da:shift:profile:1', JSON.stringify({ v: 1, gold: 0, ore: 0, xp: {}, settled: [], clears: 1, threat: 1 }));
    localStorage.setItem('da:shift:mode:1', 'enterprise');
  });
  await page.reload();
  await page.locator('header [data-modes]').tap();
  await expect(page.locator('.wm [data-mode="guild"]')).not.toHaveAttribute('aria-disabled', 'true');
  for (const [mode, main] of [['defense', '[data-screen="prep"]'], ['expedition', '[data-screen="expedition-prep"]'], ['enterprise', 'main[data-mode="enterprise"]'], ['guild', 'main[data-mode="guild"]'], ['roster', 'main[data-mode="roster"]']]) {
    await page.locator(`.wm [data-mode="${mode}"]`).tap();
    await expect(page.locator(main)).toBeVisible();
    // S5's intro card on a mode's first entry (not the Blacksmith): once, then gone for good.
    if (mode !== 'roster' && mode !== 'enterprise') { // (the District was entered above, to open it)
      await expect(page.locator(`[data-mode-intro="${mode}"]`)).toBeVisible();
      await page.locator('[data-intro-ok]').tap();
      await expect(page.locator('[data-mode-intro]')).toHaveCount(0);
      await page.locator('[data-modes]').first().tap();
      await page.locator(`.wm [data-mode="${mode}"]`).tap();
      await expect(page.locator(main)).toBeVisible();
      await expect(page.locator('[data-mode-intro]')).toHaveCount(0);
    }
    await page.locator('[data-modes]').first().tap();
    await expect(page.locator('[data-screen="world"]')).toBeVisible();
  }
  // A trip in progress shows on the Road.
  await page.locator('.wm [data-mode="expedition"]').tap();
  await page.locator('[data-set-out]').tap();
  await page.locator('[data-roll]').tap();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('da:expedition:1'))?.day)).toBe(1);
  await page.locator('header [data-modes]').tap();
  await expect(page.locator('.wm [data-mode="expedition"]')).toContainText('Trip in progress · day 1 of 30');
  expect(issues).toEqual([]);
});

test('the roster host: tabs, hiring says why without Gold, an evolution from a monster card; axe; nothing covered', async ({ page }) => {
  await page.goto('./');
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('da:shift:mode:1', 'roster'); });
  await page.reload();
  const main = page.locator('main[data-mode="roster"]');
  await expect(main).toBeVisible();
  await expect(page.locator('[data-gold]')).toHaveText('0 Gold');
  await expect(page.locator('[data-units] article, [data-units] section').first()).toBeVisible();
  const issues = [...await axe(page, 'roster')];
  expect(await coveredByControls(page)).toEqual([]);
  // Q3 release fix (7): the four tabs sit on one row, fully shown from 360 px up.
  const tabs = await page.locator('[data-tab-btn]').evaluateAll(els => els.map(e => Math.round(e.getBoundingClientRect().top)));
  expect(new Set(tabs).size, `tab rows at ${page.viewportSize().width} px`).toBe(1);
  if (page.viewportSize().width >= 360) expect(await page.locator('.rs-tabs').evaluate(e => e.scrollWidth <= e.clientWidth + 1), 'all four tabs visible').toBe(true);
  // M8: your units first; the hiring board is its own tab.
  await expect(page.locator('[data-board]')).toHaveCount(0);
  await page.locator('[data-tab-btn="hire"]').tap();
  await expect(main).toHaveAttribute('data-tab', 'hire');
  issues.push(...await axe(page, 'hire'));
  // Hiring without Gold: the engine's reason on the live line, nothing hired.
  const before = await page.evaluate(() => localStorage.getItem('da:roster:1'));
  // (a fresh board can carry a free recruit, so tap one that costs Gold)
  const dear = page.locator('[data-hire]').filter({ hasNotText: / 0 Gold$/ }).first();
  if (await dear.count()) {
    await dear.tap();
    await expect(page.locator('[data-announce]')).toHaveText('Not enough Gold.');
    expect(await page.evaluate(() => localStorage.getItem('da:roster:1'))).toBe(before);
  }
  for (const t of ['smith', 'training']) {
    await page.locator(`[data-tab-btn="${t}"]`).tap();
    await expect(main).toHaveAttribute('data-tab', t);
    issues.push(...await axe(page, t));
  }
  await page.locator('[data-tab-btn="units"]').tap();
  // A monster card's Evolution opens S5's picker; the Back link is readable on the dark page (Q3 c: was 1.14:1).
  const evolve = page.locator('[data-evolve]').first();
  await expect(evolve).toBeVisible();
  {
    await evolve.tap();
    await expect(page.locator('[data-announce]')).toHaveCount(0); // S5's picker has its own status line (Q3 d)
    await expect(main).toHaveAttribute('data-tab', 'evolve');
    issues.push(...await axe(page, 'evolve'));
    await page.locator('[data-back]').tap();
    await expect(main).toHaveAttribute('data-tab', 'units');
  }
  expect(issues).toEqual([]);
  await page.locator('header [data-modes]').tap();
  await expect(page.locator('.wm [data-mode="roster"]')).toContainText('4 heroes · 3 monsters');
});
