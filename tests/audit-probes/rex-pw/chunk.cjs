const fs = require('fs'); const L = require('./lib.cjs');
(async () => {
  const b = await L.launch();
  const context = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await L.seed(context, { [L.KEY]: fs.readFileSync(require('path').join(__dirname, '..', '..', 'fixtures', 'saves', '8h.json'), 'utf8'), [L.SKEY]: JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off' }) });
  let offline = true; const reqs = [];
  await context.route(/CrewScreen-[\w-]+\.js$/, async route => { reqs.push(offline ? 'aborted' : 'served'); if (offline) return route.abort('internetdisconnected'); return route.continue(); });
  const p = await context.newPage(); const errs = L.watch(p);
  await p.goto(L.URL); await p.waitForTimeout(2500);
  const x = p.locator('.v8-away-x'); if (await x.count()) await x.click({ force: true }); await p.waitForTimeout(500);
  await p.locator('.v4-tabs button:has-text("Crew")').click({ force: true }); await p.waitForTimeout(1500);
  console.log('offline crew:', (await p.locator('.v4-content').innerText()).replace(/\s+/g, ' ').slice(0, 60), reqs);
  offline = false;
  for (let i = 0; i < 3; i++) {
    await p.locator('.v8-chunk-retry button').click({ force: true }).catch(() => {}); await p.waitForTimeout(2500);
    console.log(`online, retry ${i + 1}:`, (await p.locator('.v4-content').innerText()).replace(/\s+/g, ' ').slice(0, 60), reqs);
  }
  await p.reload(); await p.waitForTimeout(2500);
  const y = p.locator('.v8-away-x'); if (await y.count()) await y.click({ force: true }); await p.waitForTimeout(400);
  await p.locator('.v4-tabs button:has-text("Crew")').click({ force: true }); await p.waitForTimeout(1500);
  console.log('after reload:', (await p.locator('.v4-content').innerText()).replace(/\s+/g, ' ').slice(0, 60), reqs);
  await b.close();
})();
