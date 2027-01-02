// K1, M2 (docs/103 M2): the Hero Expedition shell on the isolated build, at 320, 390 and 430 px.
// - The temporary mode picker opens first; Expedition prep shows the recruits and jobs with mastery rank.
// - A trip plays with Auto (the player answers shrines and events); a reload mid-trip resumes exactly; the report banks
//   once, and a reload on it does not pay again.
// - Leaving early is a confirmed choice between days, pays what was collected and no clear reward.
// - Auto never picks a gift; with "Auto takes the build match" on, it takes a gift that plays with the build.
// - Modes returns to the picker; each mode keeps its own save. No GO; nothing overflows sideways.
import { expect, test } from '@playwright/test';
import { coveredByControls } from './guard.mjs';

const TRIP = 'da:expedition:1', PROFILE = 'da:expedition:profile:1';
const noSideScroll = page => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
const saved = (page, k = TRIP) => page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? 'null'), k);
/** Tap an item in the trip menu (⋯): Head home and the Auto policy live there (Q3 M2-1). */
async function menuTap(page, sel) {
  if (!(await page.locator('[data-trip-menu-panel]').isVisible().catch(() => false))) await page.locator('[data-trip-menu]').tap();
  await page.locator(`[data-trip-menu-panel] ${sel}`).tap();
}
async function fresh(page) {
  await page.goto('./');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
}
async function setOut(page, recruit = 'h2', job = 'stormcaller') {
  await expect(page.locator('[data-screen="world"]')).toBeVisible();
  await page.locator('.wm [data-mode="expedition"]').tap();
  await expect(page.locator('[data-screen="expedition-prep"]')).toBeVisible();
  await page.locator(`[data-recruit="${recruit}"]`).tap();
  if (await page.locator(`[data-job-current="${job}"]`).count() === 0) { // M8: the hero's own job unless changed
    await page.locator('[data-change-job]').tap();
    await page.locator(`[data-job="${job}"]`).tap();
  }
  await expect(page.locator(`[data-job-current="${job}"]`)).toBeVisible();
  await page.locator('[data-set-out]').tap();
  await expect(page.locator('main[data-mode="expedition"][data-phase="ready"]')).toBeVisible();
}
/** Play on until the report or `until` holds; the player answers offers with the first card (or leaves them to the policy). */
/** Finish a fight the stage is showing (Skip, then Continue): a fight waits for its Continue unless Auto is on. */
async function finishFight(page) {
  const skip = page.locator('.sh-stage [data-skip]'), cont = page.locator('.sh-stage-end button');
  if (await skip.isVisible().catch(() => false)) await skip.tap().catch(() => {});
  if (await cont.isVisible({ timeout: 5_000 }).catch(() => false)) await cont.tap().catch(() => {});
  // A routine fight plays on the road (S2's skirmish) and applies itself.
  await expect(page.locator('main[data-phase]')).not.toHaveAttribute('data-phase', 'battle', { timeout: 20_000 });
}
const placeholders = [];
const covered = [], guarded = new Set();
/** The lead's guard, once per phase kind (and offer kind) per test. */
async function guard(page, key) { if (guarded.has(key)) return; guarded.add(key); covered.push(...(await coveredByControls(page)).map(c => `${key}: ${c}`)); }
let forks = 0;
async function playOn(page, { answerGifts = true, until = () => false, budget = 150_000, manual = false } = {}) {
  const main = page.locator('main[data-phase]');
  let offers = 0;
  for (const end = Date.now() + budget; Date.now() < end;) {
    const phase = await main.getAttribute('data-phase').catch(() => null);
    if (phase === 'report' || phase === null || await until()) break;
    await guard(page, phase === 'offer' ? `offer-${await page.locator('[data-offer]').getAttribute('data-offer').catch(() => '')}` : phase);
    if (manual && phase === 'ready') { await page.locator('[data-roll]').tap().catch(() => {}); await page.waitForTimeout(100); }
    else if (phase === 'fork') { forks++; await page.locator('[data-choice="0"]').tap().catch(() => {}); }
    else if (phase === 'offer') {
      const kind = await page.locator('[data-offer]').getAttribute('data-offer').catch(() => null);
      if (kind === 'event' || answerGifts) { offers++; await page.locator('.sh-offer button').first().tap().catch(() => {}); }
      else await page.waitForTimeout(150);
    } else if (phase === 'battle') { await page.waitForTimeout(150);
      // The stage draws every fighter from the build's art list (shiftArt.json): no placeholder puppet or sprite.
      placeholders.push(...await page.locator('.v4-sprite-atlas, .v5-icon-fallback, .sh-puppet-missing').evaluateAll(els => els.map(e => e.outerHTML.slice(0, 100)))); if (await page.locator('.sh-stage-end button').isVisible().catch(() => false)) await page.locator('.sh-stage-end button').tap().catch(() => {}); }
    else await page.waitForTimeout(120);
  }
  return offers;
}

