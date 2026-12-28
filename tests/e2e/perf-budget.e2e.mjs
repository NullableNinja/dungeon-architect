// Q3 budget (doc 78 §1.4; baseline docs/qa/v1/perf-a11y-baseline.md §3, §15): no main-thread task over 200 ms during a
// raid, on a 4× CPU-throttled phone, from a fresh company and the 20-hour golden save. Owned by Q3 (a perf test that needs
// the real browser, so it runs with the phone smoke). Full motion here (the suite defaults to reduced motion), Sound off
// (the lead's method: headless audio swings long tasks ~10× in these containers), Auto-continue at 1×, the Diorama board.
//
// The ruling (the lead, 2026-12-26, change 20261226-claude-v1-q3-009): one throttled run in a shared cloud container can
// spike well past its usual longest task from noise alone, so a single run is not a verdict. Each test makes RUNS (3)
// independent runs, each in a fresh browser context, and records each run's longest task that begins in a raid step.
// It FAILS when the median of those runs is over 200 ms (a real regression moves the median), or when any one run is over
// 300 ms (a task that long is never noise here). Each run's tasks are attached to the report as annotations.
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { SAVE_KEY } from './session.mjs';

const SETTINGS_KEY = 'dungeon-architect:v04:settings';
const MEDIAN_BUDGET_MS = 200;
const HARD_CEILING_MS = 300;
const RUNS = Number(process.env.PERF_BUDGET_RUNS ?? 3);
const WINDOW_S = Number(process.env.PERF_BUDGET_S ?? 45);
const save = name => readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');
const median = xs => [...xs].sort((a, b) => a - b)[Math.floor((xs.length - 1) / 2)];

test.describe.configure({ mode: 'serial' }); // the raids one after the other: a throttled measurement wants the CPU to itself

/** In the page, before any script: long tasks, and the raid step on screen every frame (as perf-v1-probe.mjs). */
function instrument([k, v, sk, s]) {
  if (sessionStorage.getItem('__seeded')) return;
  sessionStorage.setItem('__seeded', '1');
  localStorage.clear();
  localStorage.setItem(k, v);
  localStorage.setItem(sk, s);
  window.__lt = []; window.__steps = [];
  const step = () => {
    const q = sel => document.querySelector(sel);
    if (!q('.v5-raid')) return q('.v5-outcome') ? 'outcome' : 'outside';
    if (q('.v5-intro, .jc-champ')) return 'intro';
    if (q('.v5-battle-overlay')) return 'battle';
    if (q('.v5-dice-stage, .dd-scene')) return 'dice';
    if (q('.bs-token.hop, .v5-token.hop')) return 'hop';
    if (q('.v5-fork-bar, [data-big-call], .bs-tap.fork-option')) return 'fork'; // docs/96 (calm): the fork is the board's corridor tiles
    if (q('.v5-memo')) return 'memo';
    if (q('[role="dialog"][aria-label^="Build site" i]')) return 'build';
    if (q('.v5-sheet')) return 'card';
    return 'board';
  };
  const tick = now => { const s = step(); if (window.__steps.at(-1)?.[1] !== s) window.__steps.push([Math.round(now), s]); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); } catch { /* no long-task API */ }
}

