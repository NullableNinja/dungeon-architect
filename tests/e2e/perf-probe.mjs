// v1.0 W8 (docs/46_PLATFORM.md) performance probe, C10: "first interaction < 2 s on a mid phone; no main-thread task
// over 200 ms in normal play". Not part of the smoke suite (no .e2e. in the name). Run against a built game:
//
//   npm run build && npx vite preview --port 47392 --strictPort        (repository root, one terminal)
//   cd tests/e2e && node perf-probe.mjs http://localhost:47392/          (another terminal)
//
// Env: PW_CHROMIUM=/path/to/chrome (default: Playwright's own), RUNS=5. Throttling matches Lighthouse mobile: 4x CPU,
// Slow 4G (150 ms RTT, 1.6 Mbps down, 750 kbps up). Prints medians for a cold load (first visit), a warm load (the
// service worker answers), and the long tasks of two minutes of autopilot play on the 20-hour golden save.
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const BASE = process.argv[2] ?? 'http://localhost:4173/';
const RUNS = Number(process.env.RUNS ?? 5);
const SAVE_KEY = 'dungeon-architect:v04:company';
const SETTINGS_KEY = 'dungeon-architect:v04:settings';
const launch = () => chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const median = xs => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : NaN; };

async function throttle(page, cpu = 4) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  return cdp;
}