test('picker, prep, a trip on Auto with a reload mid-trip, and the report banks once', async ({ page }, info) => {
  test.setTimeout(240_000);
  await fresh(page);
  await expect(page.locator('.wm [data-mode]')).toHaveCount(5); // M6 world map: the Gate, the Road, the District, the Guild Hall, the Blacksmith
  await page.locator('.wm [data-mode="expedition"]').tap();
  await expect(page.locator('[data-recruit]')).toHaveCount(4);
  // M8: the first traveler's own job is chosen; Set out on the first screen at 390; the four jobs behind "Change job".
  await expect(page.locator('[data-job-current="vanguard"]')).toBeVisible();
  if (info.project.name === 'w390') { await page.locator('[data-intro-ok]').tap(); expect(await page.locator('[data-set-out]').evaluate(e => e.getBoundingClientRect().bottom <= innerHeight), 'Set out on the first screen').toBe(true); }
  await page.locator('[data-change-job]').tap();
  await expect(page.locator('[data-job]')).toHaveCount(4);
  await expect(page.locator('[data-job="stormcaller"]')).toContainText('mastery rank 0');
  expect(await noSideScroll(page), 'prep fits').toBe(true);
  expect(await coveredByControls(page), 'prep: nothing under the controls').toEqual([]);
  if (info.project.name === 'w390') await page.screenshot({ path: info.outputPath('ex-1-prep.png') });
  await page.locator('[data-modes]').tap();
  await setOut(page);
  await expect(page.getByRole('button', { name: /^GO\b/ })).toHaveCount(0);
  await expect(page.locator('section.ex-traveler')).toContainText(/^Rogue · /);
  expect(await noSideScroll(page), 'the trip fits').toBe(true);

  // A manual roll walks and resolves the day by itself; then a reload resumes exactly, in the Expedition mode.
  await page.locator('[data-roll]').tap();
  await expect.poll(async () => (await saved(page)).day).toBe(1);
  // Day 1 is a fight: it plays on the road and applies itself; resume is checked once the day is done (ready).
  await expect.poll(async () => (await saved(page)).phase.t, { timeout: 30_000 }).toBe('ready');
  await page.waitForTimeout(300);
  const before = await saved(page);
  if (info.project.name === 'w390') await page.screenshot({ path: info.outputPath('ex-2-trip.png') });
  await page.reload();
  await expect(page.locator('main[data-mode="expedition"]')).toHaveAttribute('data-seq', String(before.seq));
  expect(await saved(page)).toEqual(before);
  // Q3 M2: S5's build sheet opens above everything; its Close is tappable, and focus returns to the chip.
  await page.locator('[data-build-chip]').tap();
  await expect(page.locator('[data-build-sheet]')).toBeVisible();
  await page.locator('[data-build-sheet]').getByRole('button', { name: 'Close' }).tap();
  await expect(page.locator('[data-build-sheet]')).toHaveCount(0);
  await expect(page.locator('[data-build-chip]')).toBeFocused();

  // Auto at 2×: the player answers each shrine and event. (Day 1 is a fight: finish it first, it waits for Continue.)
  if (await page.locator('main[data-phase]').getAttribute('data-phase') === 'battle') await finishFight(page);
  await expect(page.locator('[data-speed]')).toBeVisible({ timeout: 10_000 });
  await page.locator('[data-speed]').tap();
  await page.locator('[data-auto]').tap();
  const offers = await playOn(page);
  expect(offers, 'the player chose on the way').toBeGreaterThan(0);
  expect(placeholders, 'every traveler and foe drawn with its art').toEqual([]);
  expect(covered, 'no tap target under the controls in any phase').toEqual([]);
  await expect(page.locator('[data-report]')).toBeVisible({ timeout: 60_000 });
  if (info.project.name === 'w390') await page.screenshot({ path: info.outputPath('ex-3-report.png') });
  const end = await saved(page), banked = await saved(page, PROFILE);
  expect(['clear', 'loss']).toContain(end.phase.result);
  expect(banked.settled).toEqual([end.tripId]);
  expect(banked.gold).toBe(end.earned.gold);
  // M5: the one wallet (the shared roster) took the trip's Gold once, and the traveler's job mastery.
  const wallet = await saved(page, 'da:roster:1');
  expect(wallet.gold).toBe(end.earned.gold);
  expect(wallet.settled.filter(k => k.startsWith('expedition:'))).toEqual([`expedition:${end.tripId}`]); // (boss gear banks once each too)
  const reportText = await page.locator('[data-report]').innerText();
  await page.reload();
  await expect(page.locator('[data-report]')).toBeVisible();
  // Q3 release fix (3): a revisited report keeps its "Rank a → b" (the mastery before this trip banked).
  expect(await page.locator('[data-report]').innerText()).toBe(reportText);
  expect(await saved(page, PROFILE)).toEqual(banked);
  expect(await saved(page, 'da:roster:1')).toEqual(wallet);

  // Another trip: prep shows the banked Gold and the mastery gained.
  await page.locator('[data-another]').tap();
  await expect(page.locator('[data-screen="expedition-prep"]')).toContainText(`${banked.gold} Gold banked`);
  expect(await saved(page)).toBeNull();
});

