#!/usr/bin/env node
/*
 * Redesign v2: capture a "before" screenshot of the live game at 390x844, with real save data.
 *
 *   npm ci && npm run build && npx vite preview --port 4173 &      (from the repo root, once)
 *   node docs/proposals/redesign-v2/kit/tools/snap.cjs <save> <out.webp|png> [tap ...]
 *
 *   <save>  a golden save name from tests/fixtures/saves (fresh, 0.5h, 1h, 3h, 8h, 20h, raid-fork, state-temps …)
 *   tap     an accessible button name, as a regex (case-insensitive), tapped in order. Prefix "nav:" to tap a bottom-bar
 *           tab, "wait:<ms>" to wait, "scroll" to scroll every scroller down one screen.
 *
 * Examples
 *   node …/snap.cjs 20h before/crew-20h.png nav:Crew
 *   node …/snap.cjs 3h  before/forge-3h.png  nav:HQ "^The Forge"
 *   node …/snap.cjs raid-fork before/fork.png
 *
 * The away sheet, tips and "Got it" explainers are dismissed first. Prints DOM nodes, longest task (ms) and image
 * bytes so you can fill in the "performance before" line of your annotations. Uses the pre-installed Playwright.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const [save, out, ...taps] = process.argv.slice(2);
if (!save || !out) { console.error('usage: snap.cjs <save> <out> [tap ...]'); process.exit(2); }
const repo = path.resolve(__dirname, '../../../../..');
const raw = fs.readFileSync(path.join(repo, 'tests/fixtures/saves', save + '.json'), 'utf8').trim();
const url = process.env.DA_URL || 'http://localhost:4173/';

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  await ctx.addInitScript(({ raw }) => {
    delete Navigator.prototype.vibrate;
    if (!sessionStorage.getItem('__seeded')) { sessionStorage.setItem('__seeded', '1'); localStorage.clear(); localStorage.setItem('dungeon-architect:v04:company', raw); }
    window.__lt = 0;
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt = Math.max(window.__lt, e.duration); }).observe({ type: 'longtask', buffered: true }); } catch (e) { /* not supported */ }
  }, { raw });
  const page = await ctx.newPage();
  const wait = (ms) => page.waitForTimeout(ms);
  const dismiss = async () => {
    for (let i = 0; i < 6; i++) {
      let did = false;
      for (const n of [/^collect all$/i, /^skip tip$/i, /^got it$/i]) {
        const l = page.getByRole('button', { name: n }).first();
        if (await l.isVisible().catch(() => false)) { await l.tap({ timeout: 2000 }).catch(() => {}); did = true; await wait(600); break; }
      }
      const away = page.getByRole('dialog', { name: 'While you were away' });
      if (await away.isVisible().catch(() => false)) { await away.getByRole('button', { name: 'Close' }).tap().catch(() => {}); did = true; await wait(500); }
      if (!did) break;
    }
  };
  await page.goto(url);
  await wait(3500);
  await dismiss();
  for (const t of taps) {
    if (t.startsWith('wait:')) { await wait(Number(t.slice(5))); continue; }
    if (t === 'scroll') {
      await page.evaluate(() => document.querySelectorAll('*').forEach((e) => { if (e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY)) e.scrollTop += e.clientHeight - 80; }));
      await wait(400); continue;
    }
    const nav = t.startsWith('nav:');
    const name = new RegExp(nav ? '^' + t.slice(4) : t, 'i');
    const scope = nav ? page.getByRole('navigation', { name: 'Main' }) : page;
    const el = scope.getByRole('button', { name }).first();
    await el.tap({ timeout: 5000 }).catch((e) => console.error('could not tap', t, e.message.split('\n')[0]));
    await wait(1100);
    await dismiss();
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(500);
  const m = await page.evaluate(() => ({
    dom: document.querySelectorAll('*').length,
    longestTaskMs: Math.round(window.__lt),
    imageKB: Math.round(performance.getEntriesByType('resource').filter((e) => /\.(webp|png|jpe?g)/.test(e.name)).reduce((a, e) => a + (e.encodedBodySize || 0), 0) / 1024),
  }));
  const shot = await page.screenshot();
  if (/\.webp$/i.test(out)) {
    // Playwright writes PNG; convert with Python Pillow when available, else keep a .png next to it.
    const tmp = out.replace(/\.webp$/i, '.png');
    fs.writeFileSync(tmp, shot);
    try { require('child_process').execFileSync('python3', ['-c', `from PIL import Image; Image.open(${JSON.stringify(tmp)}).convert('RGB').save(${JSON.stringify(out)}, 'WEBP', quality=78)`]); fs.unlinkSync(tmp); } catch (e) { console.error('kept PNG (no Pillow):', tmp); }
  } else fs.writeFileSync(out, shot);
  console.log(JSON.stringify({ save, out, ...m }));
  await browser.close();
})();
