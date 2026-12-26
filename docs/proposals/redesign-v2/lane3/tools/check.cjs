// node tools/check.cjs <room> [state ...]: opens lane3/<room>/index.html from file://, prints the kit's live checks per state, saves shots.
const { chromium } = require('playwright');
const path = require('path');
const room = process.argv[2]; const want = process.argv.slice(3);
(async () => {
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 900, height: 900 } });
  const errs = []; page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  const url = 'file://' + path.resolve(__dirname, '..', room, 'index.html');
  await page.goto(url); await page.waitForTimeout(600);
  const states = want.length ? want : await page.$$eval('.kp-states button', (bs) => bs.map((x) => x.dataset.s));
  for (const s of states) {
    await page.click(`.kp-states button[data-s="${s}"]`); await page.waitForTimeout(900);
    const rows = await page.$$eval('#kp-checks tr', (trs) => trs.map((tr) => [...tr.children].map((td) => td.textContent.trim()).join(' | ')));
    console.log(`== ${room} #${s}`); rows.slice(1).forEach((r) => { if (!/\| pass$/.test(r) || /DOM|Images/.test(r)) console.log('   ', r); });
    const el = await page.$('.kp-screen'); await el.screenshot({ path: `/tmp/claude-0/s/901866577642/scratchpad/proto-${room}-${s}.png` });
  }
  if (errs.length) console.log('ERRORS', errs);
  await b.close();
})();
