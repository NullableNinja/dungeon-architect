// Raid room (change 20261225-claude-raidroom-001; Tommy: "I like the dynamic board, I just wish I could see more of
// it"), in the real browser at the phone sizes: the board's share of the screen (390×844 and 412×915 in the phone
// project, 360×640 in the small one), with nothing pushed off screen; the whole-board view and its way back; the
// boss-room plates keeping their text inside the box and under the stops; the Classic board in the same layout.
import { readFileSync } from 'node:fs';
import { boardSettled, button, dismissAway, expect, featureOn, SAVE_KEY, test, backToWhereItWas } from './session.mjs';

const save = name => readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');
const SETTINGS_KEY = 'dungeon-architect:v04:settings';
async function load(page, { board = 'diorama' } = {}) {
  await page.addInitScript(({ key, raw, skey, settings }) => {
    if (sessionStorage.getItem('rr')) return;
    sessionStorage.setItem('rr', '1'); localStorage.setItem(key, raw); localStorage.setItem(skey, settings);
  }, { key: SAVE_KEY, raw: save('raid-roll'), skey: SETTINGS_KEY, settings: JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off', board }) });
  await page.goto('./');
  await dismissAway(page);
  await backToWhereItWas(page); // GO bar (K1): the game opens to the Town; GO resumes the raid, Dungeons shows the statement
  const doors = button(page, /^open the doors$/i);
  await doors.waitFor({ timeout: 20_000 });
  await doors.tap();
  for (const name of [/^got it$/i, /^skip tip$/i, /^skip$/i, /^continue$/i]) { const b = button(page, name).first(); if (await b.isVisible().catch(() => false)) await b.tap({ timeout: 2_000 }).catch(() => {}); } // DEMO-1 (v0.36.7): session.mjs's speaker locator handler may press Continue first
  await expect(page.locator('.v5-raid .v5-board-viewport')).toBeVisible();
}
/** The board's height on screen, above the control row, as a share of the viewport; and what else must stay on it. */
const measure = page => page.evaluate(() => {
  // v0.34: with the GO bar the raid screen ends at the bar, so the share is of the space above it.
  const vh = innerHeight - (document.querySelector('nav.k-gobar')?.getBoundingClientRect().height ?? 0), q = s => document.querySelector(s)?.getBoundingClientRect();
  const board = q('.v5-raid .v5-board-viewport'), controls = q('.v5-raid-controls'), strip = q('.rr-ticker'), content = document.querySelector('.v4-content');
  const clear = Math.max(0, Math.min(vh, board.bottom, controls.top) - Math.max(0, board.top));
  return { share: clear / vh, boardH: board.height, stripBottom: strip ? strip.bottom : 0 /* docs/96 (calm): no quote strip; S5's ticker floats over the board's foot */, controlsTop: controls.top, controlsBottom: controls.bottom, vh, screenH: innerHeight,
    innerScroll: content ? content.scrollHeight - content.clientHeight : 0, docWidth: document.scrollingElement.scrollWidth, vw: innerWidth };
});

test('the board takes most of the raid screen, and nothing is pushed off it', async ({ app }, info) => {
  const { page } = app;
  await load(page);
  const sizes = info.project.name === 'small' ? [[360, 640]] : [[390, 844], [412, 915]];
  for (const [w, h] of sizes) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(400);
    const m = await measure(page);
    info.annotations.push({ type: 'board share', description: `${w}x${h}: ${(m.share * 100).toFixed(1)}% (board ${Math.round(m.boardH)} px)` });
    // Before this change: 35.5% at 390x844, 37.3% at 412x915, 32.5% clear of the control row at 360x640.
    // Under the GO bar the share is of the space above the bar; S2 (s2-029) freed the raid's room, so the floors are back.
    expect(m.share, `${w}x${h} board share`).toBeGreaterThanOrEqual(h >= 800 ? 0.55 : 0.4);
    expect(m.stripBottom, `${w}x${h}: the narration sits above the control row`).toBeLessThanOrEqual(m.controlsTop + 1);
    expect(m.controlsBottom, `${w}x${h}: the control row is on screen`).toBeLessThanOrEqual(m.vh + 1);
    expect(m.innerScroll, `${w}x${h}: the raid fits without scrolling`).toBeLessThanOrEqual(1);
    expect(m.docWidth).toBeLessThanOrEqual(m.vw);
  }
});

test('the whole board: a tap shows every stop, a second tap follows the party, and a hop returns to the party', async ({ app }) => {
  const { page } = app;
  await load(page);
  const viewport = page.locator('.v5-raid .bs-viewport');
  const zoom = page.locator('[data-board-zoom]');
  await expect(zoom).toHaveAttribute('aria-pressed', 'false');
  const z = await zoom.boundingBox();
  expect(Math.min(z.width, z.height)).toBeGreaterThanOrEqual(44);
  await zoom.tap();
  await expect(viewport).toHaveAttribute('data-overview', 'true');
  await expect(zoom).toHaveAttribute('aria-pressed', 'true');
  await page.waitForTimeout(300); // reduced motion: the camera cuts; leave a frame for the overlay to be placed
  const inside = await page.evaluate(() => {
    const v = document.querySelector('.v5-raid .bs-viewport').getBoundingClientRect();
    const taps = [...document.querySelectorAll('.v5-raid .bs-tap')].map(t => { const r = t.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    return { n: taps.length, out: taps.filter(p => p.x < v.left || p.x > v.right || p.y < v.top || p.y > v.bottom).length };
  });
  expect(inside.n).toBeGreaterThan(10);
  expect(inside.out, 'every stop is on the board').toBe(0);
  await zoom.tap();
  await expect(viewport).not.toHaveAttribute('data-overview');
  // Following the party stays the default during hops.
  await zoom.tap();
  await expect(viewport).toHaveAttribute('data-overview', 'true');
  await button(page, /^(?:boss! )?roll dice$/i).tap();
  await expect(viewport).not.toHaveAttribute('data-overview', 'true', { timeout: 8_000 });
});

test('boss-room plates keep their text inside the box, and the stops read over them', async ({ app }) => {
  const { page } = app;
  await load(page);
  await boardSettled(page); // S2: measure once the camera and the plates stand still (I1: flaky under full load)
  // Tommy's plate: the run board's final room reads "The Dungeon Heart · The end of the road · 4 on duty · next". Give
  // every plate on screen that much text (the next render puts the real text back), then measure the real layout.
  // S2 (the lead, s2-058): only the next room's plate shows its name; the others are a crown chip whose text is for a
  // screen reader only (clipped on purpose), so the text check is for the open plates.
  const plates = await page.evaluate(() => [...document.querySelectorAll('.v5-raid .bs-room:not([data-collapsed])')].filter(p => getComputedStyle(p).opacity !== '0').map(p => {
    const name = p.querySelector('b'), detail = p.querySelector('small');
    const was = [name.lastChild.textContent, detail.textContent];
    name.lastChild.textContent = 'The Dungeon Heart'; detail.textContent = 'The end of the road · 4 on duty · next';
    const box = p.getBoundingClientRect();
    const parts = [name, detail].map(e => {
      const r = e.getBoundingClientRect(), lh = parseFloat(getComputedStyle(e).lineHeight);
      return { tag: e.tagName, left: r.left, right: r.right, top: r.top, bottom: r.bottom, lines: Math.round(r.height / lh), overflowX: e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).textOverflow !== 'ellipsis' };
    });
    const text = p.textContent;
    // S2: put the real text back now (a settled board need not render again, and a plate left this big covered a stop
    // in the tap check below: I1's load flake).
    [name.lastChild.textContent, detail.textContent] = was;
    return { box: { left: box.left, right: box.right, top: box.top, bottom: box.bottom, w: box.width }, parts, text };
  }));
  expect(plates.length, 'plates on screen').toBeGreaterThan(0);
  for (const p of plates) {
    expect(p.box.w, p.text).toBeLessThanOrEqual(164.5);
    for (const part of p.parts) {
      expect(part.left, `${p.text}: ${part.tag} left`).toBeGreaterThanOrEqual(p.box.left - 1);
      expect(part.right, `${p.text}: ${part.tag} right`).toBeLessThanOrEqual(p.box.right + 1);
      expect(part.bottom, `${p.text}: ${part.tag} bottom`).toBeLessThanOrEqual(p.box.bottom + 1);
      expect(part.lines, `${p.text}: ${part.tag} lines`).toBeLessThanOrEqual(part.tag === 'B' ? 1 : 2);
      expect(part.overflowX, `${p.text}: ${part.tag} runs out of its box`).toBe(false);
    }
  }
  // A stop whose centre lies under a plate is still the thing a tap there hits (its marker reads over the plate).
  await boardSettled(page); // the real text is back: the plates stand as settled
  const hits = () => page.evaluate(() => {
    const plates = [...document.querySelectorAll('.v5-raid .bs-room')].filter(p => getComputedStyle(p).visibility !== 'hidden').map(p => p.getBoundingClientRect());
    return [...document.querySelectorAll('.v5-raid .bs-tap')].flatMap(t => {
      const r = t.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
      if (!plates.some(p => x > p.left && x < p.right && y > p.top && y < p.bottom)) return [];
      const hit = document.elementFromPoint(x, y);
      return [!!hit && !hit.closest('.bs-room')];
    });
  });
  expect((await hits()).every(Boolean), 'no plate takes a stop\'s tap').toBe(true);
  // The whole board: the plates step aside (the party view brings them back).
  await page.locator('[data-board-zoom]').tap();
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('.v5-raid .bs-room')].every(p => getComputedStyle(p).visibility === 'hidden'))).toBe(true);
  await page.locator('[data-board-zoom]').tap();
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('.v5-raid .bs-room')].some(p => getComputedStyle(p).visibility === 'visible'))).toBe(true);
});

