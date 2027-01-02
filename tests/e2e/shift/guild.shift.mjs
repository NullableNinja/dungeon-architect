// K1, M4: the Guild shell on the isolated build, at 320, 360, 390 and 430 px. H1's engine through its view bridge, S2's
// formation, tactics, dispatch card and return beat, S5's battle for "watch a floor". Home → send → away (next floor,
// watch, recall) → the return beat → home; time away is fought on open (the same rule); a bad save opens fresh; axe
// clean; one live line; no tap target under the controls.
import { expect, test } from '@playwright/test';
import { AXE_SOURCE, AXE_TAGS } from '../a11y-probe.mjs';
import { coveredByControls } from './guard.mjs';

const KEY = 'da:guild:1';
const saved = page => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? 'null'), KEY);
const noSideScroll = page => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
async function axe(page, where) {
  if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ content: AXE_SOURCE });
  const out = await page.evaluate(tags => window.axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] }), AXE_TAGS);
  return out.violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => `${where}: ${v.id} ${v.nodes.slice(0, 3).map(n => n.target).join(' ')}`);
}
async function open(page) {
  await page.goto('./');
  // A new town keeps this place locked (S7's world); open the mode directly, and its save opens the place on the map.
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('da:shift:mode:1', 'guild'); });
  await page.reload();
  await expect(page.locator('main[data-mode="guild"]')).toBeVisible();
}
/** Edit the save while the Guild is closed (an open Guild saves itself every two seconds and on page hide). */
async function editClosed(page, edit) {
  await page.locator('header [data-modes]').tap();
  await page.evaluate(([k, f]) => { const s = JSON.parse(localStorage.getItem(k)); new Function('s', f)(s); localStorage.setItem(k, JSON.stringify(s)); }, [KEY, edit]);
  await page.locator('.wm [data-mode="guild"]').tap();
  await expect(page.locator('main[data-mode="guild"]')).toBeVisible();
}

test('home → send → away (watch, recall) → the return beat → home; axe; one live line; nothing under the controls', async ({ page }, info) => {
  test.setTimeout(120_000);
  await open(page);
  const main = page.locator('main[data-mode="guild"]');
  await expect(main).toHaveAttribute('data-guild', 'home');
  await expect(page.locator('[data-formation]')).toBeVisible();
  expect(await noSideScroll(page)).toBe(true);
  const issues = [...await axe(page, 'home')];
  expect(await coveredByControls(page)).toEqual([]);
  // Tactics for one member (S2's editor), then the grotto and Send.
  await page.locator('[data-tactics-for]').first().tap();
  await expect(page.locator('[data-tactics]')).toBeVisible();
  await page.locator('[data-dest="mushroom_grotto"]').tap();
  if (info.project.name === 'w390') await page.screenshot({ path: info.outputPath('gd-1-home.png') });
  await page.locator('[data-send]').tap();
  await expect(main).toHaveAttribute('data-guild', 'away');
  await expect(page.locator('[data-announce]')).toContainText('set out');
  await expect(page.locator('[data-next-floor]')).toContainText('Next floor in');
  expect((await saved(page)).sortie).not.toBeNull();
  // M8: the away screen shows the party (four, with HP) and the route's floors, the current one marked.
  await expect(page.locator('[data-away-member]')).toHaveCount(4);
  await expect(page.locator('[data-floors] li')).toHaveCount(10);
  await expect(page.locator('[data-floors] li.is-now')).toHaveText('1');
  // Q3 release fix (6): the away cards' text is 12 px or more.
  expect(await page.locator('[data-away-member] *').evaluateAll(els => els.filter(e => e.childElementCount === 0 && (e.textContent || '').trim() && parseFloat(getComputedStyle(e).fontSize) < 12).map(e => e.textContent)), 'away text under 12 px').toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'the away screen fits its width').toBe(true);
  issues.push(...await axe(page, 'away'));
  // Watch a floor: S5's battle plays the floor the engine will fight; closing it changes nothing.
  await page.locator('[data-watch]').tap();
  await expect(page.locator('[data-watching]')).toBeVisible();
  if (info.project.name === 'w390') await page.screenshot({ path: info.outputPath('gd-2-watch.png') });
  const skip = page.locator('[data-watching] [data-skip]');
  if (await skip.isVisible().catch(() => false)) await skip.tap();
  const cont = page.locator('[data-watching] .sh-stage-end button');
  await expect(cont).toBeVisible({ timeout: 20_000 });
  await cont.tap();
  await expect(page.locator('[data-watching]')).toHaveCount(0);
  // Recall: the party comes home and the return beat shows once.
  await page.locator('[data-recall]').tap();
  await expect(main).toHaveAttribute('data-guild', 'back');
  await expect(page.locator('[data-return-beat]')).toBeVisible();
  await expect(page.locator('[data-return-beat] [data-stop]')).toHaveAttribute('data-stop', 'recalled'); // Q3 (b): a recall, not "Route finished" (S2's words)
  issues.push(...await axe(page, 'return'));
  expect(await page.locator('[aria-live], [role="status"]').evaluateAll(els => els.filter(e => !e.closest('.sh-stage')).length), 'one live line').toBe(1);
  await page.locator('[data-return-beat] [data-done]').tap();
  await expect(main).toHaveAttribute('data-guild', 'home');
  await page.reload(); // seen once: not again
  await expect(main).toHaveAttribute('data-guild', 'home');
  expect(issues).toEqual([]);
});

