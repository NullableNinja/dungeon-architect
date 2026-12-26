const L = require('./lib.cjs');
const fs = require('fs');
// steps: array of selectors (css or {role,name}) tapped in order from the app's Home (Town)
const ROOMS = {
  hq:        [['tab', 'HQ']],
  company:   [['tab', 'HQ'], ['[data-hq="company"]']],
  branches:  [['tab', 'HQ'], ['[data-hq="branches"]']],
  directors: [['tab', 'HQ'], ['[data-hq="directors"]']],
  strategy:  [['tab', 'HQ'], ['[data-hq="strategy_board"]']],
  casefiles: [['tab', 'HQ'], ['[data-hq="case_files"]']],
  buyout:    [['tab', 'HQ'], ['[data-hq="buyout"]']],
  briefing:  [['tab', 'HQ'], ['[data-hq="briefing"]']],
  remodel:   [['tab', 'Dungeons'], ['[data-remodel-open]']],
};
async function tapStep(page, s) {
  let loc;
  if (s[0] === 'tab') loc = page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: new RegExp('^' + s[1]) });
  else if (s[0] === 'text') loc = page.locator('button').filter({ hasText: s[1] }).last();
  else loc = page.locator(s[0]).first();
  if (s[0] === '[data-remodel-open]' && !await loc.isVisible().catch(() => false)) { const f = page.locator('.v1p-desk-toggle[aria-expanded="false"]'); if (await f.isVisible().catch(() => false)) { await f.tap(); page.taps++; } }
  await loc.scrollIntoViewIfNeeded({ timeout: 3000 }).catch(() => {});
  await loc.tap({ timeout: 5000 }); page.taps++;
}
(async () => {
  const saves = process.argv[2].split(','); const rooms = process.argv[3].split(',');
  const out = fs.existsSync('metrics.json') ? JSON.parse(fs.readFileSync('metrics.json')) : {};
  for (const save of saves) for (const room of rooms) {
    const { browser, page } = await L.open(save === 'none' ? null : save);
    try {
      await L.clean(page);
      const cdp = await page.context().newCDPSession(page);
      const steps = ROOMS[room];
      for (let i = 0; i < steps.length; i++) {
        const last = i === steps.length - 1;
        if (last) {
          await page.evaluate(() => { window.__lt = []; new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push(e.duration))).observe({ type: 'longtask' }); });
          await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
        }
        await tapStep(page, steps[i]);
        await page.waitForTimeout(last ? 2500 : 1200);
        if (last) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
        await L.clean(page, /^(got it|skip tip)$/i);
      }
      const lt = await page.evaluate(() => window.__lt || []);
      const nodes = await page.evaluate(() => document.querySelectorAll('*').length);
      const name = `${save}-${room}`;
      const sc = await L.scrollShots(page, name);
      out[name] = { taps: page.taps, nodes, longest: Math.round(Math.max(0, ...lt)), longTasks: lt.length, scrollH: sc.sh, viewH: sc.ch, pages: sc.pages, text: (await L.text(page)).slice(0, 4000), buttons: await L.buttons(page) };
      console.log(name, JSON.stringify({ taps: page.taps, nodes, longest: out[name].longest, pages: sc.pages }));
    } catch (e) { console.log(save, room, 'FAIL', e.message.split('\n')[0]); await L.shot(page, `${save}-${room}-FAIL`); }
    await browser.close();
  }
  fs.writeFileSync('metrics.json', JSON.stringify(out, null, 1));
})();
