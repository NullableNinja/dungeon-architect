// Dump the visible buttons of each tab (and the Dungeons staffing tray) for selector discovery.
//   node discover.cjs <save> [390x844]
const V = require('./lib.cjs');
const name = process.argv[2] || '8h.json'; const [w, h] = (process.argv[3] || '390x844').split('x').map(Number);
(async () => {
  const b = await V.launch();
  const { p, errs } = await V.open(b, { w, h, save: name === 'NEW' ? null : V.save(name) });
  await V.closeAway(p); await V.skipTips(p);
  for (const room of ['Dungeons', 'Crew', 'HQ']) {
    await V.bar(p, room).tap().catch(e => console.log('bar', room, e.message.split('\n')[0])); await p.waitForTimeout(900); await V.skipTips(p);
    console.log('== ' + room, JSON.stringify(await V.state(p))); console.log((await V.dump(p, 'main')).join('\n'));
    await p.screenshot({ path: `${V.OUT}/disc-${name}-${w}-${room}.png` });
  }
  console.log('errors', errs);
  await b.close();
})();
