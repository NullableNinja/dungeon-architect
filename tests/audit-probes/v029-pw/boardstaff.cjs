// On-board staffing (Dungeons tab, BoardStaff.tsx): triple taps on Best team, Undo, Upgrade posts; tap-to-place;
// Undo after a later state change (Post all idle goal); stale-UI check of the Break room count vs the stored company.
//   node boardstaff.cjs [save] [390x844]
const V = require('./lib.cjs');
const name = process.argv[2] || '8h.json'; const [w, h] = (process.argv[3] || '390x844').split('x').map(Number);
const posts = c => Object.fromEntries(c.dungeons.map(d => [d.n, JSON.stringify({ b: d.bosses, r: d.rooms, t: d.temps || {} })]));
const posted = c => { const s = new Set(); for (const d of c.dungeons) for (const a of [...Object.values(d.bosses), ...Object.values(d.rooms)]) for (const u of a) s.add(u); return s; };
const idleN = c => c.monsters.filter(m => !posted(c).has(m.uid)).length;
const diffD = (a, b) => Object.keys(a).filter(k => a[k] !== b[k]).join(',');
(async () => {
  const b = await V.launch(); const log = []; const L = s => { log.push(s); console.log(s); };
  const { p, errs } = await V.open(b, { w, h, save: V.save(name) });
  await V.closeAway(p); await V.skipTips(p);
  await V.bar(p, 'Dungeons').tap(); await p.waitForTimeout(800);
  const back = p.getByRole('button', { name: /^back to the dungeon/i }); if (await back.isVisible().catch(() => false)) { await back.tap(); await p.waitForTimeout(800); }
  await V.skipTips(p);
  const pill = p.locator('[data-break-room-open]');
  const pillCount = async () => { const t = await pill.textContent().catch(() => ''); const m = t.match(/Break room · (\d+)/); return m ? +m[1] : null; };
  const c0 = await V.company(p); L(`start ${JSON.stringify(V.inv(c0))} idle=${idleN(c0)} pill=${await pillCount()}`);
  await pill.tap(); await p.waitForTimeout(600);
  const trayHead = async () => (await p.locator('.df-tray-head h2').textContent().catch(() => '')).trim();
  L('tray: ' + await trayHead() + ' | best: ' + (await p.locator('[data-best-team]').textContent().catch(() => '')).trim());
  // A. Best team triple tap
  L('best burst ' + await V.burst(p, p.locator('[data-best-team]'))); await p.waitForTimeout(800);
  const c1 = await V.company(p); L(`after best ${JSON.stringify(V.inv(c1))} changed D:${diffD(posts(c0), posts(c1))} idle=${idleN(c1)} tray=${await trayHead()} best=${(await p.locator('[data-best-team]').textContent().catch(() => '')).trim()}`);
  const undo = p.locator('[data-staff-undo]');
  L('undo visible ' + await undo.isVisible().catch(() => false) + ' ' + (await undo.textContent().catch(() => '')));
  L('undo burst ' + await V.burst(p, undo)); await p.waitForTimeout(800);
  const c2 = await V.company(p); L(`after undo ${JSON.stringify(V.inv(c2))} vs start differs D:[${diffD(posts(c0), posts(c2))}] idle=${idleN(c2)} tray=${await trayHead()}`);
  for (const k of Object.keys(posts(c0))) if (posts(c0)[k] !== posts(c2)[k]) L(`  D${k} start ${posts(c0)[k]}\n  D${k} undo  ${posts(c2)[k]}`);
  // B. Best team, then close tray and tap the goal (Post all idle), then Undo
  if (await p.locator('[data-best-team]').isEnabled().catch(() => false)) {
    await p.locator('[data-best-team]').tap(); await p.waitForTimeout(700);
    const b1 = await V.company(p);
    await pill.tap(); await p.waitForTimeout(500);
    const goal = p.locator('[data-goal]').first(); L('goal: ' + (await goal.textContent().catch(() => '')).trim().slice(0, 80));
    await goal.tap().catch(e => L('goal tap ' + e.message.split('\n')[0])); await p.waitForTimeout(900);
    for (const d of ['[role=dialog]:visible button:has-text("Post")', '[role=dialog]:visible button:has-text("Staff")']) { const x = p.locator(d).first(); if (await x.isVisible().catch(() => false)) { L('dialog btn ' + (await x.textContent()).trim().slice(0, 40)); await x.tap().catch(() => {}); await p.waitForTimeout(700); } }
    const b2 = await V.company(p); L(`after goal ${JSON.stringify(V.inv(b2))} changed D:${diffD(posts(b1), posts(b2))} idle=${idleN(b2)}`);
    await V.state(p).then(s => L('state ' + JSON.stringify(s)));
    if (await undo.isVisible().catch(() => false)) {
      L('undo after goal: ' + (await undo.textContent()).trim());
      await undo.tap(); await p.waitForTimeout(800);
      const b3 = await V.company(p); L(`after undo ${JSON.stringify(V.inv(b3))} changed vs goal D:${diffD(posts(b2), posts(b3))} idle=${idleN(b3)}`);
      for (const k of Object.keys(posts(b2))) if (k !== String(c0.dungeons.at(-1).n) && posts(b2)[k] !== posts(b3)[k]) L(`  D${k} after goal ${posts(b2)[k]}\n  D${k} after undo ${posts(b3)[k]}`);
    } else L('undo gone after goal');
    if (!await p.locator('.df-tray-head').isVisible().catch(() => false)) { await pill.tap().catch(() => {}); await p.waitForTimeout(500); }
  }
  // C. tap-to-place: tap an idle monster, then the Heart; then Undo triple
  const c3 = await V.company(p);
  const idle1 = p.locator('[data-idle]').first();
  if (await idle1.isVisible().catch(() => false)) {
    const uid = await idle1.getAttribute('data-idle'); await idle1.tap(); await p.waitForTimeout(400);
    L('carry: ' + (await p.locator('.df-carry').textContent().catch(() => 'none')));
    await p.locator('[data-post="boss:final"]').first().tap().catch(e => L('heart tap ' + e.message.split('\n')[0])); await p.waitForTimeout(700);
    const c4 = await V.company(p); L(`placed ${uid}: ${JSON.stringify(V.inv(c4))} changed D:${diffD(posts(c3), posts(c4))} idle=${idleN(c4)} tray=${await trayHead()}`);
    L('undo burst ' + await V.burst(p, undo)); await p.waitForTimeout(700);
    const c5 = await V.company(p); L(`undo place: differs from before D:[${diffD(posts(c3), posts(c5))}] ${JSON.stringify(V.inv(c5))}`);
  }
  // D. Upgrade posts sheet: commit with a triple tap, then Undo
  const up = p.locator('[data-upgrade-posts]');
  if (await up.isEnabled().catch(() => false)) {
    await up.tap(); await p.waitForTimeout(700);
    const sheet = p.locator('[role=dialog]:visible').last();
    L('upgrade sheet buttons: ' + (await sheet.locator('button').evaluateAll(es => es.map(e => e.textContent.trim().slice(0, 30)))).join(' | '));
    const c6 = await V.company(p);
    const commit = sheet.getByRole('button', { name: /^Upgrade/ }).last();
    L('commit burst ' + await V.burst(p, commit)); await p.waitForTimeout(900);
    const c7 = await V.company(p); L(`after upgrade ${JSON.stringify(V.inv(c7))} changed D:${diffD(posts(c6), posts(c7))} dialogs=${JSON.stringify((await V.state(p)).dialogs)}`);
    if (await undo.isVisible().catch(() => false)) { L('undo: ' + (await undo.textContent()).trim()); await V.burst(p, undo); await p.waitForTimeout(800); const c8 = await V.company(p); L(`after undo upgrade differs D:[${diffD(posts(c6), posts(c8))}] ${JSON.stringify(V.inv(c8))}`); }
  } else L('upgrade posts disabled');
  const cz = await V.company(p); await pill.tap().catch(() => {}); await p.waitForTimeout(400);
  L(`final pill=${await pillCount()} idle(company)=${idleN(cz)} state=${JSON.stringify(await V.state(p))}`);
  await p.screenshot({ path: `${V.OUT}/boardstaff-${name}-${w}.png` });
  L('errors ' + JSON.stringify(errs));
  require('fs').writeFileSync(`${V.OUT}/boardstaff-${name}-${w}.log`, log.join('\n'));
  await b.close();
})();
