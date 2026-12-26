// Two tabs during a Site Visit: A plays a visit; B opens and takes the company ("Use it here"); A, now stale, keeps
// its visit screen open with Auto on. Does A's visit overwrite B's progress, or lose days?
const V = require('./lib.cjs');
const sv = c => c?.siteVisit ? `day${c.siteVisit.day}/${c.siteVisit.stage}` : `none filed=${c?.siteVisits?.filed}`;
(async () => {
  const b = await V.launch();
  for (const noLocks of [false, true]) {
    const context = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    await V.seed(context, { [V.KEY]: V.save('8h.json'), [V.SKEY]: V.SETTINGS(), 'dungeon-architect:site-visit:prefs': JSON.stringify({ auto: true, speed: 4 }) });
    if (noLocks) await context.addInitScript(() => { try { Object.defineProperty(Navigator.prototype, 'locks', { get: () => undefined }); } catch {} });
    const out = { noLocks };
    const pa = await context.newPage(); const ea = V.watch(pa, 'A'); await pa.goto(V.URL); await pa.waitForTimeout(3000);
    await pa.getByRole('dialog', { name: 'While you were away' }).waitFor({ timeout: 6000 }).catch(() => {}); await V.closeAway(pa); await V.skipTips(pa);
    await V.bar(pa, 'HQ').tap(); await pa.waitForTimeout(400); await pa.locator('.v10-hq [data-hq="site_visit"]').tap(); await pa.waitForTimeout(800);
    await pa.locator('[data-pin="1"]').tap(); await pa.locator('[data-choose-agent]').tap(); await pa.waitForTimeout(400); await pa.locator('[data-start-visit]').tap(); await pa.waitForTimeout(15000);
    out.aDay = sv(await V.company(pa));
    const pb = await context.newPage(); const eb = V.watch(pb, 'B'); await pb.goto(V.URL); await pb.waitForTimeout(3000);
    out.bLock = await pb.locator('[data-tab-lock] [role=alertdialog]').isVisible().catch(() => false);
    await pb.getByRole('button', { name: /use it here/i }).tap().catch(() => {}); await pb.waitForTimeout(1000);
    await V.closeAway(pb); await V.skipTips(pb);
    out.bTook = sv(await pb.evaluate(k => JSON.parse(localStorage.getItem(k)).company, V.KEY));
    await V.bar(pb, 'HQ').tap().catch(() => {}); await pb.waitForTimeout(400); await pb.locator('.v10-hq [data-hq="site_visit"]').tap().catch(() => {}); await pb.waitForTimeout(12000);
    out.bPlayed = sv(await pb.evaluate(k => { window.dispatchEvent(new Event('pagehide')); return JSON.parse(localStorage.getItem(k)).company; }, V.KEY));
    await pa.bringToFront(); await pa.waitForTimeout(10000); // A's Auto visit keeps ticking?
    out.aShows = await pa.locator('[data-tab-lock] [role=alertdialog]').isVisible().catch(() => false);
    out.aMem = await pa.locator('[data-site-visit]').isVisible().catch(() => false);
    await pa.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    out.storedAfterA = sv(await pb.evaluate(k => JSON.parse(localStorage.getItem(k)).company, V.KEY));
    await pb.reload(); await pb.waitForTimeout(3000);
    out.bReloaded = sv(await pb.evaluate(k => JSON.parse(localStorage.getItem(k)).company, V.KEY));
    out.errors = [...new Set([...ea, ...eb])].filter(e => !/AudioContext/.test(e)).slice(0, 4);
    console.log(JSON.stringify(out));
    await context.close();
  }
  await b.close();
})();
