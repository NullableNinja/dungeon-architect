// Rapid taps: three taps in one frame on Defend, Collect, Hire, chest Open, Merge, Promote and the HQ departments; then
// invariants on the stored company (no negative currency, unique uids, posts within capacity is the engine's).
//   node rapid.cjs 20h.json [390x844]
const V = require('./lib.cjs');
const name = process.argv[2] || '20h.json'; const [w, h] = (process.argv[3] || '390x844').split('x').map(Number);
async function burst(p, loc, n = 3) { const l = loc.first(); if (!await l.isVisible().catch(() => false)) return false; if (!await l.isEnabled().catch(() => false)) return 'disabled'; await l.scrollIntoViewIfNeeded().catch(() => {}); const box = await l.boundingBox(); if (!box) return false; const x = box.x + box.width / 2, y = box.y + box.height / 2; for (let i = 0; i < n; i++) await p.touchscreen.tap(x, y); return true; }
const inv = c => { const u = new Set(); const dupM = c.monsters.filter(m => u.has(m.uid) || !u.add(m.uid)).length; const u2 = new Set(); const dupI = c.inventory.filter(i => u2.has(i.uid) || !u2.add(i.uid)).length; const neg = ['gold', 'souls', 'gems', 'bones'].filter(k => !(c[k] >= 0 && Number.isFinite(c[k]))); return { dupM, dupI, neg, gold: Math.round(c.gold), monsters: c.monsters.length, inv: c.inventory.length, chests: c.chestsOpened, hires: c.stats?.hires }; };
(async () => {
  const b = await V.launch();
  const { context, p, errs } = await V.open(b, { w, h, save: V.save(name) });
  const log = [];
  // Collect all on the away sheet, three taps
  const sheet = p.getByRole('dialog', { name: 'While you were away' });
  if (await sheet.isVisible().catch(() => false)) { const g0 = (await V.company(p)).gold; log.push('collect burst ' + await burst(p, sheet.getByRole('button', { name: /^collect all$/i }))); await p.waitForTimeout(800); const g1 = (await V.company(p)).gold; log.push(`collect gold ${Math.round(g0)} -> ${Math.round(g1)}`); }
  await V.closeAway(p); await V.skipTips(p);
  let c0 = await V.company(p); log.push('start ' + JSON.stringify(inv(c0)));
  // Tavern: burst each Hire
  await V.bar(p, 'Town').tap().catch(() => {}); await p.waitForTimeout(400);
  await p.locator('.tw-district').first().tap().catch(() => {}); await p.waitForTimeout(300);
  await p.locator('[data-go="tavern"]').tap().catch(() => {}); await p.waitForTimeout(400);
  await p.locator('.tw-ticket').getByRole('button', { name: /^Go (in|down)/ }).tap().catch(() => {}); await p.waitForTimeout(900); await V.skipTips(p);
  await p.screenshot({ path: `${V.OUT}/rapid-${name}-tavern.png` }); log.push('room ' + (await V.state(p)).title);
  for (let i = 0; i < 3; i++) { const r = await burst(p, p.locator('button.v4-buy').nth(i)); log.push(`hire ${i}: ${r}`); await p.waitForTimeout(700); const dlg = p.locator('[role=dialog]:visible'); if (await dlg.count()) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); } }
  let c1 = await V.company(p); log.push('after hires ' + JSON.stringify(inv(c1)));
  // Bulk hire (Hire n) burst
  const bulk = p.getByRole('button', { name: /^Hire \d+ ·/ });
  log.push('bulk hire burst ' + await burst(p, bulk)); await p.waitForTimeout(1500); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  c1 = await V.company(p); log.push('after bulk ' + JSON.stringify(inv(c1)));
  // Gear: chests
  await V.bar(p, 'HQ').tap(); await p.waitForTimeout(400);
  await p.locator('.v10-hq [data-hq="treasury"]').tap().catch(() => {}); await p.waitForTimeout(900); await V.skipTips(p);
  for (let k = 0; k < 3; k++) { const open = p.locator('article[data-chest] button:not([disabled])').first(); const r = await burst(p, open); log.push(`chest ${k}: ${r}`); await p.waitForTimeout(1500); for (let j = 0; j < 3; j++) { const d = p.locator('[role=dialog]:visible button').filter({ hasText: /^(done|close|keep|collect|ok|nice|take)/i }).first(); if (await d.isVisible().catch(() => false)) await burst(p, d); await p.waitForTimeout(400); } }
  const c2 = await V.company(p); log.push('after chests ' + JSON.stringify(inv(c2)));
  await p.screenshot({ path: `${V.OUT}/rapid-${name}-chests.png` });
  // Crew: open the first monster file, burst any Promote / Level / Merge buttons
  await V.bar(p, 'Crew').tap(); await p.waitForTimeout(800); await V.skipTips(p);
  const first = p.locator('.v4-monster-card').first();
  await first.tap({ timeout: 3000 }).catch(e => log.push('crew first ' + e.message.split('\n')[0])); await p.waitForTimeout(800);
  const btns = await p.locator('[role=dialog]:visible button:not([disabled])').evaluateAll(els => els.map(e => e.textContent.trim().slice(0, 30)));
  log.push('monster file buttons: ' + btns.join(' | '));
  for (const t of btns.filter(t => /promot|level|train|renew|merge|equip|auto/i.test(t)).slice(0, 4)) { log.push(`burst ${t}: ` + await burst(p, p.locator('[role=dialog]:visible button').filter({ hasText: t }))); await p.waitForTimeout(900); const st = await V.state(p); if (st.crashed) log.push('CRASH after ' + t); }
  await p.screenshot({ path: `${V.OUT}/rapid-${name}-crew.png` });
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  // Merge all (Mergers building) via Town
  await V.bar(p, 'Town').tap().catch(() => {}); await p.waitForTimeout(400);
  await p.locator('.tw-district').first().tap().catch(() => {}); await p.waitForTimeout(300);
  await p.locator('[data-go="mergers"]').tap().catch(() => {}); await p.waitForTimeout(400);
  await p.locator('.tw-ticket').getByRole('button', { name: /^Go (in|down)/ }).tap().catch(() => {}); await p.waitForTimeout(900); await V.skipTips(p);
  const mbtns = await p.locator('main button:visible:not([disabled]), [role=dialog]:visible button:not([disabled])').evaluateAll(els => els.map(e => e.textContent.trim().slice(0, 30)).filter(Boolean));
  log.push('mergers buttons: ' + mbtns.slice(0, 15).join(' | '));
  for (const t of mbtns.filter(t => /merge|approve|confirm/i.test(t)).slice(0, 3)) { log.push(`burst ${t}: ` + await burst(p, p.getByRole('button').filter({ hasText: t }))); await p.waitForTimeout(1200); }
  const c3 = await V.company(p); log.push('after merges ' + JSON.stringify(inv(c3)));
  await p.screenshot({ path: `${V.OUT}/rapid-${name}-merge.png` });
  // Defend burst then Open the doors burst then Leave burst
  await p.keyboard.press('Escape');
  log.push('defend burst ' + await burst(p, V.bar(p, '(?:defend|resume)'))); await p.waitForTimeout(1200);
  log.push('doors burst ' + await burst(p, p.getByRole('button', { name: /^open the doors$/i }))); await p.waitForTimeout(2500);
  log.push('roll burst ' + await burst(p, p.getByRole('button', { name: /roll dice/i }), 5)); await p.waitForTimeout(2500);
  const c4 = await V.company(p); log.push(`raid ${c4.raid?.stage} turn ${c4.raid?.turn} raids=${c4.counters.raids}`);
  log.push('leave burst ' + await burst(p, p.getByRole('button', { name: /^leave$/i }))); await p.waitForTimeout(800);
  const conf = p.locator('[role=dialog]:visible, [role=alertdialog]:visible').getByRole('button', { name: /leave/i });
  log.push('leave confirm burst ' + await burst(p, conf)); await p.waitForTimeout(2000);
  const c5 = await V.company(p); log.push('end ' + JSON.stringify(inv(c5)) + ` raid=${c5.raid?.stage} raids=${c5.counters.raids} outcome=${!!c5.lastOutcome}`);
  const st = await V.state(p); if (st.crashed) log.push('CRASH');
  await p.screenshot({ path: `${V.OUT}/rapid-${name}-end.png` });
  console.log(JSON.stringify({ name, vp: `${w}x${h}`, log, errors: [...new Set(errs)].filter(e => !/AudioContext/.test(e)).slice(0, 8) }, null, 1));
  await b.close();
})();
