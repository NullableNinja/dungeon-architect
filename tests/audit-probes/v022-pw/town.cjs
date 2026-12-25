// The Town under stress: 60 fast swipes both ways (some flicks, some long drags ending off screen), taps on random
// buildings mid-glide, double taps on Go in, rotate mid-swipe; then each building through its own door.
const V = require('./lib.cjs');
const [w, h] = (process.argv[2] || '390x844').split('x').map(Number); const name = process.argv[3] || '20h.json';
let seed = 3; const rnd = k => { seed = (seed * 16807) % 2147483647; return Math.floor((seed / 2147483647) * k); };
(async () => {
  const b = await V.launch();
  const { context, p, errs } = await V.open(b, { w, h, save: name === 'NEW' ? null : V.save(name) });
  await V.closeAway(p); await V.skipTips(p);
  await V.bar(p, 'Town').tap().catch(() => {}); await p.waitForTimeout(600);
  const log = []; const sx = () => p.locator('.tw-street').evaluate(el => new DOMMatrix(getComputedStyle(el).transform).m41).catch(() => NaN);
  const xs = [];
  for (let i = 0; i < 60; i++) {
    const box = await p.locator('.tw-view').count() ? await p.locator('.tw-view').boundingBox({ timeout: 2000 }).catch(() => null) : null; if (!box) { { const st = await V.state(p); log.push(`#${i} no .tw-view (title ${st.title} dialogs ${st.dialogs})`); if (log.length < 3) await p.screenshot({ path: `${V.OUT}/town-noview-${i}.png` }); if (log.filter(l => l.includes('no .tw-view')).length > 3) break; } await V.bar(p, 'Town').tap({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(400); continue; }
    const y = box.y + box.height * 0.6; const dir = rnd(2) ? 1 : -1; const len = 0.2 + rnd(9) / 10;
    const x0 = box.x + box.width * (dir > 0 ? 0.85 : 0.15);
    await p.mouse.move(x0, y); await p.mouse.down();
    const steps = 2 + rnd(8);
    for (let s = 1; s <= steps; s++) await p.mouse.move(x0 - dir * box.width * len * s / steps, y + (rnd(3) - 1) * 20);
    if (rnd(10) === 0) { await p.setViewportSize({ width: h, height: w }); await p.waitForTimeout(150); await p.setViewportSize({ width: w, height: h }); log.push(`#${i} rotate mid-swipe`); }
    await p.mouse.up();
    if (rnd(4) === 0) { const bs = p.locator('.tw-b'); const n = await bs.count(); const bb = await bs.nth(rnd(n)).boundingBox().catch(() => null); if (bb && bb.x > 0 && bb.x < w) await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); }
    if (rnd(8) === 0) { const go = p.locator('.tw-ticket').getByRole('button', { name: /^Go (in|down)/ }); const gb = await go.boundingBox().catch(() => null); if (gb) { for (let t = 0; t < 2; t++) await p.touchscreen.tap(gb.x + gb.width / 2, gb.y + gb.height / 2); await p.waitForTimeout(600); log.push(`#${i} went in → ${(await V.state(p)).title}`); await V.skipTips(p); await p.keyboard.press('Escape'); await V.bar(p, 'Town').tap().catch(() => {}); await p.waitForTimeout(400); } }
    await p.waitForTimeout(rnd(3) * 120);
    const x = await sx(); xs.push(Math.round(x));
    const st = await V.state(p); if (st.crashed) { log.push(`#${i} CRASH`); break; } if (st.sideScroll) log.push(`#${i} SIDESCROLL`);
    if (!Number.isFinite(x)) log.push(`#${i} street transform NaN`);
  }
  await p.waitForTimeout(1500);
  log.push(`street x range ${Math.min(...xs)}..${Math.max(...xs)}; settled ${Math.round(await sx())}`);
  await p.screenshot({ path: `${V.OUT}/town-${w}-${name}.png` });
  console.log(JSON.stringify({ vp: `${w}x${h}`, name, log, errors: [...new Set(errs)].filter(e => !/AudioContext/.test(e)).slice(0, 6) }, null, 1));
  await b.close();
})();
