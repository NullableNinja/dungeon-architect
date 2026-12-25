#!/usr/bin/env node
/**
 * Browser soak bot (tools/soak/README.md). Builds the game, serves it with Vite Preview on port 4803 (never 4173, which
 * belongs to the e2e suite), loads golden saves into a 390×844 touch phone, and taps around randomly but sensibly for
 * SOAK_MINUTES (default 20) with Auto-continue at 4×: every room and drawer, raids, hiring, merging, the Forge and the
 * Treasury, Competitor Analysis when it is open, sheets opened and closed, reloads mid-raid, offline and back.
 * It logs, each with a screenshot: console and page errors, an overlay stack that will not close, no reachable control for
 * 20 s, sideways scroll, small text and targets (warnings), long tasks (counted), a save that shrinks or loses data on a
 * reload, and heap growth. Output: tools/soak/out/browser.json and tools/soak/out/browser/*.png (report.mjs merges it).
 *
 *   node tests/soak/browserSoak.mjs                      # build, serve this tree on 4803, 20 minutes
 *   SOAK_MINUTES=180 APP_DIR=/path/to/worktree PORT=4810 node tests/soak/browserSoak.mjs
 *   SOAK_SKIP_BUILD=1 URL=http://127.0.0.1:4803/ node tests/soak/browserSoak.mjs   # an already-running server
 */
import { spawn, spawnSync } from 'node:child_process';
import { createRequire, Module } from 'node:module';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../..');
const APP_DIR = resolve(process.env.APP_DIR ?? repo);
const PORT = Number(process.env.PORT ?? 4803);
if (PORT === 4173) throw new Error('Port 4173 belongs to the e2e suite (tests/e2e/playwright.config.mjs). Pick another.');
const URL = process.env.URL ?? `http://127.0.0.1:${PORT}/`;
const MINUTES = Number(process.env.SOAK_MINUTES ?? 20);
const EPISODE_MIN = Number(process.env.SOAK_EPISODE_MIN ?? 4);
const SEED = process.env.SOAK_SEED ?? 'browser-soak';
const OUT = resolve(APP_DIR, process.env.SOAK_OUT ?? 'tools/soak/out');
const SHOTS = resolve(OUT, 'browser');
const FIXTURES = resolve(APP_DIR, process.env.SOAK_FIXTURES ?? 'tests/fixtures/saves');
const STUCK_MS = 20_000;

// Playwright lives in the isolated e2e package (tests/e2e/node_modules); the rex-pw helpers `require('playwright')`.
const e2eModules = [resolve(APP_DIR, 'tests/e2e/node_modules'), resolve(repo, 'tests/e2e/node_modules')].find(p => existsSync(p));
if (!e2eModules) throw new Error('Install the e2e package first: (cd tests/e2e && npm ci).');
process.env.NODE_PATH = [e2eModules, process.env.NODE_PATH].filter(Boolean).join(':');
Module._initPaths();
process.env.URL = URL; // read by rex-pw/lib.cjs at require time
const require = createRequire(import.meta.url);
const L = require('../audit-probes/rex-pw/lib.cjs'); // launch (executablePath /opt/pw-browsers/chromium, precise memory, gc), seed, KEY, SKEY
const { dismissAway, dismissTip, barItem, BAR_ROOMS, defendButton, roomTitle } = await import('../e2e/session.mjs');

// ---------------------------------------------------------------- deterministic choices
function rng(seed) { let h = 0x811c9dc5; for (const ch of seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193); } let s = h >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let v = s; v = Math.imul(v ^ (v >>> 15), v | 1); v ^= v + Math.imul(v ^ (v >>> 7), v | 61); return ((v ^ (v >>> 14)) >>> 0) / 4294967296; }; }
const rand = rng(SEED);
const pick = xs => xs[Math.floor(rand() * xs.length)];
const chance = p => rand() < p;
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---------------------------------------------------------------- server
let server = null;
async function serve() {
  if (process.env.SOAK_SKIP_BUILD !== '1') {
    console.log(`[soak:browser] building ${APP_DIR}`);
    const b = spawnSync('npm', ['run', 'build'], { cwd: APP_DIR, stdio: 'inherit' });
    if (b.status !== 0) throw new Error('npm run build failed');
  }
  if (process.env.SOAK_SKIP_SERVE === '1') return;
  server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: APP_DIR, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
  server.stderr.on('data', d => process.stderr.write(`[preview] ${d}`));
  for (let i = 0; i < 120; i++) { try { const r = await fetch(URL); if (r.ok) return; } catch {} await sleep(500); }
  throw new Error(`preview did not answer on ${URL}`);
}
function stopServer() { if (server?.pid) { try { process.kill(-server.pid, 'SIGTERM'); } catch {} } }
process.on('exit', stopServer);
process.on('SIGINT', () => { stopServer(); process.exit(130); });

