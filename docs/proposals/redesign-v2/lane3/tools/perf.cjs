const { chromium } = require('playwright');
const fs = require('fs');
const SAVE_KEY = 'dungeon-architect:v04:company';
(async () => {
  const out = {};
  for (let run = 0; run < 3; run++) {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.addInitScript(() => { window.__lt = []; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true }); });
  const env = JSON.parse(fs.readFileSync('/home/user/dungeon-architect/tests/fixtures/saves/20h.json', 'utf8'));
  env.company.lastActive = Date.now(); for (const d of env.company.dungeons) d.lastClaim = Date.now();
  await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.setItem(key, raw); } }, { key: SAVE_KEY, raw: JSON.stringify(env) });
  await page.goto('http://localhost:4883/'); await page.waitForTimeout(5000);
  const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const measure = async (label, fn) => {
    const t0 = await page.evaluate(() => performance.now());
    await fn(); await page.waitForTimeout(1500);
    const r = await page.evaluate(t0 => ({ lt: Math.max(0, ...window.__lt.filter(x => x[0] >= t0).map(x => x[1])), dom: document.querySelectorAll('*').length }), t0);
    (out[label] = out[label] || []).push(r);
  };
  const tap = async (name, role = 'button', exact = false) => page.getByRole(role, { name, exact }).filter({ visible: true }).first().tap({ timeout: 8000 }).catch(e => console.log('miss', name));
  await measure('wallet', async () => { await page.locator('.ds-coin').first().tap(); });
  await tap('Close', 'button', true); await page.waitForTimeout(800);
  await measure('hq', async () => tap(/^HQ/));
  await tap(/^Town/); await page.waitForTimeout(800); await tap(/^Main Street/); await page.waitForTimeout(800); await tap(/^Forge \d/); await page.waitForTimeout(800);
  await measure('gear-open (forge)', async () => tap(/^Go in/));
  await tap('Got it', 'button', true); await page.waitForTimeout(500);
  await measure('inventory tab', async () => tap('Inventory', 'tab', true));
  await measure('forge tab', async () => tap('Forge', 'tab', true));
  await measure('optimise', async () => tap(/^Optimise and upgrade/));
  await measure('treasury tab', async () => tap('Treasury', 'tab', true));
  await tap('Inventory', 'tab', true); await page.waitForTimeout(800);
  await measure('auto-equip', async () => tap(/^Auto-equip best gear/));
  await b.close();
  }
  for (const [k, v] of Object.entries(out)) { const lts = v.map(x => Math.round(x.lt)).sort((a,b)=>a-b); console.log(k.padEnd(20), 'longest task ms (3 runs):', lts.join('/'), ' median', lts[1], ' DOM', v[0].dom); }
})();
