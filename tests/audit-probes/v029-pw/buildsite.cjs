// The build site: does "Sign off on this job" move the raid on? (raid-build save, or a save stopped at a build)
const V = require('./lib.cjs');
const name = process.argv[2] || 'raid-build.json'; const [w, h] = (process.argv[3] || '390x844').split('x').map(Number);
(async () => {
  const b = await V.launch();
  const { p, errs } = await V.open(b, { w, h, save: V.save(name) });
  await V.closeAway(p); await V.skipTips(p);
  let c = await V.company(p); console.log('stage', c.raid?.stage, 'turn', c.raid?.turn, 'build', JSON.stringify(c.raid?.build ?? c.raid?.pending ?? null).slice(0, 200));
  const so = p.getByRole('button', { name: /^sign off/i });
  console.log('signoff visible', await so.isVisible().catch(() => false), 'enabled', await so.isEnabled().catch(() => false), await so.evaluate(el => { const r = el.getBoundingClientRect(); const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { r: [r.x, r.y, r.width, r.height].map(Math.round), top: t && (t.tagName + '.' + t.className), inside: el.contains(t), ih: innerHeight }; }).catch(e => e.message));
  await so.tap({ timeout: 4000 }).catch(e => console.log('tap err', e.message.split('\n').slice(0, 6).join(' / ')));
  await p.waitForTimeout(1500);
  c = await V.company(p); console.log('after: stage', c.raid?.stage, 'turn', c.raid?.turn);
  // choose an option first then sign off
  const opts = await p.locator('main button, [role=dialog] button').evaluateAll(es => es.filter(e => e.checkVisibility()).map(e => e.textContent.trim().slice(0, 40)));
  console.log('buttons', opts.slice(-12).join(' | '));
  await p.screenshot({ path: `${V.OUT}/buildsite-${name}-${w}.png` });
  console.log('errors', errs);
  await b.close();
})();
