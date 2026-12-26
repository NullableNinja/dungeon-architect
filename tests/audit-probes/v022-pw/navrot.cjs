// Back/forward through rooms, drill-ins and sheets; rotate and resize in every room; offline reload mid-raid.
//   node navrot.cjs [390x844] [save]
const V = require('./lib.cjs');
const [w, h] = (process.argv[2] || '390x844').split('x').map(Number); const name = process.argv[3] || '20h.json';
(async () => {
  const b = await V.launch();
  const { context, p, errs } = await V.open(b, { w, h, save: V.save(name) });
  await V.closeAway(p); await V.skipTips(p);
  const log = []; const where = async () => { const st = await V.state(p); return `${st.title}${st.dialogs.length ? '+' + st.dialogs.join(',') : ''}${st.crashed ? ' CRASH' : ''}${st.sideScroll ? ' SIDESCROLL' : ''}`; };
  log.push('hist0 ' + await p.evaluate(() => history.length));
  // A path: Town → Dungeons → Crew → monster file → HQ → Gear (drill-in) → Treasury tab → HQ → site visit → back...
  const path = [['bar', 'Dungeons'], ['bar', 'Crew'], ['card'], ['bar', 'HQ'], ['hq', 'gear'], ['hq', 'company'], ['hq', 'directors'], ['hq', 'site_visit'], ['hq', 'handbook']];
  for (const [k, v] of path) {
    if (k === 'bar') await V.bar(p, v).tap().catch(e => log.push(`bar ${v} ` + e.message.split('\n')[0]));
    if (k === 'card') await p.locator('.v4-monster-card').first().tap().catch(e => log.push('card ' + e.message.split('\n')[0]));
    if (k === 'hq') { await V.bar(p, 'HQ').tap().catch(() => {}); await p.waitForTimeout(300); await p.locator(`.v10-hq [data-hq="${v}"]`).tap().catch(e => log.push(`hq ${v} ` + e.message.split('\n')[0])); }
    await p.waitForTimeout(700); await V.skipTips(p);
    // rotate in place
    await p.setViewportSize({ width: h, height: w }); await p.waitForTimeout(400);
    const land = await where(); await p.screenshot({ path: `${V.OUT}/navrot-${w}-${v || k}-landscape.png` });
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(400);
    log.push(`${k}:${v || ''} → ${await where()} | landscape ${land}`);
  }
  log.push('hist ' + await p.evaluate(() => history.length));
  for (let i = 0; i < 12; i++) { await p.goBack({ timeout: 4000 }).catch(e => log.push('back ' + e.message.split('\n')[0])); await p.waitForTimeout(600); log.push(`back${i} ${p.url().replace(V.URL, '/')} → ${await where().catch(e => 'ERR ' + e.message.slice(0, 40))}`); if (!p.url().startsWith(V.URL)) break; }
  for (let i = 0; i < 4; i++) { await p.goForward({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(600); log.push(`fwd${i} ${p.url().replace(V.URL, '/')} → ${await where().catch(e => 'ERR ' + e.message.slice(0, 40))}`); }
  if (!p.url().startsWith(V.URL)) { await p.goto(V.URL); await p.waitForTimeout(2000); }
  // resize storm
  for (const [ww, hh] of [[320, 568], [768, 1024], [1280, 720], [390, 500], [w, h]]) { await p.setViewportSize({ width: ww, height: hh }); await p.waitForTimeout(300); }
  log.push('after resize storm → ' + await where());
  // offline reload mid-raid
  await V.closeAway(p);
  await V.bar(p, '(?:defend|resume)').tap().catch(() => {}); await p.waitForTimeout(1200);
  await p.getByRole('button', { name: /^open the doors$/i }).tap({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(1500);
  await p.getByRole('button', { name: /roll dice/i }).tap({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(2000);
  const before = await V.company(p);
  await context.setOffline(true);
  await p.reload({ timeout: 15000 }).catch(e => log.push('offline reload ' + e.message.split('\n')[0])); await p.waitForTimeout(3000);
  const after = await V.company(p).catch(() => null);
  log.push(`offline reload: raid ${before.raid?.stage}@${before.raid?.turn} → ${after?.raid?.stage}@${after?.raid?.turn}; shows ${await where().catch(() => '?')}`);
  await p.screenshot({ path: `${V.OUT}/navrot-${w}-offline.png` });
  await context.setOffline(false);
  console.log(JSON.stringify({ vp: `${w}x${h}`, name, log, errors: [...new Set(errs)].filter(e => !/AudioContext/.test(e)).slice(0, 6) }, null, 1));
  await b.close();
})();
