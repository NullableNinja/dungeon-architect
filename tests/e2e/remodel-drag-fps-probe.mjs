// Drag-and-drop Remodel (change 20261225-claude-remodel-drag-001): frame times while carrying, at 4x CPU throttle, on
// the 20-hour golden save. Not part of the smoke suite (no .e2e. in the name). Run against a built game:
//
//   npm run build && npx vite preview --port 4805 --strictPort                         (repository root)
//   cd tests/e2e && PW_CHROMIUM=/opt/pw-browsers/chromium node remodel-drag-fps-probe.mjs http://localhost:4805/
//
// For each board (Dungeon 1, the 24-slot ring; Dungeon 13, a 40-slot board; Dungeon 9, a 40-slot twin loop) it first
// moves the pointer along the glide path with nothing carried (the machine's baseline), then lifts a
// tray trap and a board tile with the mouse, times the lift until every slot is lit, glides across the board for about
// 2 s (one pointer move per frame) and drops. A requestAnimationFrame loop records every frame; we report the median and
// 95th-percentile frame time and the longest frame while carrying, and the lift-to-lit time. This sandbox has no GPU
// (software compositing on a shared, loaded CPU): compare numbers with each other, never with a phone.
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const BASE = process.argv[2] ?? 'http://localhost:4805/';
const CPU = Number(process.env.CPU ?? 4);
const BOARDS = (process.env.BOARDS ?? '1,13,9').split(',').map(Number);
const RUNS = Number(process.env.RUNS ?? 3);
const median = xs => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : NaN; };
const pct = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : NaN; };
const save = JSON.parse(readFileSync(new URL('../fixtures/saves/20h.json', import.meta.url), 'utf8'));
save.company.lastOutcome = null;

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const rows = [];
for (const n of BOARDS) for (let run = 0; run < RUNS; run++) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await context.addInitScript(([raw, settings]) => {
    if (sessionStorage.getItem('__seeded')) return;
    sessionStorage.setItem('__seeded', '1');
    localStorage.setItem('dungeon-architect:v04:company', raw);
    localStorage.setItem('dungeon-architect:v04:settings', settings);
  }, [JSON.stringify(save), JSON.stringify({ sound: false, haptics: false })]);
  const page = await context.newPage();
  await page.goto(BASE);
  const away = page.getByRole('dialog', { name: 'While you were away' });
  if (await away.waitFor({ timeout: 10_000 }).then(() => true, () => false)) {
    const collect = away.getByRole('button', { name: /^collect all$/i });
    if (await collect.isEnabled().catch(() => false)) await collect.click();
    await page.waitForTimeout(800);
    if (await away.isVisible()) await away.getByRole('button', { name: 'Close' }).click().catch(() => {});
  }
  for (const name of [/^skip tip$/i, /^got it$/i]) { const b = page.getByRole('button', { name }).first(); if (await b.isVisible().catch(() => false)) await b.click().catch(() => {}); }
  const prev = page.getByRole('button', { name: 'Previous dungeon' });
  for (let i = 0; i < 20 && await prev.isEnabled().catch(() => false); i++) await prev.click();
  for (let i = 1; i < n; i++) await page.getByRole('button', { name: /^Next dungeon/ }).click();
  const open = page.locator('[data-remodel-open]');
  if (!await open.isVisible().catch(() => false)) await page.locator('.v1p-desk-toggle[aria-expanded="false"]').click();
  await open.click();
  await page.locator('[data-remodel-edit]').click(); // S5: Remodel opens on the read first
  await page.locator('[data-remodel-stage] [data-slot]').first().waitFor();
  await page.waitForTimeout(800);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  const slots = await page.locator('[data-remodel-stage] [data-slot]').count();
  const stage = await page.locator('[data-remodel-stage]').boundingBox();
  // warm-up (not recorded): the first glide after opening pays for image decoding, JIT and the first lift's code
  for (let k = 0; k < 40; k++) { const a = k / 12; await page.mouse.move(stage.x + stage.width / 2 + Math.cos(a) * stage.width * 0.35, stage.y + stage.height / 2 + Math.sin(a * 1.3) * stage.height * 0.35); }
  { const w = page.locator('[data-component="trap:spikes"]'); const wb = await w.boundingBox(); await page.mouse.move(wb.x + 30, wb.y + 30); await page.mouse.down(); await page.mouse.move(wb.x + 42, wb.y + 32, { steps: 2 }); await page.waitForTimeout(1500); await page.keyboard.press('Escape'); await page.mouse.up(); await page.waitForTimeout(500); }
  for (const what of ['baseline', 'tray', 'tile', 'baseline']) {
    // baseline: the same pointer path with nothing carried (this machine's floor for frames over the editor)
    if (what === 'baseline') {
      await page.evaluate(() => { window.__frames = []; window.__stop = false; const loop = t => { window.__frames.push(t); if (!window.__stop) requestAnimationFrame(loop); }; requestAnimationFrame(loop); });
      const t1 = Date.now();
      for (let k = 0; Date.now() - t1 < 2000; k++) { const a = k / 12; await page.mouse.move(stage.x + stage.width / 2 + Math.cos(a) * stage.width * 0.35, stage.y + stage.height / 2 + Math.sin(a * 1.3) * stage.height * 0.35); await page.evaluate(() => new Promise(r => requestAnimationFrame(() => r()))); }
      const frames = await page.evaluate(() => { window.__stop = true; return window.__frames; });
      const dt = frames.slice(1).map((t, i) => t - frames[i]);
      rows.push({ n, run, what, slots, lit: 0, frames: dt.length, median: median(dt), p95: pct(dt, 0.95), max: Math.max(...dt) });
      console.log(JSON.stringify(rows.at(-1)));
      continue;
    }
    const src = what === 'tray' ? page.locator('[data-component="trap:spikes"]') : page.locator('[data-remodel-stage] [data-slot].v5-tile-minion_room').first();
    await src.scrollIntoViewIfNeeded();
    const b = await src.boundingBox();
    const x0 = b.x + b.width / 2, y0 = b.y + b.height / 2;
    await page.evaluate(() => { window.__frames = []; window.__stop = false; const loop = t => { window.__frames.push(t); if (!window.__stop) requestAnimationFrame(loop); }; requestAnimationFrame(loop); });
    await page.mouse.move(x0, y0); await page.mouse.down();
    const t0 = Date.now();
    await page.mouse.move(x0 + 10, y0 + 2, { steps: 2 });
    // lift → every slot lit (the judge works a few slots per task while the pointer keeps moving)
    await page.waitForFunction(k => document.querySelectorAll('[data-remodel-stage] [data-slot].dl-ok, [data-remodel-stage] [data-slot].dl-warn, [data-remodel-stage] [data-slot].dl-bad').length >= k, slots - 2, { timeout: 30_000, polling: 'raf' });
    const lit = Date.now() - t0;
    await page.evaluate(() => { window.__frames = []; });
    // glide over the board in a loop for about 2 s, one move per frame
    const t1 = Date.now();
    for (let k = 0; Date.now() - t1 < 2000; k++) {
      const a = k / 12;
      await page.mouse.move(stage.x + stage.width / 2 + Math.cos(a) * stage.width * 0.35, stage.y + stage.height / 2 + Math.sin(a * 1.3) * stage.height * 0.35);
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => r())));
    }
    const frames = await page.evaluate(() => { window.__stop = true; return window.__frames; });
    await page.keyboard.press('Escape'); await page.mouse.up();
    await page.waitForTimeout(400);
    const dt = frames.slice(1).map((t, i) => t - frames[i]);
    rows.push({ n, run, what, slots, lit, frames: dt.length, median: median(dt), p95: pct(dt, 0.95), max: Math.max(...dt) });
    console.log(JSON.stringify(rows.at(-1)));
  }
  await context.close();
}
await browser.close();
const by = new Map();
for (const r of rows) { const k = `D${r.n} ${r.what}`; by.set(k, [...(by.get(k) ?? []), r]); }
console.log('\nboard/carry | slots | lift→lit ms (median) | frame ms median | p95 | max');
for (const [k, rs] of by) console.log(`${k} | ${rs[0].slots} | ${median(rs.map(r => r.lit))} | ${median(rs.map(r => r.median)).toFixed(1)} | ${median(rs.map(r => r.p95)).toFixed(1)} | ${median(rs.map(r => r.max)).toFixed(1)}`);
