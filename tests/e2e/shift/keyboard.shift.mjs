// K1, M1 accessibility pass: a whole shift with the keyboard alone, under reduced motion (the config's
// reducedMotion: 'reduce'). It checks:
// - Focus lands on the thing to press after every phase: Start, then Roll, a fork's path A, an offer's first card,
//   the stage's Skip, then its Continue, and the report's button. It never falls to the page.
// - Tab moves from path A to path B and never reaches a hidden element.
// - One status line says each step: the fork, the move, the landing, a fight and the report, in words.
// - Reduced motion: a landing resolves at once (the board plays no hops), well inside the 8 s safety net.
import { expect, test } from '@playwright/test';
import { AXE_SOURCE, AXE_TAGS } from '../a11y-probe.mjs';

/** axe-core on the page as it stands (the live game's tags and probe): serious and critical issues only. */
async function axe(page, where) {
  if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ content: AXE_SOURCE });
  const out = await page.evaluate(tags => window.axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] }), AXE_TAGS);
  return out.violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => `${where}: ${v.id} (${v.nodes.length}) ${v.nodes.map(n => `${n.target} ${n.any?.[0]?.message ?? ""}`).join(" | ")}`);
}

const focused = page => page.evaluate(() => {
  const a = document.activeElement;
  if (!a || a === document.body) return 'body';
  const attrs = ['data-start', 'data-roll', 'data-choice', 'data-auto', 'data-skip', 'data-card'].filter(n => a.hasAttribute(n)).map(n => `${n}=${a.getAttribute(n)}`);
  return `${a.tagName.toLowerCase()}${attrs.length ? `[${attrs.join(',')}]` : ''}:${(a.textContent || '').trim().slice(0, 24)}`;
});

