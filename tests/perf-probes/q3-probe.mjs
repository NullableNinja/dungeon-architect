// Q3 (doc 78 §1.4: performance, accessibility, device) manual probe. Not a test (no .test. or .e2e. in the name): it
// measures what docs/qa/v1/perf-a11y-baseline.md records and the budget tests cannot run in jsdom.
//
//   npm run build && npx vite preview --port 4865 --strictPort                     (repository root)
//   PW_CHROMIUM=/opt/pw-browsers/chromium node tests/perf-probes/q3-probe.mjs http://localhost:4865/ <mode> [saves…]
//
// Modes (each prints JSON lines):
//   memory   Auto-continue raids for MEM_MIN minutes (default 30) at 4× CPU on the save (default 20h). Every 60 s, after a
//            forced GC: JS heap used, DOM nodes, event listeners, documents, raids finished. The slope says whether it leaks.
//   music    The share of main-thread time spent in the music's lazy chunk (director-*.js: the scheduler, the procedural
//            synths and the stingers) over MUSIC_S seconds (default 90) of an Auto raid with Sound and Music on, from a
//            CPU profile; and the same window's total task time with Music off, for comparison.
//   motion   With prefers-reduced-motion: reduce, on every room and 30 s of the raid: CSS/Web animations still running
//            longer than 50 ms, and elements whose transform, opacity or sprite frame keeps changing (JS-driven motion,
//            6+ of 45 frames; FULL=1 runs the same with motion on, to compare).
//   targets  Every visible control (button, a, [role=button|tab|switch|checkbox|radio|menuitem], input, select, summary)
//            under 44 CSS px in either dimension, and under 24 px (WCAG 2.2 2.5.8), per room; plus the lowContrast scan.
// Env: CPU (4), MEM_MIN (30), MUSIC_S (90), VERBOSE=1. No GPU in the sandbox: compare builds measured back to back.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { goRoom, lowContrast, seed, settle, SAVE_KEY } from '../e2e/a11y-probe.mjs';

const { chromium } = createRequire(new URL('../e2e/package.json', import.meta.url))('@playwright/test');
const BASE = process.argv[2] ?? 'http://localhost:4865/';
const MODE = process.argv[3] ?? 'targets';
const SAVES = process.argv.slice(4);
const CPU = Number(process.env.CPU ?? 4);
const raw = save => (save === 'none' ? null : readFileSync(new URL(`../fixtures/saves/${save}.json`, import.meta.url), 'utf8'));
const SETTINGS = { sound: false, haptics: false, speed: 1, autopilot: 'off', board: 'diorama' };
const ROOMS = ['Dungeons', 'Crew', 'Gear', 'Hire', 'HQ', 'Company'];
const log = o => console.log(JSON.stringify(o));

async function launch(extra = []) {
  return chromium.launch({ ...(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {}), args: ['--autoplay-policy=no-user-gesture-required', '--enable-precise-memory-info', ...extra] });
}
async function context(browser, save, settings, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, ...opts });
  await seed(ctx, raw(save), { ...SETTINGS, ...settings });
  return ctx;
}
/** Taps a player makes under Auto-continue (the Incident Report, tips), found by text; starts a raid when outside one. */
const keepRaiding = page => page.evaluate(() => {
  const want = /^(open the doors|bring it on|skip tip|got it|skip tour|resume|continue|file these|back to work|back to the dungeon|collect all)$/i;
  for (const b of document.querySelectorAll('button')) if (want.test((b.textContent ?? '').trim()) && b.getClientRects().length && !b.disabled) { b.click(); return 'tap'; }
  if (!document.querySelector('.v5-raid')) { // the GO bar: GO is Defend/Resume on the Dungeons page; else the Dungeons card; else Town
    const go = document.querySelector('nav.k-gobar .k-gobar-go'), card = document.querySelector('.tw-card[data-hub="dungeons"] .tw-card-body');
    if (go && /^(defend|resume-raid)$/.test(go.dataset.go ?? '') && go.getAttribute('aria-disabled') !== 'true') { go.click(); return 'defend'; }
    if (card) { card.click(); return 'dungeons'; }
    document.querySelector('nav.k-gobar .k-gobar-town')?.click(); return 'town';
  }
  return document.querySelector('.v5-raid') ? 'raid' : 'outside';
}).catch(() => 'error');
const raids = page => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? 'null')?.company?.counters?.raids ?? null, SAVE_KEY).catch(() => null);
async function boot(page) {
  await page.goto(BASE);
  await page.waitForSelector('nav[aria-label="Main"], .v6-raid-mode', { timeout: 60_000 });
  await page.waitForTimeout(1500);
  await settle(page);
}

