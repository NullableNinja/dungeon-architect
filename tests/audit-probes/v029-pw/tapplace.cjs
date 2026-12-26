// Tap-to-place on the Dungeons board: tap an idle monster in the break room, then each kind of post; why a tap fails.
//   node tapplace.cjs [save] [390x844]
const V = require('./lib.cjs');
const name = process.argv[2] || '8h.json'; const [w, h] = (process.argv[3] || '390x844').split('x').map(Number);
(async () => {
  const b = await V.launch();
  const { p, errs } = await V.open(b, { w, h, save: V.save(name) });
  await V.closeAway(p); await V.skipTips(p);
  await V.bar(p, 'Dungeons').tap(); await p.waitForTimeout(800);
  const back = p.getByRole('button', { name: /^back to the dungeon/i }); if (await back.isVisible().catch(() => false)) { await back.tap(); await p.waitForTimeout(800); }
  await V.skipTips(p);
  await p.locator('[data-break-room-open]').tap(); await p.waitForTimeout(600);
  const posted = c => { const s = new Set(); for (const d of c.dungeons) for (const a of [...Object.values(d.bosses), ...Object.values(d.rooms)]) for (const u of a) s.add(u); return s; };
  for (const target of ['[data-post="boss:final"]', '[data-post="boss:mini"]', '[data-post^="room:"]']) {
    const idle = p.locator('[data-idle]').first(); if (!await idle.isVisible().catch(() => false)) { console.log('no idle'); break; }
    const uid = await idle.getAttribute('data-idle'); await idle.tap(); await p.waitForTimeout(400);
    const t = p.locator(target).first();
    const info = await t.evaluate(el => { el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect(); const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { r: [r.x, r.y, r.width, r.height].map(Math.round), vis: el.checkVisibility(), top: top ? top.tagName + '.' + top.className.toString().slice(0, 60) : null, inside: el.contains(top) }; }).catch(e => e.message);
    console.log(target, 'carrying', uid, JSON.stringify(info));
    await p.screenshot({ path: `${V.OUT}/tapplace-${name}-${w}-${target.replace(/\W/g, '')}.png` });
    let how = 'tap';
    await t.tap({ timeout: 4000 }).catch(async e => { how = 'tap failed (' + e.message.split('\n').find(l => /intercept|not visible|outside|stable/.test(l)) + '); touchscreen'; const r = await t.boundingBox(); if (r) await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); });
    await p.waitForTimeout(700);
    const c = await V.company(p); console.log('  ', how, '→ posted?', posted(c).has(uid), 'carry:', (await p.locator('.df-carry').textContent().catch(() => 'none')));
    if (await p.locator('.df-carry').isVisible().catch(() => false)) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
  }
  console.log('errors', errs, JSON.stringify(await V.state(p)));
  await b.close();
})();