test('a whole shift by keyboard: focus follows each phase, one line says each step, reduced motion resolves at once', async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto('./');
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('da:shift:mode:1', 'defense'); }); // the Defense mode (M2's mode picker comes first otherwise)
  await page.reload();
  expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);

  // Prep: focus starts on Start, the crew already chosen; Enter starts the shift and focus moves to Roll.
  await expect(page.locator('[data-screen="prep"]')).toBeVisible();
  await expect.poll(() => focused(page)).toMatch(/^button\[data-start=/);
  await page.keyboard.press('Enter');
  const main = page.locator('main[data-phase]');
  await expect(main).toHaveAttribute('data-phase', 'ready');
  await expect.poll(() => focused(page)).toMatch(/^button\[data-roll=/);
  const line = page.locator('[data-announce]');
  await expect(line).toHaveText('Lap 1 of 5. Roll when ready.');
  /** Live regions outside the battle stage (the stage's verdict and mutation flashes are S5's, inside a fight). */
  const liveRegions = () => page.locator('[aria-live], [role="status"], [role="alert"]').evaluateAll(els => els.filter(e => e.closest('main') && !e.closest('.sh-stage')).length);
  expect(await liveRegions()).toBe(1);

  // Tab order: everything reachable by Tab is shown and not hidden from the screen reader, and none jumps the order.
  const tabbable = await page.locator('main button:not([disabled]):not([tabindex="-1"]), main [tabindex]:not([tabindex="-1"])').evaluateAll(els => els.map(e => ({
    hidden: !!e.closest('[aria-hidden="true"]'), shown: e.getClientRects().length > 0, positive: Number(e.getAttribute('tabindex') || 0) > 0, name: (e.getAttribute('aria-label') || e.textContent || '').trim() })));
  expect(tabbable.filter(t => t.hidden || !t.shown || t.positive || !t.name), 'every Tab stop is shown, named and in page order').toEqual([]);

  const issues = [...await axe(page, 'prep→ready')];
  const said = new Set(), seen = new Set(), scanned = new Set(['ready']);
  let resolvedFast = 0;
  for (const end = Date.now() + 200_000; Date.now() < end;) {
    const phase = await main.getAttribute('data-phase').catch(() => null);
    if (phase === null) break;
    seen.add(phase);
    said.add(await line.textContent());
    if (!scanned.has(phase)) { scanned.add(phase); issues.push(...await axe(page, phase)); }
    if (phase === 'report') break;
    if (phase === 'ready') {
      await expect.poll(() => focused(page), { message: 'ready: focus on Roll' }).toMatch(/^button\[data-roll=/);
      const seq = Number(await main.getAttribute('data-seq'));
      const t0 = Date.now();
      await page.keyboard.press('Enter');
      await expect.poll(async () => Number(await main.getAttribute('data-seq'))).toBeGreaterThan(seq);
      // A plain roll moves and resolves: under reduced motion the landing resolves at once, not at the safety net.
      const next = await main.getAttribute('data-phase');
      if (next === 'landed') await expect(main).not.toHaveAttribute('data-phase', 'landed', { timeout: 2_000 });
      if (Date.now() - t0 < 2_500) resolvedFast++;
    } else if (phase === 'fork') {
      await expect.poll(() => focused(page), { message: 'fork: focus on path A' }).toMatch(/^button\[data-choice=0\]/);
      await expect(line).toHaveText(/^Rolled \d, \d steps? left\. Choose path A, \w+, or B, \w+\.$/);
      expect(await liveRegions(), 'fork: one live line (not the banner too)').toBe(1);
      await page.keyboard.press('Tab');
      expect(await focused(page), 'Tab goes from A to B').toMatch(/^button\[data-choice=1\]/);
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Enter');
      await expect(main).not.toHaveAttribute('data-phase', 'fork');
    } else if (phase === 'offer') {
      await expect.poll(() => focused(page), { message: 'offer: focus on the first card' }).toMatch(/^button\[data-card=/);
      await page.keyboard.press('Enter');
      await expect(main).not.toHaveAttribute('data-phase', 'offer');
    } else if (phase === 'battle') {
      const cont = page.locator('.sh-stage-end button');
      if (await page.locator('.sh-stage').count()) {
        await expect(line).toHaveText(/^Invasion, lap \d of 5: /);
        // The board's path tag went with the board: focus falls to the stage's Skip, and Enter skips to the verdict.
        await expect.poll(() => focused(page), { message: 'invasion: focus on Skip' }).toMatch(/^button\[data-skip=/);
        await page.keyboard.press('Enter');
        await expect(cont).toBeVisible({ timeout: 10_000 });
        await expect.poll(() => focused(page), { message: 'invasion: focus on Continue' }).toMatch(/Continue/);
        await page.keyboard.press('Enter');
      } else {
        await expect(line).toHaveText(/^Raid: .+ attacks?\.$/);
        await page.waitForTimeout(200);
      }
    } else await page.waitForTimeout(100);
    await expect.poll(() => focused(page), { message: `after ${phase}: focus is never left on the page`, timeout: 1_000 }).not.toBe('body');
  }

  await expect(main).toHaveAttribute('data-phase', 'report');
  await expect.poll(() => focused(page), { message: 'report: focus on its button' }).toMatch(/^button/);
  expect(issues, 'axe: no serious or critical issue on any phase').toEqual([]);
  await expect(line).toHaveText(/^Shift (won|lost)\. \d+ Gold and \d+ ore banked\.$/);
  const words = [...said].join('\n');
  expect(words, 'the landings are said').toMatch(/^Landed on /m);
  expect(words, 'no raw ids in what is said').not.toMatch(/\b[a-z]+_[a-z_]+\b/);
  expect(seen.has('battle'), 'a fight was played').toBe(true);
  expect(resolvedFast, 'rolls resolved at once under reduced motion').toBeGreaterThan(0);

  // Back to prep by keyboard: focus lands on Start again.
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-screen="prep"]')).toBeVisible();
  await expect.poll(() => focused(page)).toMatch(/^button\[data-start=/);
});
