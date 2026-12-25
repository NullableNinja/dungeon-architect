// Site Visit rapid taps: triple-tap Buy on Division nodes, Recruit, Merge all; a manual visit (Auto off) where every
// pick card, Start day and event option is triple-tapped; clock out from the menu with a triple tap; file it.
const V = require('./lib.cjs');
const [w, h] = (process.argv[2] || '390x844').split('x').map(Number);
async function burst(p, loc, n = 3) { const l = loc.first(); if (!await l.isVisible().catch(() => false)) return false; if (!await l.isEnabled().catch(() => false)) return 'disabled'; await l.scrollIntoViewIfNeeded({ timeout: 2000 }).catch(() => {}); const b = await l.boundingBox(); if (!b) return false; for (let i = 0; i < n; i++) await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); return true; }
(async () => {
  const b = await V.launch();
  const base = JSON.parse(V.save('8h.json'));
  base.company.siteVisits = { vouchers: 3, nextAt: null, started: 0, filed: 0, chapters: 1, best: { 1: 12 }, agents: {}, intel: 0, intelPoints: 100 };
  const { context, p, errs } = await V.open(b, { w, h, save: JSON.stringify(base), init: () => { if (!sessionStorage.getItem('svp')) { sessionStorage.setItem('svp', 1); localStorage.setItem('dungeon-architect:site-visit:prefs', JSON.stringify({ auto: false, speed: 4 })); } } });
  const log = []; const dept = async () => { const c = await V.company(p); return c.siteVisits; };
  await p.getByRole('dialog', { name: 'While you were away' }).waitFor({ timeout: 6000 }).catch(() => {}); await V.closeAway(p); await V.skipTips(p);
  await V.bar(p, 'HQ').tap(); await p.waitForTimeout(400); await p.locator('.v10-hq [data-hq="site_visit"]').tap(); await p.waitForTimeout(800);
  await p.locator('[data-tab="intel"]').tap(); await p.waitForTimeout(400);
  for (const node of ['fo_1', 'fo_2', 'fo_3']) { await p.locator(`[data-node="${node}"]`).tap().catch(() => {}); await p.waitForTimeout(200); log.push(`buy ${node}: ${await burst(p, p.locator(`[data-buy-node="${node}"]`))}`); await p.waitForTimeout(500); await p.keyboard.press('Escape').catch(() => {}); }
  let d = await dept(); log.push(`intelPoints ${d.intelPoints} tree ${JSON.stringify(d.tree)}`);
  await p.screenshot({ path: `${V.OUT}/svrapid-${w}-intel.png` }); if (!await p.locator('[data-tab="map"]').isVisible().catch(() => false)) { log.push('dept closed after Escape; reopening'); await V.bar(p, 'HQ').tap().catch(() => {}); await p.waitForTimeout(300); await p.locator('.v10-hq [data-hq="site_visit"]').tap(); await p.waitForTimeout(800); }
  await p.locator('[data-tab="map"]').tap(); await p.locator('[data-pin="1"]').tap(); await p.locator('[data-choose-agent]').tap(); await p.waitForTimeout(400);
  log.push('recruit burst ' + await burst(p, p.locator('[data-recruit]'))); await p.waitForTimeout(800);
  d = await dept(); log.push(`roster ${d.roster?.length} cash/gold? intelPoints ${d.intelPoints}`);
  await p.screenshot({ path: `${V.OUT}/svrapid-${w}-agents.png` });
  log.push('start burst ' + await burst(p, p.locator('[data-start-visit]'))); await p.waitForTimeout(1200);
  d = await dept(); log.push(`vouchers ${d.vouchers} started ${d.started}`);
  let picks = 0; const t0 = Date.now(); let last = ''; let same = 0;
  while (Date.now() - t0 < 6 * 60_000) {
    const c = await V.company(p); const v = c.siteVisit; if (!v) break;
    const sig = `${v.day}/${v.stage}`; if (sig === last) same++; else { same = 0; last = sig; }
    if (v.stage === 'over' || await p.locator('[data-sheet="report"]').isVisible().catch(() => false)) break;
    if (same > 8) { log.push('STUCK at ' + sig + ' buttons: ' + (await p.locator('[data-site-visit] button:visible').evaluateAll(e => e.map(x => x.textContent.trim().slice(0, 20)))).join('|')); await p.screenshot({ path: `${V.OUT}/svrapid-${w}-stuck.png` }); break; }
    const card = p.locator('[data-sheet="pick"] [data-card]');
    if (await card.first().isVisible().catch(() => false)) { const before = JSON.stringify(v.owned); await burst(p, card.first()); picks++; await p.waitForTimeout(300); const after = (await V.company(p)).siteVisit; if (after) { const sumB = Object.values(JSON.parse(before)).reduce((a, x) => a + x, 0), sumA = Object.values(after.owned).reduce((a, x) => a + x, 0); if (sumA - sumB > 1) log.push(`DOUBLE PICK day ${v.day}: owned +${sumA - sumB}`); } continue; }
    if (await burst(p, p.locator('[data-next-day]'))) { await p.waitForTimeout(400); continue; }
    if (await burst(p, p.locator('[data-option="0"]'))) { await p.waitForTimeout(400); continue; }
    if (await burst(p, p.locator('[data-site-visit] [data-primary]:visible'))) { await p.waitForTimeout(400); continue; }
    await p.waitForTimeout(800);
    if (v.day >= 8 && picks > 4) break;
  }
  let c = await V.company(p); log.push(`visit at ${c.siteVisit?.day}/${c.siteVisit?.stage} picks ${picks} cash ${c.siteVisit?.cash} hp ${c.siteVisit?.hp}`);
  // clock out from the visit menu, triple tap
  await p.locator('[data-menu]').tap().catch(e => log.push('menu ' + e.message.split('\n')[0])); await p.waitForTimeout(300);
  log.push('clock-out burst ' + await burst(p, p.locator('[data-clock-out]'))); await p.waitForTimeout(1500);
  const conf = p.locator('[role=dialog]:visible, [role=alertdialog]:visible').getByRole('button', { name: /clock out|yes|confirm/i });
  if (await conf.first().isVisible().catch(() => false)) log.push('confirm burst ' + await burst(p, conf));
  await p.waitForTimeout(1500);
  const report = p.locator('[data-sheet="report"]');
  log.push('report ' + await report.isVisible().catch(() => false));
  const g0 = (await V.company(p)).gold;
  log.push('file burst ' + await burst(p, p.locator('[data-file-report]'))); await p.waitForTimeout(1500);
  c = await V.company(p); log.push(`filed ${c.siteVisits.filed} gold ${Math.round(g0)} -> ${Math.round(c.gold)} intel ${c.siteVisits.intelPoints} sv=${!!c.siteVisit}`);
  log.push('crash ' + (await V.state(p)).crashed);
  console.log(JSON.stringify({ vp: `${w}x${h}`, log, errors: [...new Set(errs)].filter(e => !/AudioContext/.test(e)).slice(0, 6) }, null, 1));
  await b.close();
})();