/** Collect long tasks from the very start of the page (buffered observer, installed before any script). */
const LONGTASKS = () => {
  window.__lt = [];
  try { new PerformanceObserver(list => { for (const e of list.getEntries()) window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); } catch { /* unsupported */ }
  // Long animation frames over 200 ms, with the scripts that ran in them (what to fix).
  // v1.0 W5/W8: each tap's interaction time (Event Timing: input delay + handlers + the next paint), for the slow-tap list.
  window.__ev = [];
  try { new PerformanceObserver(list => { for (const e of list.getEntries()) if (e.interactionId) window.__ev.push([Math.round(e.startTime), Math.round(e.duration), e.name]); }).observe({ type: 'event', durationThreshold: 16, buffered: true }); } catch { /* unsupported */ }
  window.__loaf = [];
  try { new PerformanceObserver(list => { for (const e of list.getEntries()) if (e.duration > 200) window.__loaf.push({ at: Math.round(e.startTime), ms: Math.round(e.duration), block: Math.round(e.blockingDuration), render: Math.round(e.renderStart ? e.startTime + e.duration - e.renderStart : 0), style: Math.round(e.styleAndLayoutStart ? e.startTime + e.duration - e.styleAndLayoutStart : 0), scripts: e.scripts.map(x => `${x.invoker} ${x.sourceFunctionName || ''} ${Math.round(x.duration)}ms fwd${Math.round(x.forcedStyleAndLayoutDuration)}`).slice(0, 4) }); }).observe({ type: 'long-animation-frame', buffered: true }); } catch { /* unsupported */ }
};

/** One load: navigation → FCP, and → the red Defend button painted and enabled (the first useful tap). */
async function load(page) {
  await page.goto(BASE, { waitUntil: 'commit' });
  const ready = await page.waitForFunction(() => {
    const b = document.querySelector('nav[aria-label="Main"] button.v10-defend');
    return b && b.getAttribute('aria-disabled') !== 'true' && b.getBoundingClientRect().height > 0 ? performance.now() : null;
  }, null, { polling: 'raf', timeout: 60_000 }).then(h => h.jsonValue());
  const fcp = await page.evaluate(() => performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? NaN);
  const lt = await page.evaluate(() => window.__lt ?? []);
  return { fcp: Math.round(fcp), defend: Math.round(ready), longest: Math.max(0, ...lt.map(([, d]) => d)) };
}

async function firstLoads(warm) {
  const out = [];
  for (let i = 0; i < RUNS; i++) {
    const browser = await launch();
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await context.addInitScript(LONGTASKS);
    const page = await context.newPage();
    if (warm) {
      // First visit online and unthrottled; wait until the service worker has installed and controls the page.
      await page.goto(BASE);
      // (A build without one, e.g. the pre-W8 baseline, gets a plain second visit: the browser's HTTP cache.)
      await page.waitForFunction(() => navigator.serviceWorker?.controller, null, { timeout: 15_000 }).catch(() => {});
      await page.waitForTimeout(500);
    }
    await throttle(page);
    out.push(await load(page));
    await browser.close();
  }
  return out;
}

async function play20h() {
  const browser = await launch();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const save = readFileSync(new URL('../fixtures/saves/20h.json', import.meta.url), 'utf8');
  await context.addInitScript(([k, v, sk]) => {
    if (sessionStorage.getItem('__seeded')) return;
    sessionStorage.setItem('__seeded', '1');
    localStorage.setItem(k, v);
    localStorage.setItem(sk, JSON.stringify({ sound: false, haptics: false, speed: 4, autopilot: 'continue' }));
  }, [SAVE_KEY, save, SETTINGS_KEY]);
  await context.addInitScript(LONGTASKS);
  const page = await context.newPage();
  await throttle(page);
  const first = await load(page);
  const loadTasks = await page.evaluate(() => window.__lt.splice(0));
  // Normal play: close the away sheet, visit each room, then Defend under Auto-continue for two minutes.
  const taps = [];
  const tap = async (loc, label = '') => {
    if (!await loc.first().isVisible().catch(() => false)) return;
    taps.push([await page.evaluate(() => Math.round(performance.now())), label]);
    await loc.first().click({ timeout: 5000 }).catch(() => {});
  };
  const away = page.getByRole('dialog', { name: 'While you were away' });
  await tap(away.getByRole('button', { name: /^collect all$/i }), 'Collect all'); await page.waitForTimeout(1500);
  await tap(away.getByRole('button', { name: 'Close' }));
  for (const room of ['Crew', 'Hire', 'HQ', 'Dungeons']) {
    await tap(page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: new RegExp(`^${room}(?:, .+)?$`, 'i') }), room);
    await page.waitForTimeout(1500);
    await tap(page.getByRole('button', { name: /^got it$/i }));
  }
  await tap(page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: /^(defend|resume)$/i }), 'Defend');
  for (let t = 0; t < 120; t += 2) {
    await tap(page.getByRole('button', { name: /^open the doors$/i }));
    await tap(page.getByRole('button', { name: /^(skip tour|got it)$/i }));
    await page.waitForTimeout(2000);
  }
  const playTasks = await page.evaluate(() => window.__lt.slice(0));
  await page.evaluate(() => window.__lt.splice(0));
  // The slow taps (docs/46 §6): the longest interaction that starts within 400 ms of each labelled tap.
  const events = await page.evaluate(() => window.__ev);
  const tapTimes = taps.filter(([, label]) => label).map(([at, label]) => [label, Math.max(0, ...events.filter(([t]) => t >= at - 50 && t <= at + 400).map(([, d]) => d))]);
  // and the longest main-thread task in the 1.5 s after it (a lazy room renders after the tap's own paint)
  const tapTasks = taps.filter(([, label]) => label).map(([at, label]) => [label, Math.max(0, ...playTasks.filter(([t]) => t >= at - 50 && t <= at + 1500).map(([, d]) => d))]);
  console.log(`taps (interaction ms): ${tapTimes.map(([l, d]) => `${l} ${d}`).join(' · ')}`);
  console.log(`taps (longest task after, ms): ${tapTasks.map(([l, d]) => `${l} ${d}`).join(' · ')}`);
  if (process.env.LOAF) console.log(JSON.stringify(taps));
  if (process.env.LOAF) console.log(JSON.stringify(await page.evaluate(() => window.__loaf), null, 1));
  const raids = await page.evaluate(k => { window.dispatchEvent(new Event('pagehide')); return JSON.parse(localStorage.getItem(k)).company.counters.raids; }, SAVE_KEY);
  await browser.close();
  return { first, loadTasks, playTasks, raids, startRaids: JSON.parse(save).company.counters.raids };
}

const summary = (label, rows) => console.log(`${label}: FCP ${median(rows.map(r => r.fcp))} ms, Defend ready ${median(rows.map(r => r.defend))} ms, longest load task ${median(rows.map(r => r.longest))} ms (median of ${rows.length}; runs ${rows.map(r => r.defend).join(', ')})`);
if (!process.env.PLAY_ONLY) {
  summary('cold (first visit)', await firstLoads(false));
  summary('warm (service worker)', await firstLoads(true));
}
const p = await play20h();
const over = p.playTasks.filter(([, d]) => d > 200);
console.log(`20h save at 4x: Defend ready ${p.first.defend} ms; load long tasks ${JSON.stringify(p.loadTasks.map(([, d]) => d))}`);
console.log(`20h save play (${p.raids - p.startRaids} raids under Auto-continue): ${p.playTasks.length} long tasks, longest ${Math.max(0, ...p.playTasks.map(([, d]) => d))} ms, over 200 ms: ${over.length} ${JSON.stringify(over)}`);
