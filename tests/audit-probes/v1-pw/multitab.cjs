// REX-01 / VERA-04 re-run on the v1.0 UI: a stale second tab must never overwrite the first tab's progress, with Web
// Locks and without them (browsers before Safari 15.4 / Chrome 69 fall back to the save revision and storage events).
//   NODE_PATH=../../e2e/node_modules URL=http://localhost:4391/ node multitab.cjs ../../fixtures/saves/8h.json
const fs = require('fs'); const L = require('../rex-pw/lib.cjs');
const sig = c => c && `raids=${c.counters.raids} gold=${c.gold} raid=${c.raid ? c.raid.stage + '@t' + c.raid.turn : 'none'} outcome=${!!c.lastOutcome}`;
async function run(noLocks) {
  const b = await L.launch();
  const context = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  await L.seed(context, { [L.KEY]: fs.readFileSync(process.argv[2], 'utf8'), [L.SKEY]: JSON.stringify({ sound: false, haptics: false, speed: 4, autopilot: 'roll' }) });
  if (noLocks) await context.addInitScript(() => { try { Object.defineProperty(Navigator.prototype, 'locks', { get: () => undefined }); } catch {} });
  const out = { noLocks };
  const pa = await context.newPage(); await pa.goto(L.URL); await pa.waitForTimeout(2500);
  const pb = await context.newPage(); await pb.goto(L.URL); await pb.waitForTimeout(2500);
  out.start = sig(await L.company(pa));
  // A plays: collect, Defend, open the doors, let Auto-roll run 20 s.
  await pa.bringToFront();
  const sheet = pa.getByRole('dialog', { name: 'While you were away' });
  if (await sheet.isVisible().catch(() => false)) await sheet.getByRole('button', { name: /^collect all$/i }).click().catch(() => {});
  await pa.keyboard.press('Escape').catch(() => {});
  await pa.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: /^(defend|resume)$/i }).click({ force: true }).catch(() => {});
  await pa.waitForTimeout(1500);
  await pa.getByRole('button', { name: /^open the doors$/i }).click({ force: true }).catch(() => {});
  await pa.waitForTimeout(20_000);
  out.aPlayed = sig(await L.company(pa));
  // B, the stale tab, takes an action (whatever it can reach): Collect, Defend.
  await pb.bringToFront();
  out.bLockShown = await pb.locator('[data-tab-lock] [role=alertdialog]').isVisible().catch(() => false);
  const bs = pb.getByRole('dialog', { name: 'While you were away' });
  if (await bs.isVisible().catch(() => false)) await bs.getByRole('button', { name: /^collect all$/i }).click({ force: true }).catch(() => {});
  await pb.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: /^(defend|resume)$/i }).click({ force: true }).catch(() => {});
  await pb.waitForTimeout(4000);
  out.afterB = sig(await L.company(pb));
  await pa.reload(); await pa.waitForTimeout(2500);
  out.aReloaded = sig(await L.company(pa));
  out.kept = out.aReloaded === out.aPlayed || (await L.company(pa)).counters.raids >= 0 && out.afterB === out.aPlayed;
  await b.close();
  return out;
}
(async () => { for (const noLocks of [false, true]) console.log(JSON.stringify(await run(noLocks))); })();
