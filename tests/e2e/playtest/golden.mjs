// Q1 playtest harness: a golden save. Three questions, each answered with shots: what should I do next (does the game
// say, and where), can I find it (walk the rooms the bar offers), does it pay off (play on and compare the save).
import { Journal, company, observe, phone, pocket, sleep, stateLine } from './lib.mjs';
import { FirstTimer } from './player.mjs';

const MINUTES = Number(process.env.PLAYTEST_GOLDEN_MINUTES ?? 10);

export async function goldenWalk({ url, save, out, build, seed }) {
  const j = new Journal(out, { scenario: `golden-${save}`, build, seed, save, minutes: MINUTES });
  const p = await phone({ url, save, seed });
  const { page } = p;
  await sleep(1500);
  const before = await company(page);
  const o0 = await observe(page);
  await j.step(page, `Loaded ${save}: first screen`, { detail: `${o0.dialogs.map(d => `[${d.name}] ${d.text.slice(0, 200)}`).join(' ')} ${o0.text.slice(0, 300)}` });
  const bot = new FirstTimer(page, j, { label: save });
  // Clear whatever greets the player (away sheet, tips), reading each.
  for (let i = 0; i < 6 && (await observe(page)).dialogs.length; i++) await bot.turn();

  // 1. What should I do next? The menu's helper, if there is one.
  const menu = page.getByRole('button', { name: 'Menu' });
  if (await menu.isVisible().catch(() => false)) {
    await menu.tap(); await sleep(400);
    const items = (await page.getByRole('menuitem').allInnerTexts().catch(() => [])).map(s => s.replace(/\s+/g, ' ').trim());
    await j.step(page, 'Menu opened looking for “what next”', { detail: items.join(' · ') });
    // S6's Menu shows its answer as a card ([data-next-answer]) at the top of the sheet; older menus had no helper.
    const card = page.locator('[data-next-answer]');
    if (await card.isVisible().catch(() => false)) {
      await j.step(page, `“What should I do next?”: ${(await card.innerText()).replace(/\s+/g, ' ').slice(0, 200)}`, { detail: `${await card.getAttribute('data-next-answer')} ${await card.getAttribute('data-step')}` });
      await page.keyboard.press('Escape');
      const close = page.getByRole('dialog').last().getByRole('button', { name: /^(close|done|×)/i }).first();
      if (await close.isVisible().catch(() => false)) await close.tap();
      await sleep(300);
    } else {
    const next = page.getByRole('menuitem', { name: /what (should|do) i do|next/i }).first();
    if (await next.isVisible().catch(() => false)) {
      await next.tap(); await sleep(600);
      const o = await observe(page);
      await j.step(page, `“What next” says: ${(o.dialogs.at(-1)?.text ?? o.text).slice(0, 200)}`);
      await page.keyboard.press('Escape');
      const close = page.getByRole('dialog').last().getByRole('button', { name: /^(close|done|got it|×)/i }).first();
      if (await close.isVisible().catch(() => false)) await close.tap();
    } else { await j.step(page, 'The menu has no “what should I do next?” entry', { flag: 'confused', detail: items.join(' · ') }); await page.keyboard.press('Escape'); }
    }
    await sleep(300);
  }

  // 2. Can I find it? Each bar room, with what it is asking for (red dots, Defend's status).
  const nav = page.getByRole('navigation', { name: 'Main' });
  const barNames = await nav.getByRole('button').evaluateAll(els => els.map(e => e.getAttribute('aria-label') || e.innerText.replace(/\s+/g, ' ').trim())).catch(() => []);
  await j.step(page, `Bar: ${barNames.join(' | ')}`);
  for (const room of ['Town', 'Dungeons', 'Crew', 'HQ']) {
    const item = nav.getByRole('button', { name: new RegExp(`^${room}(,|$)`, 'i') });
    if (!await item.isVisible().catch(() => false)) continue;
    await item.tap().catch(() => {}); await sleep(700);
    for (let i = 0; i < 3 && (await observe(page)).dialogs.length; i++) await bot.turn();
    const o = await observe(page);
    const asks = o.buttons.filter(b => b.onTop && !b.disabled && /free|claim|ready|collect|\d+ to do|waiting|new\b|upgrade|hire/i.test(b.name)).map(b => b.name.slice(0, 70));
    await j.step(page, `${room}: ${o.room} — asks: ${asks.slice(0, 5).join(' · ') || 'nothing highlighted'}`, { detail: `small text nodes <11px: ${o.smallText}` });
  }

  // 3. Does it pay off? Play on as a returning player for MINUTES, then pocket for an hour.
  const t0 = Date.now();
  let turns = 0;
  while (turns++ < 4000 && (Date.now() - t0) / 60000 < MINUTES) {
    if (!await bot.turn()) break;
    if (p.errors.length) for (const e of p.errors.splice(0)) await j.step(page, `Browser error: ${e.slice(0, 160)}`, { flag: 'bug' });
  }
  const mid = await company(page);
  await j.step(page, `After ${MINUTES} min of play`, { detail: `before: ${stateLine(before)} → after: ${stateLine(mid)}` });
  await pocket(page, 3_600_000);
  await j.step(page, 'Back after 1 hour away');
  for (let i = 0; i < 4 && (await observe(page)).dialogs.length; i++) await bot.turn();
  const after = await company(page);
  await j.step(page, 'After collecting the hour away', { detail: stateLine(after) });
  const result = { before: stateLine(before), mid: stateLine(mid), after: stateLine(after), goldGain: (mid?.gold ?? 0) - (before?.gold ?? 0), awayGain: (after?.gold ?? 0) - (mid?.gold ?? 0), raids: (mid?.counters?.raids ?? 0) - (before?.counters?.raids ?? 0), flags: j.flags().length };
  j.write(result);
  await p.close();
  return result;
}
