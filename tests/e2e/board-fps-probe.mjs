// v0.12 board redesign (docs/53 §5.5, change 20261225-claude-board-build-001): frames per second of the raid board on
// the 20-hour golden save, at 4x CPU throttle, Diorama against Classic. Not part of the smoke suite (no .e2e. in the
// name). Run against a built game:
//
//   npm run build && npx vite preview --port 47391 --strictPort                       (repository root)
//   cd tests/e2e && PW_CHROMIUM=/opt/pw-browsers/chromium node board-fps-probe.mjs http://localhost:47391/ [save.json ...]
//
// Each save (default: the 20 h golden save, whose frontier raid starts on Auto-roll) plays SECONDS of Auto-roll at 1x
// speed. In the page a requestAnimationFrame loop records every frame and whether the party token is hopping; we report
// the whole run and the hop frames alone (the moment docs/53's gate is about: >= 50 fps during a hop). This sandbox has
// no GPU (software compositing on a shared CPU): compare numbers with each other, never with a phone.
// Board kit (20261225-claude-boardkit-001): each line also says which kit drew and whether the frame budget dropped the
// props and decals ("lean"); NOLEAN=1 keeps them, to time the kit art itself.
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const BASE = process.argv[2] ?? 'http://localhost:47391/';
const SAVES = process.argv.slice(3).length ? process.argv.slice(3) : [new URL('../fixtures/saves/20h.json', import.meta.url).pathname];
const SECONDS = Number(process.env.SECONDS ?? 14);
const CPU = Number(process.env.CPU ?? 4);
const BOARDS = (process.env.BOARDS ?? 'diorama,classic').split(',');
const median = xs => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : NaN; };
const pct = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : NaN; };

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
for (const file of SAVES) for (const board of BOARDS) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const raw = readFileSync(file, 'utf8');
  await context.addInitScript(([save, settings]) => {
    if (sessionStorage.getItem('__seeded')) return;
    sessionStorage.setItem('__seeded', '1');
    localStorage.setItem('dungeon-architect:v04:company', save);
    localStorage.setItem('dungeon-architect:v04:settings', settings);
  }, [raw, JSON.stringify({ autopilot: process.env.AUTOPILOT ?? 'continue', speed: 1, sound: false, haptics: false, board })]);
  // NOLEAN=1: keep the full board-kit dressing (the frame-budget fallback off) to time what the kit art itself costs.
  if (process.env.NOLEAN) await context.addInitScript(() => { globalThis.__boardFullDress = true; });
  const page = await context.newPage();
  await page.goto(BASE);
  await page.waitForTimeout(2000);
  // Into the raid: resume it, or start the frontier one from the red Defend button.
  for (const name of [/^close$/i, /^skip tip$/i, /^got it$/i]) { const b = page.getByRole('button', { name }).first(); if (await b.isVisible().catch(() => false)) await b.click().catch(() => {}); }
  const resume = page.getByRole('button', { name: /resume/i }).first();
  if (await resume.isVisible().catch(() => false)) await resume.click();
  else { const defend = page.locator('nav[aria-label="Main"] button.v10-defend'); if (await defend.isVisible().catch(() => false)) await defend.click(); }
  await page.waitForTimeout(1500);
  for (const name of [/^open the doors$/i, /^bring it on$/i, /^skip tip$/i, /^got it$/i]) { const b = page.getByRole('button', { name }).first(); if (await b.isVisible().catch(() => false)) await b.click().catch(() => {}); }
  await page.waitForTimeout(1000);
  if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}-${board}-${file.split('/').pop()}.png` });
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  const frames = await page.evaluate(ms => new Promise(done => {
    const out = []; const t0 = performance.now(); let last = t0;
    const step = now => {
      const hop = !!document.querySelector('.bs-token.hop, .v5-token.hop');
      const onBoard = !!document.querySelector('.bs-stage, .v5-plan') && !document.querySelector('.v4-battle, .v5-battle');
      out.push([now - last, hop, onBoard]); last = now;
      if (now - t0 < ms) requestAnimationFrame(step); else done(out);
    };
    requestAnimationFrame(step);
  }), SECONDS * 1000);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const all = frames.slice(1).filter(f => f[2]).map(f => f[0]);
  const hops = frames.slice(1).filter(f => f[1] && f[2]).map(f => f[0]);
  const fps = xs => (xs.length ? Math.round((1000 * xs.length) / xs.reduce((a, b) => a + b, 0)) : NaN);
  const shape = await page.evaluate(() => document.querySelector('[data-shape]')?.getAttribute('data-shape') ?? (document.querySelector('.v5-plan') ? 'classic plan' : 'none'));
  const kit = await page.evaluate(() => ({ kit: document.querySelector('.bs-plane')?.getAttribute('data-kit') ?? null, lean: !!document.querySelector('.bs-stage[data-lean]') }));
  console.log(JSON.stringify({ save: file.split('/').pop(), board, shape, ...kit, cpu: CPU, frames: all.length, fps: fps(all), p50: Math.round(median(all) * 10) / 10, p95: Math.round(pct(all, 0.95) * 10) / 10, hopFrames: hops.length, hopFps: fps(hops), hopP95: Math.round(pct(hops, 0.95) * 10) / 10 }));
  await context.close();
}
await browser.close();
