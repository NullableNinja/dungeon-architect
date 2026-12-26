// Q1 playtest harness: the preview's "New · N" hub (doc 78 §6). On a save, it opens every hub entry, records its
// screen, taps the obvious first actions inside it, and comes back, flagging errors, empty screens and placeholders.
// It also reads the build stamp from Settings, so a report on a remote build (Tommy's preview) names what it played.
import { Journal, company, observe, phone, sleep, stateLine } from './lib.mjs';
import { FirstTimer } from './player.mjs';

const PLACEHOLDER = /\b(lorem|todo|tbd|placeholder|undefined|NaN)\b|\[object/i;

/** Settings shows the version and build; returns the first line that looks like one. */
export async function buildStamp(page) {
  const menu = page.getByRole('button', { name: 'Menu' });
  if (!await menu.isVisible().catch(() => false)) return null;
  if (!await menu.tap({ timeout: 4000 }).then(() => true, () => false)) return null;
  await sleep(300);
  await page.getByRole('menuitem', { name: /^Settings/ }).tap().catch(() => {}); await sleep(600);
  const text = await page.locator('body').innerText().catch(() => '');
  const m = text.match(/v\d+\.\d+\.\d+ · build \w+(?: · [\d-]+)?/) ?? text.match(/v?\d+\.\d+\.\d+[^\n]{0,40}/);
  const close = page.getByRole('dialog').last().getByRole('button', { name: /^(close|done|×)/i }).first();
  if (await close.isVisible().catch(() => false)) await close.tap(); else await page.keyboard.press('Escape');
  await sleep(300);
  return m ? m[0].trim() : null;
}

export async function hubWalk({ url, save, out, build, seed }) {
  const j = new Journal(out, { scenario: `hub-${save ?? 'new'}`, build, seed, save, url });
  const p = await phone({ url, save, seed });
  const { page } = p;
  await sleep(1500);
  // Clear the greeting (away sheet, tips, walkthrough cards) the way the first-timer would, reading each.
  const bot = new FirstTimer(page, j, { label: 'hub' });
  for (let i = 0; i < 12 && (await observe(page)).dialogs.length; i++) await bot.turn();
  const stamp = await buildStamp(page);
  j.meta.stamp = stamp;
  const fab = page.locator('.pv-fab');
  // The hub button hides during raids and on the Dungeons room: look for it from Town, as a player would.
  if (!await fab.isVisible().catch(() => false)) { await page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: /^Town/ }).tap().catch(() => {}); await sleep(900); for (let i = 0; i < 6 && (await observe(page)).dialogs.length; i++) await bot.turn(); }
  await j.step(page, `Loaded ${save ?? 'a new company'} (build ${stamp ?? 'unknown'}); hub button: ${await fab.isVisible().catch(() => false) ? await fab.innerText() : 'none'}`);
  if (!await fab.isVisible().catch(() => false)) { await j.step(page, 'No “New · N” hub button on this build', { flag: 'note' }); j.write(); await p.close(); return { entries: [] }; }
  await fab.tap(); await sleep(500);
  const rows = await page.locator('.pv-row .pv-row-label').allInnerTexts();
  await j.step(page, `Hub lists ${rows.length}: ${rows.join(' · ')}`);
  const entries = [];
  // Back to the hub's list from wherever an entry left us (its own back button, a sheet on top, the hub closed).
  const toList = async () => {
    for (let i = 0; i < 6 && !await page.locator('.pv-row').first().isVisible().catch(() => false); i++) {
      const back = page.locator('.pv-back', { hasText: 'New in preview' });
      if (await back.isVisible().catch(() => false)) { await back.tap().catch(() => {}); await sleep(400); continue; }
      // The top-most visible back/close control (an entry's own sheet sits inside the hub's dialog, so "last dialog"
      // is not the one on top): find it by hit-testing, then tap it.
      const idx = await page.locator('button').evaluateAll(els => {
        const top = e => { const r = e.getBoundingClientRect(); if (!r.width) return false; const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (e === h || e.contains(h)); };
        return els.findIndex(e => /^(‹\s*\S|back$|close$|done$|×$)/i.test((e.innerText || e.getAttribute('aria-label') || '').trim()) && top(e));
      }).catch(() => -1);
      if (idx >= 0) { await page.locator('button').nth(idx).tap({ timeout: 4000 }).catch(() => {}); await sleep(400); continue; }
      if (await fab.isVisible().catch(() => false)) { await fab.tap().catch(() => {}); await sleep(400); continue; }
      await page.keyboard.press('Escape'); await sleep(400);
    }
    return page.locator('.pv-row').first().isVisible().catch(() => false);
  };
  for (const label of rows) {
    if (!await toList()) { await j.step(page, `Could not get back to the hub list before “${label}”`, { flag: 'dead-end' }); continue; }
    const errs0 = p.errors.length;
    const before = await company(page);
    await page.locator('.pv-row', { hasText: label }).first().tap(); await sleep(1200);
    const o = await observe(page);
    const body = (await page.locator('.pv-body').innerText().catch(() => '')).replace(/\s+/g, ' ');
    const flag = !body.trim() ? 'dead-end' : PLACEHOLDER.test(body) ? 'bug' : null;
    await j.step(page, `${label}: ${body.slice(0, 180) || '(empty)'}`, { flag, detail: `controls: ${o.buttons.filter(b => b.onTop && !b.disabled).map(b => b.name).slice(0, 14).join(' · ')}` });
    // Tap up to three obvious actions inside the entry, one screen each.
    const tried = [];
    for (let i = 0; i < 3; i++) {
      const btns = page.locator('.pv-body button:not([disabled])');
      const names = (await btns.allInnerTexts().catch(() => [])).map(s => s.replace(/\s+/g, ' ').trim());
      const idx = names.findIndex((n, k) => n && !tried.includes(n) && !/^(close|back|‹)/i.test(n));
      if (idx < 0) break;
      tried.push(names[idx]);
      await btns.nth(idx).tap({ timeout: 4000 }).catch(() => {}); await sleep(900);
      const o2 = await observe(page);
      const top = o2.dialogs.at(-1);
      await j.step(page, `${label} › tapped “${names[idx].slice(0, 60)}”${top && top.name !== 'New in preview' ? ` → dialog “${top.name}”` : ''}`, { detail: (await page.locator('.pv-body').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300) });
      // Close any dialog the action opened on top of the hub.
      if (top && top.name !== 'New in preview') { const c = page.getByRole('dialog').last().getByRole('button', { name: /^(close|done|×|back|got it)/i }).first(); if (await c.isVisible().catch(() => false)) await c.tap().catch(() => {}); await sleep(400); }
      if (!await page.locator('.pv-sheet').isVisible().catch(() => false)) { await j.step(page, `${label}: the hub closed after “${names[idx].slice(0, 40)}”`, { flag: 'note' }); await fab.tap().catch(() => {}); await sleep(400); await page.locator('.pv-row', { hasText: label }).first().tap().catch(() => {}); await sleep(800); }
    }
    for (const e of p.errors.splice(errs0)) await j.step(page, `Browser error in ${label}: ${e.slice(0, 160)}`, { flag: 'bug' });
    const after = await company(page);
    entries.push({ label, tried, empty: !body.trim(), saveChanged: JSON.stringify(before) !== JSON.stringify(after), slices: Object.keys(after ?? {}).filter(k => !(k in (before ?? {}))) });
    if (!await toList()) await j.step(page, `${label}: no way back to the hub list`, { flag: 'dead-end' });
  }
  const c = await company(page);
  await j.step(page, 'Hub walk done', { detail: stateLine(c) });
  j.write({ entries });
  await p.close();
  return { stamp, entries };
}
