// Doc 77: a live check in Chromium against a running build (npx vite preview --port 4887). It counts the Web Audio
// nodes the page makes before and after the first tap, the director chunk's load, the context state, and that a
// hidden tab stops the music's oscillators. Not a test: a receipt for the hand-back.
//   NODE_PATH=/opt/node-tools/node_modules node tools/music/live-check.mjs [http://localhost:4887/]
import { createRequire } from 'node:module';
const { chromium } = await import('playwright').catch(() => createRequire(import.meta.url)('playwright'));
const BASE = process.argv[2] ?? 'http://localhost:4887/';
const browser = await chromium.launch({ args: ['--autoplay-policy=document-user-activation-required'] });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await context.addInitScript(() => {
  const w = window, A = w.AudioContext;
  w.__audio = { contexts: 0, oscillators: 0, started: 0, stopped: 0, live: 0, state: () => w.__ctx?.state ?? 'none' };
  w.AudioContext = class extends A {
    constructor(...a) { super(...a); w.__audio.contexts++; w.__ctx = this; }
    createOscillator() {
      const o = super.createOscillator(); w.__audio.oscillators++;
      const start = o.start.bind(o), stop = o.stop.bind(o);
      o.start = t => { w.__audio.started++; w.__audio.live++; o.onended = () => { w.__audio.live--; }; start(t); };
      o.stop = t => { w.__audio.stopped++; stop(t); };
      return o;
    }
  };
});
const page = await context.newPage();
const chunks = [];
page.on('request', r => { if (/director-.*\.js/.test(r.url())) chunks.push(r.url().split('/').pop()); });
await page.goto(BASE);
await page.waitForTimeout(3000);
const before = await page.evaluate(() => ({ ...window.__audio, state: window.__audio.state() }));
const chunksBeforeTap = chunks.length;
// A real tap somewhere harmless (the HUD's title area), then let the music start.
await page.touchscreen.tap(195, 30);
await page.waitForTimeout(3000);
const after = await page.evaluate(() => ({ ...window.__audio, state: window.__audio.state() }));
// Hide the tab: every music voice stops; nothing new starts while hidden.
await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); });
await page.waitForTimeout(2000);
const hidden = await page.evaluate(() => ({ ...window.__audio, state: window.__audio.state() }));
await page.waitForTimeout(2000);
const hidden2 = await page.evaluate(() => ({ ...window.__audio }));
await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); document.dispatchEvent(new Event('visibilitychange')); });
await page.waitForTimeout(2500);
const back = await page.evaluate(() => ({ ...window.__audio, state: window.__audio.state() }));
await browser.close();
console.log(JSON.stringify({ chunks, chunksBeforeTap, before, after, hidden, startedWhileHidden: hidden2.started - hidden.started, back }, null, 1));
