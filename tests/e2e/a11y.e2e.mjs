// v1.0 W5 (docs/47_ACCESSIBILITY.md), C9: axe-core in the real browser on every room, the main drawers and the raid, at
// the phone sizes; no text under 12 px; dialog focus (take, trap, return); the live region; the readable-text setting.
// Runs with the phone smoke (playwright.config.mjs). The measuring helpers are shared with the manual a11y-probe.mjs.
import { readFileSync } from 'node:fs';
import { clearOfFooter, runAxe, tinyText } from './a11y-probe.mjs';
import { barItem, boardSettled, button, defendButton, dismissAway, dismissTip, expect, featureOn, mainNav, openMenuItem, resumeRaid, SAVE_KEY, selectRoom, test } from './session.mjs';

const save = name => readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');
const serious = violations => violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => `${v.id} (${v.nodes}): ${v.sample.join(' | ')}`);

async function closeExplainers(page) {
  const okay = button(page, /^got it$/i);
  await dismissTip(page);
  for (let i = 0; i < 6 && await okay.first().isVisible().catch(() => false); i++) { await okay.first().tap(); await dismissTip(page); }
}

/**
 * The raid's control row is sticky over the board, so at some scroll positions a board tile sits half under it (axe
 * target-size: "partially obscured"); the GO bar's height (v0.34) makes that likelier. A player scrolls; the check scrolls
 * too (S3's clearOfFooter pattern, crew.e2e): it nudges the tile's scroller until no tile straddles the row's top edge.
 */
async function clearOfRaidControls(page) {
  for (let i = 0; i < 6; i++) {
    const nudged = await page.evaluate(step => {
      // A board tile whose lower part is under something else (the sticky control row, or a card over the board).
      for (const el of document.querySelectorAll('.v5-raid button[data-tile], .v5-raid [data-tile] button')) {
        if (!el.checkVisibility()) continue;
        const r = el.getBoundingClientRect();
        if (r.height <= 0 || r.bottom <= 0 || r.top >= innerHeight) continue;
        const hit = document.elementFromPoint(r.left + r.width / 2, Math.min(innerHeight - 1, r.bottom - 2));
        if (!hit || el.contains(hit) || hit.contains(el)) continue;
        const top = hit.getBoundingClientRect().top;
        if (!(top > r.top && top < r.bottom)) continue;
        let box = el.parentElement;
        while (box && !(box.scrollHeight > box.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
        const sc = box ?? document.scrollingElement;
        const before = sc.scrollTop;
        sc.scrollBy(0, step % 2 === 0 ? r.bottom - top + 8 : -(r.height + 8)); // up and clear of it; else down out of view
        return sc.scrollTop !== before;
      }
      return false;
    }, i);
    if (!nudged && i > 0) return;
    await page.waitForTimeout(100);
  }
}

/**
 * S3's clearOfFooter (crew.e2e): the Monster Mixer is one long page under a sticky footer, so at some scroll positions a
 * control sits half under it (axe target-size: "partially obscured"); the GO bar's height (v0.34) makes that likelier on a
 * small phone. A player scrolls; the check nudges the page until no visible control straddles the footer's top edge.
 */
async function clearOfMixerFooter(page) {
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

/**
 * Q3 (20261227-claude-v1-q3-014): the screen has finished loading before it is measured. On a cold cache (the live
 * site's first run after a deploy) fonts, lazy chunks and art can still be arriving when axe runs, so contrast or text
 * size would be read mid-load. Waits for the web fonts, for the network to go quiet (lazy chunks; capped, since the
 * art keeps loading on use) and for every image on screen to decode. It changes when we measure, never what passes.
 */
async function settled(page) {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await page.waitForLoadState('networkidle', { timeout: 5_000 }).catch(() => { /* art streams on use: quiet enough */ });
  await page.evaluate(() => Promise.race([
    Promise.all([...document.images].filter(i => !i.complete && i.getClientRects().length).map(i => i.decode().catch(() => undefined))),
    new Promise(r => setTimeout(r, 5_000)),
  ]).then(() => undefined));
  await page.evaluate(() => document.fonts.ready.then(() => undefined)); // a lazy chunk can bring a new face
}

async function checkHere(page, where) {
  await settled(page);
  await clearOfFooter(page); // v1.0 S3: nothing half under a sticky footer (the Mixer's)
  expect(serious(await runAxe(page)), `${where}: axe serious/critical`).toEqual([]);
  expect(await page.evaluate(tinyText), `${where}: text under 12 px`).toEqual([]);
}

test('every room and the main drawers pass axe (0 serious) with no text under 12 px, on the 20-hour save', async ({ app }, info) => {
  const { page } = app;
  await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('a11y')) { sessionStorage.setItem('a11y', '1'); localStorage.setItem(key, raw); } }, { key: SAVE_KEY, raw: save('20h') });
  await page.goto('./');
  await expect(mainNav(page)).toBeVisible();
  const away = page.getByRole('dialog', { name: 'While you were away' });
  if (await away.isVisible().catch(() => false)) await checkHere(page, 'away sheet');
  await dismissAway(page);
  await closeExplainers(page);
  for (const room of ['Town', 'Dungeons', 'Crew', 'Blacksmith', 'Tavern', 'HQ', 'Company']) {
    await closeExplainers(page); // v0.13: a first-time card (e.g. a new Title) can pop up between rooms on a loaded runner
    await selectRoom(page, room);
    await closeExplainers(page);
    if (room === 'Crew') await clearOfMixerFooter(page);
    await checkHere(page, `${info.project.name} ${room}`);
  }
  // Drawers: the Menu, Settings, the Handbook, Everything, a Personnel file, the Town directory and the wallet.
  await button(page, 'Menu').tap();
  await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible(); // v1.0 S6: the Menu is the help hub sheet
  await checkHere(page, 'Menu');
  await page.keyboard.press('Escape');
  await openMenuItem(page, 'Settings');
  await checkHere(page, 'Settings');
  await button(page, 'Done').tap();
  await selectRoom(page, 'HQ');
  await page.locator('.v10-hq [data-hq="everything"]').tap();
  await checkHere(page, 'Everything, A to Z');
  await page.keyboard.press('Escape');
  await selectRoom(page, 'Crew');
  await closeExplainers(page);
  await page.locator('.v4-monster-list').getByRole('button').first().tap();
  await expect(page.getByRole('dialog', { name: 'Personnel file' })).toBeVisible();
  await checkHere(page, 'Personnel file');
  await page.keyboard.press('Escape');
  await openMenuItem(page, 'Employee Handbook');
  await expect(page.getByRole('dialog', { name: 'Employee Handbook' })).toBeVisible();
  await checkHere(page, 'Handbook');
  await page.keyboard.press('Escape');
  await selectRoom(page, 'Town');
  await page.locator('.tw-district').tap();
  await expect(page.getByRole('dialog', { name: 'Town directory' })).toBeVisible();
  await checkHere(page, 'Town directory');
  await page.keyboard.press('Escape');
  await page.locator('.ds-hud .ds-coin').first().tap();
  await expect(page.getByRole('dialog', { name: 'Wallet' })).toBeVisible();
  await checkHere(page, 'Wallet');
  await page.keyboard.press('Escape');
});

