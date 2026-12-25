// Board kit (change 20261225-claude-boardkit-001): frame times of the Dungeons screen's Diorama while a finger pans it,
// at 4x CPU throttle, 390x844 DPR 2. Unlike board-fps-probe.mjs (a raid on Auto-continue, which pauses at forks and
// fights) every frame here moves the camera, so the whole run measures the board itself. Not part of the smoke suite.
//
//   npx vite preview --port 4837 --strictPort                                   (a built game, repository root)
//   cd tests/e2e && PW_CHROMIUM=/opt/pw-browsers/chromium node board-pan-probe.mjs http://localhost:4837/ save.json ...
//
// Each save opens on its newest dungeon. TRIALS pans of SECONDS each (back and forth across the board); one JSON line
// per trial: frames, fps, median and p95 frame ms, the kit drawn and whether the frame budget went lean. NOLEAN=1 keeps
// the full dressing. No GPU in the sandbox: compare builds with each other (interleave them), never with a phone.
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const BASE = process.argv[2] ?? 'http://localhost:4837/';
const SAVES = process.argv.slice(3);
const SECONDS = Number(process.env.SECONDS ?? 5), TRIALS = Number(process.env.TRIALS ?? 1), CPU = Number(process.env.CPU ?? 4);
const median = xs => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : NaN; };
const pct = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : NaN; };
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
for (const file of SAVES) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await context.addInitScript(([save]) => {
    if (sessionStorage.getItem('__seeded')) return;
    sessionStorage.setItem('__seeded', '1');
    localStorage.setItem('dungeon-architect:v04:company', save);
    localStorage.setItem('dungeon-architect:v04:settings', JSON.stringify({ autopilot: 'off', speed: 1, sound: false, haptics: false, board: 'diorama' }));
  }, [readFileSync(file, 'utf8')]);
  if (process.env.NOLEAN) await context.addInitScript(() => { globalThis.__boardFullDress = true; });
  const page = await context.newPage();
  await page.goto(BASE);
  await page.waitForTimeout(2500);
  const close = async () => { for (let k = 0; k < 6; k++) { let any = false; for (const name of [/^close$/i, /^skip tip$/i, /^got it$/i]) { const b = page.getByRole('button', { name }).first(); if (await b.isVisible().catch(() => false)) { await b.click().catch(() => {}); any = true; await page.waitForTimeout(250); } } if (!any) break; } };
  await close();
  await page.locator('nav[aria-label="Main"]').getByRole('button', { name: /^Dungeons/ }).first().click();
  await page.waitForTimeout(1000); await close();
  const next = page.getByRole('button', { name: /^Next dungeon/ });
  for (let i = 0; i < 20 && await next.isEnabled().catch(() => false); i++) { await next.click(); await page.waitForTimeout(120); }
  await close();
  const stage = page.locator('.bs-stage').first();
  await stage.evaluate(e => e.scrollIntoView({ block: 'end' }));
  await page.evaluate(() => document.activeElement?.blur?.());
  await page.waitForTimeout(1200);
  const box = await stage.boundingBox();
  const cdp = await context.newCDPSession(page);
  for (let t = 0; t < TRIALS; t++) {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
    const rec = page.evaluate(ms => new Promise(done => { const out = []; const t0 = performance.now(); let last = t0; const step = now => { out.push(now - last); last = now; if (now - t0 < ms) requestAnimationFrame(step); else done(out); }; requestAnimationFrame(step); }), SECONDS * 1000);
    // A finger pans: press, then sweep up and down the board (mouse events drive the same pointer handlers).
    const x = box.x + box.width / 2, y0 = box.y + box.height * 0.3, y1 = box.y + box.height * 0.75;
    const t0 = Date.now();
    await page.mouse.move(x, y1); await page.mouse.down();
    for (let k = 0; Date.now() - t0 < SECONDS * 1000 - 300; k++) { await page.mouse.move(x + (k % 2 ? 30 : -30), k % 2 ? y1 : y0, { steps: 12 }); }
    await page.mouse.up();
    const frames = (await rec).slice(1);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const info = await page.evaluate(() => ({ kit: document.querySelector('.bs-plane')?.getAttribute('data-kit') ?? null, lean: !!document.querySelector('.bs-stage[data-lean]'), shape: document.querySelector('[data-shape]')?.getAttribute('data-shape') ?? null }));
    const fps = Math.round((1000 * frames.length) / frames.reduce((a, b) => a + b, 0));
    console.log(JSON.stringify({ save: file.split('/').pop(), trial: t + 1, ...info, cpu: CPU, frames: frames.length, fps, p50: Math.round(median(frames) * 10) / 10, p95: Math.round(pct(frames, 0.95) * 10) / 10 }));
    await page.waitForTimeout(500);
  }
  await context.close();
}
await browser.close();