// ---------------------------------------------------------------- findings
const findings = new Map();
const warnings = { smallText: new Map(), smallTargets: new Map() };
const stats = { taps: 0, moves: {}, reloads: 0, offline: 0, episodes: [], longTasks: 0, longestTaskMs: 0, toasts: {}, screens: new Set(), raidsSeen: 0 };
let shotN = 0;
async function shot(page, tag) {
  mkdirSync(SHOTS, { recursive: true });
  const file = resolve(SHOTS, `${String(++shotN).padStart(3, '0')}-${tag.replace(/[^a-z0-9-]+/gi, '_').slice(0, 50)}.png`);
  await page.screenshot({ path: file, animations: 'disabled', scale: 'css', timeout: 10_000 }).catch(() => {});
  return file.slice(APP_DIR.length + 1);
}
const normalize = s => String(s).replace(/\[[^\]]*\]/g, '[…]').replace(/https?:\/\/[^\s)]+/g, '<url>').replace(/\b\d+(\.\d+)?\b/g, '#').slice(0, 220);
async function finding(ep, kind, severity, message, extra = {}) {
  const key = `${kind}:${normalize(message)}`;
  const seen = findings.get(key);
  const where = { episode: ep.n, save: ep.save, at: Math.round((Date.now() - ep.t0) / 1000), screen: ep.screen, lastMoves: ep.moves.slice(-12) };
  if (seen) { seen.count += 1; if (!seen.saves.includes(ep.save)) seen.saves.push(ep.save); return; }
  // Registered before the screenshot is awaited: console events arrive in bursts and must not each take a new one.
  const entry = { key, kind, severity, message, count: 1, saves: [ep.save], first: { ...where, screenshot: null }, ...extra };
  findings.set(key, entry);
  entry.first.screenshot = ep.page ? await shot(ep.page, `${kind}-${ep.save}`) : null;
  console.log(`[soak:browser] ${severity.toUpperCase()} ${kind}: ${message} (${entry.first.screenshot})`);
}

