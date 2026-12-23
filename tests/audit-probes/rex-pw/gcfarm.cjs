const fs = require('fs'); const L = require('./lib.cjs');
const minutes = Number(process.argv[3] || 15);
(async () => {
  const b = await L.launch();
  const context = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await L.seed(context, { [L.KEY]: fs.readFileSync(process.argv[2], 'utf8'), [L.SKEY]: JSON.stringify({ sound: false, haptics: false, speed: 4, autopilot: 'continue' }) });
  const p = await context.newPage(); const errs = L.watch(p);
  const cdp = await context.newCDPSession(p);
  await p.goto(L.URL); await p.waitForTimeout(3000);
  const sample = async () => { await cdp.send('HeapProfiler.collectGarbage'); await cdp.send('HeapProfiler.collectGarbage'); const h = await p.evaluate(() => performance.memory.usedJSHeapSize); const c = await L.company(p); const m = await cdp.send('Performance.getMetrics').catch(() => ({ metrics: [] })); const get = k => m.metrics.find(x => x.name === k)?.value; return { raids: c.counters.raids, heapMB: +(h / 1e6).toFixed(2), listeners: get('JSEventListeners'), nodes: get('Nodes'), docs: get('Documents'), saveKB: Math.round(JSON.stringify(c).length / 1024) }; };
  await cdp.send('Performance.enable');
  const t0 = Date.now(); const out = [await sample()];
  while (Date.now() - t0 < minutes * 60_000) { await p.waitForTimeout(120_000); out.push(await sample()); console.log(JSON.stringify(out.at(-1))); }
  console.log('errors', errs.filter(e => !/vibrate/.test(e)).slice(0, 5));
  await b.close();
})();
