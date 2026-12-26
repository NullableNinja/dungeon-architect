// Q3 budget (doc 78 §1.4; baseline docs/qa/v1/perf-a11y-baseline.md §3): no main-thread task over 200 ms during a raid,
// on a 4× CPU-throttled phone, from a fresh company and the 20-hour golden save. Owned by Q3 (a perf test that needs
// the real browser, so it runs with the phone smoke). The v0.31.0 baseline's longest raid task was 154 ms (fresh) and
// 86 ms (20 h) at 1×; this fails when a raid step blocks the phone for longer than 200 ms (about 12 dropped frames).
// Full motion here (the suite defaults to reduced motion), Sound off, Auto-continue at 1×, the Diorama board.
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { SAVE_KEY } from './session.mjs';

const SETTINGS_KEY = 'dungeon-architect:v04:settings';
const LONG_TASK_BUDGET_MS = 200;
const WINDOW_S = Number(process.env.PERF_BUDGET_S ?? 60);
const save = name => readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');

test.use({ reducedMotion: 'no-preference' });
test.describe.configure({ mode: 'serial' }); // the two raids one after the other: a throttled measurement wants the CPU to itself

for (const name of ['fresh', '20h']) {
  test(`raid from ${name}: no main-thread task over ${LONG_TASK_BUDGET_MS} ms at 4× CPU`, async ({ page, context }) => {
    test.setTimeout((WINDOW_S + 90) * 1000);
    await context.addInitScript(([k, v, sk, s]) => {
      if (sessionStorage.getItem('__seeded')) return;
      sessionStorage.setItem('__seeded', '1');
      localStorage.clear();
      localStorage.setItem(k, v);
      localStorage.setItem(sk, s);
      window.__lt = []; window.__steps = [];
      // the raid step on screen, sampled every frame (as perf-v1-probe.mjs): a long task is charged to the step it began in
      const step = () => {
        const q = sel => document.querySelector(sel);
        if (!q('.v5-raid')) return q('.v5-outcome') ? 'outcome' : 'outside';
        if (q('.v5-intro, .jc-champ')) return 'intro';
        if (q('.v5-battle-overlay')) return 'battle';
        if (q('.v5-dice-stage, .dd-scene')) return 'dice';
        if (q('.bs-token.hop, .v5-token.hop')) return 'hop';
        if (q('.v5-fork-bar, [data-big-call]')) return 'fork';
        if (q('.v5-memo')) return 'memo';
        if (q('[role="dialog"][aria-label^="Build site" i]')) return 'build';
        if (q('.v5-sheet')) return 'card';
        return 'board';
      };
      const tick = now => { const s = step(); if (window.__steps.at(-1)?.[1] !== s) window.__steps.push([Math.round(now), s]); requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); } catch { /* no long-task API */ }
    }, [SAVE_KEY, save(name), SETTINGS_KEY, JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'continue', board: 'diorama' })]);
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
        if (!document.querySelector('.v5-raid')) document.querySelector('nav[aria-label="Main"] button.v10-defend')?.click();
        return document.querySelector('.v5-raid') ? 'raid' : 'outside';
      });
      sawRaid ||= where === 'raid';
      await page.waitForTimeout(1500);
    }
    // each long task with the step it began in ([start ms, duration ms, step])
    const tasks = await page.evaluate(t => window.__lt.filter(([at]) => at >= t).map(([at, d]) => { let s = 'outside'; for (const [ts, k] of window.__steps) { if (ts > at) break; s = k; } return [at, d, s]; }), t0);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const inRaid = tasks.filter(([, , s]) => s !== 'outside' && s !== 'outcome');
    const longest = Math.max(0, ...inRaid.map(([, d]) => d));
    test.info().annotations.push({ type: 'perf', description: `${name}: ${inRaid.length} raid long tasks over 50 ms in ${WINDOW_S} s, longest ${longest} ms; all ${JSON.stringify(tasks)}` });
    console.log(`[perf-budget] raid ${name}: ${inRaid.length} long tasks in raid steps, longest ${longest} ms (budget ${LONG_TASK_BUDGET_MS}); all [start, ms, step]: ${JSON.stringify(tasks)}`);
    expect(sawRaid, 'the raid screen was reached').toBe(true);
    expect(inRaid.filter(([, d]) => d > LONG_TASK_BUDGET_MS), `raid-step tasks over ${LONG_TASK_BUDGET_MS} ms [start, ms, step]`).toEqual([]);
  });
}
