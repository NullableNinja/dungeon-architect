// Q1 playtest harness: play until stuck (lead, 2026-12-26: "Tommy is stuck, can't beat his dungeon").
// A fresh company, by hand through the walkthrough, then as a reading player: after every loss it records what the game
// says (the statement's Why and fix, the Ready card, the soft-wall line, the Menu's "What should I do next?"), takes the
// statement's fix if it can, then the Menu's Go, then plays on. It stops when the same frontier dungeon is lost
// STUCK_LOSSES times in a row (default 5) or after PLAYTEST_STUCK_MINUTES (default 75) player minutes.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Journal, SAVE_KEY, company, observe, phone, sleep, stateLine } from './lib.mjs';
import { FirstTimer } from './player.mjs';

const LOSSES = Number(process.env.STUCK_LOSSES ?? 5);
const MINUTES = Number(process.env.PLAYTEST_STUCK_MINUTES ?? 75);
const HINT_LINES = /ready for dungeon|soft wall|wall|outmatched|too strong|get stronger|train|level|upgrade|why[: ]|the one fix|herd/i;

/** The statement's advice, read off the page: the Why line, its fix button, the Ready card, any wall line. */
async function readAdvice(page) {
  return page.evaluate(re => {
    const vis = e => e.checkVisibility?.() && e.getBoundingClientRect().height > 0;
    const lines = [...new Set([...document.querySelectorAll('p, h2, h3, h4, b, strong, span, li, button')].filter(vis)
      .map(e => (e.innerText || '').replace(/\s+/g, ' ').trim()).filter(t => t.length > 6 && t.length < 160 && new RegExp(re, 'i').test(t)))];
    return lines.slice(0, 12);
  }, HINT_LINES.source);
}

/**
 * `save`: start from a save (a fixture name or a path, e.g. a previous run's stuck-save.json) instead of a new company.
 * `clearAt`: pass/fail mode — stop at the first win in that dungeon. The result says how many losses came before it and
 * whether any advice (statement or Menu) pointed at training or promotion.
 */
