const fs = require('fs'); const L = require('./lib.cjs');
const SAVES = require('path').join(__dirname, '..', '..', 'fixtures', 'saves') + '/';
(async () => {
  const b = await L.launch();
  for (const rm of ['reduce', 'no-preference']) {
    const context = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: rm });
    await L.seed(context, { [L.KEY]: fs.readFileSync(SAVES + '0.5h.json', 'utf8'), [L.SKEY]: JSON.stringify({ sound: false, haptics: false, speed: 4, autopilot: 'continue' }) });
    const p = await context.newPage(); const errs = L.watch(p);
    await p.goto(L.URL); await p.waitForTimeout(1500);
    const x = p.locator('.v8-away-x'); if (await x.count()) await x.click({ force: true });
    if (await p.locator('button.v6-play').count()) await p.locator('button.v6-play').click({ force: true });
    let result = 'no level-up seen';
    const t0 = Date.now();
    while (Date.now() - t0 < 400_000) {
      await p.waitForTimeout(400);
      const n = await p.locator('.v5-levelup').count();
      if (n > 0 && await p.locator('.v5-autonext button:has-text("Stop")').count()) {
        await p.locator('.v5-autonext button:has-text("Stop")').click({ force: true });
        const seen = [];
        for (let k = 0; k < 10; k++) { await p.waitForTimeout(1500); seen.push(await p.locator('.v5-levelup').count()); }
        await p.screenshot({ path: `shots/levelup-${rm}.png` });
        result = `level-up toasts on screen every 1.5 s after the outcome: ${seen.join(',')}`; break;
      }
    }
    console.log(rm, result, errs.filter(e => !/vibrate/.test(e)).slice(0, 3));
    await context.close();
  }
  await b.close();
})();
