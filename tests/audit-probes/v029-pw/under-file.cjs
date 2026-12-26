// What lies under the Takeover's "File the report" button once the overlay closes (20h save, D13 board)?
const V = require('./lib.cjs');
const name = process.argv[2] || '20h.json'; const [w, h] = (process.argv[3] || '390x844').split('x').map(Number);
(async () => {
  const b = await V.launch();
  const { p, errs } = await V.open(b, { w, h, save: V.save(name) });
  await V.closeAway(p); await V.skipTips(p);
  await V.bar(p, 'Dungeons').tap(); await p.waitForTimeout(700);
  const back = p.getByRole('button', { name: /^back to the dungeon/i }); if (await back.isVisible().catch(() => false)) { await back.tap(); await p.waitForTimeout(700); }
  await V.skipTips(p);
  const under0 = async (x, y) => p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); const btn = e && e.closest('button,a,[role=button]'); return btn ? (btn.getAttribute('aria-label') || btn.textContent).trim().replace(/\s+/g, ' ').slice(0, 90) + ' {' + Object.keys(btn.dataset).join(',') + '} .' + btn.className : (e ? e.tagName + '.' + e.className : null); }, [x, y]);
  await p.locator('[data-projects-chip]').tap(); await p.waitForTimeout(700);
  await p.locator('[data-start-takeover]').tap(); await p.waitForTimeout(1000);
  await p.locator('[data-finish-takeover]').tap(); await p.waitForTimeout(1500);
  const box = await p.locator('[data-file-takeover]').boundingBox(); const x = box.x + box.width / 2, y = box.y + box.height / 2;
  console.log('file button centre', Math.round(x), Math.round(y));
  await p.keyboard.press('Escape'); await p.waitForTimeout(700);
  console.log('dialogs after Escape', JSON.stringify((await V.state(p)).dialogs));
  console.log('under it on the board:', await under0(x, y));
  await p.screenshot({ path: `${V.OUT}/under-file-${name}-${w}.png` });
  console.log('errors', errs);
  await b.close();
})();
