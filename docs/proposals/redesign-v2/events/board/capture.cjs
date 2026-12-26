#!/usr/bin/env node
/*
 * Re-capture the live Board Stage diorama used by events/board (Tommy: the board is the live diorama, LANGUAGE §4).
 *   npm ci && npx vite build && npx vite preview --port 4173 &     (repo root)
 *   node docs/proposals/redesign-v2/events/board/capture.cjs [save=raid-roll]
 * Loads a golden save, collects the away sheet, opens the raid, taps "Whole board", hides the reach numbers, rings, tags
 * and the party token, then writes diorama-d2.webp (via PNG) next to this file and prints the slab centres (css px in the
 * stage) that index.html's SLABS uses. Uses the pre-installed Playwright.
 */
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const save = process.argv[2] || 'raid-roll';
const repo = path.resolve(__dirname, '../../../../..');
(async () => {
  const raw = fs.readFileSync(path.join(repo, 'tests/fixtures/saves', save + '.json'), 'utf8').trim();
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  await ctx.addInitScript(({ raw }) => { delete Navigator.prototype.vibrate; if (!sessionStorage.getItem('__s')) { sessionStorage.setItem('__s', '1'); localStorage.clear(); localStorage.setItem('dungeon-architect:v04:company', raw); } }, { raw });
  const p = await ctx.newPage(); await p.goto(process.env.DA_URL || 'http://localhost:4173/'); await p.waitForTimeout(2500);
  for (const t of ['Collect all', 'Open the doors', 'Whole board']) { try { await p.getByRole('button', { name: new RegExp(t, 'i') }).first().click({ timeout: 3000 }); } catch (e) { console.error('not found:', t); } await p.waitForTimeout(1800); }
  await p.addStyleTag({ content: '.bs-token,.bs-step,.bs-zoom,.a11y-ring,.v8b-tag,.bs-count{visibility:hidden!important}' }); await p.waitForTimeout(300);
  const png = path.join(__dirname, 'diorama-capture.png');
  await (await p.$('.bs-viewport')).screenshot({ path: png });
  const slabs = await p.evaluate(() => { const vp = document.querySelector('.bs-viewport').getBoundingClientRect(); return [...document.querySelectorAll('.bs-slab')].map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.x - vp.x + r.width / 2), Math.round(r.y - vp.y + r.height / 2)]; }); });
  console.log(JSON.stringify({ png, slabs }));
  console.log('Convert: python3 -c "from PIL import Image; Image.open(\'diorama-capture.png\').save(\'diorama-d2.webp\', quality=82, method=6)"');
  await b.close();
})();
