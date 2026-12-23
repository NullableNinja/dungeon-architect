const fs = require('fs'); const L = require('./lib.cjs');
(async () => {
  const b = await L.launch();
  const context = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await context.addInitScript(() => { window.__vib = []; Object.defineProperty(navigator, 'vibrate', { value: ms => { window.__vib.push(ms); return true; }, configurable: true }); });
  await L.seed(context, { [L.KEY]: fs.readFileSync('d1-replay.json', 'utf8'), [L.SKEY]: JSON.stringify({ sound: true, haptics: true, speed: 4, autopilot: 'continue' }) });
  const p = await context.newPage(); await p.goto(L.URL);
  await p.waitForTimeout(1000);
  const c0 = await L.company(p);
  await p.waitForTimeout(60_000);
  const c1 = await L.company(p);
  const v = await p.evaluate(() => window.__vib);
  console.log(`60 s of untouched Auto-continue (4x): ${v.length} vibrations (${JSON.stringify(v.slice(0, 12))}...), raids ${c0.counters.raids}->${c1.counters.raids}`);
  await b.close();
})();
