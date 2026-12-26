// Lane 4 audit helper. Screenshots are written as PNG, then converted to WebP (quality 78) for the repo.
const { chromium } = require('playwright');
const fs = require('fs');
const ROOT = '/home/user/dungeon-architect';
const OUT = ROOT + '/docs/proposals/redesign-v2/lane4/shots/before';
const KEY = 'dungeon-architect:v04:company';
async function open(saveName, opts = {}) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.addInitScript(() => { delete Navigator.prototype.vibrate; });
  if (saveName) {
    const env = JSON.parse(fs.readFileSync(`${ROOT}/tests/fixtures/saves/${saveName}.json`, 'utf8'));
    env.company.lastActive = Date.now(); for (const d of env.company.dungeons) d.lastClaim = Date.now();
    env.company.lastOutcome = null;
    if (opts.mut) opts.mut(env.company);
    await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.setItem(key, raw); } }, { key: KEY, raw: JSON.stringify(env) });
  }
  page.taps = 0;
  await page.goto('http://localhost:4884/');
  await page.getByRole('navigation', { name: 'Main' }).waitFor({ timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(1500);
  return { browser, page };
}
async function clean(page, re = /^(got it|skip tip|close|not now|later)$/i) {
  for (let i = 0; i < 8; i++) {
    const b = page.getByRole('button', { name: re }).first();
    if (await b.isVisible().catch(() => false)) { await b.tap().catch(() => {}); await page.waitForTimeout(400); } else break;
  }
}
async function shot(page, name, full) { await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: !!full }); }
async function buttons(page) { return page.evaluate(() => [...document.querySelectorAll('button,[role=button],a')].filter(b => { const r = b.getBoundingClientRect(); return r.width && r.height; }).map(b => (b.getAttribute('aria-label') || b.innerText).replace(/\s+/g, ' ').slice(0, 80))); }
async function text(page) { return page.evaluate(() => document.body.innerText.replace(/\n+/g, ' | ').slice(0, 3000)); }
module.exports = { open, clean, shot, buttons, text, OUT };
// stitch shots of the deepest visible scroller (prefer an open dialog)
async function scrollShots(page, name) {
  const info = await page.evaluate(() => {
    const els = [...document.querySelectorAll('*')].filter(e => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return /(auto|scroll)/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 20 && r.width > 200 && r.height > 150; });
    const dlg = els.filter(e => e.closest('[role=dialog]'));
    const pick = (dlg.length ? dlg : els).sort((a, b) => b.getBoundingClientRect().width * b.clientHeight - a.getBoundingClientRect().width * a.clientHeight)[0];
    if (!pick) return null;
    pick.setAttribute('data-audit-scroll', '1');
    return { sh: pick.scrollHeight, ch: pick.clientHeight };
  });
  const { PNG } = {};
  if (!info) { await shot(page, name); return { sh: 844, ch: 844, pages: 1 }; }
  const n = Math.min(8, Math.ceil(info.sh / info.ch));
  for (let i = 0; i < n; i++) {
    await page.evaluate(y => { document.querySelector('[data-audit-scroll]').scrollTop = y; }, i * info.ch);
    await page.waitForTimeout(350);
    await shot(page, n > 1 ? `${name}-p${i + 1}` : name);
  }
  await page.evaluate(() => { const e = document.querySelector('[data-audit-scroll]'); e.scrollTop = 0; e.removeAttribute('data-audit-scroll'); });
  return { ...info, pages: n };
}
module.exports.scrollShots = scrollShots;
