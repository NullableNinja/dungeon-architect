// Stored settings with a bad speed: does Auto-continue hang the tab, softlock, or play on?
const V = require('./lib.cjs');
(async () => {
  const b = await V.launch();
  for (const speed of [1e9, 'fast', -1, 0, null]) {
    const { context, p, errs } = await V.open(b, { save: V.save('3h.json'), settings: JSON.stringify({ sound: false, haptics: false, speed, autopilot: 'continue' }) });
    await V.closeAway(p); await V.skipTips(p);
    const c0 = await V.company(p);
    await V.bar(p, '(?:defend|resume)').tap({ timeout: 5000 }).catch(() => {}); await p.waitForTimeout(1000);
    await p.getByRole('button', { name: /^open the doors$/i }).tap({ timeout: 3000 }).catch(() => {});
    const t = Date.now(); let resp = [];
    for (let i = 0; i < 5; i++) { await p.waitForTimeout(3000); const s = Date.now(); const ok = await Promise.race([p.evaluate(() => 1).then(() => Date.now() - s), new Promise(r => setTimeout(() => r('TIMEOUT'), 5000))]); resp.push(ok); }
    const c1 = await Promise.race([V.company(p), new Promise(r => setTimeout(() => r(null), 5000))]);
    const btns = await p.locator('button[aria-pressed=true], button[aria-checked=true]').evaluateAll(e => e.map(x => x.textContent.trim().slice(0, 12))).catch(() => 'n/a');
    console.log(JSON.stringify({ speed, evalMs: resp, raids: `${c0.counters.raids} -> ${c1?.counters?.raids}`, stage: c1?.raid?.stage, turn: c1?.raid?.turn, pressed: btns, errors: [...new Set(errs)].filter(e => !/AudioContext/.test(e)).slice(0, 3) }));
    await p.screenshot({ path: `${V.OUT}/badspeed-${speed}.png` }).catch(() => {});
    await context.close();
  }
  await b.close();
})();
