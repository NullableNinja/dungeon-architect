// docs/65_V1_GAP.md: a report-only walk of the v1.0 criteria C3, C6, C7, C8 and C12 at 390×844 (change 20261225-claude-v1-gap-001).
// Not part of the phone suite (the name does not match *.e2e.mjs). Run against a preview of the build:
//   npx vite build && npx vite preview --port 4845 --strictPort      (repository root)
//   cd tests/e2e && GAP_SHOTS=/abs/dir npx playwright test -c <a config with baseURL :4845, testMatch /v1gap-walk\.probe\.mjs/, no webServer> --project=phone
// It prints one JSON line per check (prefix GAP) and writes screenshots to GAP_SHOTS. It asserts nothing about the game.
import { readFileSync, mkdirSync } from 'node:fs';
import { test, SAVE_KEY, dismissAway, dismissTip, mainNav, button, barItem, defendButton, selectRoom, openMenuItem } from './session.mjs';

const SHOTS = process.env.GAP_SHOTS || './out/v1gap';
mkdirSync(SHOTS, { recursive: true });
const save = name => readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');
const log = (k, v) => console.log(`GAP ${k} ${JSON.stringify(v)}`);
const PLACEHOLDER = /\b(draft|placeholder|stand-in|lorem|todo|tbd|coming soon)\b|undefined|\bNaN\b|\[object/i;

async function closeCards(page) {
  for (let i = 0; i < 6; i++) {
    await dismissTip(page);
    const got = page.getByRole('button', { name: /^(got it|close|done|not now|later|skip)$/i });
    const dialogs = page.getByRole('dialog');
    if (!await dialogs.first().isVisible().catch(() => false)) return;
    const b = page.getByRole('dialog').last().getByRole('button', { name: /^(got it|close|done|not now|later|skip|continue|file it|dismiss)$/i }).first();
    if (await b.isVisible().catch(() => false)) await b.tap({ timeout: 3000 }).catch(() => {});
    else { await page.keyboard.press('Escape'); }
    await page.waitForTimeout(250);
    if (await got.count() === 0 && !await dialogs.first().isVisible().catch(() => false)) return;
  }
}

/** Is the Defend button on screen, unobscured, and does its status line fit? */
async function defendHere(page) {
  const d = defendButton(page);
  if (!await d.isVisible().catch(() => false)) return { visible: false };
  return d.evaluate(el => {
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const hit = document.elementFromPoint(cx, cy);
    const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
    const status = ids.map(id => document.getElementById(id)).filter(Boolean)[0];
    const statusText = status ? status.textContent.trim() : '';
    const vis = el.querySelector('small');
    const clipped = vis ? vis.scrollWidth > vis.clientWidth + 1 : null;
    return { visible: true, inViewport: r.top >= 0 && r.bottom <= innerHeight, unobscured: !!hit && (el === hit || el.contains(hit)), name: el.textContent.trim().slice(0, 30), status: statusText.slice(0, 80), statusClipped: clipped };
  });
}

async function scan(page, where) {
  const text = (await page.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ');
  const m = text.match(new RegExp(PLACEHOLDER.source, 'gi')) || [];
  const ctx = m.slice(0, 4).map(w => { const i = text.toLowerCase().indexOf(w.toLowerCase()); return text.slice(Math.max(0, i - 40), i + 40); });
  const small = await page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && e.getClientRects().length && parseFloat(getComputedStyle(e).fontSize) < 12).length);
  log('scan', { where, placeholderHits: m.length, ctx, textUnder12px: small });
}

async function shot(page, name) { await page.screenshot({ path: `${SHOTS}/${name}.png` }); }

