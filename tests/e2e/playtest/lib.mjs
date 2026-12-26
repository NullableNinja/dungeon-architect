// Q1 playtest harness (docs/78 §1.4, docs/qa/v1/README.md): the shared pieces — server, phone, journal, observation, clock.
// Plain Node + Playwright (not the test runner): a playtest is a long, report-only walk, not a pass/fail spec.
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
export const REPO = resolve(here, '../../..');
// Playwright from the isolated e2e package (tests/e2e: npm ci). Its pinned version is not the pre-installed browser's,
// so the browser binary is passed explicitly (environment notes: /opt/pw-browsers/chromium).
const require = createRequire(resolve(here, '../package.json'));
const { chromium } = require('playwright');

export const SAVE_KEY = 'dungeon-architect:v04:company';
export const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 };
export const sleep = ms => new Promise(r => setTimeout(r, ms));

// ------------------------------------------------------------------ server
/** Build (unless PLAYTEST_SKIP_BUILD=1) and serve with Vite Preview. Port 4173 belongs to the e2e suite, 4803 to the soak. */
export async function serve({ port = Number(process.env.PLAYTEST_PORT ?? 4821), appDir = REPO } = {}) {
  const url = process.env.PLAYTEST_URL ?? `http://127.0.0.1:${port}/`;
  if (process.env.PLAYTEST_URL) return { url, stop: async () => {} };
  if (process.env.PLAYTEST_SKIP_BUILD !== '1') {
    const b = spawnSync('npm', ['run', 'build'], { cwd: appDir, stdio: 'inherit' });
    if (b.status !== 0) throw new Error('npm run build failed');
  }
  const child = spawn('npx', ['vite', 'preview', '--port', String(port), '--strictPort', '--host', '127.0.0.1'], { cwd: appDir, stdio: 'ignore', detached: true });
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(url)).ok) break; } catch { /* not up yet */ }
    await sleep(500);
  }
  return { url, stop: async () => { try { process.kill(-child.pid, 'SIGTERM'); } catch { /* gone */ } } };
}

/**
 * A remote preview's build record (lead, 2026-12-26: the preview is always built from claude/v1-demo and publishes
 * preview-build.json beside index.html). Returns the parsed JSON, or null when the file is absent.
 */
export async function previewBuild(url) {
  try { const r = await fetch(new URL('preview-build.json', url), { cache: 'no-store' }); return r.ok ? await r.json() : null; } catch { return null; }
}

/** The build under test: version, git head, dirty flag. */
export function buildInfo(appDir = REPO) {
  const git = args => spawnSync('git', args, { cwd: appDir, encoding: 'utf8' }).stdout.trim();
  return { version: JSON.parse(readFileSync(resolve(appDir, 'package.json'), 'utf8')).version, head: git(['rev-parse', '--short', 'HEAD']), branch: git(['rev-parse', '--abbrev-ref', 'HEAD']), dirty: git(['status', '--porcelain', '--', 'src']).length > 0 };
}

// ------------------------------------------------------------------ phone
/**
 * One phone. `save` is a golden fixture name (tests/fixtures/saves/<save>.json) or null for a brand-new company; `seed`
 * forces the new company's seed through Math.random (the game derives it there) so a run can be repeated.
 * The clock is installed and left running: `idle(page, ms)` jumps it forward for idle time.
 */
export async function phone({ url, save = null, seed = null, startTime = Date.UTC(2026, 11, 26, 18, 0) }) {
  const browser = await chromium.launch({ executablePath: process.env.PLAYTEST_CHROMIUM ?? '/opt/pw-browsers/chromium' });
  const context = await browser.newContext({ ...PHONE, reducedMotion: process.env.PLAYTEST_MOTION === 'full' ? 'no-preference' : 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') errors.push(`console: ${m.text().slice(0, 300)}`); });
  await page.addInitScript(() => { delete Navigator.prototype.vibrate; });
  // The new company's seed comes from crypto.getRandomValues (V04App freshSeed); Math.random feeds cosmetic jitter.
  // Both are replaced by one seeded stream so a run repeats.
  if (seed) await page.addInitScript(s => {
    let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    const next = () => { h = (h + 0x6d2b79f5) | 0; let v = Math.imul(h ^ (h >>> 15), 1 | h); v ^= v + Math.imul(v ^ (v >>> 7), 61 | v); return (v ^ (v >>> 14)) >>> 0; };
    Math.random = () => next() / 4294967296;
    crypto.getRandomValues = arr => { for (let i = 0; i < arr.length; i++) arr[i] = next(); return arr; };
  }, seed);
  if (save) {
    const raw = readFileSync(save.includes('/') ? save : resolve(REPO, 'tests/fixtures/saves', `${save}.json`), 'utf8'); // a fixture name, or a path (e.g. stuck.mjs's stuck-save.json)
    await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('playtest-loaded')) { sessionStorage.setItem('playtest-loaded', '1'); localStorage.setItem(key, raw); } }, { key: SAVE_KEY, raw });
  }
  await page.clock.install({ time: startTime });
  await page.clock.resume();
  await page.goto(url);
  await page.getByRole('navigation', { name: 'Main' }).waitFor({ timeout: 30_000 }).catch(() => {});
  return { browser, context, page, errors, close: () => browser.close() };
}

/** Idle time: the game's clock jumps ahead (timers due in the gap fire), as if the phone sat in a pocket. */
export async function idle(page, ms) { await page.clock.fastForward(ms); await sleep(300); }