test('time away is fought on open: a grotto run finished while away shows the return beat', async ({ page }) => {
  await open(page);
  await page.locator('[data-dest="mushroom_grotto"]').tap();
  await page.locator('[data-send]').tap();
  await expect(page.locator('main[data-mode="guild"]')).toHaveAttribute('data-guild', 'away');
  await editClosed(page, 's.lastSettled -= 20 * 60_000;'); // 20 minutes away: more than the 10 floors
  await expect(page.locator('main[data-mode="guild"]')).toHaveAttribute('data-guild', 'back');
  await expect(page.locator('[data-return-beat]')).toBeVisible();
  const g = await saved(page);
  expect(g.sortie).toBeNull();
  expect(g.lastReport).not.toBeNull();
});

test('a save that cannot be read opens a fresh Guild with a note; the picker says where the party is', async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('./');
  await page.evaluate(k => { localStorage.clear(); localStorage.setItem('da:shift:mode:1', 'guild'); localStorage.setItem(k, '{nope'); }, KEY);
  await page.reload();
  await expect(page.locator('[data-resume-note]')).toHaveText("Couldn't read your last Guild, so this one starts fresh.");
  await page.locator('header [data-modes]').tap();
  await expect(page.locator('.wm [data-mode="guild"]')).toContainText('Party at the hall');
  expect(errors).toEqual([]);
});

// Lead, 2 Jan (Q3's blocker): every preset tap crashed the Guild and saved the crash (the label was saved as the id).
test('every tactics preset applies, saves an engine id and survives a reload; an old label save opens repaired', async ({ page }) => {
  test.setTimeout(90_000);
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await open(page);
  await page.locator('[data-tactics-for]').first().tap();
  const chips = page.locator('[data-preset]');
  const n = await chips.count();
  expect(n).toBe(7);
  for (let i = 0; i < n; i++) {
    await chips.nth(i).tap();
    await expect(chips.nth(i)).toHaveAttribute('aria-checked', 'true');
  }
  await page.reload();
  await expect(page.locator('main[data-mode="guild"]')).toBeVisible();
  const ids = (await saved(page)).roster.map(a => a.plan.preset);
  expect(ids.every(p => ['balanced', 'aggressive', 'defensive', 'boss_hunter', 'treasure', 'experience', 'survival'].includes(p))).toBe(true);
  await editClosed(page, "s.roster[0].plan = { preset: 'Balanced' };");
  await expect(page.locator('[data-formation]')).toBeVisible();
  expect(errors).toEqual([]);
});
