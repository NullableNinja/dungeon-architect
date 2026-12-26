// "Staff it" (staffIt.ts) on the raid's threat rows, triple-tapped, and the statement's loss fix "Do it" triple-tapped
// (8h save after its away sheet: a lost statement). Posts, gold and the button text vs the store after each.
//   node staffit.cjs [390x844]
const V = require('./lib.cjs');
const [w, h] = (process.argv[2] || '390x844').split('x').map(Number);
const posts = c => c.dungeons.map(d => JSON.stringify([d.bosses, d.rooms])).join('|');
(async () => {
  const b = await V.launch(); const L = s => console.log(s);
  { const { context, p, errs } = await V.open(b, { w, h, save: V.save('raid-roll.json') });
    await V.closeAway(p); await V.skipTips(p);
    for (let k = 0; k < 3; k++) {
      const si = p.locator('[data-staff-it]:not([disabled])').first(); if (!await si.isVisible().catch(() => false)) { L('no enabled Staff it; all: ' + (await p.locator('[data-staff-it]').allTextContents()).join(' | ')); break; }
      const c0 = await V.company(p); const t = (await si.textContent()).trim();
      L(`staff it "${t}" burst ` + await V.burst(p, si)); await p.waitForTimeout(900);
      const c1 = await V.company(p); L(`  posts changed=${posts(c0) !== posts(c1)} inv=${JSON.stringify(V.inv(c1))} buttons now: ${(await p.locator('[data-staff-it]').allTextContents()).join(' | ')} toast=${(await p.locator('.v4-toast, [role=status]').allTextContents()).map(x => x.trim()).filter(Boolean).slice(0, 2).join(' / ')}`);
    }
    L('state ' + JSON.stringify(await V.state(p)) + ' errors ' + JSON.stringify(errs.filter(e => !/AudioContext|Main nav/.test(e))));
    await context.close(); }
  { const { context, p, errs } = await V.open(b, { w, h, save: V.save('8h.json') });
    await V.closeAway(p); await V.skipTips(p); await V.bar(p, 'Dungeons').tap(); await p.waitForTimeout(800);
    const fix = p.locator('[data-loss-fix]').first();
    if (await fix.isVisible().catch(() => false)) {
      const c0 = await V.company(p); L('loss fix: ' + (await fix.textContent()).trim());
      L('burst x' + (+process.env.N || 3) + ' ' + await V.burst(p, fix, +process.env.N || 3)); await p.waitForTimeout(1200);
      const c1 = await V.company(p); L(`  gold ${Math.round(c0.gold)} -> ${Math.round(c1.gold)} (Δ ${Math.round(c1.gold - c0.gold)}) fix now: ${(await fix.textContent().catch(() => 'gone')).trim()} levels changed: ${c1.monsters.filter((m, i) => m.level !== c0.monsters.find(x => x.uid === m.uid)?.level).map(m => m.uid + ':' + m.level).join(',')}`);
    } else L('no loss fix shown');
    L('state ' + JSON.stringify(await V.state(p)) + ' errors ' + JSON.stringify(errs.filter(e => !/AudioContext/.test(e))));
    await context.close(); }
  await b.close();
})();