// ---------------------------------------------------------------- page probes (run inside the page)
/** Every reachable control: visible, enabled and hit-testable at its centre. Tagged with data-soak for tapping. */
const PROBE = () => {
  const vis = el => el.checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) ?? true;
  const out = [];
  let k = 0;
  for (const el of document.querySelectorAll('button, a[href], [role="button"], [role="tab"], [role="radio"], [role="switch"], input, select, summary')) {
    if (!vis(el) || el.disabled || el.getAttribute('aria-disabled') === 'true') continue;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    const inView = !(r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth);
    if (inView) {
      const x = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), y = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2));
      const hit = document.elementFromPoint(x, y);
      if (!hit || !(hit === el || el.contains(hit) || hit.contains(el))) continue;
    } else {
      // Below the fold: reachable when an ancestor (or the page) scrolls and nothing modal sits above that ancestor.
      let a = el.parentElement, scrolls = false;
      for (; a; a = a.parentElement) { const oy = getComputedStyle(a).overflowY; if ((oy === 'auto' || oy === 'scroll') && a.scrollHeight > a.clientHeight + 1) { scrolls = true; break; } }
      if (!scrolls && document.scrollingElement.scrollHeight <= innerHeight + 1) continue;
      const topModal = [...document.querySelectorAll('[role="dialog"][aria-modal="true"], [role="alertdialog"]')].filter(d => vis(d)).at(-1);
      if (topModal && !topModal.contains(el)) continue;
    }
    const id = String(k++); el.setAttribute('data-soak', id);
    out.push({ id, scroll: !inView, text: (el.getAttribute('aria-label') || el.innerText || el.value || '').trim().replace(/\s+/g, ' ').slice(0, 60), tag: el.tagName.toLowerCase(), w: Math.round(r.width), h: Math.round(r.height), type: el.getAttribute('type') });
  }
  const dialogs = [...document.querySelectorAll('[role="dialog"], [role="alertdialog"]')].filter(el => vis(el) && el.getBoundingClientRect().height > 0);
  const top = dialogs.filter(d => !dialogs.some(o => o !== d && o.contains(d)));
  const title = document.querySelector('.v10-room h1')?.textContent?.trim() ?? (document.querySelector('.v5-raid') ? 'Raid' : '');
  const toast = document.querySelector('.v4-toast')?.textContent?.trim() ?? null;
  return {
    controls: out, dialogs: top.map(d => d.getAttribute('aria-label') || d.querySelector('h1,h2,h3')?.textContent?.trim()?.slice(0, 40) || d.className.slice(0, 30)),
    title, toast, scrollWidth: document.scrollingElement.scrollWidth, width: innerWidth, raid: !!document.querySelector('.v5-raid'),
  };
};
/** Text under 12 px and targets under 44 px on this screen (warnings). */
const SIZES = () => {
  const vis = el => el.checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) ?? true;
  const small = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n && small.length < 30; n = walker.nextNode()) {
    const t = n.textContent.trim(); if (t.length < 2) continue;
    const el = n.parentElement; if (!el || !vis(el)) continue;
    const r = el.getBoundingClientRect(); if (r.width < 1 || r.bottom < 0 || r.top > innerHeight) continue;
    const px = parseFloat(getComputedStyle(el).fontSize); if (px < 12) small.push(`${t.slice(0, 30)} (${px}px)`);
  }
  const targets = [];
  for (const el of document.querySelectorAll('button, a[href], [role="button"], [role="tab"], [role="radio"], input, select')) {
    if (!vis(el)) continue; const r = el.getBoundingClientRect(); if (r.width < 1 || r.bottom < 0 || r.top > innerHeight) continue;
    if (r.width < 44 || r.height < 44) targets.push(`${(el.getAttribute('aria-label') || el.innerText || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 30)} ${Math.round(r.width)}×${Math.round(r.height)}`);
  }
  return { small, targets: targets.slice(0, 40) };
};

// Never tapped at random: they wipe or replace the company, or leave the page.
const DENY = /start a new company|replace my company|import a save|reset|restore|delete|erase|wipe|sell the company|investor buyout|copy save code|rename|leave|abandon|clock out|^report|feedback|privacy|http/i;

