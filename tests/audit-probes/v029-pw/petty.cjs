// Petty Cash envelopes on the statement (PettyCash.tsx / pettyCash.ts), on a won-outcome save with an envelope set
// injected (pending, key = the outcome's pettyCash key). Triple tap one envelope, then tap the other two; gold must rise
// once by the picked envelope's value; reload keeps it opened; Next raid after an unopened set settles it once.
//   node petty.cjs [save] [390x844]
const V = require('./lib.cjs');
const name = process.argv[2] || 'v022-raid-lord-outcome.json'; const [w, h] = (process.argv[3] || '390x844').split('x').map(Number);
const mk = () => { const j = JSON.parse(V.save(name)); const c = j.company; const key = 'rex29-petty'; const pot = Math.max(1, c.lastOutcome.gold);
  c.pettyCash = { pending: { key, pot, envelopes: [{ tier: 'small', gold: Math.round(pot * 0.05) }, { tier: 'large', gold: Math.round(pot * 0.35) }, { tier: 'medium', gold: Math.round(pot * 0.12) }] } };
  c.lastOutcome = { ...c.lastOutcome, pettyCash: { key } }; return JSON.stringify(j); };
(async () => {
  const b = await V.launch(); const log = []; const L = s => { log.push(s); console.log(s); };
  for (const mode of ['pick', 'next']) {
    const { context, p, errs } = await V.open(b, { w, h, save: mk() });
    await V.closeAway(p); await V.skipTips(p);
    let c = await V.company(p); const g0 = c.gold; L(`[${mode}] start gold=${Math.floor(g0)} petty=${JSON.stringify(c.pettyCash).slice(0, 120)}`);
    await V.bar(p, 'Dungeons').tap().catch(() => {}); await p.waitForTimeout(900);
    const env = p.locator('.pa-env'); L('envelopes ' + await env.count() + ' section ' + (await p.locator('[data-petty]').getAttribute('data-petty').catch(() => 'none')));
    await p.screenshot({ path: `${V.OUT}/petty-${mode}-${w}-0.png` });
    if (mode === 'pick') {
      L('burst env 1: ' + await V.burst(p, env.nth(1))); await p.waitForTimeout(300);
      await env.nth(0).tap({ timeout: 1500, force: true }).catch(() => {}); await env.nth(2).tap({ timeout: 1500, force: true }).catch(() => {});
      await p.waitForTimeout(2500);
      c = await V.company(p); L(`after: gold +${Math.round(c.gold - g0)} (large ${Math.round(c.lastOutcome.gold * 0.35)}) last=${JSON.stringify(c.pettyCash?.last && { pick: c.pettyCash.last.pick, by: c.pettyCash.last.by })} opened=${c.pettyCash?.opened} pending=${!!c.pettyCash?.pending}`);
      L('dom head: ' + (await p.locator('.pa-petty-head').textContent().catch(() => '')).trim() + ' section=' + await p.locator('[data-petty]').getAttribute('data-petty').catch(() => 'none'));
      await p.reload(); await p.waitForTimeout(2500); await V.closeAway(p); await V.bar(p, 'Dungeons').tap().catch(() => {}); await p.waitForTimeout(900);
      const c2 = await V.company(p); L(`after reload gold=${Math.floor(c2.gold)} (same: ${Math.floor(c2.gold) === Math.floor(c.gold)}) section=${await p.locator('[data-petty]').getAttribute('data-petty').catch(() => 'none')} head=${(await p.locator('.pa-petty-head').textContent().catch(() => '')).trim()}`);
    } else {
      const next = p.locator('button.pa-next').first(); L('next: ' + (await next.textContent().catch(() => 'none')).trim().slice(0, 40));
      L('next burst ' + await V.burst(p, next)); await p.waitForTimeout(2500);
      c = await V.company(p); L(`after next: gold +${Math.round(c.gold - g0)} last=${JSON.stringify(c.pettyCash?.last && { pick: c.pettyCash.last.pick, by: c.pettyCash.last.by })} opened=${c.pettyCash?.opened} raid=${c.raid?.stage} raids=${c.counters.raids}`);
    }
    const st = await V.state(p); L(`state ${JSON.stringify(st)} errors=${JSON.stringify(errs.filter(e => !/AudioContext/.test(e)))}`);
    await p.screenshot({ path: `${V.OUT}/petty-${mode}-${w}-1.png` });
    await context.close();
  }
  require('fs').writeFileSync(`${V.OUT}/petty-${w}.log`, log.join('\n'));
  await b.close();
})();
