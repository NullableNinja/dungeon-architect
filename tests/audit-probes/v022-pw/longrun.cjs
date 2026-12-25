// v1 readiness QA (docs/audits/2026-12-25-v1-readiness-qa.md). Long Auto-continue session at 4x with forced-GC heap
// samples, DOM/listener counts, open-dialog counts and a "player" that only steps in when nothing changes.
//   NODE_PATH=../../e2e/node_modules URL=http://localhost:4391/ node longrun.cjs <minutes> <tag> [save.json]
const fs = require('fs');
const path = require('path');
const L = require('../rex-pw/lib.cjs'); L.URL = process.env.URL || L.URL;
const minutes = Number(process.argv[2] || 10), tag = process.argv[3] || 'long', saveFile = process.argv[4];
(async () => {
  const b = await L.launch();
  const context = await b.newContext({ viewport: { width: +(process.env.W || 390), height: +(process.env.H || 844) }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const entries = { [L.SKEY]: JSON.stringify({ sound: false, haptics: false, speed: 4, autopilot: 'continue' }) };
  if (saveFile) entries[L.KEY] = fs.readFileSync(saveFile, 'utf8');
  await L.seed(context, entries);
  await context.addInitScript({ path: path.join(__dirname, '../rex-pw/instrument.js') });
  const p = await context.newPage(); const errs = L.watch(p, tag);
  const cdp = await context.newCDPSession(p);
  await cdp.send('Performance.enable');
  await p.goto(L.URL); await p.waitForTimeout(3000);
  const t0 = Date.now();
  const interventions = [], samples = [], dialogsSeen = new Map();
  const sample = async () => {
    await cdp.send('HeapProfiler.collectGarbage'); await cdp.send('HeapProfiler.collectGarbage');
    const pr = await p.evaluate(() => window.__probe());
    const m = await cdp.send('Performance.getMetrics').catch(() => ({ metrics: [] }));
    const get = k => m.metrics.find(x => x.name === k)?.value;
    const c = await L.company(p);
    const s = { t: Math.round((Date.now() - t0) / 1000), raids: c?.counters?.raids, won: c?.counters?.raidsWon, lost: c?.counters?.raidsLost, rank: c?.rank, dungeons: c?.dungeons?.length,
      heapMB: +(pr.heap / 1e6).toFixed(2), nodes: get('Nodes'), domNow: pr.nodes, listeners: get('JSEventListeners'), timeouts: pr.timeouts, intervals: pr.intervals, saveKB: Math.round(JSON.stringify(c ?? {}).length / 1024),
      lsKB: await p.evaluate(() => { let n = 0; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); n += k.length + (localStorage.getItem(k) || '').length; } return Math.round(n / 1024); }) };
    samples.push(s); console.log(JSON.stringify(s));
  };
  await sample();
  let lastSig = '', sameFor = 0, lastSample = Date.now();
  const clickIf = async (loc, why) => { const l = loc.first(); if (await l.count() && await l.isVisible().catch(() => false) && await l.isEnabled().catch(() => false)) { await l.click({ timeout: 2000, force: true }).catch(e => interventions.push(`click-fail ${why}: ${e.message.slice(0, 80)}`)); interventions.push(`${((Date.now() - t0) / 1000).toFixed(0)}s ${why}`); return true; } return false; };
  while (Date.now() - t0 < minutes * 60_000) {
    await p.waitForTimeout(3000);
    const c = await L.company(p);
    const r = c?.raid;
    const dialogs = await p.locator('[role=dialog]:visible, [role=alertdialog]:visible').evaluateAll(ds => ds.map(d => d.getAttribute('aria-label') || d.querySelector('h1,h2,h3')?.textContent || d.className)).catch(() => []);
    for (const d of dialogs) dialogsSeen.set(String(d).slice(0, 60), (dialogsSeen.get(String(d).slice(0, 60)) ?? 0) + 1);
    const sig = JSON.stringify([c?.counters?.raids, r?.stage, r?.turn, r?.moves, r?.log?.length, !!c?.lastOutcome, c?.gold]);
    if (sig === lastSig) sameFor += 3; else { sameFor = 0; lastSig = sig; }
    if (Date.now() - lastSample > 120_000) { lastSample = Date.now(); await sample(); }
    if (sameFor >= (r?.stage === 'battle' ? 60 : 24)) {
      const name = `shots/${tag}-stuck-${Math.round((Date.now() - t0) / 1000)}.png`;
      await p.screenshot({ path: name }).catch(() => {});
      const text = (await p.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300);
      interventions.push(`STUCK ${sameFor}s stage=${r?.stage ?? (c?.lastOutcome ? 'outcome' : 'home')} dialogs=${JSON.stringify(dialogs)} shot=${name} text=${text}`);
      const names = [/^relocate/i, /^got it/i, /^open the doors/i, /^next dungeon/i, /^next raid/i, /^staff/i, /^back to work/i, /^done$/i, /^close$/i, /^return/i, /^ok$/i, /^collect/i, /^continue/i, /^defend/i];
      let did = false;
      for (const dlg of await p.locator('[role=dialog]:visible').all()) { if (await clickIf(dlg.locator('button.v4-primary, button.primary'), 'dialog primary')) { did = true; break; } }
      if (!did) for (const n of names) if (await clickIf(p.getByRole('button', { name: n }), String(n))) break;
      sameFor = 0;
    }
  }
  await sample();
  const c = await L.company(p);
  const out = { tag, minutes, samples, interventions, dialogsSeen: Object.fromEntries(dialogsSeen), errs: [...new Set(errs)].slice(0, 40), errCount: errs.length,
    final: { counters: c.counters, rank: c.rank, dungeons: c.dungeons.length, gold: c.gold, inv: c.inventory.length, monsters: c.monsters.length } };
  fs.mkdirSync('out', { recursive: true });
  fs.writeFileSync(`out/${tag}.json`, JSON.stringify(out, null, 1));
  fs.writeFileSync(`out/save-${tag}.json`, await p.evaluate(k => localStorage.getItem(k), L.KEY));
  console.log('interventions', interventions.length); interventions.slice(0, 30).forEach(x => console.log(' ', x.slice(0, 400)));
  console.log('errors', errs.length, [...new Set(errs)].slice(0, 10));
  await b.close();
})();
