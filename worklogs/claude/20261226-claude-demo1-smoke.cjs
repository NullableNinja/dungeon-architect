const { chromium } = require('playwright');
const fs = require('fs');
const SHOTS = '/tmp/claude-0/s/515782514901/scratchpad/shots';
fs.mkdirSync(SHOTS, { recursive: true });
const save = fs.readFileSync('/home/user/dungeon-architect/tests/fixtures/saves/20h.json', 'utf8');
const ENTRIES = ['Store', 'Bestiary', 'Endless Dungeon', 'Live events', 'Season pass'];
(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const results = [];
  for (const kind of ['fresh', '20h']) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    const errs = [], cons = [];
    page.on('pageerror', e => errs.push(e.message));
    page.on('console', m => { if (m.type() === 'error') cons.push(m.text()); });
    if (kind === '20h') await page.addInitScript(s => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('dungeon-architect:v04:company', s); } }, save);
    await page.goto('http://localhost:4173/');
    await page.waitForTimeout(4000);
    await page.screenshot({ path: `${SHOTS}/${kind}-load.png` });
    if (kind === 'fresh') { await page.getByText(/skip the tour/i).click({ timeout: 8000 }); await page.getByRole('button', { name: /^skip tour$/i }).click({ timeout: 8000 }); await page.waitForTimeout(2500); await page.screenshot({ path: `${SHOTS}/fresh-after-skip.png` }); }
    const r = { kind, entries: {} };
    const fab = page.locator('.pv-fab');
    r.fab = await fab.textContent({ timeout: 5000 }).catch(e => 'MISSING ' + e.message.split('\n')[0]);
    for (const label of ENTRIES) {
      try {
        if (await fab.isVisible()) await fab.click({ timeout: 5000 });
        const sheet = page.getByRole('dialog', { name: 'New in preview' });
        await sheet.waitFor({ timeout: 5000 });
        await sheet.locator('.pv-row', { hasText: label }).first().click({ timeout: 5000 });
        await page.locator('.pv-screen').waitFor({ timeout: 5000 });
        await page.waitForTimeout(1000);
        await page.screenshot({ path: `${SHOTS}/${kind}-${label.replace(/ /g, '_')}.png` });
        const own = page.locator('.pv-body').getByRole('button', { name: /back/i }).first();
        const hubBack = page.locator('.pv-screen .pv-back');
        if (await own.isVisible().catch(() => false) && !(await hubBack.isVisible().catch(() => false) && await hubBack.evaluate(el => { const r = el.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === el; }))) await own.click({ timeout: 5000 });
        else await hubBack.click({ timeout: 5000 });
        await sheet.locator('.pv-list').waitFor({ timeout: 5000 });
        await sheet.getByRole('button', { name: 'Close' }).click({ timeout: 5000 });
        await sheet.waitFor({ state: 'hidden', timeout: 5000 });
        r.entries[label] = 'ok';
      } catch (e) {
        r.entries[label] = 'FAIL ' + e.message.split('\n')[0];
        await page.screenshot({ path: `${SHOTS}/${kind}-${label.replace(/ /g, '_')}-FAIL.png` });
        await page.keyboard.press('Escape').catch(() => {});
      }
    }
    r.pageErrors = errs; r.consoleErrors = cons;
    results.push(r);
    await ctx.close();
  }
  console.log(JSON.stringify(results, null, 2));
  await browser.close();
})();
