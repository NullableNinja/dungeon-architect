// docs/audits/61_QA_V011.md: the phone findings fixed in 20261225-claude-fixes-001, checked in the real browser at both
// phone sizes (the phone and small projects): the build sheet never covers the tile it spotlights, the Autopilot
// buttons are full-size touch targets, and a long party name never pushes the hero portraits over each other.
// Raid room (20261225-claude-raidroom-001): the Autopilot buttons live in the mode chip's pop-over beside Roll, and
// the party is one strip with small portraits.
import { readFileSync } from 'node:fs';
import { button, dismissAway, dismissSpeaker, expect, featureOn, SAVE_KEY, test, backToWhereItWas } from './session.mjs';

const save = name => readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');
async function load(page, name) {
  await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('qa61')) { sessionStorage.setItem('qa61', '1'); localStorage.setItem(key, raw); } }, { key: SAVE_KEY, raw: save(name) });
  await page.goto('./');
  // A save can open straight into its raid (no Main bar there): wait for either, then collect any away sheet.
  const away = page.getByRole('dialog', { name: 'While you were away' });
  await page.locator('nav[aria-label="Main"], .v5-raid').first().or(away).first().waitFor({ timeout: 20_000 });
  if (await away.waitFor({ timeout: 1_500 }).then(() => true, () => false)) await dismissAway(page);
  await backToWhereItWas(page); // GO bar (K1): the game opens to the Town; GO resumes the raid, Dungeons shows the statement
  const doors = button(page, /^open the doors$/i);
  if (await doors.isVisible().catch(() => false)) await doors.tap();
}
const box = (page, sel) => page.locator(sel).first().evaluate(el => { const r = el.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, height: r.height }; });

test('the build sheet keeps every spotlit work-order tile visible above it, and Sign off stays on screen', async ({ app }) => {
  const { page } = app;
  await load(page, 'raid-build');
  if (featureOn('raidCalm')) { // docs/96 (the lead): the build site is compact cards in the action zone, the board above
    const zone = page.locator('[data-calm-cards]');
    await expect(zone).toBeVisible();
    const cards = zone.locator('[data-calm-card]');
    const n = await cards.count(), vh = page.viewportSize().height;
    expect(n).toBeGreaterThan(0);
    for (let i = 0; i < n; i++) {
      await cards.nth(i).tap(); // opens it; its tile is spotlit on the board
      await expect.poll(async () => { const tile = await box(page, '.v61-spotlight'), top = (await box(page, '[data-calm-cards]')).top; return tile.bottom <= top && tile.top >= 0; },
        { message: `option ${i}: the spotlit tile is above the cards` }).toBe(true);
      expect((await box(page, '[data-calm-take]')).bottom, 'Sign off is on screen').toBeLessThanOrEqual(vh + 0.5);
    }
    return;
  }
  const sheet = page.getByRole('dialog', { name: 'Build site: one free job' });
  await expect(sheet).toBeVisible();
  const options = sheet.getByRole('radio');
  const n = await options.count();
  expect(n).toBeGreaterThan(0);
  const vh = page.viewportSize().height;
  for (let i = 0; i < n; i++) {
    await options.nth(i).tap();
    // The camera eases to the tile and the page scrolls the board clear of the sheet.
    await expect.poll(async () => {
      const tile = await box(page, '.v61-spotlight'), top = (await box(page, '.v61-build')).top;
      return tile.bottom <= top && tile.top >= 0;
    }, { message: `option ${i}: the spotlit tile is above the sheet` }).toBe(true);
    const hit = await page.locator('.v61-spotlight').first().evaluate(el => { const r = el.getBoundingClientRect(); return !!document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('.v61-build'); });
    expect(hit, `option ${i}: the tile's centre is not under the sheet`).toBe(false);
    const signoff = await box(page, '.v61-signoff');
    expect(signoff.bottom, 'Sign off is on screen without scrolling the sheet').toBeLessThanOrEqual(vh + 0.5);
  }
});

test('the Autopilot buttons are at least 44 px high and the raid HUD does not scroll sideways', async ({ app }) => {
  const { page } = app;
  await load(page, 'raid-roll');
  // S5's speaker card (the party's opening line) is up first: read it and tap Continue, as a player does
  await page.locator('[data-speaker-continue]').first().waitFor({ timeout: 3_000 }).catch(() => {});
  await dismissSpeaker(page);
  const chip = page.locator('[data-raid-mode-chip]');
  const c = await chip.boundingBox();
  expect(c.height, 'the mode chip').toBeGreaterThanOrEqual(44);
  await chip.tap();
  const group = page.getByRole('group', { name: 'Autopilot' });
  await group.scrollIntoViewIfNeeded();
  const sizes = await group.locator('button').evaluateAll(bs => bs.map(b => { const r = b.getBoundingClientRect(); return { name: b.textContent.trim(), w: r.width, h: r.height, right: r.right }; }));
  expect(sizes.length).toBeGreaterThanOrEqual(5); // the help "?" and the four modes
  for (const s of sizes) expect(s.h, `${s.name} height`).toBeGreaterThanOrEqual(44);
  for (const s of sizes) expect(s.right, `${s.name} stays on screen`).toBeLessThanOrEqual(page.viewportSize().width);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
});

test('a long party name never pushes the hero portraits over each other or off screen', async ({ app }) => {
  const { page } = app;
  await load(page, 'state-division'); // Postal: "A cleric and their enthusiastic bodyguard"
  const resume = page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: /^resume$/i });
  if (await resume.isVisible().catch(() => false)) await resume.tap();
  const doors = button(page, /^open the doors$/i);
  if (await doors.isVisible({ timeout: 2_000 }).catch(() => false)) await doors.tap();
  // docs/96 (calm, preview first): the status band's line 2 carries the portraits and the objective
  const [heroes, face, goalSel] = featureOn('raidCalm') ? ['.rc-heroes', '.rc-face', '.rc-goal'] : ['.rr-party-heroes', '.v5-hero-portrait', '.s2-goal'];
  await expect(page.locator(heroes)).toBeVisible();
  const vw = page.viewportSize().width;
  const faces = await page.locator(`${heroes} ${face}`).evaluateAll(els => els.map(e => { const r = e.getBoundingClientRect(); return { left: r.left, right: r.right, width: r.width }; }));
  expect(faces.length).toBeGreaterThanOrEqual(2);
  for (let i = 1; i < faces.length; i++) expect(faces[i].left, `portrait ${i} starts after portrait ${i - 1} ends`).toBeGreaterThanOrEqual(faces[i - 1].right);
  for (const f of faces) { expect(f.right).toBeLessThanOrEqual(vw); expect(f.width).toBeGreaterThanOrEqual(32); } // raid room: a compact strip
  // S2: the party's name is the header title; the HP and goal start after the last portrait
  const goal = await box(page, goalSel);
  expect(goal.left, 'the goal starts after the last portrait').toBeGreaterThanOrEqual(faces.at(-1).right);
  expect(goal.right).toBeLessThanOrEqual(vw);
});
