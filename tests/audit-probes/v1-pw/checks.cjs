// v1 readiness QA (docs/audits/2026-12-25-v1-readiness-qa.md): CSP violations across rooms and a raid; save-code import
// of hostile names, a newer version and a damaged code through the real Settings UI; two tabs on one save.
//   NODE_PATH=../../e2e/node_modules URL=http://localhost:4391/ node checks.cjs
const fs = require('fs');
const L = require('../rex-pw/lib.cjs');
const SAVES = '../../fixtures/saves/';
const settingsOff = JSON.stringify({ sound: false, haptics: false, speed: 4, autopilot: 'off' });
const out = {};
async function page(b, save, opts = {}) {
  const context = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  await L.seed(context, { [L.KEY]: save, [L.SKEY]: settingsOff });
  await context.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', e => window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`)); window.alert = () => { window.__xss = 'alert'; }; });
  const p = await context.newPage(); const errs = L.watch(p);
  await p.goto(L.URL); await p.waitForTimeout(2500);
  return { context, p, errs };
}
const nav = p => p.getByRole('navigation', { name: 'Main' });
async function closeAway(p) { const s = p.getByRole('dialog', { name: 'While you were away' }); if (await s.isVisible().catch(() => false)) { const c = s.getByRole('button', { name: /^collect all$/i }); if (await c.isVisible().catch(() => false)) await c.click(); await p.keyboard.press('Escape').catch(() => {}); await p.waitForTimeout(500); } }
async function skipTips(p) { for (let i = 0; i < 4; i++) { const s = p.getByRole('button', { name: /skip tip|got it/i }).first(); if (await s.isVisible().catch(() => false)) await s.click().catch(() => {}); else break; await p.waitForTimeout(200); } }
(async () => {
  const b = await L.launch();
  // ---- CSP across every room and a raid (20 h save) ----
  {
    const { context, p, errs } = await page(b, fs.readFileSync(SAVES + '20h.json', 'utf8'));
    await closeAway(p); await skipTips(p);
    for (const name of ['Crew', 'Hire', 'HQ', 'Dungeons']) { await nav(p).getByRole('button', { name: new RegExp(`^${name}`, 'i') }).first().click().catch(e => errs.push('nav ' + name + ' ' + e.message.slice(0, 60))); await p.waitForTimeout(1200); await skipTips(p); }
    await p.getByRole('button', { name: 'Settings' }).first().click().catch(() => {}); await p.waitForTimeout(800); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    await nav(p).getByRole('button', { name: /^(defend|resume)$/i }).click().catch(() => {}); await p.waitForTimeout(2500);
    const doors = p.getByRole('button', { name: /^open the doors$/i }); if (await doors.isVisible().catch(() => false)) await doors.click(); await p.waitForTimeout(3000);
    out.csp = { violations: await p.evaluate(() => window.__csp), errors: errs.slice(0, 5), raid: !!(await L.company(p))?.raid };
    await context.close();
  }
  // ---- hostile save code through Settings › Save code ----
  {
    const fresh = JSON.parse(fs.readFileSync(SAVES + '3h.json', 'utf8'));
    const names = ['<img src=x onerror="window.__xss=1">', '"><script>window.__xss=2<\/script>', 'javascript:window.__xss=3', '\u202Eevil\u202C', 'W'.repeat(4000)];
    fresh.company.monsters.forEach((m, i) => { if (i < names.length) m.name = names[i]; });
    const code = `My save:\n${JSON.stringify({ ...fresh, exported: { at: 0 } })}\nthanks`;
    const { context, p, errs } = await page(b, fs.readFileSync(SAVES + 'fresh.json', 'utf8'));
    await closeAway(p); await skipTips(p);
    const importCode = async text => {
      await p.getByRole('button', { name: 'Settings' }).first().click(); await p.waitForTimeout(600);
      const det = p.locator('[data-save-code]'); await det.locator('summary').click();
      await det.locator('[data-import-text]').fill(text); await det.locator('[data-import-check]').click(); await p.waitForTimeout(300);
      const err = await det.locator('[data-import-error]').textContent().catch(() => null);
      const summary = await det.locator('[data-import-summary]').isVisible().catch(() => false);
      return { err, summary, det };
    };
    const newer = await importCode(JSON.stringify({ ...fresh, version: 3 }));
    out.importNewer = newer.err;
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    const damaged = await importCode(code.slice(0, 2000));
    out.importDamaged = damaged.err;
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    const hostile = await importCode(code);
    if (hostile.summary) { await hostile.det.locator('[data-import-confirm]').click(); await p.waitForTimeout(1500); }
    await closeAway(p); await skipTips(p);
    await nav(p).getByRole('button', { name: /^crew/i }).first().click(); await p.waitForTimeout(1500); await skipTips(p);
    out.importHostile = {
      summaryShown: hostile.summary,
      xss: await p.evaluate(() => window.__xss ?? null),
      injectedImg: await p.locator('img[src="x"]').count(),
      nameShownAsText: await p.getByText('<img src=x onerror', { exact: false }).count(),
      sideScroll: await p.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth + 1),
      csp: await p.evaluate(() => window.__csp),
      stored: (await L.company(p))?.monsters?.[0]?.name?.slice(0, 40),
      backups: await p.evaluate(() => Object.keys(localStorage).filter(k => k.includes(':backup')).length),
      errors: errs.slice(0, 5),
    };
    await p.screenshot({ path: 'shots/import-hostile-crew.png' });
    await context.close();
  }
  // ---- two tabs on one save (Web Locks) ----
  {
    const context = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    await L.seed(context, { [L.KEY]: fs.readFileSync(SAVES + '8h.json', 'utf8'), [L.SKEY]: settingsOff });
    const a = await context.newPage(); await a.goto(L.URL); await a.waitForTimeout(2500);
    const bTab = await context.newPage(); await bTab.goto(L.URL); await bTab.waitForTimeout(2500);
    const lockA0 = await a.locator('[data-tab-lock] [role=alertdialog]').isVisible().catch(() => false);
    const lockB0 = await bTab.locator('[data-tab-lock] [role=alertdialog]').isVisible().catch(() => false);
    await bTab.getByRole('button', { name: 'Use it here' }).click().catch(() => {}); await bTab.waitForTimeout(1500);
    const lockA1 = await a.locator('[data-tab-lock] [role=alertdialog]').isVisible().catch(() => false);
    const lockB1 = await bTab.locator('[data-tab-lock] [role=alertdialog]').isVisible().catch(() => false);
    // A reloads (an update's Reload, or the OS restoring it): who runs the company now?
    await a.reload(); await a.waitForTimeout(2500);
    const lockA2 = await a.locator('[data-tab-lock] [role=alertdialog]').isVisible().catch(() => false);
    const lockB2 = await bTab.locator('[data-tab-lock] [role=alertdialog]').isVisible().catch(() => false);
    // B (the holder) reloads. v1.0 QA V1-07: B takes the company back (its handover note); A, queued, is read-only again.
    await bTab.reload(); await bTab.waitForTimeout(2500);
    const lockA3 = await a.locator('[data-tab-lock] [role=alertdialog]').isVisible().catch(() => false);
    const lockB3 = await bTab.locator('[data-tab-lock] [role=alertdialog]').isVisible().catch(() => false);
    out.twoTabs = { start: { A: lockA0, B: lockB0 }, afterUseHereInB: { A: lockA1, B: lockB1 }, afterAReload: { A: lockA2, B: lockB2 }, afterBReload: { A: lockA3, B: lockB3 } };
    await context.close();
  }
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