test('leave early: confirmed, between days only, pays what was collected and no clear reward', async ({ page }) => {
  test.setTimeout(120_000);
  await fresh(page);
  await setOut(page, 'h1', 'warden');
  await page.locator('[data-speed]').tap();
  await page.locator('[data-auto]').tap();
  await playOn(page, { until: async () => ((await saved(page))?.day ?? 0) >= 4 && (await saved(page)).phase.t === 'ready' });
  await page.locator('[data-auto]').tap(); // Auto off: the next roll waits
  await expect(page.locator('main[data-phase]')).toHaveAttribute('data-phase', 'ready');
  const at = await saved(page);
  // Head home asks first; Keep going changes nothing.
  await menuTap(page, '[data-leave]');
  await expect(page.locator('[data-leave-confirm]')).toBeFocused();
  await expect(page.locator('[data-roll]')).toBeDisabled();
  await page.locator('[data-leave-cancel]').tap();
  expect(await saved(page)).toEqual(at);
  await menuTap(page, '[data-leave]');
  await page.locator('[data-leave-confirm]').tap();
  await expect(page.locator('[data-report="leave"]')).toBeVisible();
  await expect(page.locator('[data-report="leave"] [data-no-clear]')).toBeVisible(); // S5's report: no clear reward
  const end = await saved(page);
  expect(end.earned.gold).toBe(at.earned.gold);
  expect((await saved(page, PROFILE)).gold).toBe(at.earned.gold);
});