export async function stuckWalk({ url, out, build, seed, save = null, clearAt = null }) {
  const j = new Journal(out, { scenario: save ? `stuck from ${save.split('/').pop()}` : 'stuck', build, seed, save, clearAt, losses: LOSSES, minutes: MINUTES });
  const p = await phone({ url, seed, save });
  const { page } = p;
  const bot = new FirstTimer(page, j, { label: 'stuck' });
  const t0 = Date.now();
  let wonBefore = (await company(page))?.counters?.raidsWon ?? 0;
  let streak = 0, streakDungeon = null, handled = -1, turns = 0, stuck = null, cleared = null, trainAdvised = false;
  const TRAIN = /train|promot|attribute|company level|upgrade toward/i;
  const lossLog = [];
  // Hook the statement: before the first-timer moves on, read the advice and act on it as a reading player would.
  const moveOn = bot.outcome.bind(bot);
  bot.outcome = async (c, o, back) => {
    // Each statement is handled once: after the fix and the Menu, the next visit just moves on.
    const raids = c.counters?.raids ?? 0;
    if (handled === raids) return moveOn(c, o, back);
    handled = raids;
    const d = c.lastOutcome?.dungeon ?? c.raid?.dungeon ?? c.dungeons.length;
    // Win or loss from the save's own counter, not the statement's wording (which changes between builds).
    const won = c.counters?.raidsWon ?? 0;
    const isWin = won > wonBefore;
    wonBefore = won;
    if (isWin) {
      if (clearAt && d === clearAt && !cleared) { cleared = { dungeon: d, lossesBefore: streakDungeon === d ? streak : 0, min: +((Date.now() - t0) / 60000).toFixed(1) }; await j.step(page, `WIN at D${d} after ${cleared.lossesBefore} losses in a row`, { flag: 'note' }); }
      streak = 0; streakDungeon = null; return moveOn(c, o, back);
    }
    streak = streakDungeon === d ? streak + 1 : 1; streakDungeon = d;
    const advice = await readAdvice(page);
    if (advice.some(a => TRAIN.test(a))) trainAdvised = true;
    const entry = { raids: c.counters?.raids, dungeon: d, streak, advice, state: stateLine(c), min: +((Date.now() - t0) / 60000).toFixed(1) };
    await j.step(page, `Loss ${streak} in a row at D${d}: the statement says`, { flag: streak >= 3 ? 'confused' : 'note', detail: advice.join(' | ') });
    // The statement's fix, if the player can take it now (its "Do it").
    const doIt = page.getByRole('button', { name: /^do it/i }).first();
    if (await doIt.isVisible().catch(() => false) && await doIt.isEnabled().catch(() => false)) {
      entry.fix = (await doIt.innerText()).replace(/\s+/g, ' '); await doIt.tap().catch(() => {}); await sleep(900);
      await j.step(page, `Took the statement's fix: ${entry.fix}`, { detail: (await observe(page)).room });
      for (let i = 0; i < 4 && (await observe(page)).dialogs.length; i++) await bot.turn();
    }
    // Then the Menu's "What should I do next?", and its Go.
    const menu = page.locator('[data-help-menu]');
    if (await menu.isVisible().catch(() => false)) {
      await menu.first().tap().catch(() => {}); await sleep(600);
      const card = page.locator('[data-next-answer]');
      if (await card.isVisible().catch(() => false)) {
        if (TRAIN.test(await card.innerText())) trainAdvised = true;
        entry.next = { kind: await card.getAttribute('data-next-answer'), step: await card.getAttribute('data-step'), text: (await card.innerText()).replace(/\s+/g, ' ').slice(0, 240) };
        await j.step(page, `Menu “What should I do next?”: ${entry.next.text.slice(0, 140)}`, { detail: `${entry.next.kind} ${entry.next.step}` });
        const go = card.locator('[data-next-go]');
        if (entry.next.step !== 'resume-raid' && await go.isVisible().catch(() => false)) { await go.tap().catch(() => {}); await sleep(1200); entry.wentTo = (await observe(page)).room; await j.step(page, `After the Menu's Go: ${entry.wentTo}`); }
        else await page.keyboard.press('Escape');
      } else { await j.step(page, 'The Menu opened without a "What should I do next?" card', { flag: 'confused' }); await page.keyboard.press('Escape'); }
    }
    lossLog.push(entry);
    if (streak >= LOSSES) { stuck = entry; await j.step(page, `STUCK: Dungeon ${d} lost ${streak} times in a row`, { flag: 'dead-end', detail: JSON.stringify(entry).slice(0, 800) }); return true; }
    // Back to the statement if the fix or Go moved us away; the first-timer then takes Next raid / Defend.
    return true;
  };
  await j.step(page, 'Fresh company on the preview');
  while (!stuck && !cleared && turns++ < 20000 && (Date.now() - t0) / 60000 < MINUTES) {
    let ok;
    try { ok = await Promise.race([bot.turn(), new Promise(r => setTimeout(() => r('timeout'), 90_000))]); } catch (e) { await j.step(page, `Stopped: ${String(e.message).split('\n')[0]}`, { flag: 'bug' }); break; }
    if (ok === 'timeout') await j.step(page, 'A turn hung for 90 s; moving on', { flag: 'note' });
    if (Date.now() - (bot.beat ?? t0) > 180_000) { bot.beat = Date.now(); await j.step(page, `Heartbeat ${((Date.now() - t0) / 60000).toFixed(0)} min: ${(await observe(page)).room}`); }
  }
  const c = await company(page);
  await j.step(page, `End: ${stuck ? `stuck at D${stuck.dungeon}` : 'not stuck within the time limit'}`, { detail: stateLine(c) });
  // Keep the stuck company as a save (same format as tests/fixtures/saves), so the wall can be replayed and its fixes tried.
  const raw = await page.evaluate(k => { window.dispatchEvent(new Event('pagehide')); return localStorage.getItem(k); }, SAVE_KEY).catch(() => null);
  if (raw) writeFileSync(resolve(out, 'stuck-save.json'), raw);
  // A clear with no loss never shows the loss advice: it passes, and says the advice went untested.
  const adviceTested = lossLog.some(e => e.dungeon === clearAt);
  const verdict = clearAt ? { pass: !!cleared && cleared.lossesBefore < 4 && (!adviceTested || trainAdvised), cleared, trainAdvised, adviceTested } : null;
  if (verdict) await j.step(page, `VERDICT: ${verdict.pass ? 'PASS' : 'FAIL'} — D${clearAt} ${cleared ? `cleared after ${cleared.lossesBefore} losses` : 'not cleared'}; ${adviceTested ? `advice ${trainAdvised ? 'did' : 'did not'} point at training` : 'no loss there, so the loss advice went untested'}`, { flag: verdict.pass ? 'note' : 'dead-end' });
  j.write({ stuck, cleared, trainAdvised, verdict, lossLog, end: stateLine(c) });
  await p.close();
  return { stuck, cleared, trainAdvised, verdict, losses: lossLog.length, end: stateLine(c) };
}
