#!/usr/bin/env node
// Soak report (tools/soak/README.md): merges tools/soak/out/engine*.json and tools/soak/out/browser.json into
// docs/audits/soak/<date>-<sha>.md, findings ranked by severity, each with its repro. The repro files and screenshots the
// report cites are copied next to it (docs/audits/soak/<date>-<sha>/), so the committed report is self-contained.
//   node tools/soak/report.mjs [--out docs/audits/soak] [--no-artifacts]     (APP_DIR, SOAK_OUT as for the bots)
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, resolve, relative } from 'node:path';
import { spawnSync } from 'node:child_process';

const APP_DIR = resolve(process.env.APP_DIR ?? process.cwd());
const OUT = resolve(APP_DIR, process.env.SOAK_OUT ?? 'tools/soak/out');
const args = process.argv.slice(2);
const reportDir = resolve(APP_DIR, args[args.indexOf('--out') + 1] && args.includes('--out') ? args[args.indexOf('--out') + 1] : 'docs/audits/soak');
const artifacts = !args.includes('--no-artifacts');
const sha = spawnSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: APP_DIR }).stdout?.toString().trim() || 'unknown';
const branch = spawnSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: APP_DIR }).stdout?.toString().trim() || '';
const date = new Date().toISOString().slice(0, 10);
const name = `${date}-${sha}`;
const assetDir = resolve(reportDir, name);
const RANK = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };

const engineFiles = existsSync(OUT) ? readdirSync(OUT).filter(f => /^engine(-\d+of\d+)?\.json$/.test(f)).sort() : [];
const engines = engineFiles.map(f => JSON.parse(readFileSync(resolve(OUT, f), 'utf8')));
const browser = existsSync(resolve(OUT, 'browser.json')) ? JSON.parse(readFileSync(resolve(OUT, 'browser.json'), 'utf8')) : null;
const POLICY_NOTES = Object.assign({}, ...engines.map(e => e.policies ?? {}));
const LIMITS = [
  'Engine: the bot plays through engine calls wrapped like the app\'s `act` (staff banking, interim stamp, presence, Board Meeting tick); it does not render React, so a crash that only happens in a component is the browser bot\'s job.',
  'Engine: "simulated days" are a real-time clock with each policy\'s session schedule; play seconds per tap are estimates (roll 2.5 s, fight 8 s, choice 4 s, other taps 2 s), so gold per day is indicative, not a pacing measurement.',
  'Engine: `casual`, `real` and `dedicated` call the simulator\'s `spend()` as one tap (its own engine calls inside); a refusal inside it hides which call refused. `applyRecommendedStance` is sampled (SOAK_RECOMMEND_P) because it re-simulates every fight 15 times.',
  'Engine: the round trip compares canonical JSON (sorted keys). A loader that drops a zero or an empty object is reported as low "roundtrip-drift", not as loss.',
  'Browser: one headless Chromium on a shared 4-core container; long tasks and heap figures are noisy and counted, not asserted. Taps are random among reachable controls; flows deeper than a few taps (a whole Site Visit by hand) are only reached through Auto.',
  'Browser: controls that wipe or replace the company, export it, rename, leave a raid or sell the company are never tapped at random (DENY in browserSoak.mjs).',
];
if (!engines.length && !browser) { console.error(`Nothing to report in ${OUT}: run npm run soak:engine and/or npm run soak:browser first.`); process.exit(1); }

