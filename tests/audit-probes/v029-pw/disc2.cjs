// Discovery: the Dungeons board after "Back to the dungeon", its staffing tray, and the Projects chip.
const V = require('./lib.cjs');
const name = process.argv[2] || '8h.json'; const [w, h] = (process.argv[3] || '390x844').split('x').map(Number);
(async () => {
  const b = await V.launch();
  const { p, errs } = await V.open(b, { w, h, save: V.save(name) });
  await V.closeAway(p); await V.skipTips(p);
  await V.bar(p, 'Dungeons').tap(); await p.waitForTimeout(800);
  const back = p.getByRole('button', { name: /^back to the dungeon/i }); if (await back.isVisible().catch(() => false)) { await back.tap(); await p.waitForTimeout(800); }
  await V.skipTips(p);
  console.log('== board'); console.log((await V.dump(p, 'main')).join('\n'));
  await p.screenshot({ path: `${V.OUT}/disc2-${name}-${w}-board.png` });
  const br = p.locator('button').filter({ hasText: /break room/i }).first();
  console.log('break room pill visible', await br.isVisible().catch(() => false));
  if (await br.isVisible().catch(() => false)) { await br.tap(); await p.waitForTimeout(800); console.log('== tray'); console.log((await V.dump(p, 'main')).join('\n')); await p.screenshot({ path: `${V.OUT}/disc2-${name}-${w}-tray.png` }); }
  console.log('errors', errs, JSON.stringify(await V.state(p)));
  await b.close();
})();