async function memory(save) {
  const minutes = Number(process.env.MEM_MIN ?? 30);
  const browser = await launch();
  const ctx = await context(browser, save, { autopilot: 'continue' });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Performance.enable');
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  await boot(page);
  const r0 = await raids(page);
  const sample = async t => {
    await cdp.send('HeapProfiler.collectGarbage');
    const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
    const where = await page.evaluate(() => {
      const dlg = [...document.querySelectorAll('[role="dialog"]')].filter(d => d.getClientRects().length).map(d => d.getAttribute('aria-label') || 'dialog');
      const btns = [...document.querySelectorAll('button')].filter(b => b.getClientRects().length && b.getBoundingClientRect().top < innerHeight).map(b => (b.textContent ?? '').trim().slice(0, 18)).filter(Boolean).slice(0, 8);
      return { raid: document.querySelector('.v5-raid') ? (document.querySelector('.v5-battle-overlay') ? 'battle' : 'board') : null, dialogs: dlg, buttons: btns };
    }).catch(() => null);
    const row = { save, kind: 'memory', where, min: Math.round(t / 6) / 10, heapMB: Math.round(m.JSHeapUsedSize / 1e5) / 10, totalMB: Math.round(m.JSHeapTotalSize / 1e5) / 10, nodes: m.Nodes, listeners: m.JSEventListeners, documents: m.Documents, frames: m.Frames, raids: (await raids(page)) - r0 };
    log(row);
    return row;
  };
  const rows = [await sample(0)];
  const t0 = Date.now();
  let next = 60;
  while ((Date.now() - t0) / 1000 < minutes * 60) {
    await keepRaiding(page);
    await page.waitForTimeout(1500);
    const s = (Date.now() - t0) / 1000;
    if (s >= next) { rows.push(await sample(s)); next += 60; }
  }
  // least-squares slope of heap and nodes per minute over the second half (after the caches warm up)
  const half = rows.slice(Math.floor(rows.length / 2));
  const slope = k => { const n = half.length, mx = half.reduce((a, r) => a + r.min, 0) / n, my = half.reduce((a, r) => a + r[k], 0) / n; return Math.round((half.reduce((a, r) => a + (r.min - mx) * (r[k] - my), 0) / half.reduce((a, r) => a + (r.min - mx) ** 2, 0)) * 1000) / 1000; };
  log({ save, kind: 'memory-summary', minutes, raids: rows.at(-1).raids, heapMB: [rows[0].heapMB, Math.max(...rows.map(r => r.heapMB)), rows.at(-1).heapMB], nodes: [rows[0].nodes, Math.max(...rows.map(r => r.nodes)), rows.at(-1).nodes], listeners: [rows[0].listeners, rows.at(-1).listeners], heapSlopeMBperMin: slope('heapMB'), nodeSlopePerMin: slope('nodes'), listenerSlopePerMin: slope('listeners') });
  await browser.close();
}

