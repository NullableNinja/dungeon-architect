// Package B prototypes 02 (the Crew roster, "Org Chart") and 03 (the monster file), in the real browser at the phone
// sizes: every surface they add passes axe (0 serious), has no text under 12 px, no visible control under 44 px, and
// every control's accessible name contains its visible text. Runs with the phone smoke (playwright.config.mjs).
import { readFileSync } from 'node:fs';
import { runAxe, tinyText } from './a11y-probe.mjs';
import { button, dismissAway, dismissTip, expect, mainNav, SAVE_KEY, selectRoom, test } from './session.mjs';

const save = name => readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');
const serious = violations => violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => `${v.id} (${v.nodes}): ${v.sample.join(' | ')}`);

/** Visible controls of the Crew room and its sheets: size, and the accessible name holding the visible text. */
const controls = () => {
  const norm = s => (s ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
  const scope = [...document.querySelectorAll('[data-crew], [role="dialog"], [role="menu"]')];
  const out = { small: [], names: [] };
  for (const root of scope) for (const el of root.querySelectorAll('button, [role="button"], summary, input')) {
    if (!el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    if (el.closest('[inert], [aria-hidden="true"]')) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    // a card in the 3-column grid: both sides must reach 44
    if (r.width < 43.5 || r.height < 43.5) out.small.push(`${norm(el.innerText) || el.getAttribute('aria-label')} ${Math.round(r.width)}×${Math.round(r.height)}`);
    const label = el.getAttribute('aria-label');
    if (!label) continue;
    // visible text only (screen-reader-only spans are not visible text)
    const seen = [...el.childNodes].map(n => (n.nodeType === 3 ? n.textContent : n instanceof HTMLElement && !n.classList.contains('ds-sr') && n.checkVisibility() ? n.innerText : '')).join(' ');
    if (norm(seen) && /[a-z0-9]/.test(norm(seen)) && !norm(label).includes(norm(seen))) out.names.push(`"${norm(seen)}" not in "${label}"`);
  }
  return out;
};

/**
 * v1.0 S3: the Monster Mixer is one long page under a sticky footer, so at some scroll positions a control sits half
 * under the footer (axe target-size: "partially obscured"). A player scrolls; the check scrolls too: it nudges the page
 * until no visible control straddles the footer's top edge, then checks that viewport.
 */
async function clearOfFooter(page) {
  for (let i = 0; i < 4; i++) {
    const nudge = await page.evaluate(() => {
      const foot = document.querySelector('[data-crew] .k-footbar');
      if (!foot) return 0;
      const top = foot.getBoundingClientRect().top;
      for (const el of document.querySelectorAll('[data-crew] button, [data-crew] summary, [data-crew] input')) {
        if (foot.contains(el) || !el.checkVisibility()) continue;
        const r = el.getBoundingClientRect();
        if (r.top < top && r.bottom > top) return r.bottom - top + 8;
      }
      return 0;
    });
    if (!nudge) return;
    await page.evaluate(dy => { let el = document.querySelector('[data-crew]'); while (el && !(el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY))) el = el.parentElement; (el ?? document.scrollingElement).scrollBy(0, dy); }, nudge);
    await page.waitForTimeout(50);
  }
}

async function check(page, where) {
  await clearOfFooter(page);
  // let a surface's entrance (a pop-over scales in from opacity 0) finish first, or axe reads it as hidden text
  await page.waitForFunction(() => document.getAnimations().every(a => a.playState !== 'running' || !(a.effect?.target instanceof Element && a.effect.target.closest('[role="menu"], [role="dialog"]'))));
  expect(serious(await runAxe(page)), `${where}: axe serious/critical`).toEqual([]);
  expect(await page.evaluate(tinyText), `${where}: text under 12 px`).toEqual([]);
  const c = await page.evaluate(controls);
  expect(c.small, `${where}: controls under 44 px`).toEqual([]);
  expect(c.names, `${where}: accessible names without their visible text`).toEqual([]);
}

async function openCrew(page, name) {
  await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('crew-e2e')) { sessionStorage.setItem('crew-e2e', '1'); localStorage.setItem(key, raw); } }, { key: SAVE_KEY, raw: save(name) });
  await page.goto('./');
  await expect(mainNav(page)).toBeVisible();
  await dismissAway(page);
  await selectRoom(page, 'Crew');
  const okay = button(page, /^got it$/i);
  await dismissTip(page);
  for (let i = 0; i < 6 && await okay.first().isVisible().catch(() => false); i++) { await okay.first().tap(); await dismissTip(page); }
  await expect(page.locator('[data-crew] [data-monster-tile]').first()).toBeVisible();
}

