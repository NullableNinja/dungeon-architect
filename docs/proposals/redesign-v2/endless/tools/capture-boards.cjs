#!/usr/bin/env node
/*
 * Endless prototype: capture the LIVE Board Stage diorama (LANGUAGE §4: "the board is the live diorama, unchanged").
 *   npm run build && npx vite preview --port 4173 &   (repo root, once)
 *   node docs/proposals/redesign-v2/endless/tools/capture-boards.cjs <save> <out.webp>
 * Loads a golden save, opens Defend, taps through the raid intro until the Board Stage is on screen, and screenshots
 * the stage's frame (the diorama only, no chrome). Same seeding and dismiss logic as kit/tools/snap.cjs.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const [save, out, mode] = process.argv.slice(2); // mode 'whole': the Whole board view (the zoom-out button)
const repo = path.resolve(__dirname, '../../../../..');
const raw = fs.readFileSync(path.join(repo, 'tests/fixtures/saves', save + '.json'), 'utf8').trim();
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  await ctx.addInitScript(({ raw }) => { if (!sessionStorage.getItem('__s')) { sessionStorage.setItem('__s', '1'); localStorage.clear(); localStorage.setItem('dungeon-architect:v04:company', raw); } }, { raw });
  const p = await ctx.newPage(); const wait = (ms) => p.waitForTimeout(ms);
  const tapIf = async (re) => { const l = p.getByRole('button', { name: re }).first(); if (await l.isVisible().catch(() => false)) { await l.tap({ timeout: 3000 }).catch(() => {}); await wait(900); return true; } return false; };
  await p.goto(process.env.DA_URL || 'http://localhost:4173/'); await wait(3500);
  for (let i = 0; i < 6; i++) { const any = await tapIf(/^collect all$/i) || await tapIf(/^skip tip$/i) || await tapIf(/^got it$/i); const away = p.getByRole('dialog', { name: 'While you were away' }); if (await away.isVisible().catch(() => false)) { await away.getByRole('button', { name: 'Close' }).tap().catch(() => {}); await wait(500); } else if (!any) break; }
  if (!(await p.locator('.bs-plane').count())) { await p.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: /^Defend/i }).first().tap().catch(() => {}); await wait(1500); }
  // tap through the champion card and the Incident Report until only the board is left
  for (let i = 0; i < 10; i++) {
    if (await tapIf(/bring it on|open the doors|let them in|start the raid|begin|continue|got it|skip tip/i)) continue;
    const scrolled = await p.evaluate(() => { let moved = false; document.querySelectorAll('*').forEach((e) => { if (e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollTop + e.clientHeight < e.scrollHeight - 4) { e.scrollTop = e.scrollHeight; moved = true; } }); return moved; });
    await wait(500);
    if (!scrolled && !(await tapIf(/bring it on|open the doors|let them in|start the raid|begin|continue/i))) break;
  }
  if (mode === 'whole') { await p.locator('[data-board-zoom]').first().tap().catch(() => {}); await wait(1800); }
  await wait(1500);
  const plane = p.locator('.bs-plane').first();
  if (!(await plane.isVisible().catch(() => false))) { console.error('no board stage for', save); await b.close(); process.exit(1); }
  // the stage's frame: the nearest ancestor that clips the diorama
  const box = await plane.evaluate((el) => { let n = el; while (n.parentElement && getComputedStyle(n).overflow === 'visible') n = n.parentElement; const r = n.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  const png = out.replace(/\.webp$/i, '.png');
  await p.screenshot({ path: png, clip: box });
  require('child_process').execFileSync('python3', ['-c', `from PIL import Image; im=Image.open(${JSON.stringify(png)}).convert('RGB'); im.thumbnail((720, 1400)); im.save(${JSON.stringify(out)}, 'WEBP', quality=72)`]);
  fs.unlinkSync(png);
  console.log(JSON.stringify({ save, out, box }));
  await b.close();
})();