async function music(save) {
  const secs = Number(process.env.MUSIC_S ?? 90);
  const out = {};
  for (const on of [true, false]) {
    const browser = await launch();
    const ctx = await context(browser, save, { autopilot: 'continue', sound: on, music: on });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Performance.enable');
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
    await boot(page);
    await page.mouse.click(195, 300); // the first gesture: the music chunk loads only after one
    await page.waitForTimeout(1500);
    await settle(page);
    await keepRaiding(page);
    await page.waitForTimeout(3000);
    const chunk = await page.evaluate(() => performance.getEntriesByType('resource').map(e => e.name).find(n => /\/director-[^/]+\.js$/.test(n)) ?? null);
    await cdp.send('Profiler.enable');
    await cdp.send('Profiler.setSamplingInterval', { interval: 1000 });
    const m0 = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
    await cdp.send('Profiler.start');
    const t0 = Date.now();
    while ((Date.now() - t0) / 1000 < secs) { await keepRaiding(page); await page.waitForTimeout(1500); }
    const { profile } = await cdp.send('Profiler.stop');
    const m1 = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
    const ctxState = await page.evaluate(() => { try { return { audio: typeof AudioContext !== 'undefined' }; } catch { return {}; } });
    // self time per node, from the sample deltas
    const byId = new Map(profile.nodes.map(n => [n.id, n]));
    const self = new Map();
    for (let i = 0; i < profile.samples.length; i++) self.set(profile.samples[i], (self.get(profile.samples[i]) ?? 0) + (profile.timeDeltas[i] ?? 0));
    let total = 0, idle = 0, inMusic = 0, inSound = 0; const fns = {};
    for (const [id, us] of self) {
      const n = byId.get(id); const f = n.callFrame; total += us;
      if (f.functionName === '(idle)' || f.functionName === '(program)' && false) { idle += us; continue; }
      if (/\/director-[^/]+\.js$/.test(f.url)) { inMusic += us; const k = f.functionName || '(anon)'; fns[k] = (fns[k] ?? 0) + us; }
    }
    const busy = total - idle;
    const wall = (m1.Timestamp - m0.Timestamp) * 1000;
    out[on ? 'on' : 'off'] = { chunkLoaded: !!chunk, wallMs: Math.round(wall), taskMs: Math.round((m1.TaskDuration - m0.TaskDuration) * 1000), scriptMs: Math.round((m1.ScriptDuration - m0.ScriptDuration) * 1000), profiledBusyMs: Math.round(busy / 1000), musicChunkMs: Math.round(inMusic / 1000), musicShareOfBusy: busy ? Math.round((inMusic / busy) * 10000) / 100 : 0, musicShareOfWall: Math.round((inMusic / 1000 / wall) * 10000) / 100, topMusicFns: Object.entries(fns).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k} ${Math.round(v / 1000)}ms`), ...ctxState };
    await browser.close();
  }
  log({ save, kind: 'music', cpu: CPU, seconds: secs, ...out, taskDeltaMs: out.on.taskMs - out.off.taskMs });
}

/**
 * In-page: running animations over 50 ms, and elements whose transform or opacity changes on 6 or more of 45 frames
 * (continuous, JS-driven motion; a step that jumps the camera or swaps a pose once changes on one or two frames only).
 */
const motionSample = () => new Promise(done => {
  const running = document.getAnimations().filter(a => a.playState === 'running').map(a => {
    const t = a.effect?.getComputedTiming?.() ?? {}; const el = a.effect?.target;
    return { name: a.animationName ?? a.transitionProperty ?? a.constructor.name, dur: Math.round(Number(t.duration) || 0), iter: t.iterations, cls: el ? String(el.className?.baseVal ?? el.className ?? el.tagName).slice(0, 50) : '' };
  }).filter(a => a.dur > 50 || a.iter === Infinity);
  const els = [...document.querySelectorAll('body *')].filter(e => e.getClientRects().length);
  const snap = () => els.map(e => { const s = getComputedStyle(e); return `${s.transform}|${s.opacity}|${s.backgroundPosition}`; });
  let prev = snap(); const changes = new Array(els.length).fill(0); let n = 0;
  const tick = () => {
    const cur = snap(); for (let i = 0; i < els.length; i++) if (cur[i] !== prev[i]) changes[i]++; prev = cur;
    if (++n < 45) requestAnimationFrame(tick);
    else { const moving = []; const jumps = []; for (let i = 0; i < els.length; i++) { const c = String(els[i].className?.baseVal ?? els[i].className ?? els[i].tagName).slice(0, 50); if (changes[i] >= 6) moving.push(`${c} (${changes[i]}/45)`); else if (changes[i]) jumps.push(c); } done({ running, moving: [...new Set(moving)], jumps: new Set(jumps).size }); }
  };
  requestAnimationFrame(tick);
});

async function motion(save) {
  const browser = await launch();
  const ctx = await context(browser, save, { autopilot: 'continue' }, { reducedMotion: process.env.FULL ? 'no-preference' : 'reduce' });
  const page = await ctx.newPage();
  await boot(page);
  const where = [];
  const motionMode = await page.evaluate(() => document.documentElement.dataset.motion ?? null);
  where.push(['Town', await page.evaluate(motionSample)]);
  for (const room of ROOMS) { try { await goRoom(page, room); await page.waitForTimeout(800); where.push([room, await page.evaluate(motionSample)]); } catch (e) { where.push([room, { error: String(e).slice(0, 80) }]); } }
  await page.locator('nav.k-gobar .k-gobar-town').click().catch(() => {});
  await page.waitForTimeout(600);
  await keepRaiding(page);
  for (let i = 0; i < 6; i++) { await page.waitForTimeout(3500); await keepRaiding(page); where.push([`Raid +${(i + 1) * 5}s`, await page.evaluate(motionSample)]); }
  for (const [w, s] of where) log({ save, kind: 'motion', motionMode, where: w, runningOver50ms: s.running?.length ?? null, moving: s.moving?.length ?? null, jumps: s.jumps ?? null, sample: process.env.VERBOSE ? s : { running: s.running?.slice(0, 6), moving: s.moving?.slice(0, 10) } });
  await browser.close();
}

/** In-page: visible controls under 44 px (and 24 px) in either dimension. */
const smallTargets = () => {
  const sel = 'button, a[href], [role="button"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"], [role="menuitem"], input:not([type="hidden"]), select, summary';
  const out = [];
  for (const el of document.querySelectorAll(sel)) {
    if (el.closest('[aria-hidden="true"], [inert]')) continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0 || r.bottom < 0 || r.top > innerHeight * 3) continue;
    const s = getComputedStyle(el);
    if (s.visibility === 'hidden' || +s.opacity < 0.05 || s.pointerEvents === 'none') continue;
    const min = Math.min(r.width, r.height);
    if (min < 44) out.push({ w: Math.round(r.width), h: Math.round(r.height), u24: min < 24, label: (el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 28), cls: String(el.className?.baseVal ?? el.className ?? '').split(' ')[0].slice(0, 40) || el.tagName.toLowerCase() });
  }
  const total = document.querySelectorAll(sel).length;
  return { total, under44: out.length, under24: out.filter(o => o.u24).length, items: out };
};

async function targets(save) {
  const browser = await launch();
  const ctx = await context(browser, save, {}, { reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await boot(page);
  const rows = [];
  const measure = async room => {
    const t = await page.evaluate(smallTargets); const c = await page.evaluate(lowContrast);
    const byCls = {}; for (const i of t.items) byCls[i.cls] = (byCls[i.cls] ?? 0) + 1;
    rows.push({ save, kind: 'targets', room, controls: t.total, under44: t.under44, under24: t.under24, lowContrast: c.length, worstContrast: c.sort((a, b) => a.ratio - b.ratio).slice(0, 3).map(x => `${x.ratio} ${x.fg}/${x.bg} "${x.text}" .${x.cls}`), smallByClass: Object.entries(byCls).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k}×${v}`), ...(process.env.VERBOSE ? { items: t.items } : {}) });
  };
  await measure('Town');
  for (const room of ROOMS) { try { await goRoom(page, room); await page.waitForTimeout(600); await measure(room); } catch (e) { rows.push({ save, room, error: String(e).slice(0, 80) }); } }
  // the raid board and its controls
  await page.locator('nav.k-gobar .k-gobar-town').click().catch(() => {});
  await page.waitForTimeout(500);
  await keepRaiding(page); await page.waitForTimeout(2500); await keepRaiding(page); await page.waitForTimeout(2500);
  if (await page.locator('.v5-raid').count()) await measure('Raid');
  for (const r of rows) log(r);
  await browser.close();
}