/** Pocket the phone for `ms`: hide (pagehide flushes the save), jump the clock, come back (visibility + focus). */
export async function pocket(page, ms) {
  await page.evaluate(() => { window.dispatchEvent(new Event('pagehide')); Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await page.clock.fastForward(ms);
  await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus')); window.dispatchEvent(new Event('pageshow')); });
  await sleep(800);
}

/** The company as saved (flushes the coalesced save first, as a phone app switch would). */
export async function company(page) {
  return page.evaluate(key => { window.dispatchEvent(new Event('pagehide')); try { return JSON.parse(localStorage.getItem(key) ?? 'null')?.company ?? null; } catch { return null; } }, SAVE_KEY).catch(() => null);
}

// ------------------------------------------------------------------ observation
/** What a player can see right now: the room, open dialogs/tips, visible controls, wallet, dots. Cheap enough per step. */
export async function observe(page) {
  return page.evaluate(() => {
    const vis = e => { if (!e.checkVisibility?.({ visibilityProperty: true, opacityProperty: true })) return false; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
    const name = e => (e.getAttribute('aria-label') || e.innerText || e.getAttribute('title') || '').replace(/\s+/g, ' ').trim();
    const top = e => { const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(r.height / 2, 20)); return !!h && (e === h || e.contains(h)); };
    const dialogs = [...document.querySelectorAll('[role=dialog],[role=alertdialog]')].filter(vis).map(d => ({ name: d.getAttribute('aria-label') || name(d.querySelector('h1,h2,h3') ?? d).slice(0, 80), text: name(d).slice(0, 400) }));
    const buttons = [...document.querySelectorAll('button,[role=button],[role=menuitem],[role=tab],a[href]')].filter(vis).map(e => ({ name: name(e).slice(0, 120), disabled: e.disabled || e.getAttribute('aria-disabled') === 'true', onTop: top(e), current: e.getAttribute('aria-current') }));
    const room = (document.querySelector('.v10-room h1, main h1, h1')?.textContent ?? '').replace(/\s+/g, ' ').trim();
    const status = [...document.querySelectorAll('[role=status],[role=alert],[aria-live=polite],[aria-live=assertive]')].filter(vis).map(name).filter(Boolean).map(s => s.slice(0, 160));
    const text = document.body.innerText.replace(/\s+/g, ' ');
    const small = [...document.querySelectorAll('body *')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && vis(e) && parseFloat(getComputedStyle(e).fontSize) < 11).length;
    return { room, dialogs, buttons, status, text: text.slice(0, 2500), smallText: small, scrollX: document.scrollingElement.scrollWidth > innerWidth };
  });
}

/** One line for the state that matters to a player. */
export function stateLine(c) {
  if (!c) return 'no save';
  const raid = c.raid ? `raid d${c.raid.dungeon} #${c.raid.raidNo} ${c.raid.stage} t${c.raid.turn}` : c.lastOutcome ? 'outcome waiting' : 'no raid';
  return `gold ${fmt(c.gold)} · souls ${fmt(c.souls)} · rank ${c.rank} · raids ${c.counters?.raids ?? '?'} (won ${c.counters?.raidsWon ?? '?'}) · crew ${c.monsters?.length ?? '?'} · dungeons ${c.dungeons?.length ?? '?'} · ${raid}`;
}
const fmt = n => typeof n === 'number' ? (Math.abs(n) >= 1e4 ? n.toExponential(2) : String(Math.round(n))) : String(n);

// ------------------------------------------------------------------ journal
/**
 * The run's record: every step is a screenshot plus one line, with the state and anything flagged.
 * Flags: `confused` (a first-timer would not know what to do or why), `dead-end`, `number` (unexplained number),
 * `misleading` (a button that does not do what it says), `bug`, `note`. Written to <out>/journal.json and journal.md.
 */
export class Journal {
  constructor(out, meta) { this.out = out; this.meta = { ...meta, started: new Date().toISOString() }; this.steps = []; this.t0 = null; mkdirSync(out, { recursive: true }); }
  async step(page, line, { flag = null, detail = null, shot = true } = {}) {
    const n = String(this.steps.length).padStart(3, '0');
    const slug = line.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
    const file = shot ? `${n}-${slug}.jpg` : null;
    if (shot) await page.screenshot({ path: resolve(this.out, file), type: 'jpeg', quality: 70 }).catch(() => null);
    const gameMs = await page.evaluate(() => Date.now()).catch(() => null);
    if (this.t0 === null) { this.t0 = gameMs; this.w0 = Date.now(); }
    const c = await company(page);
    const entry = { n: this.steps.length, line, flag, detail, shot: file, playMin: +((Date.now() - this.w0) / 60000).toFixed(1), gameMin: gameMs && this.t0 ? +((gameMs - this.t0) / 60000).toFixed(1) : 0, state: stateLine(c) };
    this.steps.push(entry);
    console.log(`[${n}] ${entry.playMin.toString().padStart(5)}m ${flag ? `{${flag}} ` : ''}${line}  — ${entry.state}`);
    return entry;
  }
  flags() { return this.steps.filter(s => s.flag); }
  write(extra = {}) {
    Object.assign(this.meta, extra, { finished: new Date().toISOString() });
    writeFileSync(resolve(this.out, 'journal.json'), JSON.stringify({ meta: this.meta, steps: this.steps }, null, 1));
    const md = [`# Playtest journal — ${this.meta.scenario}`, '', '```', JSON.stringify(this.meta, null, 1), '```', '',
      '| # | play min | game min | flag | step | state | shot |', '|---|---:|---:|---|---|---|---|',
      ...this.steps.map(s => `| ${s.n} | ${s.playMin} | ${s.gameMin} | ${s.flag ?? ''} | ${s.line.replace(/\|/g, '/')}${s.detail ? ` — ${String(s.detail).replace(/\|/g, '/').slice(0, 300)}` : ''} | ${s.state} | ${s.shot ? `[shot](${s.shot})` : ''} |`)];
    writeFileSync(resolve(this.out, 'journal.md'), md.join('\n') + '\n');
  }
}