// ---------------------------------------------------------------- an episode: one save, one phone
async function episode(n, saveName, browser, minutes) {
  const settings = JSON.stringify({ sound: false, haptics: false, speed: 4, autopilot: 'continue' });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: 'no-preference' });
  await context.addInitScript(() => {
    delete Navigator.prototype.vibrate; // a phone without vibration hardware (tests/e2e/session.mjs)
    window.__soakLong = { n: 0, max: 0 };
    try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.duration > 200) { window.__soakLong.n++; window.__soakLong.max = Math.max(window.__soakLong.max, e.duration); } }).observe({ type: 'longtask', buffered: true }); } catch {}
  });
  const save = saveName === 'fresh' ? null : readFileSync(resolve(FIXTURES, saveName), 'utf8');
  await L.seed(context, { [L.KEY]: save, [L.SKEY]: settings });
  const page = await context.newPage();
  const ep = { n, save: saveName, t0: Date.now(), page, screen: '', moves: [], offline: false, memory: [], raids: 0, lastRaidKey: '', lastRaidChange: Date.now(), lastReachable: Date.now(), stackSince: 0 };
  page.on('pageerror', e => { finding(ep, 'page-error', 'critical', `pageerror: ${e.message}`, { stack: String(e.stack ?? '').split('\n').slice(0, 6).join('\n') }); });
  page.on('console', m => {
    if (m.type() !== 'error') return;
    const loc = m.location?.()?.url; const text = `${m.text()}${loc ? ` [${loc.replace(URL, '/')}]` : ''}`;
    const offlineNoise = ep.offline && /Failed to load resource|net::ERR_INTERNET_DISCONNECTED|Failed to fetch/i.test(text);
    finding(ep, offlineNoise ? 'console-error-offline' : 'console-error', offlineNoise ? 'low' : 'high', `console error${ep.offline ? ' (offline)' : ''}: ${text}`);
  });
  page.on('crash', () => finding(ep, 'tab-crash', 'critical', 'the page crashed'));
  await page.goto(URL, { waitUntil: 'load' });
  await settle(page);
  const move = name => { ep.moves.push(`${Math.round((Date.now() - ep.t0) / 1000)}s ${name}`); if (ep.moves.length > 40) ep.moves.shift(); stats.moves[name.split(' ')[0]] = (stats.moves[name.split(' ')[0]] ?? 0) + 1; };
  const end = Date.now() + minutes * 60_000;
  let lastMem = 0;
  while (Date.now() < end) {
    let probe;
    try { probe = await page.evaluate(PROBE); } catch (e) { await finding(ep, 'bot', 'info', `probe failed: ${e.message.split('\n')[0]}`); await sleep(1000); continue; }
    ep.screen = [probe.title, ...probe.dialogs].filter(Boolean).join(' › ') || '(untitled)';
    await monitors(ep, probe);
    if (Date.now() - lastMem > 30_000) { lastMem = Date.now(); await sampleMemory(ep); }
    try { await act(ep, probe, move); } catch (e) { if (!/Target closed|has been closed/.test(e.message)) move(`error ${e.message.split('\n')[0].slice(0, 60)}`); }
    await sleep(250 + rand() * 750);
  }
  const long = await page.evaluate(() => window.__soakLong).catch(() => ({ n: 0, max: 0 }));
  stats.longTasks += long.n; stats.longestTaskMs = Math.max(stats.longestTaskMs, Math.round(long.max));
  await sampleMemory(ep);
  const mem = ep.memory;
  const growth = mem.length > 2 ? (mem.at(-1).mb - mem[1].mb) : 0; // from the first sample after load to the end, after GC
  if (mem.length > 4 && growth > 40 && mem.slice(-3).every((m, i, a) => i === 0 || m.mb >= a[i - 1].mb - 2)) {
    await finding(ep, 'memory-growth', 'medium', `heap grew ${growth.toFixed(0)} MB after GC over ${minutes} min on one page and was still rising`);
  }
  stats.episodes.push({ n, save: saveName, minutes, raids: ep.raids, memoryMb: mem.map(m => m.mb), longTasks: long.n });
  await context.close();
}
async function settle(page) {
  await page.waitForSelector('nav[aria-label="Main"], .v5-raid, [role="dialog"]', { timeout: 20_000 }).catch(() => {});
  await dismissAway(page).catch(() => {});
  await dismissTip(page).catch(() => {});
}
async function sampleMemory(ep) {
  const m = await ep.page.evaluate(() => { window.gc?.(); return performance.memory ? performance.memory.usedJSHeapSize : null; }).catch(() => null);
  if (m) ep.memory.push({ t: Math.round((Date.now() - ep.t0) / 1000), mb: Math.round(m / 1e5) / 10 });
}

