// v1.0 C10 performance probe (change 20261225-claude-perf-001, docs/47 §8, docs/65 B18-B20). A manual probe like
// perf-taps.mjs (no .e2e. in the name). For each save, at 4x CPU throttle and 390x844 DPR 2:
//   load   first contentful paint, "Defend ready" (the red button painted and enabled) and the longest load task;
//   collect the away sheet's Collect all (saves that open on it): tap -> frame and the longest task after it;
//   tabs   the first open of Dungeons, Crew, the Tavern, HQ, Gear, Company HQ and back to the Town: tap -> frame and the
//          longest task;
//   defend the red Defend button from the Town to the raid's Incident Report: tap -> frame and the longest task;
//   raid   a full raid on Auto-continue at 1x on the Diorama (Board Stage, board kit art): frame times and long tasks per
//          raid step (intro, dice, hop, board, fork, battle, card, memo, build), until the raid ends or RAID_S seconds.
// RENDERS=1 (point it at `npx vite --port N`, the dev server, so components keep their names, and run it unthrottled):
// instead of timings, counts the React components that rendered during the raid (a DevTools-style commit hook), per
// component and per commit, to see what each raid step re-renders.
//
//   npm run build && npx vite preview --port 4865 --strictPort                 (repository root)
//   cd tests/e2e && PW_CHROMIUM=/opt/pw-browsers/chromium node perf-v1-probe.mjs http://localhost:4865/ fresh 3h 20h
//
// NOLEAN=1 keeps the board kit's props and decals (the frame-budget fallback off), as board-fps-probe.mjs.
// Env: RUNS (loads per save, default 3), CPU (4), RAID_S (cap on the raid, default 420), ONLY=load,collect,tabs,raid.
// SETTINGS='{"sound":true,"music":true}' (doc 77) overrides the saved settings (default: Sound off, so no music).
// No GPU in the sandbox: compare builds with each other, measured back to back, never with a phone.
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const BASE = process.argv[2] ?? 'http://localhost:4865/';
const SAVES = process.argv.slice(3).length ? process.argv.slice(3) : ['fresh', '3h', '20h'];
const RUNS = Number(process.env.RUNS ?? 3), CPU = Number(process.env.CPU ?? 4), RAID_S = Number(process.env.RAID_S ?? 420);
const ONLY = new Set((process.env.ONLY ?? 'load,collect,tabs,defend,raid').split(','));
const RENDERS = !!process.env.RENDERS;
const SAVE_KEY = 'dungeon-architect:v04:company', SETTINGS_KEY = 'dungeon-architect:v04:settings';
const median = xs => { const s = xs.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : NaN; };
const pct = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : NaN; };
const r1 = x => Math.round(x * 10) / 10;
const fileOf = s => new URL(`../fixtures/saves/${s}.json`, import.meta.url);

/** Installed before any script: long tasks, and (RENDERS) a commit hook that counts rendered components. */
function instrument(renders) {
  window.__lt = [];
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt.push([e.startTime, Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); } catch { /* unsupported */ }
  if (!renders) return;
  const R = window.__renders = { on: false, commits: 0, byName: {}, perCommit: [] };
  const name = t => (t ? t.displayName || t.name || (t.render && (t.render.displayName || t.render.name)) || (t.type && (t.type.displayName || t.type.name)) || 'anon' : 'anon');
  let seen = new WeakSet();
  const walk = root => {
    let total = 0, rendered = 0; const names = []; const now = new WeakSet();
    const stack = [root];
    while (stack.length) {
      const f = stack.pop();
      now.add(f);
      if (f.tag === 0 || f.tag === 1 || f.tag === 11 || f.tag === 14 || f.tag === 15) {
        total++;
        // Rendered in this commit: a fiber the commit re-created (a skipped subtree keeps last commit's objects, with
        // their stale flags) that carries React's PerformedWork flag (a cloned fiber that bailed out has it cleared).
        if (!seen.has(f) && (f.flags & 1) === 1) { rendered++; const n = name(f.type); names.push(n); R.byName[n] = (R.byName[n] ?? 0) + 1; }
      }
      if (f.sibling) stack.push(f.sibling);
      if (f.child) stack.push(f.child);
    }
    seen = now;
    return { total, rendered, names };
  };
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
    supportsFiber: true, renderers: new Map(), isDisabled: false,
    inject(r) { const id = this.renderers.size + 1; this.renderers.set(id, r); return id; },
    onCommitFiberRoot(_id, root) { if (!R.on) return; R.commits++; const w = walk(root.current); R.perCommit.push({ total: w.total, rendered: w.rendered, app: w.names.includes('V04App'), raid: w.names.includes('RaidView'), top: w.names.slice(0, 6) }); },
    onCommitFiberUnmount() {}, onPostCommitFiberRoot() {}, checkDCE() {}, onScheduleFiberRoot() {},
  };
}

