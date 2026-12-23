const fs = require('fs');
const L = require('./lib.cjs');
const { launch, watch, company, URL, KEY, SKEY } = L;
const sig = c => `raids=${c.counters.raids} won=${c.counters.raidsWon} gold=${c.gold} raid=${c.raid ? c.raid.stage + '@t' + c.raid.turn : 'none'} showAll=${!!c.prefs.showAllFeatures} hires=${c.stats?.hires}`;
(async () => {
  const b = await launch();
  const context = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await L.seed(context, { [KEY]: fs.readFileSync(process.argv[2], 'utf8'), [SKEY]: JSON.stringify({ sound: false, haptics: false, speed: 4, autopilot: 'off' }) });
  const pa = await context.newPage(); const ea = watch(pa, 'A'); await pa.goto(URL); await pa.waitForTimeout(1500);
  const pb = await context.newPage(); const eb = watch(pb, 'B'); await pb.goto(URL); await pb.waitForTimeout(1500);
  for (const pg of [pa, pb]) { const x = pg.locator('button[aria-label="Close"]'); if (await x.count()) await x.first().click({ force: true }).catch(() => {}); }
  console.log('start      ', sig(await company(pa)));
  await pa.bringToFront();
  // A: roll the die 6 times by hand (Open the doors first)
  const doors = pa.locator('button:has-text("Open the doors")'); if (await doors.count()) await doors.click({ force: true });
  for (let i = 0; i < 6; i++) {
    const roll = pa.locator('button[aria-label="Roll the die"]');
    if (await roll.isEnabled().catch(() => false)) await roll.click({ force: true });
    await pa.waitForTimeout(2500);
    for (const sel of ['.v5-fork-bar button', 'button:has-text("Skip ›")', '.v4-cards button', '.v5-memo button:not([disabled])']) { const l = pa.locator(sel).first(); if (await l.count() && await l.isVisible()) { await l.click({ force: true }); await pa.waitForTimeout(1500); } }
  }
  await pa.waitForTimeout(3000);
  console.log('A played   ', sig(await company(pa)));
  // B (stale tab) - go to HQ and open the Hire tab, hire nobody; just toggle a company pref
  await pb.bringToFront(); await pa.evaluate(() => 0);
  { const d = pb.locator('button:has-text("Open the doors")'); if (await d.count()) await d.click({ force: true }); }
  await pb.waitForTimeout(800);
  await pb.locator('button[aria-label="Roll the die"]').click({ force: true });
  await pb.waitForTimeout(5000);
  console.log('B wrote    ', sig(await company(pb)));
  await pa.reload(); await pa.waitForTimeout(1500);
  console.log('A reloaded ', sig(await company(pa)));
  console.log('errors', [...ea, ...eb].filter(e => !/vibrate/.test(e)));
  await b.close();
})();
