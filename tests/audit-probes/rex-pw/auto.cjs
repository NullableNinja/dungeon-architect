// Long Auto-continue session from a fresh company (or a save), with a "player" that intervenes only when stuck.
const fs = require('fs');
const { launch, ctx, watch, company, URL } = require('./lib.cjs');
const minutes = Number(process.argv[2] || 10), tag = process.argv[3] || 'auto', saveFile = process.argv[4], W = Number(process.argv[5] || 390), H = Number(process.argv[6] || 844);
(async () => {
  const b = await launch();
  const save = saveFile ? fs.readFileSync(saveFile, 'utf8') : null;
  const c = await ctx(b, { w: W, h: H, save, settings: JSON.stringify({ sound: false, haptics: false, speed: 4, autopilot: 'continue' }) });
  await c.addInitScript({ path: require('path').join(__dirname, 'instrument.js') });
  const p = await c.newPage(); const errs = watch(p, tag);
  await p.goto(URL); await p.waitForTimeout(2000);
  const log = []; const interventions = [];
  let lastSig = '', sameFor = 0, t0 = Date.now(), lastSample = 0;
  const clickIf = async (sel, why) => { const l = p.locator(sel).first(); if (await l.count() && await l.isVisible().catch(() => false) && await l.isEnabled().catch(() => false)) { await l.click({ timeout: 2000, force: true }).catch(e => interventions.push(`click-fail ${why}: ${e.message.slice(0, 80)}`)); interventions.push(`${((Date.now() - t0) / 1000).toFixed(0)}s ${why}`); return true; } return false; };
  while (Date.now() - t0 < minutes * 60_000) {
    await p.waitForTimeout(3000);
    const co = await company(p);
    const r = co?.raid; const sig = JSON.stringify([co?.counters?.raids, r?.stage, r?.turn, r?.moves, r?.log?.length, !!co?.lastOutcome, co?.gold]);
    if (sig === lastSig) sameFor += 3; else { sameFor = 0; lastSig = sig; }
    if (Date.now() - lastSample > 30_000) {
      lastSample = Date.now();
      const pr = await p.evaluate(() => window.__probe());
      log.push({ t: Math.round((Date.now() - t0) / 1000), raids: co?.counters?.raids, won: co?.counters?.raidsWon, lost: co?.counters?.raidsLost, rank: co?.rank, dungeons: co?.dungeons?.length, gold: co?.gold, stage: r?.stage ?? (co?.lastOutcome ? 'outcome' : 'home'), ...pr });
      console.log(JSON.stringify(log.at(-1)));
    }
    const limit = r?.stage === 'battle' ? 60 : 21;
    if (sameFor >= limit) {
      // stuck: screenshot once, then try the obvious player taps
      const name = `shots/${tag}-stuck-${Math.round((Date.now() - t0) / 1000)}.png`;
      await p.screenshot({ path: name });
      const text = (await p.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 400);
      interventions.push(`STUCK ${sameFor}s stage=${r?.stage ?? (co?.lastOutcome ? 'outcome' : 'home')} shot=${name} text=${text}`);
      const tries = [
        ['button:has-text("Relocate team")', 'relocate'], ['button:has-text("Got it")', 'got it'], ['button:has-text("Open the doors")', 'doors'],
        ['button:has-text("Next dungeon")', 'next dungeon'], ['button:has-text("Next raid")', 'next raid'], ['button:has-text("Staff the new dungeon")', 'staff new'],
        ['button:has-text("Fill")', 'fill'], ['button:has-text("Auto-staff")', 'autostaff'], ['button:has-text("Back to work")', 'ceremony'], ['button:has-text("Done")', 'done'],
        ['button:has-text("Close")', 'close'], ['button:has-text("Return")', 'return'], ['button:has-text("Open for raids")', 'open raids'],
        ['button:has-text("OK")', 'ok'], ['button:has-text("Collect")', 'collect'], ['[role=dialog] button.v4-primary', 'dialog primary'],
      ];
      for (const [sel, why] of tries) if (await clickIf(sel, why)) break;
      sameFor = 0;
    }
  }
  const co = await company(p);
  fs.writeFileSync(`out-${tag}.json`, JSON.stringify({ log, interventions, errs: [...new Set(errs)].slice(0, 50), errCount: errs.length, final: { raids: co.counters, rank: co.rank, dungeons: co.dungeons.length, gold: co.gold, souls: co.souls, gems: co.gems, inv: co.inventory.length, monsters: co.monsters.length } }, null, 1));
  fs.writeFileSync(`save-${tag}.json`, await p.evaluate(k => localStorage.getItem(k), 'dungeon-architect:v04:company'));
  await p.screenshot({ path: `shots/${tag}-end.png` });
  console.log('interventions', interventions.length); interventions.slice(0, 40).forEach(x => console.log(' ', x.slice(0, 300)));
  console.log('errors', errs.length, [...new Set(errs)].slice(0, 10));
  await b.close();
})();
