const fs = require('fs'); const L = require('./lib.cjs');
(async () => {
  const b = await L.launch();
  const context = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await L.seed(context, { [L.KEY]: fs.readFileSync(process.argv[2], 'utf8'), [L.SKEY]: JSON.stringify({ sound: false, haptics: false, speed: 4, autopilot: 'continue' }) });
  const p = await context.newPage(); await p.goto(L.URL); await p.waitForTimeout(2500);
  const txt = (await p.locator('.v5-outcome').innerText().catch(() => '')).replace(/\s+/g, ' ');
  console.log('countdown:', /next raid in/i.test(txt), '| paused note:', /raids lost in a row/.test(txt));
  await b.close();
})();