// ---------------------------------------------------------------- monitors
async function monitors(ep, probe) {
  const now = Date.now();
  stats.screens.add(ep.screen);
  // Stuck: nothing to tap for 20 s.
  if (probe.controls.length) ep.lastReachable = now;
  else if (now - ep.lastReachable > STUCK_MS) { await finding(ep, 'stuck', 'high', `no reachable control for ${STUCK_MS / 1000} s on "${ep.screen}"`); ep.lastReachable = now; await recover(ep); }
  // Overlays: more than one modal on top of each other that will not go away.
  if (probe.dialogs.length > 1) {
    ep.stackSince ||= now;
    if (now - ep.stackSince > 8000) {
      for (let i = 0; i < 3; i++) await closeTop(ep.page);
      const again = await ep.page.evaluate(PROBE).catch(() => null);
      if (again && again.dialogs.length > 1) await finding(ep, 'overlay-stack', 'high', `${again.dialogs.length} overlays stacked and Escape/Close did not clear them: ${again.dialogs.join(' / ')}`);
      ep.stackSince = 0;
    }
  } else ep.stackSince = 0;
  // Sideways scroll at 390 px.
  if (probe.scrollWidth > probe.width + 1) await finding(ep, 'horizontal-scroll', 'medium', `the document scrolls sideways (${probe.scrollWidth} px in ${probe.width}) on "${ep.screen}"`);
  // A toast with the engine's fallback means an internal error reached the player.
  if (probe.toast) { stats.toasts[normalize(probe.toast)] = (stats.toasts[normalize(probe.toast)] ?? 0) + 1; if (/didn.t work\. Nothing was changed/.test(probe.toast)) await finding(ep, 'internal-error-toast', 'medium', `the fallback error toast showed on "${ep.screen}" (an internal error message reached the player)`); }
  // Raid progress under Auto-continue: the board should keep moving.
  const c = await companyBrief(ep.page);
  if (c?.raidKey && c.raidKey !== ep.lastRaidKey) { ep.lastRaidKey = c.raidKey; ep.lastRaidChange = now; }
  ep.autopilot = c?.autopilot ?? ep.autopilot;
  if (c?.raid && c.autopilot === 'continue' && probe.raid && !probe.dialogs.length && now - ep.lastRaidChange > 90_000) { await finding(ep, 'raid-stalled', 'medium', `a raid under Auto-continue did not move for 90 s (stage ${c.stage})`); ep.lastRaidChange = now; }
  if (c && c.raids > (ep.lastRaids ?? c.raids)) { ep.raids += c.raids - ep.lastRaids; stats.raidsSeen += c.raids - ep.lastRaids; }
  if (c) ep.lastRaids = c.raids;
  // Small text and targets: once per new screen (warnings only).
  if (!ep.sized?.has(ep.screen)) {
    (ep.sized ??= new Set()).add(ep.screen);
    const s = await ep.page.evaluate(SIZES).catch(() => null);
    if (s?.small.length) warnings.smallText.set(ep.screen, s.small);
    if (s?.targets.length) warnings.smallTargets.set(ep.screen, s.targets);
  }
}
async function companyBrief(page) {
  // pagehide flushes the coalesced save first (tests/e2e/session.mjs readCompany), so the stage read is the live one.
  return page.evaluate(([k, sk]) => { window.dispatchEvent(new Event('pagehide')); const t = localStorage.getItem(k); if (!t) return null; const c = JSON.parse(t).company; let auto = null; try { auto = JSON.parse(localStorage.getItem(sk) ?? '{}').autopilot ?? null; } catch {} return { raid: !!c.raid, stage: c.raid?.stage, raidKey: c.raid ? `${c.raid.dungeon}/${c.raid.turn}/${c.raid.stage}/${c.raid.log?.length}` : `none/${c.counters.raids}`, raids: c.counters.raids, bytes: t.length, autopilot: auto }; }, [L.KEY, L.SKEY]).catch(() => null);
}
async function closeTop(page) {
  const close = page.locator('[role="dialog"] button').filter({ hasText: /^(close|done|not now|later|got it|ok|okay|skip|×|back)$/i }).last();
  if (await close.isVisible().catch(() => false)) { await close.tap({ timeout: 2000 }).catch(() => {}); return; }
  const labelled = page.locator('[role="dialog"] [aria-label="Close"]').last();
  if (await labelled.isVisible().catch(() => false)) { await labelled.tap({ timeout: 2000 }).catch(() => {}); return; }
  await page.keyboard.press('Escape').catch(() => {});
}
async function recover(ep) {
  for (let i = 0; i < 3; i++) await closeTop(ep.page);
  const p = await ep.page.evaluate(PROBE).catch(() => null);
  if (!p?.controls.length) { await ep.page.reload().catch(() => {}); await settle(ep.page); }
}

