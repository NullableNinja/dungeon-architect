// Raid screen stale-UI check (RaidView memo boundaries): step a raid by hand; after each settled step compare the party
// strip's HP text, the loot sack chip and the HUD gold with the stored company. Mid-raid: a speed change, an autopilot
// change, a Staff it triple tap, a Dungeons-tab round trip and a reload; each followed by the same comparison.
//   node raidsync.cjs [save] [390x844] [steps]
const V = require('./lib.cjs');
const name = process.argv[2] || 'raid-roll.json'; const [w, h] = (process.argv[3] || '390x844').split('x').map(Number); const STEPS = +(process.argv[4] || 40);
const abbr = n => { n = Math.round(n); if (n < 1000) return String(n); for (const [v, s] of [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']]) if (n >= v) return (n / v).toFixed(1) + s; };
(async () => {
  const b = await V.launch(); const log = []; const L = s => { log.push(s); console.log(s); };
  let { context, p, errs } = await V.open(b, { w, h, save: V.save(name) });
  await V.closeAway(p); await V.skipTips(p);
  let mismatches = 0, steps = 0, raidsDone = 0, stuck = 0;
  async function check(tag) {
    const c = await V.company(p);
    const dom = await p.evaluate(() => ({
      heroes: [...document.querySelectorAll('.rr-party-heroes .a11y-sr')].map(e => e.textContent.trim()),
      sack: document.querySelector('.rr-party-chips [title="Loot sack"]')?.textContent.trim() ?? null,
      gold: document.querySelector('[data-currency]')?.getAttribute('aria-label') ?? document.querySelector('[data-currency]')?.textContent ?? null,
      overlay: !!document.querySelector('.v5-battle, [data-battle]'),
    }));
    const st = await V.state(p);
    const issues = [];
    if (st.crashed) issues.push('CRASH'); if (st.bad.length) issues.push('bad:' + st.bad.join('|')); if (st.sideScroll) issues.push('sideScroll');
    if (c.raid && dom.heroes.length && !dom.overlay) {
      const want = c.raid.heroes.map(x => `${x.name}, ${x.hp <= 0 ? 'down, soul collected' : `${Math.round(x.hp)} of ${x.maxHp} HP`}`);
      if (JSON.stringify(want) !== JSON.stringify(dom.heroes)) issues.push(`HP dom=${JSON.stringify(dom.heroes)} store=${JSON.stringify(want)}`);
      if (dom.sack !== null && dom.sack !== abbr(c.raid.sack)) issues.push(`sack dom=${dom.sack} store=${abbr(c.raid.sack)}`);
    }
    if (dom.gold) { const g = Number(String(dom.gold).replace(/[^0-9.]/g, '')); const gs = String(dom.gold); if (!/[KMBT]/.test(gs) && Math.abs(g - Math.floor(c.gold)) > 1) issues.push(`gold dom=${gs} store=${Math.floor(c.gold)}`); }
    if (issues.length) { mismatches++; L(`[${tag}] stage=${c.raid?.stage} turn=${c.raid?.turn} ${issues.join(' ; ')}`); }
    return c;
  }
  async function settle() { await p.waitForTimeout(2600); }
  async function step() {
    const cands = [
      p.getByRole('button', { name: /^open the doors$/i }), p.locator('button.v5-roll:not([disabled])'), p.getByRole('button', { name: /^sign off on this job/i }),
      p.locator('[role=dialog]:visible').getByRole('button', { name: /^(skip|continue|collect|claim|take|done|next|nice|file|ok|keep going|back to work)/i }),
      p.locator('.v5-fork-bar button:not([disabled])'),
      p.locator('[role=dialog]:visible button:not([disabled])').filter({ hasNotText: /^(close|leave|×)$/i }),
      p.getByRole('button', { name: /^(next raid|continue|collect|skip|see the result|done)/i }),
    ];
    for (const l of cands) { const x = l.first(); if (await x.isVisible().catch(() => false) && await x.isEnabled().catch(() => false)) { const t = ((await x.getAttribute('aria-label')) || (await x.textContent()) || '').trim().slice(0, 30); await x.tap({ timeout: 3000 }).catch(() => {}); return t; } }
    return null;
  }
  let c = await check('start'); L(`start raid=${c.raid?.stage} raids=${c.counters?.raids} gold=${Math.floor(c.gold)}`);
  const startRaids = c.counters?.raids ?? 0;
  for (let i = 0; i < STEPS; i++) {
    const t = await step(); if (!t) { stuck++; L(`#${i} nothing to tap; dialogs=${JSON.stringify((await V.state(p)).dialogs)} buttons=${(await V.dump(p)).join(' | ').slice(0, 400)}`); await p.screenshot({ path: `${V.OUT}/raidsync-${name}-${w}-stuck${i}.png` }); if (stuck > 3) break; await V.bar(p, '(?:defend|resume)').tap({ timeout: 2000 }).catch(() => {}); await settle(); continue; }
    steps++; await settle(); c = await check(`#${i} ${t}`);
    if (i === 5) { // speed change mid raid
      const chip = p.locator('[data-raid-mode-chip]'); if (await chip.isVisible().catch(() => false)) { await chip.tap(); await p.waitForTimeout(400); await p.locator('[role=dialog]:visible .rr-seg button').filter({ hasText: '1×' }).tap().catch(e => L('speed ' + e.message.split('\n')[0])); await p.keyboard.press('Escape'); await p.waitForTimeout(300); L('speed→1×: chip=' + (await chip.textContent().catch(() => ''))); await check('after speed'); }
    }
    if (i === 8) { // Staff it triple tap
      const si = p.locator('[data-staff-it]').first(); if (await si.isVisible().catch(() => false)) { const c0 = await V.company(p); L('staff it: ' + (await si.textContent()).trim() + ' burst ' + await V.burst(p, si)); await p.waitForTimeout(800); const c1 = await V.company(p); L('  inv ' + JSON.stringify(V.inv(c1)) + ' staff it buttons now: ' + (await p.locator('[data-staff-it]').count())); await check('after staff it'); }
    }
    if (i === 11) { // Dungeons round trip
      await p.getByRole('button', { name: /dungeons/i }).first().tap().catch(() => {}); await p.waitForTimeout(800); L('round trip: ' + JSON.stringify(await V.state(p)));
      await V.bar(p, '(?:defend|resume)').tap().catch(e => L('resume ' + e.message.split('\n')[0])); await p.waitForTimeout(1200); await check('after round trip');
    }
    if (i === 15) { // reload
      await p.reload(); await p.waitForTimeout(2500); await V.closeAway(p); await check('after reload'); L('reloaded: stage=' + (await V.company(p)).raid?.stage);
    }
    if ((c.counters?.raids ?? 0) > startRaids + raidsDone) { raidsDone++; L(`raid finished at #${i}; raids=${c.counters.raids}`); }
  }
  L(`steps=${steps} raidsDone=${raidsDone} mismatches=${mismatches} errors=${JSON.stringify(errs.filter(e => !/AudioContext/.test(e)))}`);
  await p.screenshot({ path: `${V.OUT}/raidsync-${name}-${w}-end.png` });
  require('fs').writeFileSync(`${V.OUT}/raidsync-${name}-${w}.log`, log.join('\n'));
  await b.close();
})();
