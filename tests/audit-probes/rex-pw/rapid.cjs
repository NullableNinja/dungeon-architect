const fs = require('fs');
const L = require('./lib.cjs');
const { launch, watch, company, URL, KEY, SKEY } = L;
const SAVES = require('path').join(__dirname, '..', '..', 'fixtures', 'saves') + '/';
const cases = [
  ['raid-pick.json', '.v4-cards button', null],
  ['raid-memo.json', '.v5-memo button:not([disabled])', null],
  ['raid-fork.json', '.v5-fork-bar button', null],
  ['raid-build.json', '.v61-signoff', null],
  ['state-outcome.json', 'button:has-text("Next raid")', null],
  ['raid-roll.json', 'button:has-text("Leave the raid")', async p => { const d = p.locator('button:has-text("Open the doors")'); if (await d.count()) await d.click({ force: true }); await p.waitForTimeout(400); await p.locator('.v5-raid-controls button:has-text("Leave")').click({ force: true }); await p.waitForTimeout(600); }],
  ['raid-roll.json', 'button[aria-label="Roll the die"]', async p => { const d = p.locator('button:has-text("Open the doors")'); if (await d.count()) await d.click({ force: true }); await p.waitForTimeout(600); }],
  ['8h.json', '.v8-away-collect', null],
];
(async () => {
  const b = await launch();
  for (const [file, sel, prep] of cases) for (const mode of (process.env.MODES || 'same-task,two-taps-30ms,one-tap,two-taps-120ms').split(',')) {
    const context = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await L.seed(context, { [KEY]: fs.readFileSync(SAVES + file, 'utf8'), [SKEY]: JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off' }) });
    const p = await context.newPage(); const errs = watch(p, file);
    await p.goto(URL); await p.waitForTimeout(1800);
    if (prep) await prep(p);
    if (!file.startsWith('8h')) { const x = p.locator('.v8-away-x'); if (await x.count()) { await x.click({ force: true }); await p.waitForTimeout(500); } }
    const before = await company(p);
    const n = await p.locator(sel).count();
    if (!n) { console.log(file, mode, 'NO TARGET', sel); await context.close(); continue; }
    if (mode === 'same-task') await p.locator(sel).first().evaluate(el => { el.click(); el.click(); });
    else if (mode === 'one-tap') { const box = await p.locator(sel).first().boundingBox(); await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); }
    else if (mode === 'two-taps-120ms') { const box = await p.locator(sel).first().boundingBox(); await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); await p.waitForTimeout(120); await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); }
    else { const box = await p.locator(sel).first().boundingBox(); await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); await p.waitForTimeout(30); await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); }
    await p.waitForTimeout(400);
    const toast = await p.locator('.v4-toast').allInnerTexts();
    await p.waitForTimeout(2500);
    const after = await company(p);
    const s = c => c ? `raids=${c.counters.raids} gold=${c.gold} gems=${c.gems} raid=${c.raid ? c.raid.stage + '@' + c.raid.turn : 'none'} out=${!!c.lastOutcome}` : 'null';
    console.log(file.padEnd(20), mode.padEnd(14), 'toast:', JSON.stringify(toast), '|', s(before), '->', s(after), errs.filter(e => !/vibrate/.test(e)).slice(0, 2));
    await context.close();
  }
  await b.close();
})();