for (const name of ['3h', '20h']) test(`the Org Chart and the monster file, ${name} save: axe, sizes, names`, async ({ app }, info) => {
  const { page } = app;
  await openCrew(page, name);
  await check(page, `${name} roster`);

  // filter sheet: the break room
  await page.locator('[data-crew-filter]').tap();
  const filter = page.getByRole('dialog', { name: 'Filter the crew' });
  await expect(filter).toBeVisible();
  await check(page, `${name} filter sheet`);
  await page.keyboard.press('Escape');
  await expect(filter).toBeHidden();

  // sort pop-over, then the grouped Dungeon sort
  await page.locator('[data-crew-sort]').tap();
  await expect(page.getByRole('menu', { name: 'Sort by' })).toBeVisible();
  await check(page, `${name} sort menu`);
  await page.locator('[data-opt="post"]').tap();
  await expect(page.locator('.cr-group h3').first()).toBeVisible();
  await check(page, `${name} grouped by dungeon`);

  // Crew actions menu
  await page.locator('[data-crew-actions]').tap();
  await expect(page.getByRole('menu', { name: 'Crew actions' })).toBeVisible();
  await check(page, `${name} actions menu`);
  await page.keyboard.press('Escape');

  // select mode: the selection bar
  await page.locator('[data-crew-select]').tap();
  const tiles = page.locator('[data-crew] [data-monster-tile]');
  for (let i = 0; i < 3; i++) await tiles.nth(i).tap();
  await expect(page.locator('[data-crew-selbar] .cr-seln b')).toHaveText('3');
  await check(page, `${name} select mode`);
  await page.locator('[data-crew-select]').tap();
  await expect(page.locator('[data-crew-selbar]')).toBeHidden();

  // v1.0 S3 Monster Mixer (the six-buildings plan): one page of sections. The footer is the open desks and Post idle;
  // Recruit, Staffing, Careers and Mergers are sections, and Staffing and Mergers expand in place (never a drawer).
  await expect(page.locator('.k-footbar [data-open-desks]')).toBeVisible();
  await expect(page.locator('[data-crew-post]')).toBeVisible();
  await expect(page.locator('#mx-recruit [data-candidate]').first()).toBeAttached();
  await page.locator('[data-mx-toggle="staffing"]').scrollIntoViewIfNeeded();
  await page.locator('[data-mx-toggle="staffing"]').tap();
  await expect(page.locator('[data-inline-panel="Staffing plan"]')).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Staffing plan' })).toHaveCount(0);
  await check(page, `${name} staffing section`);
  await page.locator('[data-mx-toggle="staffing"]').tap();
  const merge = page.locator('[data-mx-toggle="mergers"]');
  if (await merge.count()) {
    await merge.scrollIntoViewIfNeeded();
    await merge.tap();
    await check(page, `${name} mergers section`);
    await merge.tap();
  }
  await page.locator('#mx-recruit').scrollIntoViewIfNeeded();
  await check(page, `${name} recruit section`);
  await page.locator('#mx-crew').scrollIntoViewIfNeeded();

  // Staff every desk, from the Crew actions menu: the bill first
  await page.locator('[data-crew-actions]').tap();
  const fill = page.locator('[data-opt="fill"]');
  await expect(fill).toBeVisible();
  if (await fill.getAttribute('aria-disabled') !== 'true') {
    await fill.tap();
    await expect(page.getByRole('dialog', { name: 'Staff every desk' })).toBeVisible();
    await check(page, `${name} staff every desk`);
    await page.keyboard.press('Escape');
  } else {
    await page.keyboard.press('Escape');
    info.annotations.push({ type: 'skip', description: `${name}: Staff every desk had nothing to do` });
  }

  // the monster file: each tab, then Post
  await tiles.first().tap();
  const file = page.getByRole('dialog', { name: 'Personnel file' });
  await expect(file).toBeVisible();
  for (const tab of ['gear', 'overview', 'career', 'merge']) {
    await file.locator(`[data-file-tab="${tab}"]`).tap();
    await expect(file.locator(`[data-file-tab="${tab}"]`)).toHaveAttribute('aria-selected', 'true');
    await check(page, `${name} file ${tab}`);
  }
  await file.locator('[data-file-tab="gear"]').tap();
  await file.locator('.fl-slot').first().tap();
  await check(page, `${name} file stockroom`);
  await file.locator('[aria-label="Next monster"]').tap();
  await expect(file.locator('.fl-pos')).toHaveText(/^2 \/ /);
  await file.locator('[data-file-post]').tap();
  // v1.0 S3: posting is a step inside the one monster sheet, never a second sheet
  await expect(file.locator('[data-file-step="post"]')).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(1);
  await check(page, `${name} post step`);
  await file.locator('[data-file-back]').tap();
  await expect(file.locator('[data-file-tab="overview"]')).toBeVisible();
});
