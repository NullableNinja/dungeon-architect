const { chromium } = require('playwright');
const CASES = [['crew', '3h'], ['crew', '20h'], ['crew', 'busy'], ['monster-file', '20h'], ['tavern', '20h'], ['staffing', '20h'], ['staffing', 'board'], ['temp-agency', 'hired']];
(async () => {
  const b = await chromium.launch(); const out = [];
  for (const [room, st] of CASES) {
    const p = await b.newPage({ viewport: { width: 1000, height: 900 } });
    const cdp = await p.context().newCDPSession(p);
    await p.addInitScript(() => { window.__lt = []; new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push(e.duration))).observe({ type: 'longtask', buffered: true }); });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.goto(`file://${require("path").resolve(__dirname, "..")}/${room}/index.html#${st}`); await p.waitForTimeout(2500);
    // re-render the same state (a tap) and measure that alone
    await p.evaluate(() => { window.__lt = []; });
    const t0 = await p.evaluate(() => { const t = performance.now(); K.go(location.hash.slice(1)); return performance.now() - t; });
    await p.waitForTimeout(1500);
    const r = await p.evaluate(() => ({ dom: document.querySelectorAll('[data-screen] *').length + 12, lt: Math.round(Math.max(0, ...window.__lt)),
      img: [...document.querySelectorAll('[data-screen] img')].filter(i => { const r = i.getBoundingClientRect(), s = document.querySelector('[data-screen]').getBoundingClientRect(); return r.width && r.bottom > s.top && r.top < s.bottom && r.right > s.left && r.left < s.right; }).map(i => i.currentSrc) }));
    const fs = require('fs'); const kb = Math.round([...new Set(r.img)].reduce((t, u) => { try { return t + fs.statSync(decodeURIComponent(u.replace('file://', ''))).size; } catch { return t; } }, 0) / 1024);
    out.push({ room, st, dom: r.dom, renderMs: Math.round(t0), longTaskMs: r.lt, imageKB: kb });
    await p.close();
  }
  console.log(JSON.stringify(out, null, 1)); await b.close();
})();