// ---------------------------------------------------------------- moves
async function read(page) {
  return page.evaluate(k => { window.dispatchEvent(new Event('pagehide')); const t = localStorage.getItem(k); return t; }, L.KEY).catch(() => null);
}
const shape = text => { try { const c = JSON.parse(text).company; return { bytes: text.length, monsters: c.monsters.length, items: c.inventory.length, raids: c.counters.raids, dungeons: c.dungeons.length + Object.values(c.divisions ?? {}).reduce((t, l) => t + (l?.length ?? 0), 0), buyouts: c.buyouts ?? 0, raid: !!c.raid, stats: Object.values(c.stats ?? {}).filter(v => typeof v === 'number').reduce((t, v) => t + v, 0) }; } catch { return null; } };
async function reload(ep, move, why) {
  const beforeText = await read(ep.page);
  const before = beforeText && shape(beforeText);
  move(`reload ${why}${before?.raid ? ' mid-raid' : ''}`); stats.reloads += 1;
  await ep.page.reload({ waitUntil: 'load' });
  await ep.page.waitForSelector('nav[aria-label="Main"], .v5-raid, [role="dialog"]', { timeout: 20_000 }).catch(() => {});
  await sleep(800);
  const afterText = await read(ep.page);
  const after = afterText && shape(afterText);
  if (before && !after) await finding(ep, 'save-loss', 'critical', `the save was missing or unreadable after a reload (${why})`);
  else if (before && after && after.buyouts === before.buyouts) {
    const lost = ['monsters', 'raids', 'dungeons', 'stats'].filter(k => after[k] < before[k]);
    if (lost.length) await finding(ep, 'save-loss', 'critical', `a reload lost data: ${lost.map(k => `${k} ${before[k]} → ${after[k]}`).join(', ')}`);
    else if (after.bytes < before.bytes * 0.9 && after.items >= before.items) await finding(ep, 'save-shrink', 'medium', `the save shrank ${before.bytes} → ${after.bytes} bytes across a reload with nothing lost by count`);
    if (before.raid && !after.raid && after.raids === before.raids) await finding(ep, 'raid-lost', 'high', 'a raid in progress was gone after a reload (and no raid finished)');
  }
  await settle(ep.page);
}
async function act(ep, probe, move) {
  const page = ep.page;
  const roll = rand();
  if (roll < 0.02) return reload(ep, move, 'random');
  if (roll < 0.05 && probe.raid) return reload(ep, move, 'raid');
  if (roll < 0.075 && !ep.offline) {
    move('offline'); stats.offline += 1; ep.offline = true; await page.context().setOffline(true);
    for (let i = 0; i < 10; i++) { const p = await page.evaluate(PROBE).catch(() => null); if (p) await tapRandom(ep, p, move); await sleep(1500); }
    if (chance(0.5)) await reload(ep, move, 'offline');
    await page.context().setOffline(false); ep.offline = false; move('online');
    return;
  }
  if (probe.dialogs.length && chance(0.35)) { move('close-sheet'); return closeTop(page); }
  // A random tap can switch the autopilot off; the soak plays with Auto on, so it is put back most of the time.
  if (probe.raid && ep.autopilot && ep.autopilot !== 'continue' && chance(0.4)) { move('auto-continue'); return page.getByRole('button', { name: /^auto-continue$/i }).first().tap({ timeout: 3000 }).catch(() => {}); }
  if (roll < 0.22) { const room = pick(BAR_ROOMS); move(`bar ${room}`); await dismissTip(page); return barItem(page, room).tap({ timeout: 3000 }).catch(() => {}); }
  if (roll < 0.32) {
    move('hq'); await dismissTip(page); await barItem(page, 'HQ').tap({ timeout: 3000 }).catch(() => {});
    const rows = await page.locator('.v10-hq button[data-hq]').evaluateAll(els => els.map(e => e.getAttribute('data-hq'))).catch(() => []);
    const row = pick(rows.filter(r => !['buyout', 'settings'].includes(r)) ?? []);
    if (row) { move(`hq-row ${row}`); await page.locator(`.v10-hq button[data-hq="${row}"]`).tap({ timeout: 3000 }).catch(() => {}); }
    return;
  }
  if (roll < 0.36) return feature(ep, move);
  if (roll < 0.42) { move('defend'); return defendButton(page).tap({ timeout: 3000 }).catch(() => {}); }
  if (roll < 0.48) { move('watch'); return sleep(4000 + rand() * 12_000); }
  return tapRandom(ep, probe, move);
}
/** The named departments: Hire, merge, the Forge, the Treasury, Competitor Analysis. */
async function feature(ep, move) {
  const page = ep.page;
  const which = pick(['hire', 'forge', 'treasury', 'site_visit', 'merge']);
  move(`feature ${which}`);
  await dismissTip(page);
  if (which === 'hire') {
    await barItem(page, 'Hire').tap({ timeout: 3000 }).catch(() => {});
    const hireBtn = page.getByRole('button', { name: /^hire\b/i }).first();
    if (await hireBtn.isEnabled().catch(() => false)) await hireBtn.tap({ timeout: 3000 }).catch(() => {});
    return;
  }
  await barItem(page, 'HQ').tap({ timeout: 3000 }).catch(() => {});
  const id = which === 'merge' ? 'crew' : which;
  const row = page.locator(`.v10-hq button[data-hq="${id}"]`);
  if (!(await row.isVisible().catch(() => false))) return; // locked: the row is not a button yet
  await row.tap({ timeout: 3000 }).catch(() => {});
  await sleep(600);
  const want = { forge: /level up|\+1|upgrade|merge|salvage/i, treasury: /open|chest/i, site_visit: /send|start|visit|hire|auto|roll|next|file/i, merge: /merge|promote/i }[which];
  const probe = await page.evaluate(PROBE).catch(() => null);
  const targets = probe?.controls.filter(c => want.test(c.text) && !DENY.test(c.text)) ?? [];
  for (let i = 0; i < 1 + Math.floor(rand() * 3) && targets.length; i++) { const t = pick(targets); move(`tap ${t.text}`); await page.locator(`[data-soak="${t.id}"]`).tap({ timeout: 3000 }).catch(() => {}); await sleep(400); }
}
async function tapRandom(ep, probe, move) {
  const ok = probe.controls.filter(c => !DENY.test(c.text) && c.type !== 'file' && c.tag !== 'a');
  const t = pick(ok);
  if (!t) return;
  move(`tap ${t.text || t.tag}`); stats.taps += 1;
  const el = ep.page.locator(`[data-soak="${t.id}"]`);
  if (t.tag === 'input' && t.type !== 'checkbox' && t.type !== 'radio' && t.type !== 'range') return; // no typing
  if (t.tag === 'select') return el.selectOption({ index: 0 }).catch(() => {});
  await el.tap({ timeout: 3000 }).catch(() => {});
}

