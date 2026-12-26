// node tools/proto-perf.cjs <room> <state>: 4x CPU, longest task when switching to the state (render + layout), median of 3.
const { chromium } = require('playwright'); const path = require('path');
const [room, st] = process.argv.slice(2);
(async () => {
  const res = [];
  for (let i = 0; i < 3; i++) {
    const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 2 }); const page = await ctx.newPage();
    await page.addInitScript(() => { window.__lt = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true }); });
    await page.goto('file://' + path.resolve(__dirname, '..', room, 'index.html') + '#fresh'); await page.waitForTimeout(800);
    const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const t0 = await page.evaluate(() => performance.now());
    await page.click(`.kp-states button[data-s="${st}"]`); await page.waitForTimeout(1500);
    res.push(await page.evaluate((t0) => Math.round(Math.max(0, ...window.__lt.filter((x) => x[0] >= t0).map((x) => x[1]))), t0));
    await b.close();
  }
  res.sort((a, b) => a - b); console.log(room, st, 'longest task ms', res.join('/'), 'median', res[1]);
})();
