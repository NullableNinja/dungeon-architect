// v0.22 save gate (doc 65 B4): the two-tab script (v1-pw/multitab.cjs) for the Competitor Analysis. Tab A plays a
// Site Visit under Auto at 4×; tab B, opened on the same save before A played, then opens the department and taps what it
// can. A's visit must survive: after A reloads, the stored visit is at least as far as A left it (day, picks, filed
// reports), with Web Locks and with navigator.locks removed.
//   URL=http://localhost:4863/ node tests/audit-probes/v022-pw/multitab-sv.cjs tests/fixtures/saves/v022-visit-pick.json
const fs = require('fs'); const { chromium } = require('playwright');
const KEY = 'dungeon-architect:v04:company', PREFS = 'dungeon-architect:site-visit:prefs', SKEY = 'dungeon-architect:v04:settings';
const URL = process.env.URL || 'http://localhost:4863/';
const read = p => p.evaluate(k => { window.dispatchEvent(new Event('pagehide')); const t = localStorage.getItem(k); return t ? JSON.parse(t).company : null; }, KEY);
const sig = c => c && { day: c.siteVisit?.day ?? null, stage: c.siteVisit?.stage ?? null, picks: c.siteVisit?.tally?.picks ?? null, filed: c.siteVisits?.filed ?? 0, started: c.siteVisits?.started ?? 0, gold: c.gold };
const ahead = (a, b) => a.filed > b.filed || (a.filed === b.filed && (a.day ?? 0) >= (b.day ?? 0) && (a.picks ?? 0) >= (b.picks ?? 0));
async function closeSheets(p) {
  for (let k = 0; k < 4; k++) { const b = p.getByRole('dialog').getByRole('button', { name: /^(close|not now|later|done|skip tip|got it|collect all)$/i }).first(); if (await b.isVisible().catch(() => false)) await b.tap({ timeout: 2000 }).catch(() => {}); else break; }
}
async function openVisit(p) {
  await closeSheets(p);
  await p.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: /^HQ(?:, .+)?$/i }).tap({ force: true, timeout: 4000 }).catch(() => {});
  await p.waitForTimeout(400);
  await p.locator('.v10-hq [data-hq="site_visit"]').tap({ force: true, timeout: 4000 }).catch(() => {});
  await p.waitForTimeout(800);
}
async function run(file, noLocks) {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const context = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const seedPage = await context.newPage();
  await seedPage.route('**/__seed', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<html></html>' }));
  await seedPage.goto(URL + '__seed');
  await seedPage.evaluate(([k, v, pk, pv, sk, sv]) => { localStorage.setItem(k, v); localStorage.setItem(pk, pv); localStorage.setItem(sk, sv); }, [KEY, fs.readFileSync(file, 'utf8'), PREFS, JSON.stringify({ auto: true, speed: 4 }), SKEY, JSON.stringify({ sound: false, haptics: false })]);
  await seedPage.close();
  if (noLocks) await context.addInitScript(() => { try { Object.defineProperty(Navigator.prototype, 'locks', { get: () => undefined }); } catch {} });
  const errors = [];
  const pa = await context.newPage(); pa.on('pageerror', e => errors.push(`A ${e.message}`)); await pa.goto(URL); await pa.waitForTimeout(2500);
  const pb = await context.newPage(); pb.on('pageerror', e => errors.push(`B ${e.message}`)); await pb.goto(URL); await pb.waitForTimeout(2500);
  const out = { file: file.split('/').pop(), noLocks, start: sig(await read(pa)) };
  await pa.bringToFront(); await openVisit(pa);
  // Auto plays; tap the visit's main buttons too in case Auto is waiting on a door or a filing.
  for (let t = 0; t < 10; t++) { await pa.waitForTimeout(2500); await pa.locator('[data-site-visit] button:visible').filter({ hasText: /^(next day|roll|file the report|walk past|keep going|continue)/i }).first().tap({ timeout: 800 }).catch(() => {}); }
  out.aPlayed = sig(await read(pa));
  await pb.bringToFront();
  out.bLockShown = await pb.locator('[data-tab-lock] [role=alertdialog]').isVisible().catch(() => false);
  await openVisit(pb);
  for (let t = 0; t < 4; t++) { await pb.locator('[data-site-visit] button:visible').first().tap({ timeout: 800, force: true }).catch(() => {}); await pb.waitForTimeout(700); }
  out.afterB = sig(await read(pb));
  await pa.bringToFront(); await pa.reload(); await pa.waitForTimeout(3000);
  out.aReloaded = sig(await read(pa));
  out.kept = ahead(out.aReloaded, out.aPlayed);
  out.errors = errors.slice(0, 4);
  await b.close();
  return out;
}
(async () => {
  for (const file of process.argv.slice(2)) for (const noLocks of [false, true]) console.log(JSON.stringify(await run(file, noLocks)));
})();