test('the raid: axe on the Incident Report and the board, and the live region reads the landing', async ({ app }, info) => {
  const { page } = app;
  await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('a11y')) { sessionStorage.setItem('a11y', '1'); localStorage.setItem(key, raw); } }, { key: SAVE_KEY, raw: save('raid-roll') });
  await page.goto('./');
  const report = page.getByRole('dialog', { name: /^incident report/i });
  // This save comes back with supervisor income waiting. v1.0 QA V1-09: the away sheet shows first, alone; the
  // Incident Report waits under it and opens once the sheet is collected.
  await dismissAway(page);
  await resumeRaid(page); // GO bar: a saved raid opens on the Town and GO resumes it (a no-op with the tab bar)
  await expect(report).toBeVisible();
  // R-033: the report takes focus and keeps Tab inside it.
  await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))).toBe(true);
  for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
  // K1 GO bar: the bar is drawn above every sheet and stays a Tab away ([data-focus-keep], focus.tsx).
  expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"], [data-focus-keep]')), 'Tab stays in the report (or the GO bar)').toBe(true);
  await checkHere(page, `${info.project.name} Incident Report`);
  await button(report, /^open the doors$/i).tap();
  await closeExplainers(page);
  await clearOfRaidControls(page);
  await boardSettled(page); // S2: the camera eases in and the plates settle first (I1: flaky under full load)
  await checkHere(page, `${info.project.name} raid board`);
  // The board legend shows the ring patterns as well as colours (R-056).
  if (featureOn('raidCalm')) { await page.locator('.rc-menu').tap(); await page.locator('[data-raid-menu-item="legend"]').tap(); } // docs/96: the legend moves into the raid menu
  else await page.locator('.v8b-legend-btn').tap();
  const legend = page.getByRole('dialog', { name: 'Board legend' });
  await expect(legend).toBeVisible();
  await expect(legend).toContainText('dashed: loot');
  await checkHere(page, 'Board legend');
  await page.keyboard.press('Escape');
  // R-087: one polite live region; a roll is read once the token lands.
  const live = page.locator('#a11y-live');
  await expect(live).toHaveAttribute('aria-live', 'polite');
  const coach = page.getByRole('button', { name: /^skip$/i });
  if (await coach.first().isVisible().catch(() => false)) await coach.first().tap();
  await button(page, /^(?:boss! )?roll dice$/i).tap();
  await expect(live).toHaveText(/Rolled \d/, { timeout: 10_000 });
});

