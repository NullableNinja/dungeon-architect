const fs = require('fs'); const L = require('./lib.cjs');
(async () => {
  const b = await L.launch();
  const context = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const T0 = Date.now();
  const env = JSON.parse(fs.readFileSync(require('path').join(__dirname, '..', '..', 'fixtures', 'saves', '8h.json'), 'utf8'));
  for (const d of env.company.dungeons) d.lastClaim = T0 - 5 * 3600_000;
  await L.seed(context, { [L.KEY]: JSON.stringify(env), [L.SKEY]: JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off' }) });
  const p = await context.newPage(); await p.goto(L.URL); await p.waitForTimeout(2500);
  console.log('selector targets', await p.evaluate(() => [document.querySelector('.v4-wallet > span:nth-child(1)'), document.querySelector('.v4-wallet > span:nth-child(2)')].map(Boolean)));
  await p.locator('.v8-away-collect').click({ force: true });
  await p.waitForTimeout(250);
  const chits = await p.evaluate(() => [...document.querySelectorAll('.v8-chit')].map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]; }));
  const wallet = await p.evaluate(() => { const r = document.querySelector('.v4-wallet')?.getBoundingClientRect(); return r && [Math.round(r.left), Math.round(r.top), Math.round(r.width)]; });
  console.log('chits mid-flight', JSON.stringify(chits.slice(0, 6)), 'wallet at', wallet);
  await p.waitForTimeout(150); await p.screenshot({ path: 'shots/chits.png' });
  await b.close();
})();
