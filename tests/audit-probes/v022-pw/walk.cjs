// Every bar room, every HQ department, every Town building and the Menu items, on a list of saves at a viewport.
//   node walk.cjs 390x844 fresh.json 3h.json ...
const V = require('./lib.cjs');
const [w, h] = (process.argv[2] || '390x844').split('x').map(Number);
const saves = process.argv.slice(3);
async function back(p) {
  for (let i = 0; i < 3; i++) {
    const st = await V.state(p); if (!st.dialogs.length) return;
    const close = p.locator('[role=dialog]:visible, [role=alertdialog]:visible').last().getByRole('button', { name: /^(close|back|done|not now|cancel|×)$/i }).first();
    if (await close.isVisible().catch(() => false)) await close.tap({ timeout: 3000 }).catch(() => p.keyboard.press('Escape')); else await p.keyboard.press('Escape');
    await p.waitForTimeout(300);
  }
}
(async () => {
  const b = await V.launch();
  for (const name of saves) {
    const raw = name === 'NEW' ? null : V.save(name);
    const { context, p, errs } = await V.open(b, { w, h, save: raw });
    const log = []; const note = (where, st) => { const issues = [st.crashed && 'CRASH', st.sideScroll && 'sideScroll', st.bad.length && 'bad:' + st.bad.join('|')].filter(Boolean); if (issues.length) log.push(`${where}: ${issues.join(' ')}`); };
    await V.closeAway(p); await V.skipTips(p);
    if (name === 'NEW') { const start = p.getByRole('button', { name: /start|begin|new company|open/i }).first(); log.push('first screen: ' + (await p.locator('body').innerText()).slice(0, 80).replace(/\n/g, ' | ')); }
    for (const room of ['Town', 'Dungeons', 'Crew', 'HQ']) {
      await V.bar(p, room).tap({ timeout: 5000 }).catch(e => log.push(`bar ${room}: ${e.message.split('\n')[0]}`));
      await p.waitForTimeout(700); await V.skipTips(p); note(room, await V.state(p));
      await p.screenshot({ path: `${V.OUT}/walk-${w}-${name}-${room}.png` });
    }
    // HQ departments
    await V.bar(p, 'HQ').tap().catch(() => {}); await p.waitForTimeout(500);
    const ids = await p.locator('.v10-hq button[data-hq]').evaluateAll(els => els.map(e => e.getAttribute('data-hq')));
    for (const id of ids) {
      await V.bar(p, 'HQ').tap().catch(() => {}); await p.waitForTimeout(400); await back(p);
      const row = p.locator(`.v10-hq button[data-hq="${id}"]`);
      await row.scrollIntoViewIfNeeded().catch(() => {});
      await row.tap({ timeout: 4000 }).catch(e => log.push(`hq ${id}: ${e.message.split('\n')[0]}`));
      await p.waitForTimeout(900); await V.skipTips(p);
      const st = await V.state(p); note(`hq:${id}`, st);
      await p.screenshot({ path: `${V.OUT}/walk-${w}-${name}-hq-${id}.png` });
      await back(p);
    }
    // Town buildings via the directory
    await V.bar(p, 'Town').tap().catch(() => {}); await p.waitForTimeout(500);
    let goes = [];
    if (await p.locator('.tw-district').first().isVisible().catch(() => false)) {
      await p.locator('.tw-district').first().tap(); await p.waitForTimeout(400);
      goes = await p.locator('[data-go]').evaluateAll(els => els.map(e => e.getAttribute('data-go'))); await back(p);
    } else log.push('no .tw-district');
    for (const id of goes) {
      await V.bar(p, 'Town').tap().catch(() => {}); await p.waitForTimeout(300); await back(p);
      await p.locator('.tw-district').first().tap().catch(() => {}); await p.waitForTimeout(300);
      await p.locator(`[data-go="${id}"]`).tap({ timeout: 3000 }).catch(e => log.push(`go ${id}: ${e.message.split('\n')[0]}`));
      await p.waitForTimeout(600);
      const go = p.locator('.tw-ticket').getByRole('button', { name: /^Go (in|down)/ });
      if (await go.isVisible().catch(() => false)) { await go.tap().catch(e => log.push(`go-in ${id}: ${e.message.split('\n')[0]}`)); await p.waitForTimeout(900); await V.skipTips(p); }
      const st = await V.state(p); note(`town:${id}`, st);
      await p.screenshot({ path: `${V.OUT}/walk-${w}-${name}-town-${id}.png` });
      await back(p);
    }
    // Menu items
    const menuItems = [];
    if (await p.getByRole('button', { name: 'Menu' }).isVisible().catch(() => false)) {
      await p.getByRole('button', { name: 'Menu' }).tap(); await p.waitForTimeout(300);
      menuItems.push(...await p.getByRole('menuitem').evaluateAll(els => els.map(e => e.textContent.trim().slice(0, 30))));
      await p.keyboard.press('Escape');
      for (const it of menuItems) {
        if (/clock out/i.test(it)) continue;
        await p.getByRole('button', { name: 'Menu' }).tap().catch(() => {}); await p.waitForTimeout(250);
        await p.getByRole('menuitem').filter({ hasText: it }).first().tap({ timeout: 3000 }).catch(e => log.push(`menu ${it}: ${e.message.split('\n')[0]}`));
        await p.waitForTimeout(700); note(`menu:${it}`, await V.state(p));
        await p.screenshot({ path: `${V.OUT}/walk-${w}-${name}-menu-${it.replace(/\W+/g, '_')}.png` });
        await back(p);
      }
    } else log.push('no Menu button');
    // Defend
    await V.bar(p, '(?:defend|resume)').tap().catch(e => log.push('defend ' + e.message.split('\n')[0]));
    await p.waitForTimeout(1500); note('defend', await V.state(p));
    await p.screenshot({ path: `${V.OUT}/walk-${w}-${name}-defend.png` });
    const c = await V.company(p);
    console.log(JSON.stringify({ save: name, vp: `${w}x${h}`, hq: ids, town: goes, menu: menuItems, issues: log, errors: [...new Set(errs)].slice(0, 8), raid: c?.raid?.stage ?? null }));
    await context.close();
  }
  await b.close();
})();