test('dialog focus is taken, trapped and returned (Settings), and the readable-text setting swaps the fonts', async ({ app }) => {
  const { page } = app;
  // v1.0 S6: a save past Dungeon 1, so the walkthrough (E6, on in the preview build) does not cover Settings for a new company.
  await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('a11y')) { sessionStorage.setItem('a11y', '1'); localStorage.setItem(key, raw); } }, { key: SAVE_KEY, raw: save('3h') });
  await page.goto('./');
  await expect(mainNav(page)).toBeVisible();
  await dismissAway(page);
  await dismissTip(page);
  // v1.0 S6: the Menu is the help hub sheet; focus goes to its heading, the arrow keys walk its menu rows.
  const gear = page.getByRole('button', { name: 'Menu' });
  await gear.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible();
  await page.getByRole('menuitem', { name: /^Employee Handbook/ }).focus();
  await page.keyboard.press('ArrowUp'); // wraps from the first row to the last: Settings
  await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute('data-menu'))).toBe('settings');
  await page.keyboard.press('Enter');
  const sheet = page.getByRole('dialog', { name: 'Settings' });
  await expect(sheet).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.activeElement?.closest('[role="dialog"]')?.getAttribute('aria-label'))).toBe('Settings');
  for (let i = 0; i < 40; i++) await page.keyboard.press('Tab');
  expect(await page.evaluate(() => document.activeElement?.closest('[role="dialog"]')?.getAttribute('aria-label')), 'Tab stays in Settings').toBe('Settings');
  // R-042: the readable font and the large size, saved in settings.
  const before = await page.evaluate(() => getComputedStyle(document.querySelector('.v10-dialog-title')).fontFamily);
  expect(before).toMatch(/Caveat Brush/);
  await sheet.getByRole('checkbox', { name: 'Readable text' }).check();
  await sheet.getByRole('radio', { name: 'Large' }).check();
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.querySelector('.v10-dialog-title')).fontFamily)).toMatch(/^Nunito/);
  await expect.poll(() => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize))).toBe(18);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('dungeon-architect:v04:settings')))).toMatchObject({ font: 'readable', textSize: 'large' });
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute('aria-label'))).toBe('Menu');
  // Still usable at the large size: no sideways scrolling, the bar and Defend in view.
  expect(await page.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(defendButton(page)).toBeInViewport();
  await expect(barItem(page, 'Town')).toBeInViewport();
});

// v1.0 UX pass 2 (20261225-claude-v1-ux-001): the Big Call card (focus taken and kept inside), the fight panel in the
// battle's lower third, and the 2-loss autopilot pause all pass axe with no text under 12 px; every new control is 44 px.
// One test each: a context runs one company tab at a time (R-001's tab lock).
const seedUx2 = (page, raw, settings) => page.addInitScript(({ key, raw, settings }) => {
  if (sessionStorage.getItem('ux2')) return;
  sessionStorage.setItem('ux2', '1'); localStorage.setItem(key, raw);
  if (settings) localStorage.setItem('dungeon-architect:v04:settings', settings);
}, { key: SAVE_KEY, raw, settings });
async function tapSize(locator) {
  for (const b of await locator.all()) { const box = await b.boundingBox(); expect(box?.height ?? 0, 'tap height').toBeGreaterThanOrEqual(44); expect(box?.width ?? 0, 'tap width').toBeGreaterThanOrEqual(44); }
}

