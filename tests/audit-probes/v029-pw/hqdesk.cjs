// HQ desk in-tray (HqDesk.tsx, inTray.ts, collect.ts, Odometer): triple taps on each tray row and Claim all; the HUD
// wallet (odometer) text vs the stored gold/souls 3 s later; gems/chests granted once.
//   node hqdesk.cjs [save] [390x844]
const V = require('./lib.cjs');
const name = process.argv[2] || '8h.json'; const [w, h] = (process.argv[3] || '390x844').split('x').map(Number);
const fmt = n => { n = Math.floor(n); if (n < 100000) return n.toLocaleString('en-US'); for (const [v, s] of [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']]) if (n >= v) return (n / v).toFixed(1) + s; };
(async () => {
  const b = await V.launch(); const log = []; const L = s => { log.push(s); console.log(s); };
  const { p, errs } = await V.open(b, { w, h, save: V.save(name), init: process.env.KEEPAWAY ? undefined : undefined });
  // keep the away sheet's money for the desk: close it without collecting
  const s = p.getByRole('dialog', { name: 'While you were away' });
  if (await s.isVisible().catch(() => false)) { await s.getByRole('button', { name: 'Close' }).tap().catch(() => {}); await p.waitForTimeout(400); }
  await V.skipTips(p);
  const wallet = async () => p.evaluate(() => [...document.querySelectorAll('.v4-wallet [data-currency]')].map(e => (e.getAttribute('aria-label') || e.textContent).trim()));
  const check = async tag => { await p.waitForTimeout(3000); const c = await V.company(p); const wl = await wallet(); const st = await V.state(p); const want = [`Gold ${fmt(c.gold)}`, `Souls ${fmt(c.souls)}`]; const ok = wl.length < 2 || (wl[0].includes(fmt(c.gold)) && wl[1].includes(fmt(c.souls)));
    L(`[${tag}] gold=${Math.floor(c.gold)} souls=${Math.floor(c.souls)} gems=${c.gems} inv=${c.inventory.length} daily=${JSON.stringify(c.daily?.claimed)} wallet=${JSON.stringify(wl)}${ok ? '' : ' STALE want ' + JSON.stringify(want)} dialogs=${JSON.stringify(st.dialogs)}${st.crashed ? ' CRASH' : ''}${st.bad.length ? ' bad' : ''}`); return c; };
  await V.bar(p, 'HQ').tap(); await p.waitForTimeout(900); await V.skipTips(p);
  await check('hq');
  const rows = await p.locator('[data-tray-item]').evaluateAll(es => es.map(e => e.textContent.trim().replace(/\s+/g, ' ').slice(0, 80)));
  L('tray: ' + rows.join(' | '));
  await p.screenshot({ path: `${V.OUT}/hqdesk-${name}-${w}-tray.png` });
  // triple tap the first direct claim rows one by one (skip "Go"/"Open" rows that navigate)
  for (let k = 0; k < 6; k++) {
    const btn = p.locator('[data-tray-item] .hq-tray-go').filter({ hasText: /^(Collect|Claim|Post)$/ }).first();
    if (!await btn.isVisible().catch(() => false)) break;
    const label = (await btn.locator('xpath=ancestor::*[@data-tray-item][1]').textContent().catch(() => '')).trim().replace(/\s+/g, ' ').slice(0, 60);
    L(`burst ${label}: ` + await V.burst(p, btn)); await check('after ' + label.slice(0, 30));
    for (let j = 0; j < 3 && (await V.state(p)).dialogs.length; j++) { L('  dialog: ' + JSON.stringify((await V.state(p)).dialogs)); await p.keyboard.press('Escape'); await p.waitForTimeout(400); }
  }
  const all = p.locator('[data-claim-all]');
  if (await all.isVisible().catch(() => false)) { L('claim all burst ' + await V.burst(p, all)); await check('after claim all'); }
  // Odometer after a reload
  await p.reload(); await p.waitForTimeout(2500); await V.closeAway(p); await check('after reload');
  L('errors ' + JSON.stringify(errs.filter(e => !/AudioContext/.test(e))));
  require('fs').writeFileSync(`${V.OUT}/hqdesk-${name}-${w}.log`, log.join('\n'));
  await b.close();
})();