/** One run in a fresh context: WINDOW_S seconds of Auto-continue at 4× CPU. Returns every long task as [start, ms, step]. */
async function oneRun(browser, use, name) {
  const context = await browser.newContext({ baseURL: use.baseURL, viewport: use.viewport, deviceScaleFactor: use.deviceScaleFactor, isMobile: use.isMobile, hasTouch: use.hasTouch, reducedMotion: 'no-preference' });
  try {
    await context.addInitScript(instrument, [SAVE_KEY, save(name), SETTINGS_KEY, JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'continue', board: 'diorama' })]);
    const page = await context.newPage();
    await page.goto('./');
    await page.waitForSelector('nav[aria-label="Main"], .v5-raid', { timeout: 60_000 });
    await page.waitForTimeout(2500); // fonts, art and the room-chunk prefetch settle before the clock starts
    const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const t0 = await page.evaluate(() => { window.__lt = []; return performance.now(); });
    // Under Auto-continue a player still taps the Incident Report and any tip; outside a raid, Defend (or Resume) starts one.
    let sawRaid = false;
    for (let t = 0; t < WINDOW_S; t += 1.5) {
      const where = await page.evaluate(() => {
        const want = /^(open the doors|bring it on|skip tip|got it|skip tour|resume|file these|back to work|back to the dungeon)$/i;
        for (const b of document.querySelectorAll('button')) if (want.test((b.textContent ?? '').trim()) && b.getClientRects().length && !b.disabled) { b.click(); return 'tap'; }
        if (!document.querySelector('.v5-raid')) {
          // K1 GO bar (the only bar since ad2ebc0b): GO is Defend on the Dungeons page and Resume while a raid waits;
          // elsewhere, the Town's Dungeons card (its button) opens the Dungeons page, and Town gets there first.
          const go = document.querySelector('nav.k-gobar .k-gobar-go');
          // docs/93 (`townCompact`, preview): one detail card for the selected building; the Dungeons tab selects it first
          const card = document.querySelector('.tw-card[data-hub="dungeons"] .tw-card-body, .tw-dcard[data-hub="dungeons"] .tw-card-body');
          const tab = document.querySelector('[role="tab"][data-hub-tab="dungeons"]');
          if (go && /^(defend|resume-raid|away-collect|overlay-primary)$/.test(go.dataset.go ?? '') && go.getAttribute('aria-disabled') !== 'true') go.click(); // H1 h1-031: with the away sheet up GO is its Collect all; h1-038: over a popup or takeover, its primary
          else if (card) card.click();
          else if (tab && tab.getAttribute('aria-selected') !== 'true') tab.click();
          else if (tab) document.querySelector('.tw-slot.is-here .tw-b')?.click(); // docs/98 (redesign C): no card; the facade opens the building
          else document.querySelector('nav.k-gobar .k-gobar-town')?.click();
        }
        return document.querySelector('.v5-raid') ? 'raid' : 'outside';
      });
      sawRaid ||= where === 'raid';
      await page.waitForTimeout(1500);
    }
    const tasks = await page.evaluate(t => window.__lt.filter(([at]) => at >= t).map(([at, d]) => { let s = 'outside'; for (const [ts, k] of window.__steps) { if (ts > at) break; s = k; } return [at, d, s]; }), t0);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    return { sawRaid, tasks };
  } finally { await context.close(); }
}

for (const name of ['fresh', '20h']) {
  test(`raid from ${name}: longest raid-step task, median of ${RUNS} runs ≤ ${MEDIAN_BUDGET_MS} ms and every run ≤ ${HARD_CEILING_MS} ms, at 4× CPU`, async ({ browser }, info) => {
    test.setTimeout(RUNS * (WINDOW_S + 75) * 1000);
    const longest = [];
    for (let run = 1; run <= RUNS; run++) {
      const { sawRaid, tasks } = await oneRun(browser, info.project.use, name);
      expect(sawRaid, `run ${run}: the raid screen was reached`).toBe(true);
      const inRaid = tasks.filter(([, , s]) => s !== 'outside' && s !== 'outcome');
      const worst = Math.max(0, ...inRaid.map(([, d]) => d));
      longest.push(worst);
      info.annotations.push({ type: 'perf', description: `${name} run ${run}: longest raid-step task ${worst} ms; all [start, ms, step] ${JSON.stringify(tasks)}` });
      console.log(`[perf-budget] ${info.project.name} raid ${name} run ${run}: longest raid-step task ${worst} ms; all [start, ms, step]: ${JSON.stringify(tasks)}`);
    }
    const mid = median(longest);
    console.log(`[perf-budget] ${info.project.name} raid ${name}: runs ${longest.join(', ')} ms; median ${mid} (budget ${MEDIAN_BUDGET_MS}); max ${Math.max(...longest)} (ceiling ${HARD_CEILING_MS})`);
    expect(mid, `median of the runs' longest raid-step task (runs: ${longest.join(', ')} ms)`).toBeLessThanOrEqual(MEDIAN_BUDGET_MS);
    expect(Math.max(...longest), `no single run over ${HARD_CEILING_MS} ms (runs: ${longest.join(', ')} ms)`).toBeLessThanOrEqual(HARD_CEILING_MS);
  });
}
