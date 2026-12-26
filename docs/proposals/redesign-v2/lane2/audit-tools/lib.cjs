const { chromium } = require('playwright');
const fs = require('fs');
const SAVES = '/home/user/dungeon-architect/tests/fixtures/saves/';
const OUT = '/home/user/dungeon-architect/docs/proposals/redesign-v2/lane2/before/';
fs.mkdirSync(OUT, { recursive: true });
async function open(save, { dsf = 1 } = {}) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: dsf, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  page.on('pageerror', e => console.log('PAGEERR', e.message));
  if (save) {
    const raw = fs.readFileSync(save.startsWith('/') ? save : SAVES + save + '.json', 'utf8');
    await page.addInitScript(({ raw }) => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', '1'); localStorage.setItem('dungeon-architect:v04:company', raw); } }, { raw });
  }
  await page.goto('http://localhost:4882/');
  await page.getByRole('navigation', { name: 'Main' }).waitFor({ timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(2500);
  return { browser, page };
}
async function closeAway(page) {
  for (let i = 0; i < 4; i++) {
    const d = page.getByRole('dialog').first();
    if (!(await d.isVisible().catch(() => false))) break;
    const c = d.getByRole('button', { name: /collect all/i });
    if (await c.isVisible().catch(() => false)) { await c.tap().catch(()=>{}); await page.waitForTimeout(1500); }
    const x = page.getByRole('dialog').first().getByRole('button', { name: /^(close|got it|skip|later|not now)/i }).first();
    if (await x.isVisible().catch(() => false)) await x.tap().catch(()=>{}); else await page.keyboard.press('Escape');
    await page.waitForTimeout(600);
  }
  const skip = page.getByRole('button', { name: 'Skip tip' });
  for (let i = 0; i < 3 && await skip.first().isVisible().catch(() => false); i++) await skip.first().tap().catch(() => {});
}
async function shot(page, name) { await page.waitForTimeout(500); await page.screenshot({ path: OUT + name + '.png' }); console.log('shot', name); }
async function buttons(page) {
  return page.evaluate(() => [...document.querySelectorAll('button,[role=button],a,summary')].filter(b => b.checkVisibility() && b.getBoundingClientRect().width>0 && b.getBoundingClientRect().top < innerHeight && b.getBoundingClientRect().bottom>0).map(b => (b.getAttribute('aria-label') || b.innerText).replace(/\s+/g,' ').trim().slice(0,70)));
}
async function text(page) { return page.evaluate(() => document.body.innerText.replace(/\n+/g,' | ').slice(0, 3000)); }
module.exports = { open, closeAway, shot, buttons, text, OUT };
