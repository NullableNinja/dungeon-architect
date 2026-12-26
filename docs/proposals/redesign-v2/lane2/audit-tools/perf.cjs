const L = require('./lib.cjs');
(async () => {
  const save = process.argv[2] || '20h';
  const { browser, page } = await L.open(save); page.setDefaultTimeout(8000);
  await L.closeAway(page);
  const cdp = await page.context().newCDPSession(page);
  await page.evaluate(() => { window.__lt = []; new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push(e.duration))).observe({ type: 'longtask', buffered: false }); });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const measure = async (label, fn) => {
    await page.evaluate(() => { window.__lt = []; });
    const t0 = Date.now(); try { await fn(); } catch (e) { console.log('FAIL', label, e.message.split('\n')[0]); } await page.waitForTimeout(2500);
    const r = await page.evaluate(() => ({ nodes: document.getElementsByTagName('*').length, max: Math.round(Math.max(0, ...window.__lt)), total: Math.round(window.__lt.reduce((a, b) => a + b, 0)), n: window.__lt.length, imgs: document.images.length }));
    console.log(JSON.stringify({ label, ...r }));
  };
  const nav = n => page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: new RegExp('^' + n, 'i') }).tap();
  await measure('crew-open', () => nav('Crew')); await L.closeAway(page);
  await measure('sort-level', async () => { await page.locator('[data-crew-sort]').tap(); await page.waitForTimeout(400); await page.locator('[data-opt="level"]').tap(); });
  await measure('file-open', () => page.locator('[data-monster-tile]').first().tap());
  await measure('file-next', () => page.getByRole('button', { name: 'Next monster' }).tap());
  await page.keyboard.press('Escape'); await page.waitForTimeout(800);
  await measure('select-mode', () => page.getByRole('button', { name: /^Select$/ }).tap());
  await page.getByRole('button', { name: /^Done$/ }).tap().catch(()=>{});
  await measure('staffing-plan', async () => { await page.locator('[data-crew-actions]').tap(); await page.waitForTimeout(300); await page.getByRole('menuitem', { name: /Staffing plan/ }).tap(); });
  await measure('arrange-posts', () => page.locator('[data-arrange-open]').tap());
  await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await page.waitForTimeout(800);
  await measure('tavern-open', () => page.getByRole('button', { name: /^Hire/ }).first().tap());
  await measure('tavern-max', () => page.getByRole('button', { name: /^Max$/ }).tap());
  await browser.close();
})();
