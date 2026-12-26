// usage: node walk.cjs <save|none> <prefix> '<json steps>'   step: {t:"text or /regex/"} tap by role button name; {s:"css"}; {w:ms}; {shot:"name"}; {list:1}
const { chromium } = require('playwright');
const fs = require('fs');
const SAVE_KEY = 'dungeon-architect:v04:company';
const [save, prefix, stepsJson] = process.argv.slice(2);
const steps = JSON.parse(stepsJson);
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.addInitScript(() => { try { delete Navigator.prototype.vibrate; } catch {} });
  if (save !== 'none') {
    const env = JSON.parse(fs.readFileSync(`/home/user/dungeon-architect/tests/fixtures/saves/${save}.json`, 'utf8'));
    if (!process.env.AWAY) { env.company.lastActive = Date.now(); for (const d of env.company.dungeons) d.lastClaim = Date.now(); }
    await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.setItem(key, raw); } }, { key: SAVE_KEY, raw: JSON.stringify(env) });
  }
  await page.goto('http://localhost:4883/');
  await page.waitForTimeout(5000);
  let taps = 0;
  for (const st of steps) {
    try {
      if (st.t) { const name = st.t.startsWith('/') ? new RegExp(st.t.slice(1, -1), 'i') : st.t; const loc = page.getByRole(st.role || 'button', { name, exact: !st.t.startsWith('/') }).filter({ visible: true }).first(); await loc.tap({ timeout: 4000 }); taps++; await page.waitForTimeout(st.after ?? 900); }
      if (st.s) { await page.locator(st.s).filter({ visible: true }).first().tap({ timeout: 4000 }); taps++; await page.waitForTimeout(st.after ?? 900); }
      if (st.w) await page.waitForTimeout(st.w);
      if (st.scroll) { await page.evaluate(([sel, y]) => { const e = document.querySelector(sel); if (e) e.scrollTop = y; else window.scrollTo(0, y); }, st.scroll); await page.waitForTimeout(400); }
      if (st.sc !== undefined) { await page.evaluate(y => { const els=[...document.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+20 && ['auto','scroll'].includes(getComputedStyle(e).overflowY) && e.offsetParent); els.sort((a,b)=>b.clientHeight-a.clientHeight); if (els[0]) els[0].scrollTop = y; }, st.sc); await page.waitForTimeout(500); }
      if (st.dom) { const m = await page.evaluate(() => document.querySelectorAll('*').length); console.log('DOM nodes', m); }
      if (st.shot) { await page.screenshot({ path: `${prefix}-${st.shot}.png`, fullPage: !!st.full }); console.log(`[shot ${st.shot}] taps so far ${taps}`); }
      if (st.list) { const btns = await page.$$eval('button, a, [role=tab], [role=switch]', els => els.filter(e => e.offsetParent && e.getBoundingClientRect().height > 0).map(e => (e.getAttribute('aria-label') || e.innerText).trim().replace(/\s+/g,' ').slice(0,70))); console.log('BTN', JSON.stringify(btns)); }
      if (st.text) { const t = await page.evaluate(s => (document.querySelector(s) || document.body).innerText, st.text); console.log('TEXT', t.replace(/\n+/g, ' | ').slice(0, st.n || 2500)); }
    } catch (e) { console.log('FAIL step', JSON.stringify(st), e.message.split('\n')[0]); }
  }
  console.log('TOTAL TAPS', taps);
  await b.close();
})();
