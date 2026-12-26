// Doc 77: the music's main-thread cost on the raid screen. Loads the 3h golden save with Sound and Music on, 4x CPU,
// taps Defend (the gesture), lets Auto-continue run the raid for SECONDS, and sums the CPU profile's self time in the
// music code (the director chunk, and the music functions in the entry), with the longest unbroken run of music
// samples. Against a running build: npx vite preview --port 4887.
//   NODE_PATH=/opt/node-tools/node_modules node tools/music/cpu-profile.mjs [http://localhost:4887/] [music=true]
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = await import('playwright').catch(() => createRequire(import.meta.url)('playwright'));
const BASE = process.argv[2] ?? 'http://localhost:4887/', MUSIC = (process.argv[3] ?? 'true') === 'true';
const SECONDS = Number(process.env.SECONDS ?? 90);
const SAVE = process.env.SAVE ?? '3h', SOUND = (process.env.SOUND ?? 'true') === 'true';
const raw = readFileSync(new URL(`../../tests/fixtures/saves/${SAVE}.json`, import.meta.url), 'utf8');
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
await context.addInitScript(([v, s]) => {
  if (sessionStorage.getItem('__seeded')) return; sessionStorage.setItem('__seeded', '1');
  localStorage.setItem('dungeon-architect:v04:company', v); localStorage.setItem('dungeon-architect:v04:settings', s);
  window.__lt = []; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt.push(Math.round(e.duration)); }).observe({ type: 'longtask', buffered: true });
}, [raw, JSON.stringify({ sound: SOUND, music: MUSIC, haptics: false, speed: Number(process.env.SPEED ?? 1), autopilot: 'continue', board: 'diorama' })]);
const page = await context.newPage();
const cdp = await context.newCDPSession(page);
await page.goto(BASE); await page.waitForTimeout(3000);
for (const name of [/^collect all$/i, /^got it$/i, /^skip tour$/i]) { const b = page.getByRole('button', { name }).first(); if (await b.isVisible().catch(() => false)) await b.click().catch(() => {}); }
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
await cdp.send('Profiler.start');
await page.evaluate(() => { window.__lt = []; });
const resume = page.getByRole('button', { name: /^resume$/i }).first();
if (await resume.isVisible().catch(() => false)) await resume.click(); else await page.locator('nav[aria-label="Main"] button.v10-defend').click();
for (let t = 0; t < SECONDS; t += 1.5) {
  await page.evaluate(() => { const want = /^(open the doors|bring it on|skip tip|got it|skip tour)$/i; for (const b of document.querySelectorAll('button')) if (want.test((b.textContent ?? '').trim()) && b.getClientRects().length) { b.click(); break; } }).catch(() => {});
  await page.waitForTimeout(1500);
}
const { profile } = await cdp.send('Profiler.stop');
const lt = await page.evaluate(() => window.__lt);

await browser.close();
const MUSIC_FN = /^(apply|wantedMusic|claimMusic|musicAudible|noteGesture|raidMusic|update|release)$/;
const byId = new Map(profile.nodes.map(n => [n.id, n]));
const isMusic = n => /director-[^/]*\.js/.test(n.callFrame.url);
let total = 0, music = 0, run = 0, longest = 0, entryHooks = 0;
const dt = profile.timeDeltas;
for (let i = 0; i < profile.samples.length; i++) {
  const n = byId.get(profile.samples[i]), d = (dt[i + 1] ?? 0) / 1000;
  total += d;
  if (n && isMusic(n)) { music += d; run += d; longest = Math.max(longest, run); } else run = 0;
  if (n && /index-[^/]*\.js/.test(n.callFrame.url) && MUSIC_FN.test(n.callFrame.functionName)) entryHooks += d;
}
const busy = profile.samples.reduce((a, id, i) => a + (byId.get(id)?.callFrame.functionName === '(idle)' ? 0 : (dt[i + 1] ?? 0) / 1000), 0);
if (process.env.BYFILE) {
  const per = new Map();
  for (let i = 0; i < profile.samples.length; i++) {
    const n = byId.get(profile.samples[i]); if (!n) continue;
    const u = n.callFrame.url.replace(/^.*\/src\//, 'src/').replace(/\?.*$/, '') || n.callFrame.functionName;
    per.set(u, (per.get(u) ?? 0) + (dt[i + 1] ?? 0) / 1000);
  }
  console.log(JSON.stringify([...per].sort((a, b) => b[1] - a[1]).slice(0, Number(process.env.BYFILE) || 25).map(([u, ms]) => [u, Math.round(ms)])));
  const fns = new Map();
  for (let i = 0; i < profile.samples.length; i++) {
    const n = byId.get(profile.samples[i]); if (!n || !/audio\/|ui\/sound|music\//.test(n.callFrame.url)) continue;
    const k = `${n.callFrame.url.replace(/^.*\/src\//, '').replace(/\?.*$/, '')}:${n.callFrame.functionName}:${n.callFrame.lineNumber}`;
    fns.set(k, (fns.get(k) ?? 0) + (dt[i + 1] ?? 0) / 1000);
  }
  console.log('AUDIO', JSON.stringify([...fns].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([u, ms]) => [u, Math.round(ms * 10) / 10])));
}
console.log(JSON.stringify({ save: SAVE, sound: SOUND, music: MUSIC, seconds: Math.round(total / 1000), busyMs: Math.round(busy), musicChunkMs: Math.round(music * 10) / 10,
  musicShareOfBusy: `${(100 * music / busy).toFixed(2)}%`, longestMusicRunMs: Math.round(longest * 10) / 10, entryHookFnsMs: Math.round(entryHooks * 10) / 10,
  longTasks: lt.length, longestTask: Math.max(0, ...lt) }));