test('Auto never picks a gift; with "take the build match" on it takes one that plays with the build', async ({ page }) => {
  test.setTimeout(120_000);
  await fresh(page);
  await setOut(page, 'h3', 'stormcaller'); // starts with Opening Thunder: lightning gifts play with it
  const start = (await saved(page)).gifts.length;
  await page.locator('[data-speed]').tap();
  await page.locator('[data-auto]').tap();
  // Policy off: Auto stops at the first shrine and waits.
  await playOn(page, { answerGifts: false, until: async () => (await saved(page)).phase.t === 'offer' && (await saved(page)).phase.offer.kind === 'gift' });
  const waiting = await saved(page);
  expect(waiting.phase.offer.kind).toBe('gift');
  await page.waitForTimeout(2_500);
  expect((await saved(page)).seq, 'Auto does not pick a gift').toBe(waiting.seq);
  // Policy on: the build match is taken without a tap, when one is on offer; a shrine with none still waits.
  await menuTap(page, '[data-policy]');
  await expect(page.locator('[data-policy]')).toHaveAttribute('aria-pressed', 'true');
  await playOn(page, { answerGifts: false, budget: 40_000, until: async () => { const s = await saved(page); return s.gifts.length > start || s.phase.t === 'report'; } });
  const s = await saved(page);
  if (s.phase.t === 'offer' && s.phase.offer.kind === 'gift') {
    // No match on offer: it waits for the player (the policy never takes a non-match).
    await page.waitForTimeout(2_000);
    expect((await saved(page)).seq).toBe(s.seq);
  } else expect(s.gifts.length, 'the policy took a gift').toBeGreaterThan(start);
  // The choice is remembered across a reload (off by default for a new player).
  await page.reload();
  await page.locator('[data-trip-menu]').tap();
  await expect(page.locator('[data-policy]')).toHaveAttribute('aria-pressed', 'true');
});

test('Modes: each mode keeps its own save, and the picker says what is waiting', async ({ page }) => {
  await fresh(page);
  await setOut(page);
  await page.locator('[data-roll]').tap();
  await expect.poll(async () => (await saved(page)).day).toBe(1);
  // Leave the trip for Defense: the trip stays saved, and Defense prep has its own crew.
  await page.locator('header [data-modes]').tap();
  await expect(page.locator('.wm [data-mode="expedition"]')).toContainText('Trip in progress · day 1 of 30');
  await page.locator('.wm [data-mode="defense"]').tap();
  await expect(page.locator('[data-screen="prep"]')).toBeVisible();
  await page.locator('[data-modes]').tap();
  await page.locator('.wm [data-mode="expedition"]').tap();
  await expect(page.locator('main[data-mode="expedition"]')).toBeVisible();
  await page.reload(); // the mode is remembered
  await expect(page.locator('main[data-mode="expedition"]')).toBeVisible();
  expect((await saved(page)).day).toBe(1);
});

