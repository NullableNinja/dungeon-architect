// The Site Visit under stress: start from HQ on the 8 h save, Auto at 4×; mid-visit reload, back button, rotate, offline
// reload, rapid taps on the primary button; play to the Field Report, file it. Checks the visit survives every step.
//   node sitevisit.cjs 390x844
const V = require('./lib.cjs');
const [w, h] = (process.argv[2] || '390x844').split('x').map(Number);
const PREFS = 'dungeon-architect:site-visit:prefs';
const sv = c => c?.siteVisit ? `day${c.siteVisit.day}/${c.siteVisit.stage}/hp${Math.round(c.siteVisit.hp)}/lv${c.siteVisit.level}` : `none filed=${c?.siteVisits?.filed} started=${c?.siteVisits?.started}`;
(async () => {
  const b = await V.launch();
  const { context, p, errs } = await V.open(b, { w, h, save: V.save('8h.json'), init: () => { if (!sessionStorage.getItem('svp')) { sessionStorage.setItem('svp', 1); localStorage.setItem('dungeon-architect:site-visit:prefs', JSON.stringify({ auto: true, speed: 4 })); } } });
  const log = [];
  const step = async (label) => { const c = await V.company(p); const st = await V.state(p); log.push(`${label}: ${sv(c)} dialogs=${st.dialogs.length}${st.crashed ? ' CRASH' : ''}${st.sideScroll ? ' sideScroll' : ''}${st.bad.length ? ' bad=' + st.bad : ''}`); return c; };
  await p.getByRole('dialog', { name: 'While you were away' }).waitFor({ timeout: 8000 }).catch(() => {});
  await V.closeAway(p); await V.skipTips(p);
  await V.bar(p, 'HQ').tap(); await p.waitForTimeout(500);
  await p.locator('.v10-hq [data-hq="site_visit"]').tap(); await p.waitForTimeout(1000);
  // rapid taps on a pin and Choose an agent
  for (let i = 0; i < 3; i++) await p.locator('[data-pin="1"]').tap({ timeout: 3000 }).catch(() => {});
  await p.waitForTimeout(400);
  for (let i = 0; i < 3; i++) await p.locator('[data-choose-agent]').tap({ timeout: 3000 }).catch(() => {});
  await p.waitForTimeout(600);
  log.push('applicants=' + await p.locator('[data-applicant]').count());
  // triple-tap Start
  const start = p.locator('[data-start-visit]');
  await Promise.all([0, 1, 2].map(() => start.tap({ timeout: 3000, force: true }).catch(() => {})));
  await p.waitForTimeout(2000);
  let c = await step('started');
  const vouchers = c?.siteVisits?.vouchers; log.push(`vouchers after start ${vouchers} started=${c?.siteVisits?.started}`);
  // play some, then reload
  await p.waitForTimeout(25000); await step('t+25s');
  await p.reload(); await p.waitForTimeout(3000); await V.closeAway(p); await step('after reload');
  await p.screenshot({ path: `${V.OUT}/sv-${w}-after-reload.png` });
  // Does the app bring the visit back? If not, reopen from HQ
  const inVisit = async () => p.locator('[data-site-visit]').isVisible().catch(() => false);
  if (!await inVisit()) { log.push('not in visit after reload; reopening from HQ'); await V.bar(p, 'HQ').tap().catch(() => {}); await p.waitForTimeout(400); await p.locator('.v10-hq [data-hq="site_visit"]').tap().catch(e => log.push('hq sv ' + e.message.split('\n')[0])); await p.waitForTimeout(1500); }
  log.push('inVisit=' + await inVisit());
  // browser back mid-visit
  await p.goBack().catch(e => log.push('goBack ' + e.message.split('\n')[0])); await p.waitForTimeout(1500);
  log.push('after back url=' + p.url() + ' inVisit=' + await inVisit()); await step('after back');
  await p.goForward().catch(() => {}); await p.waitForTimeout(1500); log.push('after fwd inVisit=' + await inVisit());
  if (!await inVisit()) { await V.bar(p, 'HQ').tap().catch(() => {}); await p.waitForTimeout(400); await p.locator('.v10-hq [data-hq="site_visit"]').tap().catch(() => {}); await p.waitForTimeout(1500); }
  // rotate
  await p.setViewportSize({ width: h, height: w }); await p.waitForTimeout(1500); await step('landscape');
  await p.screenshot({ path: `${V.OUT}/sv-${w}-landscape.png` });
  await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(1000);
  // offline reload
  await context.setOffline(true); await p.reload().catch(e => log.push('offline reload ' + e.message.split('\n')[0])); await p.waitForTimeout(3000);
  await step('offline reload'); await p.screenshot({ path: `${V.OUT}/sv-${w}-offline.png` });
  await context.setOffline(false);
  if (!await inVisit()) { await V.closeAway(p); await V.bar(p, 'HQ').tap().catch(() => {}); await p.waitForTimeout(400); await p.locator('.v10-hq [data-hq="site_visit"]').tap().catch(() => {}); await p.waitForTimeout(1500); }
  // play to the report, hammering any primary button sometimes
  const t0 = Date.now(); let lastSig = ''; let still = 0;
  while (Date.now() - t0 < 9 * 60_000) {
    if (await p.locator('[data-sheet="report"]').isVisible().catch(() => false)) break;
    const prim = p.locator('[data-site-visit] [data-primary]:visible').first();
    if (await prim.isVisible().catch(() => false)) await prim.tap({ timeout: 1500 }).catch(() => {});
    await p.waitForTimeout(3000);
    const c2 = await V.company(p); const s = sv(c2);
    if (s === lastSig) { still++; if (still === 10) { log.push('STUCK 30 s at ' + s); await p.screenshot({ path: `${V.OUT}/sv-${w}-stuck.png` }); const bt = await p.locator('[data-site-visit] button:visible').evaluateAll(els => els.map(e => e.textContent.trim().slice(0, 25))); log.push('buttons: ' + bt.join(' | ')); if (bt.length) await p.locator('[data-site-visit] button:visible').first().tap().catch(() => {}); } }
    else { still = 0; lastSig = s; }
    if (!c2?.siteVisit) break;
  }
  await step('end loop'); log.push(`loop ${Math.round((Date.now() - t0) / 1000)} s`);
  const report = p.locator('[data-sheet="report"]');
  if (await report.isVisible().catch(() => false)) {
    await p.screenshot({ path: `${V.OUT}/sv-${w}-report.png` });
    const before = await V.company(p);
    const file = p.locator('[data-file-report]');
    await Promise.all([0, 1, 2].map(() => file.tap({ force: true, timeout: 3000 }).catch(() => {})));
    await p.waitForTimeout(1500);
    const after = await V.company(p);
    log.push(`filed: gold ${Math.round(before.gold)} -> ${Math.round(after.gold)}; filed ${before.siteVisits?.filed} -> ${after.siteVisits?.filed}; sv=${!!after.siteVisit}`);
    await p.reload(); await p.waitForTimeout(2500); const r = await V.company(p); log.push(`after reload filed=${r.siteVisits?.filed} gold=${Math.round(r.gold)}`);
  } else log.push('NO REPORT');
  console.log(JSON.stringify({ vp: `${w}x${h}`, log, errors: [...new Set(errs)].filter(e => !/AudioContext/.test(e)).slice(0, 10) }, null, 1));
  await b.close();
})();