test('the Classic board works in the new layout', async ({ app }, info) => {
  const { page } = app;
  await load(page, { board: 'classic' });
  await expect(page.locator('.v5-raid .v5-plan')).toBeVisible();
  await expect(page.locator('[data-board-zoom]')).toHaveCount(0);
  const m = await measure(page);
  info.annotations.push({ type: 'classic board share', description: `${m.vw}x${m.vh}: ${(m.share * 100).toFixed(1)}%` });
  expect(m.share).toBeGreaterThanOrEqual(m.screenH >= 800 ? 0.55 : 0.4);
  expect(m.innerScroll).toBeLessThanOrEqual(1);
  // Every announcement is recorded: under the GO bar (v0.34) the app opens on the Town first, so a queued toast (a level-up)
  // can be announced right after the roll and replace it in the one live region. The roll must still have been said.
  await page.evaluate(() => {
    const live = document.getElementById('a11y-live'); window.__said = [];
    new MutationObserver(() => window.__said.push(live.textContent ?? '')).observe(live, { childList: true, characterData: true, subtree: true });
  });
  await button(page, /^(?:boss! )?roll dice$/i).tap();
  await expect.poll(() => page.evaluate(() => window.__said.some(t => /Rolled \d/.test(t))), { timeout: 10_000 }).toBe(true);
});

