// usage: node run.cjs save prefix  < steps.txt ; steps: "tap <role> <regex>" | "shot name" | "dump" | "wait ms" | "esc" | "tapsel css" | "scroll css px"
const L = require('./lib.cjs'); const fs = require('fs');
(async () => {
  const [save] = process.argv.slice(2);
  const steps = fs.readFileSync(0, 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
  const { browser, page } = await L.open(save === 'none' ? null : save);
  await L.closeAway(page);
  for (const s of steps) {
    const [cmd, ...rest] = s.split(' '); const arg = rest.join(' ');
    try {
      if (cmd === 'nav') { await page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: new RegExp('^' + arg, 'i') }).tap(); await page.waitForTimeout(1200); await L.closeAway(page); }
      else if (cmd === 'tap') { const [role, ...re] = rest; await page.getByRole(role, { name: new RegExp(re.join(' '), 'i') }).first().tap({ timeout: 6000 }); await page.waitForTimeout(900); }
      else if (cmd === 'tapsel') { await page.locator(arg).first().tap({ timeout: 6000 }); await page.waitForTimeout(900); }
      else if (cmd === 'shot') await L.shot(page, arg);
      else if (cmd === 'full') { await page.screenshot({ path: L.OUT + arg + '.png', fullPage: true }); }
      else if (cmd === 'dump') { console.log('BTN', JSON.stringify(await L.buttons(page))); }
      else if (cmd === 'text') { console.log('TXT', await L.text(page)); }
      else if (cmd === 'dialog') { console.log('DLG', await page.evaluate(() => [...document.querySelectorAll('[role=dialog],[role=menu]')].filter(d=>d.checkVisibility()).map(d => d.innerText.replace(/\n+/g,' | ').slice(0,2500)).join(' ### '))); }
      else if (cmd === 'wait') await page.waitForTimeout(+arg);
      else if (cmd === 'esc') { await page.keyboard.press('Escape'); await page.waitForTimeout(600); }
      else if (cmd === 'scroll') { const [sel, px] = [rest.slice(0,-1).join(' '), +rest.at(-1)]; await page.evaluate(([sel,px]) => { const e = document.querySelector(sel); (e||document.scrollingElement).scrollBy(0, px); }, [sel, px]); await page.waitForTimeout(500); }
      else if (cmd === 'eval') console.log('EV', JSON.stringify(await page.evaluate(arg)));
      console.log('ok', s);
    } catch (e) { console.log('FAIL', s, e.message.split('\n')[0]); }
  }
  await browser.close();
})();
