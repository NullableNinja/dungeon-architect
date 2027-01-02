// K1, M1 shell (docs/99): one Defense shift end to end on the isolated build, with the placeholder views and combat.
// Prep (commander + 2 companions) → the shift (Auto at 2×; the player picks at each fork and offer) → a reload mid-shift
// resumes exactly → the report banks once → the next shift's prep shows the banked Gold. No GO button anywhere; nothing
// opens on its own (the fork and offer cards are in the stage, not over it). Nothing overflows sideways.
import { expect, test } from '@playwright/test';
import { coveredByControls } from './guard.mjs';

const noSideScroll = page => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

test('one shift: prep, play with Auto, resume after a reload, bank once, prep again', async ({ page }, info) => {
  await page.goto('./');
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('da:shift:mode:1', 'defense'); }); // the Defense mode (M2's mode picker comes first otherwise)
  await page.reload();
  // Prep
  await expect(page.locator('[data-screen="prep"]')).toBeVisible();
  await expect(page.locator('[data-monster][aria-pressed="true"]')).toHaveCount(3);
  await expect(page.locator('[data-threat-pick]')).toContainText('Threat 0'); // L-01: a new profile has reached threat 0
  expect(await noSideScroll(page), 'prep fits the width').toBe(true);
  expect(await coveredByControls(page), 'prep: nothing under the controls').toEqual([]);
  if (info.project.name === 'w390') await page.screenshot({ path: info.outputPath('1-prep.png') });
  await page.locator('[data-start]').tap();
  await expect(page.locator('main[data-phase]')).toBeVisible();
  await expect(page.getByRole('button', { name: /^GO\b/ }), 'DA-055: no universal GO button').toHaveCount(0);
  expect(await noSideScroll(page), 'the shift fits the width').toBe(true);
  if (info.project.name === 'w390') await page.screenshot({ path: info.outputPath('2-shift.png') });

  // A few manual rolls, then a reload: the shift resumes exactly (same step, same phase).
  await page.locator('[data-roll]').tap();
  await expect(page.locator('main[data-phase]')).not.toHaveAttribute('data-seq', '0');
  await page.waitForTimeout(400);
  const before = await page.locator('main[data-phase]').evaluate(m => ({ seq: m.dataset.seq, phase: m.dataset.phase }));
  const saved = await page.evaluate(() => localStorage.getItem('da:shift:1'));
  await page.reload();
  const after = await page.locator('main[data-phase]').evaluate(m => ({ seq: m.dataset.seq, phase: m.dataset.phase }));
  expect(Number(after.seq), 'resumed at or just past the saved step').toBeGreaterThanOrEqual(Number(JSON.parse(saved).seq));
  expect(Number(after.seq) - Number(before.seq)).toBeLessThanOrEqual(2); // the game's own step may run once more

  // Auto at 2×: the player answers each fork and offer; Auto never picks for them.
  await page.locator('[data-speed]').tap();
  await page.locator('[data-auto]').tap();
  // Q3 M1-4: Auto and 2× survive a reload (the shift keeps rolling).
  await page.reload();
  await expect(page.locator('[data-auto]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-speed]')).toHaveAttribute('data-speed', '2');
  // Q3 M1-5/6: the crew strip's text is 12 px or more, and no name is cut with an ellipsis.
  const strip = await page.locator('.sh-crewstrip, .sh-temps').evaluateAll(lists => lists.flatMap(l => [...l.querySelectorAll('b, small, em, li')].map(e => ({
    t: (e.textContent || '').trim().slice(0, 20), px: parseFloat(getComputedStyle(e).fontSize), cut: e.tagName === 'B' && e.scrollWidth > e.clientWidth + 1 }))));
  expect(strip.filter(x => x.px < 12), 'crew strip text under 12 px').toEqual([]);
  expect(strip.filter(x => x.cut), 'crew names cut off').toEqual([]);
  const main = page.locator('main[data-phase]');
  let forks = 0, offers = 0; const covered = [], seenPhase = new Set();
  for (let i = 0; i < 400; i++) {
    const phase = await main.getAttribute('data-phase').catch(() => null);
    if (phase === 'report' || phase === null) break;
    if (!seenPhase.has(phase)) { seenPhase.add(phase); covered.push(...(await coveredByControls(page)).map(c => `${phase}: ${c}`)); }
    if (phase === 'fork') { forks++; if (forks === 1 && info.project.name === 'w390') await page.screenshot({ path: info.outputPath('3-fork.png') }); await page.locator('[data-choice="0"]').tap(); }
    else if (phase === 'offer') {
      offers++;
      if (offers === 1) { // Q3 M1-2: the offer sits fully above the sticky controls once it takes focus
        await page.waitForTimeout(300);
        const gap = await page.evaluate(() => { const cards = [...document.querySelectorAll('.sh-slot .sh-card')]; const bar = document.querySelector('.sh-controls'); if (!cards.length || !bar) return 0; return bar.getBoundingClientRect().top - Math.max(...cards.map(c => c.getBoundingClientRect().bottom)); });
        expect(gap, 'the last offer card clears the controls').toBeGreaterThanOrEqual(0);
      }
      await page.locator('.sh-slot .sh-card').first().tap();
    }
    else if (phase === 'battle') { const skip = page.locator('[data-skip]'); if (await skip.isVisible().catch(() => false)) await skip.tap().catch(() => {}); else await page.waitForTimeout(150); }
    else await page.waitForTimeout(150);
  }
  await expect(page.locator('[data-report]')).toBeVisible({ timeout: 60_000 });
  expect(forks + offers, 'the player made choices on the way').toBeGreaterThan(0);
  expect(covered, 'no tap target under the controls in any phase').toEqual([]);
  if (info.project.name === 'w390') await page.screenshot({ path: info.outputPath('4-report.png') });

  // Banked once: a reload on the report does not pay again.
  const banked = await page.evaluate(() => JSON.parse(localStorage.getItem('da:shift:profile:1')).gold);
  const reportText = await page.locator('[data-report]').innerText();
  await page.reload();
  await expect(page.locator('[data-report]')).toBeVisible();
  // Q3 release fix (3): a revisited report shows the same level-ups, not ones recomputed from the paid levels.
  expect(await page.locator('[data-report]').innerText()).toBe(reportText);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('da:shift:profile:1')).gold)).toBe(banked);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('da:shift:profile:1')).settled.length)).toBe(1);
  // M5: the one wallet (the shared roster) took the same Gold once; the crew are the roster's monsters.
  const wallet = await page.evaluate(() => JSON.parse(localStorage.getItem('da:roster:1')));
  expect(wallet.gold).toBe(banked);
  expect(wallet.settled.filter(k => k.startsWith('defense:'))).toHaveLength(1);

  // Next shift: back to prep with the banked Gold.
  await page.getByRole('button', { name: 'Another shift' }).tap();
  await expect(page.locator('[data-screen="prep"]')).toContainText(`${banked} Gold banked`);
  // L-01: a cleared shift raises the highest threat; prep then offers 0 and 1, the highest picked.
  if (await page.evaluate(() => JSON.parse(localStorage.getItem('da:shift:profile:1')).threat) === 1) {
    await expect(page.locator('[data-threat]')).toHaveCount(2);
    await expect(page.locator('[data-threat="1"]')).toHaveAttribute('aria-pressed', 'true');
  } else await expect(page.locator('[data-threat]')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('da:shift:1'))).toBeNull();
});
