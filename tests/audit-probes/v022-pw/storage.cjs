// Bad values in localStorage (company and settings keys) and a full storage quota.
//   node storage.cjs [390x844]
const V = require('./lib.cjs');
const [w, h] = (process.argv[2] || '390x844').split('x').map(Number);
const three = V.save('3h.json'); const j = JSON.parse(three);
const mut = f => { const c = JSON.parse(three); f(c.company, c); return JSON.stringify(c); };
const CASES = {
  garbage: '{{{not json', empty: '', truncated: three.slice(0, Math.floor(three.length / 2)), nullCompany: JSON.stringify({ ...j, company: null }),
  newer: JSON.stringify({ ...j, version: 3 }), versionString: JSON.stringify({ ...j, version: '2' }),
  goldString: mut(c => { c.gold = 'abc'; c.souls = null; c.rank = -5; }), monstersObj: mut(c => { c.monsters = {}; }), dungeonsEmpty: mut(c => { c.dungeons = []; }),
  siteVisitsJunk: mut(c => { c.siteVisits = { vouchers: 'x', nextAt: -1, agents: 7, intel: NaN, best: [] }; c.siteVisit = { seed: 'x', agent: {}, stage: 'zzz' }; }),
  branchesJunk: mut(c => { c.branchRules = 'x'; c.dungeons[0].shape = 'triangle'; c.dungeons[0].theme = 'nope'; c.dungeons[0].tiles = c.dungeons[0].tiles.slice(0, 2); }),
  hugeNumbers: mut(c => { c.gold = 1e308; c.gems = 1e300; c.monsters.forEach(m => { m.level = 1e9; m.xp = -1; }); }),
};
const SET = { setGarbage: '[[[', setArray: '[1,2]', setTypes: JSON.stringify({ speed: 'fast', sound: 'yes', haptics: 3, autopilot: 'warp', readable: {} }), setSpeed: JSON.stringify({ speed: 1e9, autopilot: 'continue' }) };
(async () => {
  const b = await V.launch(); const out = {};
  for (const [name, raw] of Object.entries(CASES)) {
    const { context, p, errs } = await V.open(b, { w, h, save: raw });
    await V.closeAway(p);
    const st = await V.state(p);
    const text = (await p.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 160);
    const keys = await p.evaluate(() => Object.keys(localStorage));
    const stored = await p.evaluate(k => localStorage.getItem(k), V.KEY);
    const backupHasOriginal = await p.evaluate(raw => Object.keys(localStorage).some(k => k.includes('backup') && localStorage.getItem(k)?.includes(raw.slice(0, 50))), raw);
    const c = await V.company(p).catch(() => null);
    await p.screenshot({ path: `${V.OUT}/storage-${name}.png` });
    out[name] = { crashed: st.crashed, bad: st.bad, nav: await V.nav(p).isVisible().catch(() => false), originalKept: stored === raw, backupHasOriginal, keys: keys.filter(k => !k.includes('settings')), gold: c?.gold, monsters: Array.isArray(c?.monsters) ? c.monsters.length : null, text, errors: [...new Set(errs)].filter(e => !/AudioContext/.test(e)).slice(0, 3) };
    console.log(name, JSON.stringify(out[name]));
    await context.close();
  }
  for (const [name, raw] of Object.entries(SET)) {
    const { context, p, errs } = await V.open(b, { w, h, save: three, settings: raw });
    await V.closeAway(p); const st = await V.state(p);
    await V.bar(p, '(?:defend|resume)').tap().catch(() => {}); await p.waitForTimeout(1500);
    const st2 = await V.state(p);
    console.log(name, JSON.stringify({ crashed: st.crashed || st2.crashed, nav: await V.nav(p).isVisible().catch(() => false), settings: await p.evaluate(k => localStorage.getItem(k), V.SKEY), errors: [...new Set(errs)].filter(e => !/AudioContext/.test(e)).slice(0, 3) }));
    await context.close();
  }
  // Quota: setItem throws after load. Play a raid, then free the quota and check the progress lands.
  {
    const { context, p, errs } = await V.open(b, { w, h, save: three, settings: V.SETTINGS({ autopilot: 'roll' }) });
    await V.closeAway(p); await V.skipTips(p);
    const before = await V.company(p);
    await p.evaluate(() => { window.__orig = Storage.prototype.setItem; window.__quota = 0; Storage.prototype.setItem = function () { window.__quota++; throw new DOMException('The quota has been exceeded.', 'QuotaExceededError'); }; });
    await V.bar(p, '(?:defend|resume)').tap().catch(() => {}); await p.waitForTimeout(1200);
    await p.getByRole('button', { name: /^open the doors$/i }).tap().catch(() => {});
    await p.waitForTimeout(20000);
    await p.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    const alerts = await p.evaluate(() => [...document.querySelectorAll('[role=alert],[role=alertdialog],[role=status]')].filter(e => e.checkVisibility()).map(e => e.innerText.slice(0, 120).replace(/\n/g, ' ')));
    const attempts = await p.evaluate(() => window.__quota);
    await p.screenshot({ path: `${V.OUT}/storage-quota.png` });
    const st = await V.state(p);
    await p.evaluate(() => { Storage.prototype.setItem = window.__orig; });
    // Does the app retry on its own (next action / next save tick)?
    await p.waitForTimeout(6000);
    const mid = await p.evaluate(k => JSON.parse(localStorage.getItem(k)).company.counters.raids, V.KEY);
    await p.evaluate(() => window.dispatchEvent(new Event('pagehide'))); await p.waitForTimeout(300);
    const after = await p.evaluate(k => JSON.parse(localStorage.getItem(k)).company, V.KEY);
    console.log('quota', JSON.stringify({ attempts, alerts, crashed: st.crashed, raidsBefore: before.counters.raids, storedAfterRetryNoAction: mid, storedAfterPagehide: after.counters.raids, raid: after.raid?.stage, errors: [...new Set(errs)].filter(e => !/AudioContext/.test(e)).slice(0, 4) }));
    await context.close();
  }
  // Quota already full at load (other keys eat the space)
  {
    const context = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    await V.seed(context, { [V.KEY]: three, [V.SKEY]: V.SETTINGS() });
    const s = await context.newPage(); await s.route('**/__fill', r => r.fulfill({ status: 200, contentType: 'text/html', body: 'x' })); await s.goto(V.URL + '__fill');
    const filled = await s.evaluate(() => { const chunk = 'x'.repeat(256 * 1024); let i = 0; try { for (; i < 200; i++) localStorage.setItem('junk' + i, chunk); } catch { } let small = 'y'.repeat(1024); try { for (let k = 0; k < 2000; k++) localStorage.setItem('junks' + k, small); } catch {} return i; });
    await s.close();
    const p = await context.newPage(); const errs = V.watch(p); await p.goto(V.URL); await p.waitForTimeout(3500);
    await V.closeAway(p); await V.skipTips(p);
    await V.bar(p, '(?:defend|resume)').tap().catch(() => {}); await p.waitForTimeout(1200);
    await p.getByRole('button', { name: /^open the doors$/i }).tap().catch(() => {}); await p.waitForTimeout(8000);
    await p.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    const alerts = await p.evaluate(() => [...document.querySelectorAll('[role=alert],[role=alertdialog],[role=status]')].filter(e => e.checkVisibility()).map(e => e.innerText.slice(0, 160).replace(/\n/g, ' ')));
    const st = await V.state(p);
    await p.screenshot({ path: `${V.OUT}/storage-full.png` });
    const stored = await p.evaluate(k => JSON.parse(localStorage.getItem(k)).company.counters.raids, V.KEY);
    console.log('fullAtLoad', JSON.stringify({ filledChunks: filled, alerts, crashed: st.crashed, storedRaids: stored, errors: [...new Set(errs)].filter(e => !/AudioContext/.test(e)).slice(0, 4) }));
    await context.close();
  }
  await b.close();
})();