// Engine findings from every shard, merged by key.
const merged = new Map();
for (const e of engines) for (const f of e.findings) {
  const seen = merged.get(f.key);
  if (seen) { seen.count += f.count; for (const r of f.runs) if (!seen.runs.includes(r)) seen.runs.push(r); }
  else merged.set(f.key, { ...f, runs: [...f.runs], layer: 'engine' });
}
// Second pass (the same shape rules as engineSoak.ts shapeOf, for results written before they existed): one entry per
// root shape, and a round trip that only re-picks monster looks is the low "roundtrip-look".
const shapeClause = c => c.replace(/divisions\.(hq|postal|kitchen)/g, 'divisions.<div>').replace(/bosses\.(mini|mid|final)/g, 'bosses.<gate>').replace(/"[mi]:#"/g, '<uid>').replace(/: \{.*? → /, ': {…} → ').replace(/director: "[a-z_]+"/g, 'director: "<theme>"');
for (const [key, f] of [...merged]) {
  const m = f.message.match(/^(save → load changed the company(?: \([^)]*\))?): (.*)$/);
  if (!m || !f.kind.startsWith('roundtrip')) continue;
  const clauses = [...new Set(m[2].split('; ').map(shapeClause))].sort();
  const kind = f.kind === 'roundtrip' && clauses.every(c => /\.look: "[^"]+" → "[^"]+"$/.test(c)) ? 'roundtrip-look'
    : f.kind === 'roundtrip' && clauses.some(c => /\.shape: undefined → "/.test(c)) ? 'roundtrip-migration' : f.kind;
  const severity = kind === 'roundtrip-look' ? 'low' : kind === 'roundtrip-migration' ? 'info' : f.severity;
  const message = `${kind === 'roundtrip-look' && f.kind !== kind ? 'save → load changed the company (a monster look is re-picked at load)' : m[1]}: ${clauses.join('; ')}`;
  const k2 = `${kind}:${kind === 'roundtrip-look' ? 'look' : clauses.join('|')}`;
  merged.delete(key);
  const seen = merged.get(k2);
  if (seen) { seen.count += f.count; for (const r of f.runs) if (!seen.runs.includes(r)) seen.runs.push(r); }
  else merged.set(k2, { ...f, key: k2, kind, severity, message });
}
// Third pass: divisions, Director themes and post keys do not make a different bug.
const generic = m => m.replace(/\b(hq|postal|kitchen)\//g, '<div>/').replace(/\b(basement|crypt|vault|sewer|foundry|tower)\b/g, '<theme>').replace(/\b(room|boss):[a-z0-9]+\b/g, '<post>').replace(/\bm:\d+\b/g, '<uid>').replace(/\d+/g, '#');
for (const [key, f] of [...merged]) {
  if (f.kind.startsWith('roundtrip')) continue;
  const k2 = `${f.kind}:${generic(f.message)}`;
  if (k2 === key) continue;
  merged.delete(key);
  const seen = merged.get(k2);
  if (seen) { seen.count += f.count; for (const r of f.runs) if (!seen.runs.includes(r)) seen.runs.push(r); }
  else merged.set(k2, { ...f, key: k2 });
}
const runs = engines.flatMap(e => e.runs);
const refusals = {}; for (const e of engines) for (const [k, v] of Object.entries(e.refusals)) refusals[k] = (refusals[k] ?? 0) + v;
const time = {}; for (const e of engines) for (const [k, v] of Object.entries(e.timeByAction ?? {})) { time[k] ??= { n: 0, ms: 0 }; time[k].n += v.n; time[k].ms += v.ms; }
const browserMerged = new Map();
for (const f of browser?.findings ?? []) { const seen = browserMerged.get(f.key); if (seen) { seen.count += f.count; for (const s of f.saves) if (!seen.saves.includes(s)) seen.saves.push(s); } else browserMerged.set(f.key, { ...f, saves: [...f.saves], layer: 'browser' }); }
const all = [...merged.values(), ...browserMerged.values()]
  .sort((a, b) => RANK[a.severity] - RANK[b.severity] || b.count - a.count);

if (artifacts) mkdirSync(assetDir, { recursive: true });
const keep = file => {
  if (!file) return null;
  const abs = resolve(APP_DIR, file);
  if (!artifacts || !existsSync(abs)) return relative(reportDir, abs);
  const to = resolve(assetDir, basename(abs));
  if (abs.endsWith('.json')) { // the committed copy drops a save that is byte-identical to saveNow (a round trip's input)
    const j = JSON.parse(readFileSync(abs, 'utf8'));
    if (j.save && j.save === j.saveNow) { delete j.save; j.saveNote = 'save (the text that did not round-trip) equals saveNow'; }
    writeFileSync(to, JSON.stringify(j));
  } else copyFileSync(abs, to);
  return relative(reportDir, to);
};
const md = [];
const esc = s => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const engineCfg = engines[0]?.config;
const wallMin = runs.reduce((t, r) => t + r.wallMs, 0) / 60000;
md.push(`# Soak report ${name}`, '');
md.push(`Branch \`${branch}\` at \`${sha}\`, generated ${new Date().toISOString()} by \`node tools/soak/report.mjs\`. Bots: \`tools/soak/engineSoak.ts\` (engine) and \`tests/soak/browserSoak.mjs\` (browser); how to run them is in [tools/soak/README.md](../../../tools/soak/README.md). Findings are observations for the lead to assign; the bots fix nothing in the game.`, '');
md.push('## What ran', '');
if (engines.length) {
  const truncated = runs.filter(r => r.truncated).length;
  md.push(`- **Engine:** ${runs.length} runs in ${engines.length} shard(s), ${wallMin.toFixed(0)} core-minutes. Policies ${[...new Set(runs.map(r => r.policy))].join(', ')}; fresh seeds ${engineCfg.seeds.join(', ')} for ${engineCfg.days} simulated days each; golden saves (${engineCfg.saves.length}) for ${engineCfg.saveDays} days under ${engineCfg.savePolicies.join(', ')}. Round trip every ${engineCfg.roundTripEvery} checkpoints and at every app open; per-run wall cap ${engineCfg.runBudgetMs / 1000} s (${truncated} runs hit it; their days column says how far they got). Recommended-stance sampling ${engineCfg.recommendP}.`);
  md.push(`- Totals: ${runs.reduce((t, r) => t + r.actions, 0).toLocaleString('en-US')} actions applied, ${runs.reduce((t, r) => t + r.refusals, 0).toLocaleString('en-US')} rule refusals (expected; top list below), ${runs.reduce((t, r) => t + r.raids, 0).toLocaleString('en-US')} raids (${runs.reduce((t, r) => t + r.wins, 0).toLocaleString('en-US')} won), ${runs.reduce((t, r) => t + r.roundTrips, 0).toLocaleString('en-US')} save/load round trips, ${runs.reduce((t, r) => t + r.checks, 0).toLocaleString('en-US')} full invariant checks, ${runs.reduce((t, r) => t + r.activeHours, 0).toFixed(0)} h of simulated active play.`);
}
if (browser) md.push(`- **Browser:** ${browser.minutes} min, ${browser.stats.episodes.length} episodes (saves: ${browser.stats.episodes.map(e => e.save).join(', ')}), ${browser.viewport}, ${browser.browser}, ${browser.settings}, build \`${browser.sha}\` served at ${browser.url}. ${browser.stats.taps} random taps, ${browser.stats.reloads} reloads, ${browser.stats.offline} offline spells, ${browser.stats.raidsSeen} raids finished, ${browser.stats.screens.length} distinct screens.`);
md.push('');
md.push('## Findings, ranked', '');
if (!all.length) md.push('None.', '');
const counts = Object.fromEntries(Object.keys(RANK).map(k => [k, all.filter(f => f.severity === k).length]));
md.push(`${Object.entries(counts).filter(([, v]) => v).map(([k, v]) => `${v} ${k}`).join(', ') || 'no findings'}.`, '');
all.forEach((f, i) => {
  md.push(`### ${i + 1}. [${f.severity.toUpperCase()}] ${f.layer} · ${f.kind} (×${f.count})`, '');
  md.push(esc(f.message), '');
  if (f.layer === 'engine') {
    const repro = keep(f.first.repro);
    md.push(`- First seen: run \`${f.first.run}\`, step ${f.first.step}, day ${f.first.day}, action \`${esc(f.first.action)}\`. Runs: ${f.runs.slice(0, 6).map(r => `\`${r}\``).join(', ')}${f.runs.length > 6 ? ` and ${f.runs.length - 6} more` : ''}.`);
    md.push(`- Repro: [${basename(f.first.repro)}](${repro}) (seed, policy, step, the last 40 actions, the last save that round-tripped and the save at the failure). Rerun: \`${readRerun(f.first.repro)}\`.`);
  } else {
    const png = keep(f.first.screenshot);
    md.push(`- First seen: episode ${f.first.episode} (${f.first.save}), ${f.first.at ?? '?'} s in, screen "${esc(f.first.screen ?? '')}". Saves: ${f.saves.join(', ')}.`);
    if (png) md.push(`- Screenshot: [${basename(f.first.screenshot)}](${png}).`);
    if (f.first.lastMoves?.length) md.push(`- Last moves: ${f.first.lastMoves.map(m => `\`${esc(m)}\``).join(' → ')}.`);
    if (f.stack) md.push(`- Stack: \`${esc(f.stack).slice(0, 400)}\``);
    md.push(`- Rerun: \`SOAK_SAVES=${f.first.save} SOAK_MINUTES=10 npm run soak:browser\`.`);
  }
  md.push('');
});
function readRerun(file) { try { return JSON.parse(readFileSync(resolve(APP_DIR, file), 'utf8')).rerun; } catch { return 'see the repro file'; } }

