const fs = require('fs'); const L = require('./lib.cjs');
const SAVES = require('path').join(__dirname, '..', '..', 'fixtures', 'saves') + '/';
const H = 3600_000, D = 24 * H;
(async () => {
  const b = await L.launch();
  const context = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  // Re-stamp the 8 h save as if collected just now (so the clock moves are relative to a realistic lastClaim).
  const T0 = Date.UTC(2026, 11, 24, 12, 0, 0);
  const env = JSON.parse(fs.readFileSync(SAVES + '8h.json', 'utf8'));
  for (const d of env.company.dungeons) d.lastClaim = T0;
  env.company.daily = null;
  await L.seed(context, { [L.KEY]: JSON.stringify(env), [L.SKEY]: JSON.stringify({ sound: false, haptics: false, speed: 4, autopilot: 'off' }) });
  const p = await context.newPage(); const errs = L.watch(p);
  await p.clock.install({ time: T0 + 60_000 });
  await p.goto(L.URL); await p.waitForTimeout(1500);
  const state = async label => { const c = await L.company(p); const away = await p.locator('.v8-away').count(); const meta = away ? (await p.locator('.v8-away').innerText()).replace(/\s+/g, ' ').slice(0, 160) : ''; console.log(label.padEnd(28), `gold=${c.gold} gems=${c.gems} daily=${c.daily?.date} claimed=${JSON.stringify(c.daily?.claimed)} debt=${c.dungeons.map(d => Math.round((d.clockDebtMs ?? 0) / H)).join(',')} lastClaim-T0(h)=${c.dungeons.map(d => Math.round((d.lastClaim - T0) / H)).join(',')} away=${away} ${meta}`); return c; };
  const collect = async () => { const x = p.locator('.v8-away-collect'); if (await x.count()) { await x.click({ force: true }); await p.waitForTimeout(1500); } const close = p.locator('.v8-away-x'); if (await close.count()) await close.click({ force: true }); await p.waitForTimeout(300); };
  await state('start');
  // forward 13 h while the app stays open (no visibility change): does anything notice?
  await p.clock.fastForward(13 * H); await p.waitForTimeout(800); await state('+13h open (no resume)');
  await p.reload(); await p.waitForTimeout(1500); await state('+13h reload'); await collect(); await state('+13h collected');
  // clock goes back 3 days
  await p.clock.setSystemTime(T0 - 3 * D); await p.reload(); await p.waitForTimeout(1500); await state('-3d reload'); await collect(); await state('-3d collected');
  await p.clock.setSystemTime(T0 - 3 * D + 10 * H); await p.reload(); await p.waitForTimeout(1500); await state('-3d+10h reload');
  // forward 400 days then back to normal
  await p.clock.setSystemTime(T0 + 400 * D); await p.reload(); await p.waitForTimeout(1500); await state('+400d reload'); await collect(); await state('+400d collected');
  await p.clock.setSystemTime(T0 + 2 * D); await p.reload(); await p.waitForTimeout(1500); await state('back to +2d reload');
  await p.clock.setSystemTime(T0 + 3 * D); await p.reload(); await p.waitForTimeout(1500); await state('+3d reload');
  await p.screenshot({ path: 'shots/clock-end.png' });
  console.log('errors', errs.filter(e => !/vibrate/.test(e)));
  await b.close();
})();
