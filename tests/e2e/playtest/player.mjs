// Q1 playtest harness: the first-timer. It plays the way a new player does — read what is on top, follow the loudest
// hint, tap the obvious button — and records every step. It flags the moments a first-timer would be stuck:
//   confused   nothing on screen says what to do next (or two things contradict)
//   dead-end   a hint or button leads somewhere with nothing to do
//   misleading a tap changed nothing, or did something other than its label
//   bug        page errors, sideways scroll, a stuck overlay
// Time: the bot plays in real time (animations and fights run at the speed the player picked); only idle time — a
// pocketed phone, a greyed-out Defend — jumps the game clock. Session budgets are wall-clock "player minutes".
// It never reads the code to decide; only the accessible page (names, roles, dialogs) and the save (for the journal).
import { company, idle, observe, sleep } from './lib.mjs';

const ADVANCE = /^(got it|next|ok(ay)?|continue|show me|let'?s go|start|begin|understood|nice|great|sounds good|close tip|done)\b/i;
const DISMISS = /^(close|×|✕|dismiss|not now|later|skip tip|skip|cancel|back|keep defending)\b/i;
const PRIMARY = /^(sign off|open the doors|approve|buy|train|upgrade|staff|post |collect( all)?|claim|hire|take|accept|sign|file it|continue|back to the dungeon|got it|next|done|ok|start|roll dice|boss! roll dice|fight|go in|go down|yes)/i;
const HINT = /free hire|something (free|to claim|waiting)|to claim|\bready\b|new!|\bfree\b|\bclaim\b(?!ed)|collect\b|\d+ to do|in the in-tray|waiting/i;

export class FirstTimer {
  constructor(page, journal, { auto = false, label = 'hand' } = {}) {
    this.page = page; this.j = journal; this.auto = auto; this.label = label;
    this.seenTips = new Set(); this.hintTries = new Map(); this.lastSig = ''; this.sameSig = 0; this.raidsSeen = 0; this.shotStage = new Set();
  }

  async sig() { const c = await company(this.page); const o = await observe(this.page); return { c, o, s: JSON.stringify([c?.gold, c?.souls, c?.counters?.raids, c?.raid?.stage, c?.raid?.turn, c?.raid?.pos, c?.monsters?.length, o.room, o.dialogs.map(d => d.name), c?.lastOutcome ? 1 : 0]) }; }

  btn(o, re, { inDialog = false } = {}) { return o.buttons.find(b => !b.disabled && b.onTop && re.test(b.name)); }

  async tapByName(name, scope = this.page) {
    const loc = scope.getByRole('button', { name, exact: true }).or(scope.getByRole('menuitem', { name, exact: true })).or(scope.getByRole('tab', { name, exact: true }));
    const visible = [];
    for (const l of await loc.all()) if (await l.isVisible().catch(() => false)) visible.push(l);
    if (!visible.length) return false;
    await visible[visible.length - 1].tap({ timeout: 4000 }).catch(async () => { await visible[visible.length - 1].click({ timeout: 2000, force: true }).catch(() => {}); });
    await sleep(350);
    return true;
  }

  /** One decision. Returns false when the session should stop (nothing at all to do). */
  async turn() {
    const { page, j } = this;
    const { c, o, s } = await this.sig();
    if (o.scrollX) await j.step(page, `Page scrolls sideways in ${o.room || 'this screen'}`, { flag: 'bug' });
    // Stuck detector: the same screen and save after several decisions.
    // A fight at 1× legitimately holds the same screen for a while: it is timed separately in raid().
    if (c?.raid?.stage === 'battle') this.sameSig = 0;
    else if (s === this.lastSig) this.sameSig++; else { this.sameSig = 0; this.lastSig = s; }
    if (this.sameSig === 4) await j.step(page, `Stuck: four taps in a row changed nothing (${o.room}${o.dialogs.length ? ` / ${o.dialogs.map(d => d.name).join(', ')}` : ''})`, { flag: 'dead-end', detail: o.buttons.filter(b => b.onTop && !b.disabled).map(b => b.name).slice(0, 12).join(' · ') });
    if (this.sameSig >= 4) { await this.escape(o); if (this.sameSig > 8) return false; }

    // 1. A dialog or tip on top: read it, then tap its way forward.
    const top = o.dialogs.at(-1);
    if (top) return this.dialog(top, o, c);
    // 2. In a raid.
    // The raid room's header reads "Raid N · Dungeon M"; a battle replaces it with the battle controls.
    if (c?.raid && (/^(Raid|Champion raid) /.test(o.room) || await page.locator('[data-raid-mode-chip], .v4-battle-controls').first().isVisible().catch(() => false))) return this.raid(c, o);
    // 3. A results statement.
    // The statement's coach hand points at "Next raid"; a first-timer follows it.
    const back = this.btn(o, /^next raid/i) || this.btn(o, /^play the next raid/i) || this.btn(o, /^back to the dungeon$/i);
    if (c?.lastOutcome && back) return this.outcome(c, o, back);
    // 4. Between raids: follow the loudest hint, else Defend.
    return this.home(c, o);
  }

  async dialog(top, o, c) {
    const { page, j } = this;
    const key = `${top.name}`;
    const first = !this.seenTips.has(key);
    this.seenTips.add(key);
    // Two dialogs that open each other (a board and its node) would loop for ever: after 6 visits, close it instead.
    // Counted per raid: the incident report recurs every raid and is not a loop.
    const raids = (c ?? await company(page))?.counters?.raids;
    if (!this.dialogVisits || this.dialogRaids !== raids) { this.dialogVisits = new Map(); this.dialogRaids = raids; }
    const visits = (this.dialogVisits.get(key) ?? 0) + 1; this.dialogVisits.set(key, visits);
    if (visits === 6) await j.step(page, `Dialog “${top.name}” keeps coming back (6 times); closing it`, { flag: 'note' });
    if (visits >= 6 && visits % 6 === 0) {
      const close = page.getByRole('dialog').last().getByRole('button', { name: /^(close|×|done|back)/i }).first();
      if (await close.isVisible().catch(() => false)) await close.tap().catch(() => {}); else if (!/^(Raid|Champion raid) /.test(o.room)) await page.keyboard.press('Escape');
      await sleep(400); return true;
    }
    const dlg = page.getByRole('dialog').last();
    // Every visible, enabled button of the top dialog, with its index (so the tap hits exactly the one read).
    const all = dlg.getByRole('button');
    const cands = await all.evaluateAll(els => els.map((e, i) => ({ i, t: (e.innerText || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim(), off: e.disabled || e.getAttribute('aria-disabled') === 'true', vis: !!e.checkVisibility?.() }))).catch(() => []);
    const live = cands.filter(b => b.t && b.vis && !b.off);
    const names = live.map(b => b.t);
    // On Auto, a dialog that offers to keep autopilot gets that answer.
    let pick = (this.auto && names.find(n => /keep autopilot|let autopilot|auto/i.test(n))) || names.find(n => PRIMARY.test(n) && !DISMISS.test(n)) || names.find(n => ADVANCE.test(n)) || names.find(n => !DISMISS.test(n)) || names.find(n => DISMISS.test(n));
    if (first) await j.step(page, `Dialog “${top.name}”: ${top.text.slice(0, 160)}`, { detail: `buttons: ${names.slice(0, 10).join(' · ')}` });
    if (!pick) { await page.keyboard.press('Escape'); await j.step(page, `Dialog “${top.name}” has no button I can see; pressed Escape`, { flag: 'dead-end' }); return true; }
    // Tap the very button read above, by index. Never Escape here: on the raid room Escape is "back to Dungeons",
    // which a phone player cannot press.
    const target = all.nth(live[names.indexOf(pick)].i);
    await target.tap({ timeout: 4000 }).catch(() => target.click({ force: true, timeout: 2000 }).catch(() => {}));
    await sleep(400);
    if (first) await j.step(page, `Tapped “${pick}”`, { shot: false });
    return true;
  }

  async raid(c, o) {
    const { page, j } = this;
    const r = c.raid;
    if (r.raidNo !== this.curRaid) { this.curRaid = r.raidNo; this.raidsSeen++; this.raidStart = await page.evaluate(() => Date.now()); await j.step(page, `Raid ${r.raidNo} in Dungeon ${r.dungeon} begins (${r.heroes?.length ?? '?'} heroes)`); if (this.auto) await this.autopilotOn(); }
    if (!this.shotStage.has(r.stage)) { this.shotStage.add(r.stage); await j.step(page, `First “${r.stage}” stage: ${o.status.slice(0, 2).join(' / ') || o.buttons.filter(b => b.onTop && !b.disabled).slice(-4).map(b => b.name).join(' · ')}`); }
    // The walkthrough can hide the mode chip (no Auto yet): an Auto player plays by hand until it is offered.
    const chipShown = await page.locator('[data-raid-mode-chip]').isVisible().catch(() => false);
    if (this.auto && !chipShown && !this.noChipNoted) { this.noChipNoted = true; await j.step(page, 'No Autopilot control on this raid; playing it by hand', { flag: 'note' }); }
    const handRaid = this.handRaidAfter !== undefined && (c.counters?.raids ?? 0) <= this.handRaidAfter + 1;
    if (this.auto && chipShown && handRaid) { /* this one is played by hand, as the pause card asked */ }
    else if (this.auto && chipShown) {
      // Something turned autopilot off (a lost streak pause, a hand-only raid): turn it back on, as an Auto player would.
      if (this.sameSig >= 2 || !(await page.locator('[data-raid-mode-chip][data-auto]').count())) await this.autopilotOn();
      await sleep(2000); return true;
    }
    const pick = {
      roll: page.getByRole('button', { name: /^(?:boss! )?roll dice$/i }),
      fork: page.getByRole('group', { name: 'Choose a corridor' }).getByRole('button').first(),
      pick: page.locator('.v5-sheet').getByRole('button').first(),
      memo: page.locator('.v5-memo button:not([disabled])').first(),
      build: page.getByRole('dialog', { name: /^build site/i }).getByRole('radio').first(),
      battle: null,
    }[r.stage];
    if (r.stage === 'battle') {
      // A first-timer watches the fight; the clock runs it at the chosen speed. Over 3 game minutes is flagged, then skipped.
      const key = `${r.raidNo}/${r.turn}/${r.pos}`;
      if (this.battleKey !== key) { this.battleKey = key; this.battleT0 = Date.now(); this.battleFlagged = false; }
      await sleep(1500);
      const secs = (Date.now() - this.battleT0) / 1000;
      if (secs > 180 && !this.battleFlagged) { this.battleFlagged = true; await j.step(page, `A fight has run ${Math.round(secs)} s at 1× and is still going`, { flag: 'note' }); }
      const skip = page.locator('.v4-battle-controls').getByRole('button', { name: /^skip\s*›?$/i });
      const fight = page.locator('.v4-battle-controls').getByRole('button', { name: /^fight/i });
      if (await fight.isVisible().catch(() => false)) await fight.tap().catch(() => {});
      else if (secs > 180 && await skip.isVisible().catch(() => false)) await skip.tap().catch(() => {});
      return true;
    }
    // After a roll the die can wait on a Red Tape nudge (−1 / Keep / +1): a first-timer keeps what they rolled.
    const keep = page.getByRole('button', { name: /^keep\b/i });
    if (r.stage === 'roll' && await keep.first().isVisible().catch(() => false)) {
      if (!this.shotStage.has('red-tape')) { this.shotStage.add('red-tape'); await j.step(page, 'After the roll: a Red Tape −1 / Keep / +1 choice; Roll dice is greyed under it'); }
      await keep.first().tap().catch(() => {}); await sleep(900); return true;
    }
    if (!pick || !await pick.first().isVisible().catch(() => false)) { await sleep(800); return true; }
    await pick.first().tap({ timeout: 4000 }).catch(() => {});
    if (r.stage === 'build') await page.getByRole('button', { name: /^sign off on this job$/i }).tap({ timeout: 4000 }).catch(() => {});
    await sleep(900);
    return true;
  }

  async autopilotOn() {
    const { page, j } = this;
    const chip = page.locator('[data-raid-mode-chip]');
    if (!await chip.isVisible().catch(() => false)) return;
    if (await chip.getAttribute('data-auto')) return;
    await chip.tap();
    await sleep(400);
    await j.step(page, 'Opened the raid mode chip to find Auto');
    const pop = page.getByRole('dialog').last();
    const choices = (await pop.getByRole('radio').allInnerTexts().catch(() => [])).concat(await pop.getByRole('button').allInnerTexts().catch(() => []));
    const autoChoice = pop.getByRole('radio', { name: /continue|keep going|full|all/i }).or(pop.getByRole('button', { name: /auto.?continue|keep going/i })).first();
    if (await autoChoice.isVisible().catch(() => false)) await autoChoice.tap();
    else { const any = pop.getByRole('radio').last(); if (await any.isVisible().catch(() => false)) await any.tap(); else await j.step(page, 'No Auto option I could find in the mode pop-over', { flag: 'confused', detail: choices.join(' · ') }); }
    const speed = pop.getByRole('button', { name: '4×' });
    if (await speed.isVisible().catch(() => false)) await speed.tap();
    await j.step(page, `Picked Auto in the pop-over (choices: ${choices.map(s => s.replace(/\s+/g, ' ')).join(' · ').slice(0, 200)})`);
    const done = pop.getByRole('button', { name: /^done$/i });
    if (await done.isVisible().catch(() => false)) await done.tap();
  }

  async outcome(c, o, back) {
    const { page, j } = this;
    const won = c.lastOutcome?.won ?? c.lastOutcome?.result;
    const mins = this.raidStart ? ((await page.evaluate(() => Date.now()) - this.raidStart) / 60000).toFixed(1) : '?';
    await j.step(page, `Raid over (${won === true ? 'won' : won === false ? 'lost' : JSON.stringify(won)}) after ${mins} game min; statement shows`, { detail: o.text.slice(0, 400) });
    // Auto paused after a loss streak: follow the card's loud button ("Try this one by hand") and play that raid by hand.
    // (00's first runs pressed Retry here and re-armed Auto, which made the pause look late: see 00 Q1-005's correction.)
    const byHand = this.auto && o.buttons.find(b => b.onTop && !b.disabled && /^try this one by hand/i.test(b.name));
    if (byHand) { await j.step(page, 'Autopilot paused; following “Try this one by hand”', { flag: 'note' }); this.handRaidAfter = c.counters?.raids; await this.tapByName(byHand.name); return true; }
    await this.tapByName(back.name);
    return true;
  }

  async home(c, o) {
    const { page, j } = this;
    // A raid is on but its view is not: say so once per raid, try the loudest hint once, then Resume (the red button).
    if (c?.raid) {
      const key = `left:${c.raid.raidNo}:${c.raid.stage}`;
      if (!this.hintTries.has(key)) { this.hintTries.set(key, 1); await j.step(page, `Out of the raid view mid-raid (stage ${c.raid.stage}) in ${o.room}`, { flag: 'confused', detail: o.buttons.filter(b => b.onTop && !b.disabled).map(b => b.name).slice(0, 12).join(' · ') }); }
      else {
        const resume = page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: /^resume/i });
        if (await resume.isVisible().catch(() => false)) { await resume.tap().catch(() => {}); await sleep(500); return true; }
      }
    }
    const hk = n => n.replace(/\d+/g, '#'); // "Main Street 2 of 14" and "1 of 14" are the same hint
    const hints = o.buttons.filter(b => b.onTop && !b.disabled && HINT.test(b.name) && (this.hintTries.get(hk(b.name)) ?? 0) < 2);
    if (hints.length && !this.auto) {
      const h = hints[0];
      this.hintTries.set(hk(h.name), (this.hintTries.get(hk(h.name)) ?? 0) + 1);
      // Hints come back once the raid count moves on: a later visit may find something new.
      if (this.hintRaids !== c?.counters?.raids) { this.hintRaids = c?.counters?.raids; if (this.hintTries.size > 40) this.hintTries.clear(); }
      const before = JSON.stringify([c?.gold, c?.monsters?.length, o.room]);
      await j.step(page, `Following the hint “${h.name.slice(0, 80)}”`);
      await this.tapByName(h.name);
      await this.roomActions();
      const after = await company(page);
      const o2 = await observe(page);
      if (JSON.stringify([after?.gold, after?.monsters?.length, o2.room]) === before) await j.step(page, `The hint “${h.name.slice(0, 60)}” led nowhere I could act on`, { flag: 'dead-end' });
      return true;
    }
    const defend = page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: /^(?:defend|resume)/i });
    if (await defend.isVisible().catch(() => false)) {
      if (await defend.getAttribute('aria-disabled') === 'true') { await j.step(page, `Defend is greyed out: ${o.status.join(' / ').slice(0, 120)}`, { flag: 'confused' }); await idle(page, 60_000); return true; /* idle: a real wait */ }
      await defend.tap({ timeout: 4000 }).catch(() => {});
      await sleep(500);
      return true;
    }
    await j.step(page, `No Defend button and no hint in ${o.room}`, { flag: 'confused' });
    await this.escape(o);
    return true;
  }

  /** Inside a room a hint opened: do the obvious thing (hire, claim, collect, staff) once or twice. */
  async roomActions() {
    const { page, j } = this;
    await sleep(500);
    for (let i = 0; i < 6; i++) {
      const o = await observe(page);
      if (o.dialogs.length) { await this.dialog(o.dialogs.at(-1), o, null); continue; }
      const act = o.buttons.find(b => b.onTop && !b.disabled && /^(hire|claim|collect|take|staff it|relocate|fix\b|best team|auto.?staff|equip|merge|accept|open|go)\b|free\b/i.test(b.name) && !/^go (in|down)/i.test(b.name) && (this.hintTries.get(`act:${b.name}`) ?? 0) < (/^go$/i.test(b.name) ? 2 : 3));
      if (!act) { await j.step(page, `In ${o.room || 'this room'}: no obvious action left`, { detail: o.buttons.filter(b => b.onTop && !b.disabled).map(b => b.name).slice(0, 14).join(' · ') }); return; }
      this.hintTries.set(`act:${act.name}`, (this.hintTries.get(`act:${act.name}`) ?? 0) + 1);
      await j.step(page, `In ${o.room}: tapped “${act.name.slice(0, 80)}”`, { shot: false });
      await this.tapByName(act.name);
    }
  }

  async escape(o) {
    const { page } = this;
    if (!/^(Raid|Champion raid) /.test(o.room)) await page.keyboard.press('Escape').catch(() => {});
    const d = o.buttons.find(b => b.onTop && !b.disabled && DISMISS.test(b.name));
    if (d) await this.tapByName(d.name);
  }
}
