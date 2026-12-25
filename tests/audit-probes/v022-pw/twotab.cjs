// Two tabs on one save, with and without Web Locks: who can act, and does a stale tab ever overwrite progress?
//   node twotab.cjs 8h.json
const V = require('./lib.cjs');
const sig = c => c && `raids=${c.counters.raids} gold=${Math.round(c.gold)} raid=${c.raid ? c.raid.stage + '@t' + c.raid.turn : 'none'} sv=${c.siteVisit ? c.siteVisit.day + c.siteVisit.stage : '-'}`;
async function banner(p) { return p.evaluate(() => [...document.querySelectorAll('[data-tab-lock], [role=alertdialog], [role=alert], [role=status]')].filter(e => e.checkVisibility()).map(e => e.innerText.slice(0, 90).replace(/\n/g, ' ')).filter(Boolean)); }
async function run(name, noLocks) {
  const b = await V.launch();
  const context = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  await V.seed(context, { [V.KEY]: V.save(name), [V.SKEY]: V.SETTINGS({ autopilot: 'roll' }) });
  if (noLocks) await context.addInitScript(() => { try { Object.defineProperty(Navigator.prototype, 'locks', { get: () => undefined }); } catch {} });
  const out = { name, noLocks };
  const pa = await context.newPage(); const ea = V.watch(pa, 'A'); await pa.goto(V.URL); await pa.waitForTimeout(3000); await V.closeAway(pa); await V.skipTips(pa); await pa.waitForTimeout(2000);
  out.aAfterLoad = sig(await V.company(pa));
  const pb = await context.newPage(); const eb = V.watch(pb, 'B'); await pb.goto(V.URL); await pb.waitForTimeout(3000);
  out.bBanner = await banner(pb); out.aBannerAfterBOpen = await banner(pa);
  // B, newest, collects and plays (a player switching to it)
  await pb.bringToFront(); await V.closeAway(pb); await V.skipTips(pb);
  await pb.getByRole('button', { name: /use it here/i }).tap().catch(() => {});
  await pb.waitForTimeout(800);
  await V.bar(pb, '(?:defend|resume)').tap().catch(() => {}); await pb.waitForTimeout(1200);
  await pb.getByRole('button', { name: /^open the doors$/i }).tap().catch(() => {});
  await pb.waitForTimeout(15000);
  out.bPlayed = sig(await V.company(pb));
  // A (stale) tries to act
  await pa.bringToFront(); await pa.waitForTimeout(500);
  out.aBanner = await banner(pa);
  await V.closeAway(pa);
  await V.bar(pa, '(?:defend|resume)').tap({ force: true, timeout: 3000 }).catch(() => {}); await pa.waitForTimeout(1000);
  await pa.getByRole('button', { name: /^open the doors$/i }).tap({ force: true, timeout: 3000 }).catch(() => {});
  await pa.waitForTimeout(6000);
  await pa.screenshot({ path: `${V.OUT}/twotab-${noLocks ? 'nolocks' : 'locks'}-A.png` });
  out.stored = sig(await pb.evaluate(k => JSON.parse(localStorage.getItem(k)).company, V.KEY));
  await pb.reload(); await pb.waitForTimeout(3000);
  out.bReloaded = sig(await V.company(pb));
  out.lost = out.bReloaded.split(' ')[0] < out.bPlayed.split(' ')[0];
  out.errors = [...new Set([...ea, ...eb])].slice(0, 6);
  await b.close(); return out;
}
(async () => { for (const n of process.argv.slice(2)) for (const nl of [false, true]) console.log(JSON.stringify(await run(n, nl))); })();