// ---------------------------------------------------------------- main
const startedAt = new Date().toISOString();
const sha = spawnSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: APP_DIR }).stdout?.toString().trim() || 'unknown';
await serve();
mkdirSync(OUT, { recursive: true });
rmSync(SHOTS, { recursive: true, force: true });
const saves = (() => { const all = existsSync(FIXTURES) ? readdirSync(FIXTURES).filter(f => f.endsWith('.json')).sort() : []; const env = process.env.SOAK_SAVES; return env ? env.split(',') : ['fresh', ...all.sort(() => rand() - 0.5)]; })();
const browser = await L.launch();
const t0 = Date.now();
let n = 0;
try {
  while (Date.now() - t0 < MINUTES * 60_000) {
    const save = saves[n % saves.length];
    const left = MINUTES - (Date.now() - t0) / 60_000;
    const minutes = Math.max(0.5, Math.min(EPISODE_MIN, left));
    console.log(`[soak:browser] episode ${n + 1}: ${save} for ${minutes.toFixed(1)} min`);
    try { await episode(++n, save, browser, minutes); } catch (e) { console.log(`[soak:browser] episode ${n} aborted: ${e.message}`); findings.set(`bot:${n}`, { key: `bot:${n}`, kind: 'bot', severity: 'info', message: `episode aborted (bot): ${e.message.split('\n')[0]}`, count: 1, saves: [save], first: { episode: n, save } }); }
  }
} finally {
  await browser.close().catch(() => {});
  stopServer();
}
const result = {
  startedAt, sha, url: URL, appDir: APP_DIR, minutes: Number(((Date.now() - t0) / 60000).toFixed(1)), seed: SEED, viewport: '390×844 (isMobile, touch, DPR 2)',
  browser: '/opt/pw-browsers/chromium (Playwright library, headless, no trace)', settings: 'speed 4×, Auto-continue, sound and haptics off',
  findings: [...findings.values()],
  warnings: { smallText: Object.fromEntries(warnings.smallText), smallTargets: Object.fromEntries(warnings.smallTargets) },
  stats: { ...stats, screens: [...stats.screens].sort() },
};
writeFileSync(resolve(OUT, 'browser.json'), JSON.stringify(result, null, 1));
console.log(`[soak:browser] ${n} episodes, ${result.minutes} min, ${result.findings.length} findings → ${resolve(OUT, 'browser.json')}`);
process.exit(0);
