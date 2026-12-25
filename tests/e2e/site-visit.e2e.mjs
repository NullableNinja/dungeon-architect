// v1 Competitor Analysis (docs/54, change 20261225-claude-site-visit-build-001): a Site Visit on a phone. The 8-hour
// golden save has the department open (Dungeon 4 cleared). The visit is deterministic (company seed and visit number),
// so this plays the same visit every run, at 4× under Auto, from HQ to the filed Field Report.
import { readFileSync } from 'node:fs';
import { SAVE_KEY, dismissAway, dismissTip, expect, readCompany, selectRoom, test } from './session.mjs';

const save = readFileSync(new URL('../fixtures/saves/8h.json', import.meta.url), 'utf8');
const PREFS = 'dungeon-architect:site-visit:prefs';

/** Every visible control in the Site Visit screen is at least 44 px; every visible text at least 12 px. */
async function checkSizes(page, where) {
  const r = await page.evaluate(() => {
    const root = document.querySelector('[data-site-visit]');
    const small = [...root.querySelectorAll('button')].filter(b => b.checkVisibility({ visibilityProperty: true, opacityProperty: true }))
      .map(b => ({ b, r: b.getBoundingClientRect() })).filter(x => x.r.width < 43.5 || x.r.height < 43.5).map(x => `${x.b.getAttribute('aria-label') ?? x.b.textContent} ${Math.round(x.r.width)}x${Math.round(x.r.height)}`);
    const tiny = [];
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.parentElement;
      if (!n.textContent.trim() || !el || !el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || el.closest('[aria-hidden="true"]')) continue;
      const size = parseFloat(getComputedStyle(el).fontSize);
      if (size < 11.9) tiny.push(`${n.textContent.trim().slice(0, 30)} ${size}px`);
    }
    return { small, tiny, width: document.scrollingElement.scrollWidth, inner: window.innerWidth };
  });
  expect(r.small, `${where}: targets under 44 px`).toEqual([]);
  expect(r.tiny, `${where}: text under 12 px`).toEqual([]);
  expect(r.width, `${where}: no sideways scroll`).toBeLessThanOrEqual(r.inner);
}

async function openDepartment(page) {
  await page.addInitScript(({ key, raw, prefs }) => {
    if (sessionStorage.getItem('sv-e2e')) return;
    sessionStorage.setItem('sv-e2e', '1');
    localStorage.setItem(key, raw);
    localStorage.setItem('dungeon-architect:site-visit:prefs', prefs);
  }, { key: SAVE_KEY, raw: save, prefs: JSON.stringify({ auto: true, speed: 4 }) });
  await page.goto('./');
  await dismissAway(page);
  await dismissTip(page);
  await selectRoom(page, 'HQ');
  await page.locator('.v10-hq [data-hq="site_visit"]').tap();
  const screen = page.getByRole('dialog', { name: 'Competitor Analysis' }).first();
  await expect(screen).toBeVisible();
  await expect(page.locator('[data-applicant]')).toHaveCount(3);
  return screen;
}

test('Competitor Analysis: start a Site Visit from HQ and play it to the Field Report at 4×', async ({ app }, info) => {
  const { page } = app;
  test.setTimeout(9 * 60_000);
  await openDepartment(page);
  await checkSizes(page, 'applicants');
  await page.locator('[data-start-visit]').tap();
  await expect(page.locator('[data-sheet="pick"]')).toBeVisible({ timeout: 15_000 });
  await checkSizes(page, 'onboarding pick');
  if (info.project.name !== 'phone') return; // the small phone checks the layout; the full visit plays once
  await expect(page.locator('.sv-battle').first()).toBeAttached({ timeout: 60_000 });
  await checkSizes(page, 'battle');
  const report = page.locator('[data-sheet="report"]');
  await expect(report).toBeVisible({ timeout: 8 * 60_000 });
  await checkSizes(page, 'field report');
  await expect(report.locator('[data-report="gold"]')).toBeVisible();
  const before = await readCompany(page);
  expect(before.siteVisit.stage).toBe('over');
  await page.locator('[data-file-report]').tap();
  await expect(page.locator('[data-stop-line]')).toContainText('good place to stop');
  const after = await readCompany(page);
  expect(after.siteVisit ?? null).toBeNull();
  expect(after.siteVisits.filed).toBe(1);
  expect(after.gold).toBeGreaterThan(before.gold);
  expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)), PREFS)).toEqual({ auto: true, speed: 4 });
});