for (const name of ['fresh', '3h', '20h']) {
  test(`v1 gap walk: ${name}`, async ({ app }) => {
    const { page } = app;
    test.setTimeout(240_000);
    app.errors.length = 0;
    page.on('pageerror', () => {}); // report-only: the suite's error check is not this probe's job
    if (name !== 'fresh') await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('gap')) { sessionStorage.setItem('gap', '1'); localStorage.setItem(key, raw); } }, { key: SAVE_KEY, raw: save(name) });
    await page.goto('./');
    await mainNav(page).waitFor({ timeout: 30_000 }).catch(() => {});
    await dismissAway(page).catch(() => {});
    await closeCards(page);
    // C6: the next-step helper's line on Dungeons and Town
    for (const room of ['Town', 'Dungeons', 'Crew', 'Tavern', 'Gear', 'HQ', 'Company']) {
      try {
        await closeCards(page);
        await selectRoom(page, room);
        await page.waitForTimeout(400);
        await closeCards(page);
        log('defend', { save: name, room, ...(await defendHere(page)) });
        await shot(page, `${name}-${room}`);
        await scan(page, `${name} ${room}`);
      } catch (e) { log('error', { save: name, room, e: String(e).slice(0, 160) }); }
    }
    const next = await page.locator('[class*="next-step"], [class*="nextstep"], [data-next], .v10-now, [aria-label*="next" i]').first().innerText().catch(() => '');
    log('nextStep', { save: name, text: next.replace(/\s+/g, ' ').slice(0, 120) });
    // HQ: where is Clock out?
    try {
      await selectRoom(page, 'HQ');
      const clock = page.getByRole('button', { name: /clock out/i }).first();
      log('clockOut', { save: name, present: await clock.isVisible().catch(() => false), top: await clock.evaluate(e => Math.round(e.getBoundingClientRect().top)).catch(() => null) });
      const rows = await page.locator('.v10-hq-row').count();
      log('hqRows', { save: name, rows });
    } catch (e) { log('error', { save: name, where: 'hq', e: String(e).slice(0, 160) }); }
    // Drawers
    for (const item of ['Employee Handbook', 'Settings']) {
      try {
        await closeCards(page);
        await openMenuItem(page, item);
        await page.waitForTimeout(400);
        log('defend', { save: name, room: `menu:${item}`, ...(await defendHere(page)) });
        await shot(page, `${name}-${item.replace(/\s/g, '')}`);
        if (item === 'Employee Handbook') {
          const pages = await page.getByRole('dialog', { name: 'Employee Handbook' }).locator('button, h2, h3, summary').allInnerTexts().catch(() => []);
          log('handbook', { save: name, entries: pages.map(s => s.trim()).filter(Boolean).slice(0, 80) });
        }
        await page.keyboard.press('Escape');
        await page.getByRole('button', { name: 'Done' }).tap({ timeout: 1500 }).catch(() => {});
      } catch (e) { log('error', { save: name, room: item, e: String(e).slice(0, 160) }); }
    }
    // HQ departments that open on this save
    try {
      await selectRoom(page, 'HQ');
      const ids = await page.locator('button.v10-hq-row').evaluateAll(els => els.map(e => e.getAttribute('data-hq')));
      for (const id of ids.filter(i => !['dungeons', 'crew', 'hire', 'gear', 'company', 'settings', 'handbook'].includes(i))) {
        await closeCards(page);
        await selectRoom(page, 'HQ');
        await page.locator(`.v10-hq [data-hq="${id}"]`).tap({ timeout: 4000 }).catch(() => {});
        await page.waitForTimeout(600);
        await closeCards(page).catch(() => {});
        log('defend', { save: name, room: `hq:${id}`, ...(await defendHere(page)) });
        await shot(page, `${name}-hq-${id}`);
        await scan(page, `${name} hq:${id}`);
        await page.keyboard.press('Escape');
        await page.waitForTimeout(200);
      }
    } catch (e) { log('error', { save: name, where: 'hq-depts', e: String(e).slice(0, 160) }); }
    // The raid: Defend, then the board's share of the screen
    try {
      await closeCards(page);
      await defendButton(page).tap({ timeout: 5000 });
      await page.waitForTimeout(1500);
      const open = page.getByRole('button', { name: /^open the doors$/i });
      if (await open.isVisible().catch(() => false)) { await shot(page, `${name}-raid-report`); await open.tap(); await page.waitForTimeout(1200); }
      await closeCards(page);
      const board = await page.evaluate(() => {
        const el = document.querySelector('.v5-board-viewport, .bs-viewport');
        if (!el) return null; const r = el.getBoundingClientRect();
        return { cls: el.className.toString().slice(0, 60), top: Math.round(r.top), height: Math.round(r.height), share: +(Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / innerHeight).toFixed(3) };
      });
      log('raidBoard', { save: name, board, defendOnRaid: await defendHere(page) });
      await shot(page, `${name}-raid`);
      await scan(page, `${name} raid`);
    } catch (e) { log('error', { save: name, where: 'raid', e: String(e).slice(0, 160) }); }
  });
}
