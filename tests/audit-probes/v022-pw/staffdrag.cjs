// Staffing board drag under stress: 40 random drags (break room ↔ desks ↔ bench), some released off the board, some
// cancelled with Escape, some interrupted by a rotate or a back gesture; invariants after each.
//   node staffdrag.cjs [390x844] [save]
const V = require('./lib.cjs');
const [w, h] = (process.argv[2] || '390x844').split('x').map(Number); const saveName = process.argv[3] || '8h.json';
let seed = 7; const rnd = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n); };
const posts = c => { const seen = {}; const dup = []; for (const d of c.dungeons) { for (const l of Object.values(d.bosses)) for (const u of l) { if (seen[u]) dup.push(u); seen[u] = 1; } for (const l of Object.values(d.rooms)) for (const u of l) { if (seen[u]) dup.push(u); seen[u] = 1; } } const ghost = Object.keys(seen).filter(u => !c.monsters.some(m => m.uid === u)); return { posted: Object.keys(seen).length, dup, ghost }; };
(async () => {
  const b = await V.launch();
  const j = JSON.parse(V.save(saveName)); j.company.lastOutcome = null;
  const { context, p, errs } = await V.open(b, { w, h, save: JSON.stringify(j) });
  await V.closeAway(p); await V.skipTips(p);
  const okay = async () => { for (let i = 0; i < 6; i++) { const g = p.getByRole('button', { name: /^got it$/i }).first(); if (await g.isVisible().catch(() => false)) await g.tap().catch(() => {}); else break; } await V.skipTips(p); };
  await V.bar(p, 'Crew').tap(); await p.waitForTimeout(1500); await okay();
  process.stderr.write('crew ok\n'); await p.locator('[data-staffing-open]').tap({ timeout: 8000 }); await p.waitForTimeout(500); await okay(); process.stderr.write('plan ok\n');
  await p.locator('[data-arrange-open]').tap(); await p.waitForTimeout(800);
  const board = p.locator('[data-staffing-board]');
  const log = []; const counts = { ok: 0, outside: 0, esc: 0, rotate: 0, back: 0, stuck: 0, prev: 0 };
  for (let i = 0; i < (+process.env.N || 40); i++) {
    if (!await board.isVisible().catch(() => false)) { log.push(`#${i} board gone; reopening`); await V.bar(p, 'Crew').tap().catch(() => {}); await p.waitForTimeout(600); await okay(); await p.locator('[data-staffing-open]').tap().catch(() => {}); await p.waitForTimeout(400); await p.locator('[data-arrange-open]').tap().catch(e => log.push('reopen ' + e.message.split('\n')[0])); await p.waitForTimeout(600); }
    if (rnd(6) === 0) { const prev = board.getByRole('button', { name: /^(Previous|Next) dungeon$/ }).nth(rnd(2)); if (await prev.isEnabled().catch(() => false)) { await prev.tap().catch(() => {}); counts.prev++; await p.waitForTimeout(300); } }
    const T0 = Date.now(); const tm = l => process.stderr.write(`${l}:${Date.now() - T0} `); process.stderr.write(`\n#${i} `);
    const srcs = board.locator('[data-idle], [data-guard]'); const ns = await srcs.count(); if (!ns) { log.push(`#${i} no sources`); continue; }
    const src = srcs.nth(rnd(ns)); tm('n'); await src.scrollIntoViewIfNeeded({ timeout: 3000 }).catch(() => tm('scrollFAIL')); tm('scr');
    const bx = await src.boundingBox(); if (!bx) continue;
    const a = { x: bx.x + bx.width / 2, y: bx.y + bx.height / 2 };
    await p.mouse.move(a.x, a.y); await p.mouse.down(); await p.mouse.move(a.x + 10, a.y - 4, { steps: 2 });
    tm('down'); const mode = rnd(10); process.stderr.write('m' + mode + ' ');
    const tgts = board.locator('[data-post], [data-drop="bench"]'); const nt = await tgts.count();
    let to;
    if (mode === 0) { to = { x: 5, y: 5 }; counts.outside++; }
    else { const t = tgts.nth(rnd(nt)); const tb = await t.boundingBox().catch(() => null); to = tb ? { x: tb.x + tb.width / 2, y: Math.min(h - 5, Math.max(5, tb.y + tb.height / 2)) } : { x: w / 2, y: h / 2 }; }
    await p.mouse.move(to.x, to.y, { steps: 8 });
    if (mode === 1) { await p.keyboard.press('Escape'); counts.esc++; }
    if (mode === 2) { await p.setViewportSize({ width: h, height: w }); await p.waitForTimeout(300); await p.setViewportSize({ width: w, height: h }); counts.rotate++; }
    if (mode === 3) { await p.goBack({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(300); counts.back++; }
    tm('mv'); await p.mouse.up(); await p.waitForTimeout(350); tm('up');
    const carrying = await p.locator('.sb-carrying').count(); tm('carry'); const vis = await board.isVisible().catch(() => false); if (!vis) log.push(`#${i} mode ${mode}: board closed after release (to ${Math.round(to.x)},${Math.round(to.y)})`);
    if (carrying) { counts.stuck++; log.push(`#${i} mode ${mode}: STILL CARRYING after release`); await p.screenshot({ path: `${V.OUT}/staffdrag-${w}-stuck-${i}.png` }); await p.mouse.click(w / 2, h - 100).catch(() => {}); }
    const st = await V.state(p); tm('state'); if (st.crashed) { log.push(`#${i} CRASH`); break; }
    const c = await V.company(p); tm('comp'); const iv = posts(c); if (iv.dup.length || iv.ghost.length) log.push(`#${i} INVARIANT dup=${iv.dup} ghost=${iv.ghost}`);
    counts.ok++;
  }
  const c = await V.company(p);
  await p.screenshot({ path: `${V.OUT}/staffdrag-${w}-end.png` });
  console.log(JSON.stringify({ vp: `${w}x${h}`, counts, final: posts(c), log, errors: [...new Set(errs)].filter(e => !/AudioContext/.test(e)).slice(0, 6) }, null, 1));
  await b.close();
})();