// C8-01 (docs/audits/2026-12-26-v029-final-qa.md): the whole-board button (z-index 6000 inside the board) drew over the
// raid's pop-ups (z-index 50), hiding words of the Card Shrine, the Incident Report and memos, and stayed tappable
// behind the modal. The pop-up must cover it.
test('C8-01: a raid pop-up covers the whole-board button', async ({ app }) => {
  const { page } = app;
  await page.addInitScript(({ key, raw, skey, settings }) => {
    if (sessionStorage.getItem('rr')) return;
    sessionStorage.setItem('rr', '1'); localStorage.setItem(key, raw); localStorage.setItem(skey, settings);
  }, { key: SAVE_KEY, raw: save('raid-pick'), skey: SETTINGS_KEY, settings: JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off' }) });
  await page.goto('./');
  await dismissAway(page);
  await backToWhereItWas(page); // GO bar (K1): the game opens to the Town; GO resumes the raid, Dungeons shows the statement
  const doors = button(page, /^open the doors$/i);
  if (await doors.isVisible({ timeout: 5_000 }).catch(() => false)) await doors.tap();
  if (featureOn('raidCalm')) {
    // docs/96 (the lead): the Card Shrine is compact cards in the action zone, so nothing covers the board; the zone sits
    // below it and the whole-board button stays itself
    const zone = page.locator('[data-calm-cards]');
    await expect(zone).toBeVisible({ timeout: 20_000 });
    const z = await zone.boundingBox(), board = await page.locator('.v5-board-wrap').boundingBox();
    expect(z.y, 'the cards sit below the board').toBeGreaterThanOrEqual(board.y + board.height - 1);
    const onZoom = await page.locator('[data-board-zoom]').evaluate(el => { const r = el.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!top && el.contains(top); });
    expect(onZoom).toBe(true);
    return;
  }
  await expect(page.locator('.v5-overlay').first()).toBeVisible({ timeout: 20_000 });
  const zoom = page.locator('[data-board-zoom]');
  await expect(zoom).toHaveCount(1);
  const hit = await zoom.evaluate(el => {
    const r = el.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { onZoom: !!top && el.contains(top), inOverlay: !!top?.closest('.v5-overlay') };
  });
  expect(hit).toEqual({ onZoom: false, inOverlay: true });
});
