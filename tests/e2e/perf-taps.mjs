// v1.0 W5/W8 (docs/47 §7, docs/46 §6) slow-tap probe, C10 "no main-thread task over 200 ms in normal play". A manual
// probe like perf-probe.mjs (no .e2e. in the name). On the 20-hour golden save at 4x CPU it times the three taps that
// were over budget: Collect all (the away sheet), the first open of Crew, and Defend (the raid board and its Incident
// Report). Each time is from the tap to the frame that shows the result (measured in the page: click, then the next
// animation frame after the result is in the DOM), plus the longest main-thread task in the 1.5 s after the tap.
//
//   npm run build && npx vite preview --port 47392 --strictPort        (repository root)
//   cd tests/e2e && node perf-taps.mjs http://localhost:47392/          (RUNS=5, PW_CHROMIUM=/path/to/chrome, CPU=4)
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const BASE = process.argv[2] ?? 'http://localhost:4173/';
const RUNS = Number(process.env.RUNS ?? 5);
const CPU = Number(process.env.CPU ?? 4);
const SAVE_KEY = 'dungeon-architect:v04:company';
const SETTINGS_KEY = 'dungeon-architect:v04:settings';
const median = xs => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : NaN; };

/** In the page: click `button`, then resolve on the first animation frame after `done` matches, with the elapsed ms. */
const timedTap = async (page, button, done) => page.evaluate(async ([button, done]) => {
  const el = typeof button === 'string' ? document.querySelector(button) : null;
  if (!el) return -1;
  window.__lt = [];
  const t0 = performance.now();
  el.click();
  const t = await new Promise(resolve => {
    const check = () => (document.querySelector(done) ? requestAnimationFrame(() => setTimeout(() => resolve(performance.now()), 0)) : requestAnimationFrame(check));
    check();
  });
  await new Promise(r => setTimeout(r, 1500));
  return { ms: Math.round(t - t0), task: Math.max(0, ...window.__lt.map(([at, d]) => (at >= t0 - 5 ? d : 0))) };
}, [button, done]);

async function once() {
  const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const save = readFileSync(new URL('../fixtures/saves/20h.json', import.meta.url), 'utf8');
  await context.addInitScript(([k, v, sk]) => {
    if (sessionStorage.getItem('__seeded')) return;
    sessionStorage.setItem('__seeded', '1');
    localStorage.setItem(k, v);
    localStorage.setItem(sk, JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off' }));
  }, [SAVE_KEY, save, SETTINGS_KEY]);
  await context.addInitScript(() => { window.__lt = []; try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt.push([e.startTime, Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); } catch { /* unsupported */ } });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  await page.goto(BASE);
  await page.waitForSelector('[role="dialog"][aria-label="While you were away"]', { timeout: 60_000 });
  await page.waitForTimeout(2500); // let the load settle (fonts, art, the prefetch of the room chunks)
  const out = {};
  out.collect = await timedTap(page, '.v8-away .v8-away-collect', '.v8-away .v8-away-collect:disabled');
  // Close whatever the collect opened (the reward reveal, then the away sheet), as a player would.
  for (let i = 0; i < 4; i++) {
    const b = page.locator('[data-reward-close], [role="dialog"][aria-label="While you were away"] button[aria-label="Close"]').first();
    if (!await b.isVisible().catch(() => false)) break;
    await b.click().catch(() => {}); await page.waitForTimeout(600);
  }
  await page.waitForTimeout(1000);
  out.crew = await timedTap(page, 'nav[aria-label="Main"] [data-bar="crew"]', '.v4-monster-list');
  await page.waitForTimeout(800);
  for (const name of [/^got it$/i, /^skip tip$/i]) { const b = page.getByRole('button', { name }).first(); if (await b.isVisible().catch(() => false)) await b.click().catch(() => {}); }
  out.defend = await timedTap(page, 'nav[aria-label="Main"] button.v10-defend', '.v5-intro, .jc-champ');
  await browser.close();
  return out;
}

const runs = [];
for (let i = 0; i < RUNS; i++) runs.push(await once());
for (const k of ['collect', 'crew', 'defend']) {
  const ms = runs.map(r => r[k]?.ms), task = runs.map(r => r[k]?.task);
  console.log(`${k.padEnd(8)} tap→frame median ${median(ms)} ms (runs ${ms.join(', ')}) · longest task after median ${median(task)} ms (${task.join(', ')})`);
}
