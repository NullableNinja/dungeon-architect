// A seeded monkey: taps random visible, enabled buttons (no destructive ones) and checks for a crash card, page errors,
// bad copy (NaN, undefined) and broken invariants after each tap. Prints the tap path up to any failure.
//   node monkey.cjs <save|NEW> <taps> <seed> [390x844]
const V = require('./lib.cjs');
const name = process.argv[2] || '20h.json', taps = +(process.argv[3] || 200), s0 = +(process.argv[4] || 1); const [w, h] = (process.argv[5] || '390x844').split('x').map(Number);
let seed = s0; const rnd = k => { seed = (seed * 16807) % 2147483647; return Math.floor((seed / 2147483647) * k); };
const DENY = /start fresh|start a new|new company|clock out|reset|delete|erase|wipe|back up save|restore|import|sell all|download|copy code|share|install|reload|retire|fire\b|dismiss .* permanently|buyout|sell the company|cash out|leave|abandon|quit|give up/i;
(async () => {
  const b = await V.launch();
  let raw = name === 'NEW' ? null : V.save(name);
  if (process.env.SV) { const j = JSON.parse(raw); j.company.siteVisits = { ...(j.company.siteVisits || { started: 0, filed: 0, chapters: 1, best: {}, agents: {}, intel: 0 }), vouchers: 3, nextAt: null, intelPoints: 400 }; raw = JSON.stringify(j); }
  const { context, p, errs } = await V.open(b, { w, h, save: raw, init: process.env.SV ? () => { if (!sessionStorage.getItem('svp')) { sessionStorage.setItem('svp', 1); localStorage.setItem('dungeon-architect:site-visit:prefs', JSON.stringify({ auto: false, speed: 4 })); } } : undefined });
  const pathLog = []; const issues = []; let lastErr = 0;
  if (process.env.SV) { await p.getByRole('dialog', { name: 'While you were away' }).waitFor({ timeout: 6000 }).catch(() => {}); await V.closeAway(p); await V.skipTips(p); await V.bar(p, 'HQ').tap(); await p.waitForTimeout(400); await p.locator('.v10-hq [data-hq="site_visit"]').tap(); await p.waitForTimeout(800); pathLog.push('SV'); }
  for (let i = 0; i < taps; i++) {
    if (process.env.SV && i % 10 === 0 && !await p.locator('[data-site-visit]').isVisible().catch(() => false)) { await p.keyboard.press('Escape'); await V.closeAway(p); await V.bar(p, 'HQ').tap({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(300); await p.locator('.v10-hq [data-hq="site_visit"]').tap({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(600); pathLog.push('SV'); }
    const dlgs = p.locator('[role=dialog]:visible, [role=alertdialog]:visible, [role=menu]:visible');
    const scope = (await dlgs.count().catch(() => 0)) ? dlgs.last() : p.locator('body');
    const SEL = 'button:visible:not([disabled]), [role=tab]:visible, [role=menuitem]:visible, summary:visible';
    const cands = await scope.locator(SEL).evaluateAll(els => els.map((e, idx) => ({ idx, t: (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40) })).filter(x => x.t));
    const ok = cands.filter(c => !DENY_TEST(c.t));
    function DENY_TEST(t) { return DENY.test(t); }
    if (!ok.length) { await p.keyboard.press('Escape'); continue; }
    const pick = ok[rnd(ok.length)];
    pathLog.push(pick.t);
    await scope.locator(SEL).nth(pick.idx).tap({ timeout: 2500 }).catch(() => { pathLog[pathLog.length - 1] += ' (x)'; });
    await p.waitForTimeout(rnd(3) === 0 ? 50 : 450);
    if (rnd(25) === 0) { await p.keyboard.press('Escape'); pathLog.push('ESC'); }
    if (rnd(40) === 0) { await p.goBack({ timeout: 3000 }).catch(() => {}); pathLog.push('BACK'); if (!p.url().startsWith(V.URL)) { await p.goto(V.URL); await p.waitForTimeout(2000); pathLog.push('REOPEN'); } }
    const st = await V.state(p).catch(() => ({ crashed: false, bad: [], sideScroll: false }));
    if (st.crashed) { const msg = await p.locator('[role=alert] p').first().innerText().catch(() => ''); issues.push({ at: i, kind: 'CRASH', msg, path: pathLog.slice(-15) }); await p.screenshot({ path: `${V.OUT}/monkey-${name}-${s0}-crash-${i}.png` }); await p.reload(); await p.waitForTimeout(2500); pathLog.push('RELOAD'); }
    if (st.bad.length) issues.push({ at: i, kind: 'BADCOPY', bad: st.bad, path: pathLog.slice(-6) });
    if (st.sideScroll && issues.filter(x => x.kind === 'SIDESCROLL').length < 3) { issues.push({ at: i, kind: 'SIDESCROLL', path: pathLog.slice(-4) }); await p.screenshot({ path: `${V.OUT}/monkey-${name}-${s0}-side-${i}.png` }); }
    if (errs.length > lastErr) { issues.push({ at: i, kind: 'ERROR', errs: errs.slice(lastErr).filter(e => !/AudioContext/.test(e)).slice(0, 3), path: pathLog.slice(-8) }); lastErr = errs.length; }
    if (i % 50 === 49) { const c = await V.company(p).catch(() => null); if (c) { const neg = ['gold', 'souls', 'gems', 'bones'].filter(k => !(c[k] >= 0 && Number.isFinite(c[k]))); if (neg.length) issues.push({ at: i, kind: 'NEG', neg }); } }
  }
  const c = await V.company(p).catch(() => null);
  console.log(JSON.stringify({ name, seed: s0, vp: `${w}x${h}`, taps, issues: issues.filter(x => x.kind !== 'ERROR' || x.errs.length), final: c && { raids: c.counters.raids, gold: Math.round(c.gold), sv: c.siteVisit?.stage ?? null, filed: c.siteVisits?.filed }, lastPath: pathLog.slice(-10) }));
  await b.close();
})();
