// V1-04 (C10): where the main thread goes under Auto-continue at 4x CPU, by trace event (style, layout, paint, script),
// plus the long animation frames over 100 ms with their own style/layout share. A Chrome trace of `seconds` seconds.
//   NODE_PATH=../../e2e/node_modules URL=http://localhost:4391/ [INJECT_CSS='...'] node trace.cjs <save.json> <seconds> [cpuRate]
// INJECT_CSS adds a stylesheet before the app loads (to test what a rule costs, e.g. turning an animation off).
const fs = require('fs'); const L = require('../rex-pw/lib.cjs');
const [saveFile, seconds, rate] = [process.argv[2], Number(process.argv[3] || 60), Number(process.argv[4] || 4)];
(async () => {
  const b = await L.launch();
  const context = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await L.seed(context, { [L.KEY]: fs.readFileSync(saveFile, 'utf8'), [L.SKEY]: JSON.stringify({ sound: false, haptics: false, speed: 4, autopilot: 'continue' }) });
  if (process.env.INJECT_CSS) await context.addInitScript(css => { document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); }); }, process.env.INJECT_CSS);
  await context.addInitScript(() => {
    window.__loaf = [];
    try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.duration > 100) window.__loaf.push({ d: Math.round(e.duration), where: document.querySelector('.v5-battle-overlay') ? 'battle' : document.querySelector('.v5-intro, .jc-champ') ? 'intro' : document.querySelector('.v5-raid') ? 'board' : document.querySelector('.v5-outcome') ? 'statement' : 'home', style: Math.round(e.styleAndLayoutStart ? e.startTime + e.duration - e.styleAndLayoutStart : 0), script: Math.round((e.scripts || []).reduce((t, s) => t + s.duration, 0)), render: Math.round(e.renderStart ? e.startTime + e.duration - e.renderStart : 0) }); }).observe({ type: 'long-animation-frame', buffered: true }); } catch {}
  });
  const p = await context.newPage();
  const cdp = await context.newCDPSession(p);
  await p.goto(L.URL); await p.waitForTimeout(3000);
  const sheet = p.getByRole('dialog', { name: 'While you were away' });
  if (await sheet.isVisible().catch(() => false)) await sheet.getByRole('button', { name: /^collect( all| & defend)$/i }).first().click().catch(() => {});
  await p.waitForTimeout(2000);
  await p.evaluate(() => { window.__loaf = []; });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  const events = [];
  cdp.on('Tracing.dataCollected', e => { for (const x of e.value) events.push(x); });
  await cdp.send('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline', transferMode: 'ReportEvents' });
  await p.waitForTimeout(seconds * 1000);
  const done = new Promise(r => cdp.once('Tracing.tracingComplete', r));
  await cdp.send('Tracing.end'); await done;
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  // The renderer main thread: the thread with the most RunTask time.
  const byThread = new Map();
  for (const e of events) if (e.ph === 'X' && e.name === 'RunTask') byThread.set(`${e.pid}:${e.tid}`, (byThread.get(`${e.pid}:${e.tid}`) || 0) + (e.dur || 0));
  const main = [...byThread.entries()].sort((a, c) => c[1] - a[1])[0]?.[0];
  const NAMES = { UpdateLayoutTree: 'style', Layout: 'layout', 'Paint': 'paint', 'PrePaint': 'prepaint', 'Layerize': 'layerize', 'UpdateLayer': 'layer', 'FunctionCall': 'script', 'EvaluateScript': 'script', 'TimerFire': 'script', 'FireAnimationFrame': 'script', 'EventDispatch': 'script', 'v8.run': 'script', 'ParseHTML': 'parse', 'Decode Image': 'decode', 'ImageDecodeTask': 'decode', 'CommitLoad': 'other', 'HitTest': 'hittest' };
  const sum = {}; let task = 0, longest = 0;
  for (const e of events) {
    if (e.ph !== 'X' || `${e.pid}:${e.tid}` !== main) continue;
    if (e.name === 'RunTask') { task += e.dur || 0; longest = Math.max(longest, e.dur || 0); continue; }
    const k = NAMES[e.name]; if (!k) continue;
    sum[k] = (sum[k] || 0) + (e.dur || 0);
  }
  // Animations the compositor could not run (they tick the main thread every frame), by name and property.
  const names = new Map(); const failed = {};
  for (const e of events) if (e.name === 'Animation' && e.ph === 'b' && e.args?.data?.displayName !== undefined) names.set(JSON.stringify(e.id2 ?? e.id), `${e.args.data.displayName || e.args.data.name || '(transition)'} ${String(e.args.data.nodeName || '').replace(/ id='[^']*'/, '').slice(0, 40)}`);
  for (const e of events) if (e.name === 'Animation' && e.args?.data?.compositeFailed) { const k = `${names.get(JSON.stringify(e.id2 ?? e.id)) ?? '?'} [${(e.args.data.unsupportedProperties || []).join(',')}] code ${e.args.data.compositeFailed}`; failed[k] = (failed[k] || 0) + 1; }
  const ms = x => Math.round(x / 1000);
  const c1 = await L.company(p);
  const loaf = await p.evaluate(() => window.__loaf);
  console.log(JSON.stringify({ save: saveFile, seconds, rate, mainTaskMs: ms(task), longestTaskMs: ms(longest), byKindMs: Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, ms(v)])), raidStage: c1.raid?.stage ?? null,
    notComposited: Object.fromEntries(Object.entries(failed).sort((x, y) => y[1] - x[1]).slice(0, 25)),
    loafOver100: loaf.length, loafOver200: loaf.filter(x => x.d > 200).length, worstLoaf: loaf.sort((a, c) => c.d - a.d).slice(0, 8) }, null, 1));
  await b.close();
})();