if (runs.length) {
  md.push('## Engine runs', '', '| Run | Days | Active h | Raids (won) | Actions | Reloads | End: rank, frontier, buyouts | Findings | Wall s |', '|---|---:|---:|---:|---:|---:|---|---:|---:|');
  for (const r of [...runs].sort((a, b) => a.run.localeCompare(b.run))) md.push(`| \`${r.run}\` | ${r.days}/${r.targetDays}${r.truncated ? ' (cap)' : ''} | ${r.activeHours} | ${r.raids} (${r.wins}) | ${r.actions} | ${r.roundTrips} | ${r.final.rank}, D${r.final.frontier}, ${r.final.buyouts} | ${r.findings} | ${(r.wallMs / 1000).toFixed(0)} |`);
  md.push('', 'Policies:', '');
  for (const p of [...new Set(runs.map(r => r.policy))]) md.push(`- \`${p}\`: ${POLICY_NOTES[p] ?? ''}`);
  md.push('', '### Rule refusals (expected; the most common)', '', 'The bot taps things the player cannot afford yet; the engine refuses them with a toast. Listed to show what was exercised.', '');
  for (const [k, v] of Object.entries(refusals).sort((a, b) => b[1] - a[1]).slice(0, 15)) md.push(`- ${v.toLocaleString('en-US')} × ${esc(k)}`);
  md.push('', '### Where the engine time went', '');
  for (const [k, v] of Object.entries(time).sort((a, b) => b[1].ms - a[1].ms).slice(0, 10)) md.push(`- \`${k}\`: ${v.n.toLocaleString('en-US')} calls, ${(v.ms / 1000).toFixed(0)} s (${(v.ms / v.n).toFixed(1)} ms each)`);
  md.push('');
}
if (browser) {
  md.push('## Browser episodes', '', '| # | Save | Min | Raids | Long tasks > 200 ms | Heap after GC (MB, every 30 s) |', '|---:|---|---:|---:|---:|---|');
  for (const e of browser.stats.episodes) md.push(`| ${e.n} | ${e.save} | ${e.minutes.toFixed(1)} | ${e.raids} | ${e.longTasks} | ${e.memoryMb.join(' → ')} |`);
  md.push('', `Long tasks over 200 ms: ${browser.stats.longTasks} in total, the longest ${browser.stats.longestTaskMs} ms (counted only: the container is noisy and shares 4 cores).`, '');
  const st = Object.entries(browser.warnings.smallText), tg = Object.entries(browser.warnings.smallTargets);
  md.push('### Warnings: text under 12 px and targets under 44 px', '', `${st.length} screens had text under 12 px and ${tg.length} had a control under 44 px in one dimension (warnings, not findings; the e2e suite's own report uses 40 px).`, '');
  for (const [screen, items] of st.slice(0, 12)) md.push(`- Text on "${esc(screen)}": ${items.slice(0, 5).map(esc).join('; ')}${items.length > 5 ? ` (+${items.length - 5})` : ''}`);
  for (const [screen, items] of tg.slice(0, 12)) md.push(`- Targets on "${esc(screen)}": ${items.slice(0, 5).map(esc).join('; ')}${items.length > 5 ? ` (+${items.length - 5})` : ''}`);
  if (Object.keys(browser.stats.toasts).length) { md.push('', '### Toasts seen', ''); for (const [k, v] of Object.entries(browser.stats.toasts).sort((a, b) => b[1] - a[1]).slice(0, 10)) md.push(`- ${v} × ${esc(k)}`); }
  md.push('', `Moves: ${Object.entries(browser.stats.moves).map(([k, v]) => `${k} ${v}`).join(', ')}.`, '', `Screens visited: ${browser.stats.screens.map(s => `"${esc(s)}"`).join(', ')}.`, '');
}
md.push('## Known limits of the bots', '', ...LIMITS.map(l => `- ${l}`), '');
mkdirSync(reportDir, { recursive: true });
const file = resolve(reportDir, `${name}.md`);
writeFileSync(file, md.join('\n'));
console.log(`[soak:report] ${all.length} findings → ${relative(APP_DIR, file)}${artifacts ? ` (+ ${relative(APP_DIR, assetDir)}/)` : ''}`);
