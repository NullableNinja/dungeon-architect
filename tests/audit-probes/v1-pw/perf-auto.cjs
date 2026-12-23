// C10 under Auto-continue: main-thread tasks over 200 ms at 4x CPU, with long-animation-frame script attribution.
//   NODE_PATH=../../e2e/node_modules URL=http://localhost:4391/ node perf-auto.cjs <save.json> <minutes> [cpuRate]
const fs = require('fs'); const L = require('../rex-pw/lib.cjs');
const [saveFile, minutes, rate] = [process.argv[2], Number(process.argv[3] || 3), Number(process.argv[4] || 4)];
(async () => {
  const b = await L.launch();
  const context = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await L.seed(context, { [L.KEY]: fs.readFileSync(saveFile, 'utf8'), [L.SKEY]: JSON.stringify({ sound: false, haptics: false, speed: 4, autopilot: 'continue' }) });
  await context.addInitScript(() => {
    window.__long = [];
    try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.duration > 150) window.__long.push({ d: Math.round(e.duration), at: Math.round(e.startTime), scripts: (e.scripts || []).slice(0, 3).map(s => `${s.invoker || ''} ${s.sourceFunctionName || ''} ${Math.round(s.duration)}ms`) }); }).observe({ type: 'long-animation-frame', buffered: true }); } catch {}
  });
  const p = await context.newPage();
  const cdp = await context.newCDPSession(p);
  await p.goto(L.URL); await p.waitForTimeout(3000);
  const sheet = p.getByRole('dialog', { name: 'While you were away' });
  if (await sheet.isVisible().catch(() => false)) await sheet.getByRole('button', { name: /^collect( all| & defend)$/i }).first().click().catch(() => {});
  await p.waitForTimeout(2000);
  await p.evaluate(() => { window.__long = []; });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  const c0 = await L.company(p);
  await p.waitForTimeout(minutes * 60_000);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const c1 = await L.company(p);
  await p.screenshot({ path: 'shots/perf-auto-end.png' });
  console.log('stage', c1.raid?.stage, c1.raid?.dungeon, c1.raid?.turn, !!c1.lastOutcome);
  const long = await p.evaluate(() => window.__long);
  const over = long.filter(x => x.d > 200);
  console.log(JSON.stringify({ save: saveFile, minutes, rate, raids: c1.counters.raids - c0.counters.raids, framesOver150: long.length, over200: over.length, worst: long.sort((a, b) => b.d - a.d).slice(0, 6) }, null, 1));
  await b.close();
})();
