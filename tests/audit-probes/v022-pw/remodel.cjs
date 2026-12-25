// Remodel under stress: random drags between board slots, releases off the stage, Undo/Redo bursts, a rotate mid-drag;
// then Review and a triple-tapped Confirm; reload; the floor plan holds and a raid can start on it.
//   node remodel.cjs [390x844] [dungeon n]
const V = require('./lib.cjs');
const [w, h] = (process.argv[2] || '390x844').split('x').map(Number); const n = +(process.argv[3] || 5);
let seed = 11; const rnd = k => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * k); };
(async () => {
  const b = await V.launch();
  const j = JSON.parse(V.save('8h.json')); j.company.lastOutcome = null;
  const { context, p, errs } = await V.open(b, { w, h, save: JSON.stringify(j) });
  await V.closeAway(p); await V.skipTips(p);
  const okay = async () => { for (let i = 0; i < 6; i++) { const g = p.getByRole('button', { name: /^got it$/i }).first(); if (await g.isVisible().catch(() => false)) await g.tap().catch(() => {}); else break; } await V.skipTips(p); };
  await V.bar(p, 'Dungeons').tap(); await p.waitForTimeout(1500); await okay(); await p.waitForTimeout(1500); await okay();
  const prev = p.getByRole('button', { name: 'Previous dungeon' });
  for (let i = 0; i < 12 && await prev.isEnabled().catch(() => false); i++) await prev.tap();
  for (let i = 1; i < n; i++) await p.getByRole('button', { name: /^Next dungeon/ }).tap();
  await okay();
  const open = p.locator('[data-remodel-open]'); const fold = p.locator('.v1p-desk-toggle[aria-expanded="false"]');
  if (!await open.isVisible().catch(() => false) && await fold.isVisible().catch(() => false)) await fold.tap();
  await open.tap({ timeout: 8000 }); await p.waitForTimeout(800);
  const c0 = await V.company(p); const d0 = c0.dungeons.find(d => d.n === n);
  const log = [`before: gold ${Math.round(c0.gold)} tiles ${d0.tiles.length} kinds ${d0.tiles.map(t => t.kind[0]).join('')}`];
  const stage = p.locator('[data-remodel-stage]');
  for (let i = 0; i < 30; i++) {
    const slots = stage.locator('[data-slot]'); const k = await slots.count(); if (!k) { log.push('no slots'); break; }
    const from = slots.nth(rnd(k)); await from.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' })).catch(() => {});
    const fb = await from.boundingBox(); if (!fb) continue;
    await p.mouse.move(fb.x + fb.width / 2, fb.y + fb.height / 2); await p.mouse.down(); await p.mouse.move(fb.x + fb.width / 2 + 10, fb.y + fb.height / 2 + 4, { steps: 2 });
    const lifted = await p.locator('[data-franchise-editor].dl-dragging').count(); const mode = rnd(8);
    const to = mode === 0 ? { x: 5, y: 5 } : mode === 7 ? { x: w / 2, y: h - 20 } : await (async () => { const t = slots.nth(rnd(k)); const tb = await t.boundingBox().catch(() => null); return tb ? { x: tb.x + tb.width / 2, y: Math.max(5, Math.min(h - 5, tb.y + tb.height / 2)) } : { x: w / 2, y: h / 2 }; })();
    await p.mouse.move(to.x, to.y, { steps: 8 });
    if (mode === 1) { await p.setViewportSize({ width: h, height: w }); await p.waitForTimeout(250); await p.setViewportSize({ width: w, height: h }); }
    await p.mouse.up(); await p.waitForTimeout(250);
    if (await p.locator('[data-franchise-editor].dl-dragging').count()) { log.push(`#${i} STILL DRAGGING (mode ${mode})`); await p.screenshot({ path: `${V.OUT}/remodel-stuck-${i}.png` }); }
    if (process.env.DBG) log.push(`#${i} lifted=${lifted} mode=${mode} footer=${(await p.locator('[data-remodel-footer] b').innerText().catch(() => '?')).slice(0, 50)}`);
    if (rnd(5) === 0) { for (let u = 0; u < 3; u++) await p.getByRole('button', { name: 'Undo', exact: true }).tap({ timeout: 1000 }).catch(() => {}); }
    if (rnd(7) === 0) { for (let u = 0; u < 2; u++) await p.getByRole('button', { name: 'Redo', exact: true }).tap({ timeout: 1000 }).catch(() => {}); }
    for (const dlg of await p.locator('[role=dialog]:visible, [role=alertdialog]:visible').all()) { const nm = await dlg.getAttribute('aria-label'); if (nm && !/remodel|floor|franchise/i.test(nm)) { log.push(`#${i} dialog ${nm}`); await p.keyboard.press('Escape'); } }
    if (!await p.locator('[data-franchise-editor]').isVisible().catch(() => false)) { log.push(`#${i} editor closed (mode ${mode})`); break; }
    const st = await V.state(p); if (st.crashed) { log.push(`#${i} CRASH`); break; }
  }
  log.push('footer: ' + (await p.locator('[data-remodel-footer]').innerText().catch(() => '?')).replace(/\n/g, ' '));
  await p.screenshot({ path: `${V.OUT}/remodel-${w}-before-review.png` });
  await p.locator('[data-remodel-review-btn]').tap({ timeout: 5000 }).catch(e => log.push('review ' + e.message.split('\n')[0]));
  await p.waitForTimeout(500);
  const confirm = p.locator('[data-remodel-confirm]');
  const cb = await confirm.boundingBox().catch(() => null);
  if (cb) { for (let t = 0; t < 3; t++) await p.touchscreen.tap(cb.x + cb.width / 2, cb.y + cb.height / 2); } else log.push('no confirm (' + (await confirm.isDisabled().catch(() => '?')) + ')');
  await p.waitForTimeout(1200);
  log.push('done: ' + (await p.locator('[data-remodel-done]').innerText().catch(() => 'none')).slice(0, 80).replace(/\n/g, ' '));
  const c1 = await V.company(p); const d1 = c1.dungeons.find(d => d.n === n);
  log.push(`after: gold ${Math.round(c1.gold)} tiles ${d1.tiles.length} kinds ${d1.tiles.map(t => t.kind[0]).join('')} boss-gates ${JSON.stringify(Object.fromEntries(Object.entries(d1.bosses).map(([g, l]) => [g, l.length])))}`);
  await p.reload(); await p.waitForTimeout(2500); await V.closeAway(p);
  const c2 = await V.company(p); const d2 = c2.dungeons.find(d => d.n === n);
  log.push(`reloaded: same tiles ${JSON.stringify(d2.tiles) === JSON.stringify(d1.tiles)} gold ${Math.round(c2.gold)}`);
  // start a raid on that dungeon through the board's Defend
  await V.bar(p, '(?:defend|resume)').tap().catch(() => {}); await p.waitForTimeout(1500);
  await p.getByRole('button', { name: /^open the doors$/i }).tap({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(1500);
  const c3 = await V.company(p); log.push(`raid on D${c3.raid?.dungeon} ${c3.raid?.stage}`);
  const st = await V.state(p); if (st.crashed) log.push('CRASH at end');
  console.log(JSON.stringify({ vp: `${w}x${h}`, n, log, errors: [...new Set(errs)].filter(e => !/AudioContext/.test(e)).slice(0, 6) }, null, 1));
  await b.close();
})();
