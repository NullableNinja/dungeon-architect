// Repro hunt: the Dungeons board switched to a Basement with no Projects chip after a Takeover was filed (20h save).
// Logs the division, dungeon count and posted monsters after every step; file with ONE tap (TAPS=3 for a burst).
const V = require('./lib.cjs');
const name = process.argv[2] || '20h.json'; const [w, h] = (process.argv[3] || '390x844').split('x').map(Number); const TAPS = +(process.env.TAPS || 1);
(async () => {
  const b = await V.launch();
  const { p, errs } = await V.open(b, { w, h, save: V.save(name) });
  const div = async tag => { const c = await V.company(p); const posted = c.dungeons.reduce((t, d) => t + [...Object.values(d.bosses), ...Object.values(d.rooms)].flat().length, 0); const head = (await p.locator('.df-head').textContent({ timeout: 800 }).catch(() => '')).replace(/\s+/g, ' ').slice(0, 60); console.log(`[${tag}] division=${c.division ?? 'hq'} dungeons=${c.dungeons.length} parked=${JSON.stringify(Object.fromEntries(Object.entries(c.divisions ?? {}).map(([k, v]) => [k, v?.length])))} posted=${posted} raid=${c.raid?.stage ?? '-'} head="${head}" dialogs=${JSON.stringify((await V.state(p)).dialogs)}`); };
  await div('loaded');
  await V.closeAway(p); await div('after away'); await V.skipTips(p);
  await V.bar(p, 'Dungeons').tap(); await p.waitForTimeout(700); await div('dungeons tab');
  const back = p.getByRole('button', { name: /^back to the dungeon/i }); if (await back.isVisible().catch(() => false)) { await back.tap(); await p.waitForTimeout(700); await div('back to the dungeon'); }
  await V.skipTips(p); await div('tips');
  await p.locator('[data-projects-chip]').tap(); await p.waitForTimeout(700);
  await p.locator('[data-start-takeover]').tap(); await p.waitForTimeout(1000); await div('sent');
  await p.locator('[data-finish-takeover]').tap(); await p.waitForTimeout(1500); await div('finished');
  await V.burst(p, p.locator('[data-file-takeover]'), TAPS); await p.waitForTimeout(1500); await div('filed');
  await p.screenshot({ path: `${V.OUT}/takeover-div-${name}-${w}-${TAPS}.png` });
  console.log('errors', errs);
  await b.close();
})();
