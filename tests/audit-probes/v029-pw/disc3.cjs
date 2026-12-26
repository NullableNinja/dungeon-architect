// Discovery: the raid screen's controls and HUD text on a mid-raid save.
const V = require('./lib.cjs');
const name = process.argv[2] || 'raid-roll.json'; const [w, h] = (process.argv[3] || '390x844').split('x').map(Number);
(async () => {
  const b = await V.launch();
  const { p, errs } = await V.open(b, { w, h, save: V.save(name) });
  await V.closeAway(p); await V.skipTips(p);
  console.log((await V.dump(p)).join('\n'));
  console.log(await p.evaluate(() => [...document.querySelectorAll('[class*=hp],[class*=Hp],[data-hp],[class*=party],[class*=hud]')].filter(e => e.checkVisibility()).slice(0, 25).map(e => e.className.toString().slice(0, 40) + ' :: ' + (e.getAttribute('aria-label') || e.textContent).trim().replace(/\s+/g, ' ').slice(0, 80)).join('\n')));
  await p.screenshot({ path: `${V.OUT}/disc3-${name}-${w}.png` });
  const c = await V.company(p); console.log('raid', c.raid.stage, 'heroes', JSON.stringify(c.raid.heroes?.map(x => [x.name, x.hp, x.maxHp]) ?? Object.keys(c.raid)));
  console.log('errors', errs);
  await b.close();
})();
