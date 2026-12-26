#!/usr/bin/env node
// Q1 playtest harness — runner. Usage (from the repository root, after `npm ci` and `(cd tests/e2e && npm ci)`):
//   node tests/e2e/playtest/run.mjs new            # (a) a brand-new player by hand, ~20 game minutes
//   node tests/e2e/playtest/run.mjs auto           # (b) the same on Auto
//   node tests/e2e/playtest/run.mjs golden 3h 20h  # (c) golden saves: what next, can you find it, does it pay off
//   node tests/e2e/playtest/run.mjs hub [saves…]   # the preview's “New · N” hub entries (default: a new company and 3h)
//   node tests/e2e/playtest/run.mjs stuck          # play until a frontier is lost 5 times in a row, reading every loss's advice
//   node tests/e2e/playtest/run.mjs all
// Env: PLAYTEST_SKIP_BUILD=1 (reuse dist/), PLAYTEST_URL (an already-running server), PLAYTEST_MINUTES (default 20),
//      PLAYTEST_SEED (default q1-baseline), PLAYTEST_OUT (default tests/e2e/out/playtest/<stamp>).
// Output per scenario: <out>/<scenario>/journal.md, journal.json and one JPEG per step. See tests/e2e/playtest/README.md.
import { resolve } from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { Journal, REPO, buildInfo, company, observe, phone, pocket, previewBuild, serve, stateLine } from './lib.mjs';
import { FirstTimer } from './player.mjs';
import { goldenWalk } from './golden.mjs';
import { hubWalk } from './hub.mjs';
import { stuckWalk } from './stuck.mjs';

const MINUTES = Number(process.env.PLAYTEST_MINUTES ?? 20);
const SEED = process.env.PLAYTEST_SEED ?? 'q1-baseline';
const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '');
const OUT = resolve(REPO, process.env.PLAYTEST_OUT ?? `tests/e2e/out/playtest/${stamp}`);
const [mode = 'all', ...rest] = process.argv.slice(2);
const GOLDEN = rest.length ? rest : ['fresh', '0.5h', '1h', '3h', '8h', '20h', 'state-buyout'];

// A remote build (PLAYTEST_URL, e.g. Tommy's preview) is not this checkout: record the URL, and hub.mjs reads its stamp.
const build = process.env.PLAYTEST_URL ? { url: process.env.PLAYTEST_URL, preview: await previewBuild(process.env.PLAYTEST_URL), checkout: buildInfo() } : buildInfo();
if (build.preview) console.log(`preview-build.json at start: ${JSON.stringify(build.preview)}`);
const server = await serve();
const summary = { build, seed: SEED, minutes: MINUTES, scenarios: {} };

async function play(name, { auto }) {
  const j = new Journal(resolve(OUT, name), { scenario: name, build, seed: SEED, minutes: MINUTES, auto });
  const p = await phone({ url: server.url, seed: SEED });
  const bot = new FirstTimer(p.page, j, { auto, label: name });
  const c0 = await company(p.page);
  await j.step(p.page, `First screen of a brand-new company (seed ${c0?.seed ?? '?'})`, { detail: (await observe(p.page)).text.slice(0, 500) });
  const t0 = Date.now(); // player minutes are wall-clock: the bot plays in real time
  let turns = 0, pocketed = false;
  while (turns++ < 5000) {
    const mins = (Date.now() - t0) / 60000;
    if (mins >= MINUTES) break;
    // Half-way: pocket the phone for an hour, as a real player would, and see what greets them.
    if (!pocketed && mins >= MINUTES / 2) { pocketed = true; await j.step(p.page, 'Pocketing the phone for 1 hour'); await pocket(p.page, 3_600_000); await j.step(p.page, 'Back after 1 hour away'); }
    // Heartbeat: a shot every 2 player minutes, so a quiet stretch (Auto chaining raids, a long fight) is still on record.
    if (Date.now() - (play.beat ?? t0) > 120_000) { play.beat = Date.now(); await j.step(p.page, `Heartbeat at ${mins.toFixed(1)} player min: ${(await observe(p.page)).room}`); }
    let ok;
    // Watchdog: a turn that takes over 90 s (a tap waiting on a covered control) is journaled and skipped.
    try { ok = await Promise.race([bot.turn(), new Promise(r => setTimeout(() => r('timeout'), 90_000))]); if (ok === 'timeout') { await j.step(p.page, 'A turn hung for 90 s (a covered or vanished control); moving on', { flag: 'note' }); ok = true; } } catch (e) {
      // A crashed tab or a closed context ends the scenario but not the run.
      console.log(`scenario ${name} stopped: ${String(e.message).split('\n')[0]}`);
      j.write({ turns, aborted: String(e.message).split('\n')[0] }); summary.scenarios[name] = { turns, aborted: true }; await p.close().catch(() => {}); return;
    }
    if (!ok) { await j.step(p.page, 'Nothing left I can do — stopping', { flag: 'dead-end' }); break; }
    if (p.errors.length) { for (const e of p.errors.splice(0)) await j.step(p.page, `Browser error: ${e.slice(0, 160)}`, { flag: 'bug' }); }
  }
  const c = await company(p.page);
  await j.step(p.page, `End of session after ${turns} decisions`, { detail: stateLine(c) });
  j.write({ turns, end: stateLine(c), raidsSeen: bot.raidsSeen });
  summary.scenarios[name] = { turns, end: stateLine(c), flags: j.flags().length };
  await p.close();
}

try {
  if (mode === 'new' || mode === 'all') await play('new-hand', { auto: false });
  if (mode === 'auto' || mode === 'all') await play('new-auto', { auto: true });
  // stuck [save] [clearAt]: e.g. `stuck docs/qa/v1/journals/02/stuckB-save-af6fb6c9.json 2` = from that wall, pass if D2 clears in < 4 losses with training advised.
  if (mode === 'stuck') summary.scenarios.stuck = await stuckWalk({ url: server.url, out: resolve(OUT, rest[0] && rest[0] !== '-' ? 'stuck-from-save' : 'stuck'), build, seed: SEED, save: rest[0] && rest[0] !== '-' ? resolve(REPO, rest[0]) : null, clearAt: rest[1] ? Number(rest[1]) : null });
  if (mode === 'hub' || mode === 'all') for (const save of (mode === 'hub' && rest.length ? rest : [null, '3h'])) summary.scenarios[`hub-${save ?? 'new'}`] = await hubWalk({ url: server.url, save, out: resolve(OUT, `hub-${save ?? 'new'}`), build, seed: SEED });
  if (mode === 'golden' || mode === 'all') for (const save of GOLDEN) summary.scenarios[`golden-${save}`] = await goldenWalk({ url: server.url, save, out: resolve(OUT, `golden-${save}`), build, seed: SEED });
} finally {
  mkdirSync(OUT, { recursive: true });
  // The preview refreshes about hourly: record its build again at the end and say if `base` moved during the run.
  if (process.env.PLAYTEST_URL) {
    summary.previewAtEnd = await previewBuild(process.env.PLAYTEST_URL);
    if (build.preview?.base !== summary.previewAtEnd?.base) { summary.previewChanged = true; console.log(`NOTE: preview base changed during the run: ${build.preview?.base} → ${summary.previewAtEnd?.base}`); }
  }
  writeFileSync(resolve(OUT, 'summary.json'), JSON.stringify(summary, null, 1));
  console.log(`\nplaytest out: ${OUT}`);
  await server.stop();
}
