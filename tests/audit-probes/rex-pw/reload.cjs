// Load each raid fixture with Auto-continue 4x and reload at random moments until the raid finishes. Any stall is a finding.
const fs = require('fs'); const L = require('./lib.cjs');
const SAVES = require('path').join(__dirname, '..', '..', 'fixtures', 'saves') + '/';
const files = fs.readdirSync(SAVES).filter(f => f.endsWith('.json'));
(async () => {
  const b = await L.launch();
  for (const f of files) for (const [w, h] of [[390, 844], [360, 640]]) {
    const context = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
    await L.seed(context, { [L.KEY]: fs.readFileSync(SAVES + f, 'utf8'), [L.SKEY]: JSON.stringify({ sound: false, haptics: false, speed: 4, autopilot: 'continue' }) });
    const p = await context.newPage(); const errs = L.watch(p, f);
    await p.goto(L.URL); await p.waitForTimeout(1500);
    const c0 = await L.company(p);
    const target = c0.counters.raids + (c0.raid ? 1 : 2);
    let reloads = 0, stuck = 0, last = '', t0 = Date.now(), stages = new Set(), sideways = false;
    while (Date.now() - t0 < 240_000) {
      await p.waitForTimeout(3000 + Math.floor(Math.random() * 6000));
      const away = p.locator('.v8-away-x'); if (await away.count()) await away.click({ force: true }).catch(() => {});
      const memo = p.locator('.v8u-card button.v4-primary, [aria-label*="department" i] button.v4-primary'); if (await memo.count()) await memo.first().click({ force: true }).catch(() => {});
      const c = await L.company(p);
      if (c.raid) stages.add(c.raid.stage); else if (c.lastOutcome) stages.add('outcome'); else stages.add('home');
      const sig = JSON.stringify([c.counters.raids, c.raid?.stage, c.raid?.turn, c.raid?.moves, !!c.lastOutcome]);
      if (sig === last) stuck++; else { stuck = 0; last = sig; }
      sideways = sideways || await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      const finished = c.counters.raids >= target || (!c.raid && c.lastOutcome && c.counters.raids >= target - 1 && c.lastOutcome.abandoned);
      if (c.counters.raids >= target && c.raid) break;
      if (stuck >= 6) { await p.screenshot({ path: `shots/reload-${f}-${w}-stuck.png` }); break; }
      if (Math.random() < 0.6) { await p.reload(); reloads++; await p.waitForTimeout(800); }
    }
    const c = await L.company(p);
    const where = c.raid ? `raid ${c.raid.stage}@${c.raid.turn}` : c.lastOutcome ? 'outcome' : 'home';
    console.log(f.padEnd(22), `${w}x${h}`, `raids ${c0.counters.raids}->${c.counters.raids} (target ${target})`, `reloads=${reloads}`, `stuck=${stuck >= 6}`, where, [...stages].join(','), sideways ? 'SIDEWAYS' : '', errs.filter(e => !/vibrate/.test(e)).slice(0, 3));
    await context.close();
  }
  await b.close();
})();