/**
 * profile: a sampled CPU profile of PROFILE_S seconds (default 120) of an Auto raid at 4× CPU, self time grouped by source
 * file and by function. Point it at the dev server (npx vite) so module URLs and names are readable. SETTINGS='{"sound":true}'.
 */
async function profile(save) {
  const secs = Number(process.env.PROFILE_S ?? 120);
  const browser = await launch();
  const ctx = await context(browser, save, { autopilot: 'continue', ...JSON.parse(process.env.SETTINGS ?? '{}') });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  await boot(page);
  await page.mouse.click(195, 300); // a real gesture (Web Audio and the music wait for one)
  await settle(page);
  await keepRaiding(page);
  await page.waitForTimeout(2000);
  await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); await cdp.send('Profiler.start');
  const t0 = Date.now();
  while ((Date.now() - t0) / 1000 < secs) { await keepRaiding(page); await page.waitForTimeout(1500); }
  const { profile: pr } = await cdp.send('Profiler.stop');
  await browser.close();
  const byId = new Map(pr.nodes.map(n => [n.id, n])); const self = new Map();
  for (let i = 0; i < pr.samples.length; i++) self.set(pr.samples[i], (self.get(pr.samples[i]) ?? 0) + (pr.timeDeltas[i] ?? 0));
  const files = {}, fns = {}; let busy = 0;
  for (const [id, us] of self) {
    const f = byId.get(id).callFrame; if (f.functionName === '(idle)') continue; busy += us;
    const file = f.url ? new URL(f.url).pathname.replace(/^\/(@fs)?/, '').replace(/\?.*$/, '').split('/').slice(-3).join('/') : `(${f.functionName || 'native'})`;
    files[file] = (files[file] ?? 0) + us; const fn = `${f.functionName || '(anon)'} ${file}:${f.lineNumber + 1}`; fns[fn] = (fns[fn] ?? 0) + us;
  }
  const top = (m, n) => Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${Math.round(v / 1000)}ms ${(100 * v / busy).toFixed(1)}% ${k}`);
  log({ save, kind: 'profile', seconds: secs, settings: process.env.SETTINGS ?? '{}', busyMs: Math.round(busy / 1000), files: top(files, 18), functions: top(fns, 18) });
}

const MODES = { memory, music, motion, targets, profile };
const run = MODES[MODE];
if (!run) throw new Error(`mode ${MODE}: one of ${Object.keys(MODES).join(', ')}`);
for (const save of SAVES.length ? SAVES : MODE === 'memory' || MODE === 'music' ? ['20h'] : ['fresh', '20h']) await run(save);
