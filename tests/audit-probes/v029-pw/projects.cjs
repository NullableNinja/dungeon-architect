// Special Projects under triple taps (Projects.tsx / projects.ts): Send him in, Roll dice, Finish it, File the report;
// Overtime: open, Clock in, Clock out, File the timesheet. Tickets, souls, bones, inventory and bests checked after
// each burst; a reload in the middle of each run; Escape / Back out of the overlay and back in.
//   node projects.cjs [save] [390x844]
const V = require('./lib.cjs');
const name = process.argv[2] || '20h.json'; const [w, h] = (process.argv[3] || '390x844').split('x').map(Number);
(async () => {
  const b = await V.launch(); const log = []; const L = s => { log.push(s); console.log(s); };
  const { p, errs } = await V.open(b, { w, h, save: V.save(name) });
  await V.closeAway(p); await V.skipTips(p);
  const pj = c => JSON.stringify({ t: c.projects?.tickets, tk: c.projects?.takeover && { turn: c.projects.takeover.turn, dmg: c.projects.takeover.dmg, done: !!c.projects.takeover.done, ms: c.projects.takeover.milestones }, ot: c.projects?.overtime && { floor: c.projects.overtime.floor, bank: c.projects.overtime.bank, done: !!c.projects.overtime.done }, best: c.projects?.best, runs: c.projects?.runs, paid: c.projects?.paid });
  const snap = async tag => { const c = await V.company(p); const st = await V.state(p); L(`[${tag}] ${JSON.stringify(V.inv(c))} ${pj(c)} dialogs=${JSON.stringify(st.dialogs)}${st.crashed ? ' CRASH' : ''}${st.bad.length ? ' bad:' + st.bad : ''}${st.sideScroll ? ' sideScroll' : ''}`); return c; };
  const toDungeons = async () => { await V.bar(p, 'Dungeons').tap().catch(() => {}); await p.waitForTimeout(700); const back = p.getByRole('button', { name: /^back to the dungeon/i }); if (await back.isVisible().catch(() => false)) { await back.tap(); await p.waitForTimeout(700); } await V.skipTips(p); };
  await toDungeons();
  // Make sure no raid is in progress (projects are blocked by one)
  let c = await snap('start');
  if (c.raid) L('raid in progress: ' + c.raid.stage);
  const chip = p.locator('[data-projects-chip]');
  L('chip: ' + (await chip.textContent().catch(() => 'none')).trim());
  await chip.tap(); await p.waitForTimeout(700);
  L('hub buttons: ' + (await V.dump(p, '[role=dialog]:last-of-type')).join(' | ').slice(0, 300));
  const send = p.locator('[data-start-takeover]');
  L('send burst ' + await V.burst(p, send)); await p.waitForTimeout(1200);
  c = await snap('after send');
  const toasts = await p.locator('[role=status], [role=alert], .v4-toast').allTextContents().catch(() => []); L('toasts: ' + toasts.map(t => t.trim()).filter(Boolean).slice(0, 4).join(' | '));
  // Roll triple
  L('roll burst ' + await V.burst(p, p.locator('[data-roll-takeover]'))); await p.waitForTimeout(1000);
  c = await snap('after roll x3');
  // DOM vs store: Banked number
  const banked = await p.locator('.pa-nums-line').textContent().catch(() => ''); L('dom banked: ' + banked + ' store dmg=' + c.projects?.takeover?.dmg);
  // reload mid takeover
  await p.reload(); await p.waitForTimeout(2500); await V.closeAway(p); await toDungeons();
  c = await snap('after reload');
  await chip.tap(); await p.waitForTimeout(800);
  L('after reload chip opens: ' + JSON.stringify((await V.state(p)).dialogs));
  // Escape closes overlay? then reopen
  await p.keyboard.press('Escape'); await p.waitForTimeout(500); L('after Escape: ' + JSON.stringify((await V.state(p)).dialogs));
  if (!(await V.state(p)).dialogs.length) { await chip.tap(); await p.waitForTimeout(800); }
  // browser Back
  await p.goBack().catch(() => {}); await p.waitForTimeout(700); L('after Back: ' + JSON.stringify((await V.state(p)).dialogs) + ' title=' + (await V.state(p)).title);
  if (!(await V.state(p)).dialogs.length) { await toDungeons(); await chip.tap(); await p.waitForTimeout(800); }
  L('finish burst ' + await V.burst(p, p.locator('[data-finish-takeover]'))); await p.waitForTimeout(1500);
  c = await snap('after finish x3');
  L('file burst ' + await V.burst(p, p.locator('[data-file-takeover]'))); await p.waitForTimeout(1500);
  c = await snap('after file x3');
  for (let k = 0; k < 3 && (await V.state(p)).dialogs.length; k++) { await p.keyboard.press('Escape'); await p.waitForTimeout(400); }
  L('chip after file visible=' + await chip.isVisible().catch(() => false) + ' dialogs=' + JSON.stringify((await V.state(p)).dialogs));
  await p.screenshot({ path: `${V.OUT}/projects-${name}-${w}-afterfile.png` });
  // Overtime
  if (!(await V.state(p)).dialogs.length) { await chip.tap(); await p.waitForTimeout(800); }
  L('ot open burst ' + await V.burst(p, p.locator('[data-start-overtime]'))); await p.waitForTimeout(1200);
  c = await snap('after ot open x3');
  for (let k = 0; k < 2; k++) { L('clock in burst ' + await V.burst(p, p.locator('[data-clock-in]'))); await p.waitForTimeout(1200); c = await snap('after clock in x3'); }
  const domBank = await p.locator('.pa-bank').getAttribute('aria-label').catch(() => null); L('dom bank: ' + domBank);
  await p.reload(); await p.waitForTimeout(2500); await V.closeAway(p); await toDungeons(); await p.screenshot({ path: `${V.OUT}/projects-${name}-${w}-otreload.png` }); await chip.tap({ timeout: 5000 }).catch(e => L('chip after reload: ' + e.message.split('\n')[0])); await p.waitForTimeout(800);
  c = await snap('ot after reload');
  const souls0 = c.souls, bones0 = c.bones, inv0 = c.inventory.length; const bank = c.projects?.overtime?.bank;
  if (await p.locator('[data-clock-out-ot]').isVisible().catch(() => false)) {
    L('clock out burst ' + await V.burst(p, p.locator('[data-clock-out-ot]'))); await p.waitForTimeout(1500);
    c = await snap('after clock out x3'); L(`souls +${Math.round(c.souls - souls0)} (bank ${bank?.souls}) bones +${Math.round(c.bones - bones0)} (bank ${bank?.bones}) items +${c.inventory.length - inv0} (crates ${bank?.crates})`);
  }
  L('file ot burst ' + await V.burst(p, p.locator('[data-file-overtime]'))); await p.waitForTimeout(1200);
  c = await snap('after file ot x3');
  L('errors ' + JSON.stringify(errs.filter(e => !/AudioContext/.test(e))));
  await p.screenshot({ path: `${V.OUT}/projects-${name}-${w}.png` });
  require('fs').writeFileSync(`${V.OUT}/projects-${name}-${w}.log`, log.join('\n'));
  await b.close();
})();
