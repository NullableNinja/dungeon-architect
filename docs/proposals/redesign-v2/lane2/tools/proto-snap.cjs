// node snap.cjs <room> <state> [out] [steps...]  steps: "click:<css>" "wait:ms"
const { chromium } = require('playwright');
(async () => {
  const [room, state, out, ...steps] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1000, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`file://${require("path").resolve(__dirname, "..")}/${room}#${state}`);
  await p.waitForTimeout(900);
  for (const s of steps) { const [k, v] = [s.slice(0, s.indexOf(':')), s.slice(s.indexOf(':') + 1)]; try { if (k === 'click') await p.locator('[data-screen] ' + v).first().click({ timeout: 3000 }); if (k === 'wait') await p.waitForTimeout(+v); if (k === 'before') await p.keyboard.press('b'); } catch (e) { errs.push('STEP ' + s + ' ' + e.message.split('\n')[0]); } await p.waitForTimeout(450); }
  await p.waitForTimeout(500);
  const scr = p.locator('[data-screen]');
  await scr.screenshot({ path: out || `./${room.split('/')[0]}-${state}.png` });
  console.log(await p.evaluate(() => [...document.querySelectorAll('#kp-checks tr')].map(r => r.innerText.replace(/\s+/g, ' ')).join('\n')));
  if (errs.length) console.log('ERRORS', errs.join('\n'));
  await b.close();
})();
