const fs = require('fs'); const L = require('./lib.cjs');
const SAVES = require('path').join(__dirname, '..', '..', 'fixtures', 'saves') + '/';
(async () => {
  const b = await L.launch();
  // 1. rotation during a raid and a battle
  for (const file of ['raid-battle.json', 'raid-pick.json', '8h.json']) {
    const context = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await L.seed(context, { [L.KEY]: fs.readFileSync(SAVES + file, 'utf8'), [L.SKEY]: JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off' }) });
    const p = await context.newPage(); const errs = L.watch(p);
    await p.goto(L.URL); await p.waitForTimeout(2000);
    const x = p.locator('.v8-away-x'); if (await x.count()) await x.click({ force: true });
    for (const [w, h] of [[844, 390], [640, 360], [390, 844], [360, 640]]) {
      await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(900);
      const m = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth, sh: document.documentElement.scrollHeight, ih: window.innerHeight,
        roll: (() => { const r = document.querySelector('button[aria-label="Roll the die"]')?.getBoundingClientRect(); return r ? `${Math.round(r.top)}..${Math.round(r.bottom)}` : null; })(),
        tabs: (() => { const r = document.querySelector('.v4-tabs')?.getBoundingClientRect(); return r ? `${Math.round(r.top)}..${Math.round(r.bottom)}` : null; })() }));
      await p.screenshot({ path: `shots/rot-${file}-${w}x${h}.png` });
      console.log(file, `${w}x${h}`, JSON.stringify(m), m.sw > m.iw + 1 ? 'SIDEWAYS-SCROLL' : '');
    }
    console.log('  errors', errs.filter(e => !/vibrate/.test(e)).slice(0, 3));
    await context.close();
  }
  // 2. slow 3G-ish: delay every Screen chunk 4 s; fail CrewScreen twice
  {
    const context = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await L.seed(context, { [L.KEY]: fs.readFileSync(SAVES + '3h.json', 'utf8').replace('"raid":{', '"raidX":{'), [L.SKEY]: JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off' }) });
    let crewFails = 0;
    await context.route(/Screen-[\w-]+\.js$/, async route => {
      if (/CrewScreen/.test(route.request().url()) && crewFails < 2) { crewFails++; await new Promise(r => setTimeout(r, 1500)); return route.abort('failed'); }
      await new Promise(r => setTimeout(r, 4000)); return route.continue();
    });
    const p = await context.newPage(); const errs = L.watch(p);
    await p.goto(L.URL); await p.waitForTimeout(600);
    await p.locator('.v4-tabs button:has-text("Gear")').click({ force: true }); await p.waitForTimeout(500);
    console.log('Gear tab while chunk loading: content text length', (await p.locator('.v4-content').innerText()).length);
    await p.locator('.v4-tabs button:has-text("Crew")').click({ force: true }); await p.waitForTimeout(3500);
    console.log('Crew after 2 failures:', (await p.locator('.v4-content').innerText()).replace(/\s+/g, ' ').slice(0, 120));
    const retry = p.locator('.v8-chunk-retry button'); if (await retry.count()) { await retry.click({ force: true }); await p.waitForTimeout(5500); console.log('Crew after retry:', (await p.locator('.v4-content').innerText()).replace(/\s+/g, ' ').slice(0, 80)); }
    console.log('  errors', errs.filter(e => !/vibrate/.test(e)).slice(0, 5));
    await context.close();
  }
  await b.close();
})();
