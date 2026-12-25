// Home is the Town: frame times while the street is dragged and flung, with the CPU throttled like a low-end phone.
// Not part of the smoke suite (no .e2e. in the name). Run against a built game:
//
//   npm run build && npx vite preview --port 47393 --strictPort        (repository root, one terminal)
//   cd tests/e2e && node town-perf-probe.mjs http://localhost:47393/     (another terminal)
//
// Env: PW_CHROMIUM=/path/to/chrome (default: Playwright's own), CPU=6 (throttle rate), RUNS=3. Prints, per run, the
// frame intervals during a drag and the momentum that follows (median, p95, worst, frames over 33 ms), and the layout
// and style-recalc counts the drag caused (the street moves by transform only, so layouts should stay near zero).
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const BASE = process.argv[2] ?? 'http://localhost:4173/';
const CPU = Number(process.env.CPU ?? 6);
const RUNS = Number(process.env.RUNS ?? 3);
const SAVE_KEY = 'dungeon-architect:v04:company';
const raw = readFileSync(new URL('../fixtures/saves/20h.json', import.meta.url), 'utf8');
const pct = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const results = [];
for (let run = 0; run < RUNS; run++) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript(r => { localStorage.setItem('dungeon-architect:v04:company', r); }, raw);
  await page.goto(BASE);
  const away = page.getByRole('dialog', { name: 'While you were away' });
  if (await away.waitFor({ timeout: 3000 }).then(() => true, () => false)) await away.getByRole('button', { name: 'Close' }).click();
  const calm = async () => { for (let i = 0; i < 6; i++) { const b = page.getByRole('button', { name: /^(got it|back to the dungeon|skip tip)$/i }).first(); if (!await b.isVisible().catch(() => false)) break; await b.click(); await page.waitForTimeout(250); } };
  await calm();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: /^Town/ }).click(); // a save closed on a statement opens on Dungeons
  await calm();
  await page.waitForSelector('.tw-view');
  await page.waitForTimeout(800);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Performance.enable');
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  const metric = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
  // The floor: frames on the same page with nothing touched (this machine's own pace under the throttle).
  const idle = await page.evaluate(() => new Promise(res => { const f = []; let last = performance.now(); const tick = t => { f.push(t - last); last = t; if (f.length < 60) requestAnimationFrame(tick); else res(f.slice(2)); }; requestAnimationFrame(tick); }));
  const m0 = await metric();
  await page.evaluate(() => { window.__frames = []; let last = performance.now(); const tick = t => { window.__frames.push(t - last); last = t; if (window.__frames.length < 400) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  const box = await page.locator('.tw-view').boundingBox();
  const y = box.y + box.height * 0.5;
  for (let flick = 0; flick < 3; flick++) {
    await page.mouse.move(box.x + box.width * 0.85, y); await page.mouse.down();
    for (let i = 1; i <= 12; i++) await page.mouse.move(box.x + box.width * (0.85 - i * 0.06), y);
    await page.mouse.up();
    await page.waitForTimeout(900); // the momentum and the snap
  }
  const frames = (await page.evaluate(() => window.__frames)).slice(2);
  const m1 = await metric();
  results.push({ run, idleMedian: +pct(idle, 0.5).toFixed(1), idleP95: +pct(idle, 0.95).toFixed(1), frames: frames.length, median: +pct(frames, 0.5).toFixed(1), p95: +pct(frames, 0.95).toFixed(1), worst: +Math.max(...frames).toFixed(1),
    over33: frames.filter(f => f > 33.4).length, layouts: m1.LayoutCount - m0.LayoutCount, styleRecalcs: m1.RecalcStyleCount - m0.RecalcStyleCount,
    // main-thread milliseconds spent per frame (throttled): what the drag itself costs, whatever the machine's load
    msPerFrame: { task: +((m1.TaskDuration - m0.TaskDuration) * 1000 / frames.length).toFixed(2), script: +((m1.ScriptDuration - m0.ScriptDuration) * 1000 / frames.length).toFixed(2),
      layout: +((m1.LayoutDuration - m0.LayoutDuration) * 1000 / frames.length).toFixed(2), style: +((m1.RecalcStyleDuration - m0.RecalcStyleDuration) * 1000 / frames.length).toFixed(2) } });
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify({ cpu: CPU, viewport: '360x740', results }, null, 1));