async function open(save, settings = {}) {
  const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const raw = save === 'fresh-new' ? null : readFileSync(fileOf(save), 'utf8');
  await context.addInitScript(([k, v, sk, s]) => {
    if (sessionStorage.getItem('__seeded')) return;
    sessionStorage.setItem('__seeded', '1');
    if (v) localStorage.setItem(k, v);
    localStorage.setItem(sk, s);
  }, [SAVE_KEY, raw, SETTINGS_KEY, JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off', board: 'diorama', ...settings, ...JSON.parse(process.env.SETTINGS ?? '{}') })]);
  await context.addInitScript(instrument, RENDERS);
  if (process.env.NOLEAN) await context.addInitScript(() => { globalThis.__boardFullDress = true; }); // keep the kit's props and decals
  await context.addInitScript(`window.__step = ${STEP.toString()};`);
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  if (!RENDERS) await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  return { browser, page, cdp };
}

/** Navigation -> FCP, and -> the GO bar's GO button painted and enabled (was the red Defend button before K1's GO bar). */
async function load(page) {
  await page.goto(BASE, { waitUntil: 'commit' });
  const ready = await page.waitForFunction(() => {
    const b = document.querySelector('nav.k-gobar .k-gobar-go');
    return b && b.getAttribute('aria-disabled') !== 'true' && b.getBoundingClientRect().height > 0 ? performance.now() : null;
  }, null, { polling: 'raf', timeout: 90_000 }).then(h => h.jsonValue());
  const fcp = await page.evaluate(() => performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? NaN);
  await page.waitForTimeout(1500);
  const lt = await page.evaluate(() => window.__lt.splice(0));
  return { fcp: Math.round(fcp), defend: Math.round(ready), longest: Math.max(0, ...lt.map(([, d]) => d)) };
}

/** In the page: click the first element matching `button`, then the frame after `done` matches; the longest task in 1.5 s. */
const timedTap = (page, button, done) => page.evaluate(async ([button, done]) => {
  const el = document.querySelector(button);
  if (!el) return null;
  window.__lt = [];
  const t0 = performance.now();
  el.click();
  const t = await new Promise(resolve => {
    const t1 = performance.now();
    const check = () => (document.querySelector(done) ? requestAnimationFrame(() => setTimeout(() => resolve(performance.now()), 0)) : performance.now() - t1 > 8000 ? resolve(NaN) : requestAnimationFrame(check));
    check();
  });
  await new Promise(r => setTimeout(r, 1500));
  return { ms: Math.round(t - t0), task: Math.max(0, ...window.__lt.map(([at, d]) => (at >= t0 - 5 ? d : 0))) };
}, [button, done]);

async function dismiss(page) {
  for (let k = 0; k < 6; k++) {
    let any = false;
    for (const name of [/^got it$/i, /^skip tip$/i, /^skip tour$/i, /^not now$/i]) {
      const b = page.getByRole('button', { name }).first();
      if (await b.isVisible().catch(() => false)) { await b.click().catch(() => {}); any = true; await page.waitForTimeout(300); }
    }
    const reward = page.locator('[data-reward-close]').first();
    if (await reward.isVisible().catch(() => false)) { await reward.click().catch(() => {}); any = true; await page.waitForTimeout(400); }
    const away = page.locator('[role="dialog"][aria-label="While you were away"] button[aria-label="Close"]').first();
    if (await away.isVisible().catch(() => false)) { await away.click().catch(() => {}); any = true; await page.waitForTimeout(400); }
    if (!any) break;
  }
}

const room = id => `.v10-room[data-room="${id}"] ~ :not(.v4-banner)`; // the room itself has rendered (its chunk is in)
// Q3 (20261227-claude-v1-q3-016): the GO bar is the only bar (K1 ad2ebc0b), so each room's first open is its Town card
// (the probe returns to the Town first); the rank ring opens Rank; Town is the bar's Town button.
const card = hub => `.tw-card[data-hub="${hub}"] .tw-card-body`;
const TOWN = 'nav.k-gobar .k-gobar-town';
const TABS = [
  ['dungeons', card('dungeons'), room('dungeons')],
  ['crew', card('mixer'), room('crew')], // the Monster Mixer
  ['tavern', card('tavern'), room('tavern')],
  ['gear', card('blacksmith'), `${room('blacksmith')}, ${room('gear')}`], // the Blacksmith (room id gear or blacksmith)
  ['hq', card('headoffice'), room('hq')], // Head Office
  ['company', '.ds-hud .ds-rank', '.v10-room[data-room="company"], .v10-room[data-room="hq"]'],
  ['town', TOWN, room('town')],
];
async function toTown(page) {
  if (await page.locator(`${TOWN}[aria-current="page"]`).count()) return;
  await page.locator(TOWN).click().catch(() => {});
  await page.waitForTimeout(600); await dismiss(page);
}

async function interactions(save) {
  const { browser, page } = await open(save);
  const first = await load(page);
  const out = { first };
  await page.waitForTimeout(2500); // fonts, art, the room-chunk prefetch
  if (ONLY.has('collect') && await page.locator('.v8-away .v8-away-collect').isVisible().catch(() => false))
    out.collect = await timedTap(page, '.v8-away .v8-away-collect', '.v8-away .v8-away-collect:disabled');
  await dismiss(page); await page.waitForTimeout(800); await dismiss(page);
  if (ONLY.has('tabs')) {
    out.tabs = {};
    for (const [id, sel, done] of TABS) {
      if (sel.startsWith('.tw-card')) await toTown(page);
      out.tabs[id] = await timedTap(page, sel, done);
      await page.waitForTimeout(600); await dismiss(page);
    }
  }
  // Defend (as perf-taps.mjs): from the Town, the red button to the raid's Incident Report (or a champion's intro card).
  // With the GO bar, Defend is GO on the Dungeons page: open it from the Town card, then time the GO tap.
  if (ONLY.has('defend')) {
    await toTown(page); await page.locator(card('dungeons')).click().catch(() => {}); await page.waitForTimeout(1200); await dismiss(page);
    out.defend = await timedTap(page, 'nav.k-gobar .k-gobar-go[data-go="defend"], nav.k-gobar .k-gobar-go[data-go="resume-raid"]', '.v5-intro, .jc-champ');
  }
  await browser.close();
  return out;
}

const STEP = () => {
  const q = s => document.querySelector(s);
  if (!q('.v5-raid')) return q('.v5-outcome') ? 'outcome' : 'outside';
  if (q('.v5-intro, .jc-champ')) return 'intro';
  if (q('.v5-battle-overlay')) return 'battle';
  if (q('.v5-dice-stage, .dd-scene')) return 'dice'; // Package D's tumbling die is .dd-scene
  if (q('.bs-token.hop, .v5-token.hop')) return 'hop';
  if (q('.v5-fork-bar, [data-big-call]')) return 'fork';
  if (q('.v5-memo')) return 'memo';
  if (q('[role="dialog"][aria-label^="Build site" i]')) return 'build';
  if (q('.v5-sheet')) return 'card';
  return 'board';
};

async function raid(save) {
  const { browser, page, cdp } = await open(save, { autopilot: 'continue' });
  if (RENDERS) await page.goto(BASE); else await load(page);
  await page.waitForTimeout(2500);
  await dismiss(page);
  const raids0 = await page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? 'null')?.company?.counters?.raids ?? null, SAVE_KEY);
  if (RENDERS) await page.evaluate(() => { window.__renders.on = true; });
  // GO resumes a waiting raid; otherwise Defend is GO on the Dungeons page (opened from its Town card).
  const go = page.locator('nav.k-gobar .k-gobar-go');
  if (!/^(defend|resume-raid)$/.test(await go.getAttribute('data-go').catch(() => '') ?? '')) { await page.locator(TOWN).click().catch(() => {}); await page.waitForTimeout(500); await page.locator(card('dungeons')).click().catch(() => {}); await page.waitForTimeout(1200); await dismiss(page); }
  await go.click();
  // Record every frame and the step it was in until the raid screen closes (the raid ended) or the cap.
  const rec = page.evaluate(ms => new Promise(done => {
    const step = window.__step;
    window.__lt = [];
    const frames = []; const t0 = performance.now(); let last = t0; let seenRaid = false, endAt = null; window.__kit = null;
    const tick = now => {
      const s = step();
      if (!window.__kit) { const pl = document.querySelector('.bs-plane'); if (pl) window.__kit = { kit: pl.getAttribute('data-kit'), lean: false }; }
      if (window.__kit && !window.__kit.lean && document.querySelector('.bs-stage[data-lean]')) { window.__kit.lean = true; window.__kit.leanAt = `${s} @${Math.round((now - t0) / 1000)}s`; window.__kit.leanIdx = frames.length; } // the frame budget dropped props and decals
      if (s !== 'outside' && s !== 'outcome') seenRaid = true;
      frames.push([now, now - last, s]); last = now;
      if (seenRaid && (s === 'outside' || s === 'outcome') && endAt === null) endAt = now; // the raid ended: its statement is up
      if (now - t0 < ms && (endAt === null || now - endAt < 1000)) requestAnimationFrame(tick); else done({ frames, lt: window.__lt.slice(0) });
    };
    requestAnimationFrame(tick);
  }), RAID_S * 1000);
  // The raid's own taps a player makes under Auto-continue: the Incident Report and any tip. Found in the page by text
  // (Playwright's role queries walk the accessibility tree and cost the page ~1.5 s of CPU per minute at 4x).
  const tapper = (async () => {
    for (let t = 0; t < RAID_S; t += 1.5) {
      const inRaid = await page.evaluate(() => {
        const want = /^(open the doors|bring it on|skip tip|got it|skip tour)$/i;
        for (const b of document.querySelectorAll('button')) if (want.test((b.textContent ?? '').trim()) && b.getClientRects().length) { b.click(); break; }
        return !!document.querySelector('.v5-raid');
      }).catch(() => true);
      if (!inRaid && t > 5) break;
      await page.waitForTimeout(1500);
    }
  })();
  const { frames, lt } = await rec; await tapper;
  if (!RENDERS) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const kit = await page.evaluate(() => window.__kit ?? { kit: null, lean: false });
  const renders = RENDERS ? await page.evaluate(() => window.__renders) : null;
  const raids1 = await page.evaluate(k => { window.dispatchEvent(new Event('pagehide')); return JSON.parse(localStorage.getItem(k) ?? 'null')?.company?.counters?.raids ?? null; }, SAVE_KEY);
  await browser.close();
  if (process.env.DUMP && kit.leanIdx) console.error(JSON.stringify(frames.slice(Math.max(0, kit.leanIdx - 90), kit.leanIdx + 5).map(f => `${Math.round(f[1])}${f[2][0]}`).join(' ')));
  const body = frames.slice(1).filter(f => f[2] !== 'outside' && f[2] !== 'outcome');
  const steps = {};
  for (const [, dt, s] of body) (steps[s] ??= []).push(dt);
  const stepAt = at => { let s = 'outside'; for (const [t, , k] of frames) { if (t > at) break; s = k; } return s; };
  const ltBy = {};
  for (const [at, d] of lt) (ltBy[stepAt(at)] ??= []).push(d);
  const fps = xs => (xs.length ? Math.round((1000 * xs.length) / xs.reduce((a, b) => a + b, 0)) : NaN);
  const all = body.map(f => f[1]);
  const per = Object.fromEntries(Object.entries(steps).map(([k, xs]) => [k, { frames: xs.length, fps: fps(xs), p50: r1(median(xs)), p95: r1(pct(xs, 0.95)), worst: Math.round(Math.max(...xs)), longTasks: (ltBy[k] ?? []).length, longest: Math.max(0, ...(ltBy[k] ?? [])), over200: (ltBy[k] ?? []).filter(d => d > 200).length }]));
  return { ...kit, finished: frames.some(f => f[2] === 'outcome'), raidsCounted: raids0 !== null && raids1 !== null ? raids1 - raids0 : null, seconds: Math.round((body.at(-1)?.[0] - body[0]?.[0]) / 100) / 10,
    total: { frames: all.length, fps: fps(all), p50: r1(median(all)), p95: r1(pct(all, 0.95)), longTasks: lt.length, longest: Math.max(0, ...lt.map(x => x[1])), over200: lt.filter(x => x[1] > 200).length }, per, renders };
}

