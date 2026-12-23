const fs = require('fs'); const L = require('./lib.cjs');
(async () => {
  const b = await L.launch();
  const [file, rate] = [process.argv[2], Number(process.argv[3] || 1)];
  const context = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const raw = fs.readFileSync(file, 'utf8');
  const env = JSON.parse(raw); env.company.seen = [...new Set([...(env.company.seen || []), 'blacksmith', 'treasury', 'crew', 'tavern', 'company', 'soul_tuning', 'explainer:blacksmith', 'explainer:treasury'])];
  await L.seed(context, { [L.KEY]: JSON.stringify(env), [L.SKEY]: JSON.stringify({ sound: false, haptics: false, speed: 4, autopilot: 'off' }) });
  const p = await context.newPage(); const errs = L.watch(p);
  const cdp = await context.newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  await p.goto(L.URL); await p.locator('.v4-tabs').waitFor(); await p.waitForTimeout(2500);
  const closeAll = async () => { for (const sel of ['.v8-away-x', '.v6-drawer button[aria-label="Close"]', 'button[aria-label="Close"]']) { const x = p.locator(sel); for (let i = 0; i < await x.count(); i++) await x.nth(i).click({ force: true, timeout: 1000 }).catch(() => {}); } };
  await closeAll();
  await p.evaluate(() => { window.__lt = []; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt.push(Math.round(e.duration)); }).observe({ type: 'longtask' }); });
  for (const tab of ['Gear', 'Home', 'Crew', 'Home', 'Gear']) {
    await p.evaluate(() => { window.__lt = []; });
    await p.locator(`.v4-tabs button:has-text("${tab}")`).click({ force: true });
    await p.waitForTimeout(2500); await closeAll(); await p.waitForTimeout(500);
    const first = await p.evaluate(() => window.__lt.splice(0));
    await p.waitForTimeout(5000);
    const idle = await p.evaluate(() => window.__lt.splice(0));
    console.log(`${tab.padEnd(6)} x${rate} switch long tasks ${JSON.stringify(first.slice(0, 6))} (sum ${first.reduce((a, b) => a + b, 0)}) | idle 5 s: ${idle.length} long tasks, sum ${idle.reduce((a, b) => a + b, 0)} ms | nodes ${await p.evaluate(() => document.getElementsByTagName('*').length)} | handbook ${await p.locator('text=Employee Handbook').count()}`);
  }
  console.log('inventory', env.company.inventory.length, 'monsters', env.company.monsters.length, errs.filter(e => !/vibrate/.test(e)).slice(0, 5));
  await b.close();
})();