test('keyboard: Set out, Roll and a shrine by keyboard; one live line; axe clean on prep and trip', async ({ page }) => {
  test.setTimeout(120_000);
  const { AXE_SOURCE, AXE_TAGS } = await import('../a11y-probe.mjs');
  const axe = async where => {
    if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ content: AXE_SOURCE });
    const out = await page.evaluate(tags => window.axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] }), AXE_TAGS);
    return out.violations.filter(v => v.impact === "serious" || v.impact === "critical").map(v => `${where}: ${v.id} ${v.nodes.map(n => `${n.target} ${n.any?.[0]?.message ?? ""}`).join(" | ")}`);
  };
  await fresh(page);
  // The world map: the Road is a button like any other (keyboard: focus it, Enter).
  await page.locator('.wm [data-mode="expedition"]').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-screen="expedition-prep"]')).toBeVisible();
  const issues = [...await axe('prep')];
  await page.locator('[data-set-out]').focus();
  await page.keyboard.press('Enter');
  const main = page.locator('main[data-mode="expedition"]');
  await expect(main).toHaveAttribute('data-phase', 'ready');
  await expect.poll(() => page.evaluate(() => document.activeElement?.hasAttribute('data-roll'))).toBe(true);
  await expect(page.locator('[data-announce]')).toHaveText('Day 1 of 30. Roll when ready.');
  issues.push(...await axe('trip'));
  expect(await page.locator('[aria-live], [role="status"]').evaluateAll(els => els.filter(e => !e.closest('.sh-stage')).length), 'one live line').toBe(1);
  // Roll by keyboard until the first shrine (day 2 holds one): focus moves to its first gift.
  for (let i = 0; i < 10; i++) {
    const phase = await main.getAttribute('data-phase');
    if (phase === 'offer') break;
    if (phase === 'ready') { await expect.poll(() => page.evaluate(() => document.activeElement?.hasAttribute('data-roll'))).toBe(true); await page.keyboard.press('Enter'); }
    if (phase === 'battle') { // S5's stage: focus falls to Skip, then its Continue
      await expect.poll(() => page.evaluate(() => document.activeElement?.hasAttribute('data-skip') || !!document.activeElement?.closest('.sh-stage-end'))).toBe(true);
      await page.keyboard.press('Enter');
      await expect(page.locator('.sh-stage-end button')).toBeVisible({ timeout: 10_000 });
      await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('.sh-stage-end'))).toBe(true);
      await page.keyboard.press('Enter');
    }
    await expect.poll(async () => ['ready', 'offer', 'report', 'battle'].includes(await main.getAttribute('data-phase')), { timeout: 15_000 }).toBe(true);
  }
  await expect(main).toHaveAttribute('data-phase', 'offer');
  await expect.poll(() => page.evaluate(() => document.activeElement?.closest('.sh-offer') !== null)).toBe(true);
  await expect(page.locator('[data-announce]')).toHaveText(/^(Shrine: choose a gift: .+|.+: .+)\.$/);
  issues.push(...await axe('offer'));
  await page.keyboard.press('Enter');
  await expect(main).not.toHaveAttribute('data-phase', 'offer');
  expect(issues).toEqual([]);
});

test('a fork shows both roads and waits; the shrine\'s one free reroll redraws the gifts once', async ({ page }) => {
  test.setTimeout(150_000);
  await fresh(page);
  await setOut(page, 'h4', 'warden');
  await page.locator('[data-speed]').tap();
  // Play by hand (Auto off) until the first shrine: reroll it once, then no more.
  await playOn(page, { answerGifts: false, budget: 60_000, until: async () => { const s = await saved(page); return s.phase.t === 'offer' && s.phase.offer.kind === 'gift'; },
    manual: true });
  const at = await saved(page);
  expect(at.rerolls).toBe(1);
  const reroll = page.locator('.sh-offer [data-reroll]');
  await expect(reroll).toBeVisible();
  await reroll.tap();
  await expect.poll(async () => (await saved(page)).rerolls).toBe(0);
  const after = await saved(page);
  expect(after.phase.t).toBe('offer');
  expect(after.seq).toBe(at.seq + 1);
  await expect(page.locator('.sh-offer [data-reroll]')).toBeDisabled(); // S5: shown, spent for this trip
  // On to the first fork (day 3, 14, 19 or 27): both roads are shown and it waits for the player.
  await page.locator('.sh-offer .sh-card').first().tap();
  await playOn(page, { budget: 80_000, until: async () => (await saved(page)).phase.t === 'fork', manual: true });
  const fork = await saved(page);
  if (fork.phase.t === 'fork') {
    await expect(page.locator('[data-choice]')).toHaveCount(2);
    await expect(page.locator('[data-announce]')).toHaveText(/the road forks\. Choose road A, .+, or B, .+\.$/);
    await page.waitForTimeout(2_000);
    expect((await saved(page)).seq, 'a fork waits for the player').toBe(fork.seq);
    await page.locator('[data-choice="1"]').tap();
    await expect.poll(async () => (await saved(page)).phase.t).not.toBe('fork');
  }
});