for (const save of SAVES) {
  if (ONLY.has('load') && !RENDERS) {
    const rows = [];
    for (let i = 0; i < RUNS; i++) { const { browser, page } = await open(save); rows.push(await load(page)); await browser.close(); }
    console.log(JSON.stringify({ save, kind: 'load', fcp: median(rows.map(r => r.fcp)), defendReady: median(rows.map(r => r.defend)), longestLoadTask: median(rows.map(r => r.longest)), runs: rows }));
  }
  if ((ONLY.has('collect') || ONLY.has('tabs') || ONLY.has('defend')) && !RENDERS) {
    const rows = [];
    for (let i = 0; i < RUNS; i++) rows.push(await interactions(save));
    const m = f => ({ ms: median(rows.map(r => f(r)?.ms)), task: median(rows.map(r => f(r)?.task)), tasks: rows.map(r => f(r)?.task ?? null) });
    const tabs = Object.fromEntries(TABS.map(([id]) => [id, m(r => r.tabs?.[id])]));
    console.log(JSON.stringify({ save, kind: 'taps', collect: rows.some(r => r.collect) ? m(r => r.collect) : null, defend: rows.some(r => r.defend) ? m(r => r.defend) : null, tabs }));
  }
  if (ONLY.has('raid')) {
    const r = await raid(save);
    if (RENDERS) {
      const c = r.renders.perCommit;
      const top = Object.entries(r.renders.byName).sort((a, b) => b[1] - a[1]).slice(0, 45);
      console.log(JSON.stringify({ save, kind: 'renders', seconds: r.seconds, finished: r.finished, commits: c.length, appCommits: c.filter(x => x.app).length, raidCommits: c.filter(x => x.raid).length,
        medianRendered: median(c.map(x => x.rendered)), medianTotal: median(c.map(x => x.total)), maxRendered: Math.max(0, ...c.map(x => x.rendered)), sumRendered: c.reduce((a, x) => a + x.rendered, 0),
        // per commit in which the raid screen itself re-rendered (a raid step), and per commit in which the app root did (a company change)
        perRaidStep: median(c.filter(x => x.raid).map(x => x.rendered)), perAppRender: median(c.filter(x => x.app).map(x => x.rendered)) }));
      console.log(JSON.stringify({ save, top }));
    } else console.log(JSON.stringify({ save, kind: 'raid', ...r, renders: undefined }));
  }
}
