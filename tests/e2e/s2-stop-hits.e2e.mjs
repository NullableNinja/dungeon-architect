// S2 (the lead, Q3's in-play stop check on v0.36.13: a visible stop's centre was covered on 45–78% of raid steps): while the
// raid is played, at every settled step each visible stop on the board is what a tap at its centre reaches. No tile's badge
// (category tag, step coin), no name plate and no party token takes it. Neighbouring stop boxes that overlap on a dense
// board are logged (the density question held for the redesign), not asserted.
import { readFileSync } from 'node:fs';
import { SAVE_KEY, boardSettled, button, dismissAway, dismissSpeaker, dismissTip, expect, readCompany, backToWhereItWas, tapDefend, test } from './session.mjs';
import { advanceRaid, firstOffer } from './raid-actions.mjs';

const save = n => readFileSync(new URL(`../fixtures/saves/${n}.json`, import.meta.url), 'utf8');
/** Each visible stop whose centre a tap would not reach: what it reaches instead. */
const stopCovers = page => page.evaluate(() => {
  const stage = document.querySelector('.v5-raid .bs-stage')?.getBoundingClientRect();
  if (!stage) return [];
  const blocking = document.querySelector('[role="dialog"], .v6-drawer, .v5-fork-bar, .v9-nudge, [data-calm-cards], .v61-build'); // the one active decision sits over the board
  if (blocking) return [];
  return [...document.querySelectorAll('.v5-raid .bs-stage button.bs-tap')].flatMap(b => {
    if (!b.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || getComputedStyle(b).clipPath.startsWith('inset(50%')) return [];
    const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (!(x > stage.left && x < stage.right && y > stage.top && y < stage.bottom && y < innerHeight)) return [];
    const hit = document.elementFromPoint(x, y);
    if (!hit || b.contains(hit) || !hit.closest('.bs-stage')) return []; // Q3's check: a cover inside the board (the Whole-board button is a control over its corner)
    const by = hit.closest('.bs-tap');
    return [{ stop: b.getAttribute('aria-label'), by: `${hit.tagName.toLowerCase()}.${String(hit.className).trim().split(/\s+/).join('.')}`, neighbour: !!by && by.tagName === 'BUTTON' && by === hit }];
  });
});

for (const name of ['raid-roll', '8h']) {
  test(`the raid on ${name}: at every settled step, no badge, plate or token takes a visible stop's tap`, async ({ app: { page } }) => {
    test.setTimeout(180_000);
    await page.addInitScript(([k, v]) => { if (sessionStorage.getItem('__hits')) return; sessionStorage.setItem('__hits', '1'); localStorage.clear(); localStorage.setItem(k, v);
      localStorage.setItem('dungeon-architect:v04:settings', JSON.stringify({ sound: false, haptics: false, speed: 2, autopilot: 'off' })); }, [SAVE_KEY, save(name)]);
    await page.goto('./');
    await page.getByRole('dialog', { name: 'While you were away' }).waitFor({ timeout: 4000 }).catch(() => {});
    await dismissAway(page);
    const c0 = await readCompany(page);
    if (c0?.raid) await backToWhereItWas(page); else await tapDefend(page);
    const bad = [], dense = []; let steps = 0;
    for (let i = 0; i < 40 && steps < 14; i++) {
      await dismissSpeaker(page); await dismissTip(page);
      for (const n of [/^open the doors$/i, /^bring it on$/i, /^got it$/i, /^skip tip$/i]) { const b = button(page, n).first(); if (await b.isVisible().catch(() => false)) await b.tap().catch(() => {}); }
      const c = await readCompany(page);
      if (!c?.raid) break;
      if (c.raid.stage === 'roll' || c.raid.stage === 'fork') {
        await boardSettled(page);
        for (const x of await stopCovers(page)) (x.neighbour ? dense : bad).push(`step ${steps}: ${x.stop} ← ${x.by}`);
        steps++;
      }
      const choice = page.locator('button[data-choice]').first();
      if (await choice.isVisible().catch(() => false)) { await choice.tap().catch(() => {}); continue; }
      await advanceRaid(page, c, firstOffer(page, c.raid.stage)).catch(() => {});
    }
    test.info().annotations.push({ type: 'dense (held)', description: dense.slice(0, 12).join(' | ') || 'none' });
    expect(steps, 'settled steps checked').toBeGreaterThan(3);
    expect(bad).toEqual([]);
  });
}