test('UX pass 2: the Big Call card under Auto-continue passes axe, keeps focus and has 44 px corridors', async ({ app }, info) => {
  const { page } = app;
  await seedUx2(page, save('raid-fork'), JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'continue' }));
  await page.goto('./');
  const card = page.getByRole('dialog', { name: /this fork decides the raid/i });
  // v0.13: the card waits until the away sheet closes (its 8 s timer must not run unseen), so close the sheet first.
  // docs/98 (`redesignC`): no away sheet; the return is collected for the player (a Today receipt line)
  if (!featureOn('redesignC')) await expect(page.getByRole('dialog', { name: 'While you were away' })).toBeVisible({ timeout: 20_000 });
  await expect(card).toHaveCount(0);
  await dismissAway(page);
  await resumeRaid(page); // GO bar: a saved raid opens on the Town and GO resumes it (a no-op with the tab bar)
  if (featureOn('raidCalm')) {
    // docs/96 (the lead): under calm the Big Call is chosen on the board: its prompt line counts down, the corridors are the targets
    const prompt = page.locator('[data-big-call-calm]');
    await expect(prompt).toBeVisible();
    await expect(prompt).toContainText('This fork decides the raid');
    await expect(prompt).toContainText(/Autopilot takes its pick in \d s/);
    await expect(card).toHaveCount(0);
    await clearOfRaidControls(page);
    await checkHere(page, `${info.project.name} Big Call (calm)`);
    await tapSize(page.locator('.bs-tap.fork-option'));
    await expect(prompt).toBeHidden({ timeout: 15_000 }); // unattended play never stalls: autopilot takes its pick
    return;
  }
  await expect(card).toBeVisible();
  await expect(card.locator('[data-big-call-timer]')).toBeVisible();
  await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('[data-big-call]'))).toBe(true);
  await clearOfRaidControls(page);
  await checkHere(page, `${info.project.name} Big Call`);
  await tapSize(card.locator('.ux2-bigcall-option'));
  // Unattended play never stalls: the card takes the Auto-path pick by itself.
  await expect(card).toBeHidden({ timeout: 15_000 });
});

test('UX pass 2: the fight panel passes axe with no text under 12 px', async ({ app }, info) => {
  const { page } = app;
  await seedUx2(page, save('raid-battle'));
  await page.goto('./');
  await dismissAway(page);
  await resumeRaid(page); // GO bar: a saved raid opens on the Town and GO resumes it (a no-op with the tab bar)
  await expect(page.locator('[data-fight-panel]')).toBeVisible();
  await checkHere(page, `${info.project.name} fight panel`);
});

test('UX pass 2: the 2-loss autopilot pause passes axe; its buttons are 44 px', async ({ app }, info) => {
  const { page } = app;
  const lost = JSON.parse(save('state-outcome'));
  test.skip(!lost.company?.lastOutcome, 'state-outcome has no statement');
  lost.company.lastOutcome = { ...lost.company.lastOutcome, won: false, abandoned: false, cleared: false, newDungeon: null };
  lost.company.lossStreak = 2;
  await seedUx2(page, JSON.stringify(lost), JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'continue' }));
  await page.goto('./');
  await dismissAway(page);
  await resumeRaid(page); // a saved raid opens on the Town and GO resumes it
  await selectRoom(page, 'Dungeons'); // the paused statement is read on Dungeons; the game opens on the Town
  const pause = page.locator('[data-auto-paused="losses"]');
  await expect(pause).toBeVisible();
  await closeExplainers(page);
  await checkHere(page, `${info.project.name} loss pause`);
  await tapSize(pause.locator('button'));
});

// C8-08 (docs/audits/2026-12-26-v029-final-qa.md): Settings › Text and Text size were browser-default fieldsets (a grey
// frame, a thin legend) beside the paper groups. They now read like the Motion group: no frame, the same legend type.
test('C8-08: the Text and Text size groups in Settings match the paper groups', async ({ app }) => {
  const { page } = app;
  // v1.0 S6: a save past Dungeon 1, so the walkthrough (E6, on in the preview build) does not cover Settings for a new company.
  await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('a11y')) { sessionStorage.setItem('a11y', '1'); localStorage.setItem(key, raw); } }, { key: SAVE_KEY, raw: save('3h') });
  await page.goto('./');
  await expect(mainNav(page)).toBeVisible();
  await dismissAway(page);
  await openMenuItem(page, 'Settings');
  const sheet = page.getByRole('dialog', { name: 'Settings' });
  await expect(sheet).toBeVisible();
  const look = await sheet.evaluate(root => {
    const css = el => { const s = getComputedStyle(el); return { border: s.borderTopWidth, weight: s.fontWeight, family: s.fontFamily, size: s.fontSize, color: s.color }; };
    const motion = root.querySelector('.ds-seg > legend');
    return {
      text: css(root.querySelector('.a11y-text-settings')), size: css(root.querySelector('.a11y-size')),
      textLegend: css(root.querySelector('.a11y-text-settings > legend')), sizeLegend: css(root.querySelector('.a11y-size > legend')), motion: css(motion),
    };
  });
  expect(look.text.border).toBe('0px');
  expect(look.size.border).toBe('0px');
  for (const k of ['weight', 'family', 'size', 'color']) {
    expect(look.textLegend[k], `Text legend ${k}`).toBe(look.motion[k]);
    expect(look.sizeLegend[k], `Text size legend ${k}`).toBe(look.motion[k]);
  }
});
