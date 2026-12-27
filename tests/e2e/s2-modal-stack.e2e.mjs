// S2 (the lead, from Q3's 300-tap matrix: stacked aria-modals 7 times in 6 runs): on the 40 h save at 360×740 the
// Performance review takeover opened over the raid's Incident Report / Champion intro, because the raid dialogs weren't
// in the overlay queue. They are now (RaidView RAID_DIALOGS), so at most one aria-modal dialog is ever on screen.
// A tap driver plays through: GO, Open the doors, the review's perk, Roll, corridors, Skip to the result, tips.
import { readFileSync } from 'node:fs';
import { SAVE_KEY, dismissAway, expect, goButton, test } from './session.mjs';

const save = readFileSync(new URL('../fixtures/saves/v022-40h.json', import.meta.url), 'utf8');
const SETTINGS = JSON.stringify({ sound: false, haptics: false, speed: 4, autopilot: 'off' });
/** Visible aria-modal dialogs (a waiting surface renders nothing, so this is what the player sees). */
const openModals = page => page.evaluate(() => [...document.querySelectorAll('[aria-modal="true"]')]
  .filter(e => { const b = e.getBoundingClientRect(); const s = getComputedStyle(e); return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; })
  .map(e => e.getAttribute('aria-label') || e.querySelector('h1,h2')?.textContent || e.className));

async function step(page) {
  const tryTap = async (loc) => { if (await loc.first().isVisible().catch(() => false)) { await loc.first().tap({ timeout: 1500 }).catch(() => {}); return true; } return false; };
  const perk = page.locator('[data-perk], .v1-letter [role="radio"], .v1-letter button[aria-pressed]');
  if (await page.locator('[data-accept-review]').isVisible().catch(() => false)) {
    await tryTap(perk); await tryTap(page.locator('[data-accept-review]:not([disabled])')); return 'review';
  }
  for (const [name, loc] of [
    ['doors', page.getByRole('button', { name: /^open the doors$/i })],
    ['champion', page.locator('[data-champion-go]')],
    ['tip', page.getByRole('button', { name: /^(got it|skip tip|skip|ok|close)$/i })],
    ['corridor', page.locator('.ux2-bigcall-option')],
    ['keep', page.locator('button').filter({ hasText: /^\s*Keep \d/ })],
    ['path', page.locator('.v5-raid [data-fork-option], .v5-raid .v5-fork button')],
    ['skip', page.getByRole('button', { name: /skip to the result/i })],
    ['roll', page.locator('.v5-roll:not([disabled])')],
  ]) if (await tryTap(loc)) return name;
  const go = goButton(page);
  if (await go.isVisible().catch(() => false) && (await go.getAttribute('aria-disabled')) !== 'true') { await go.tap({ timeout: 1500 }).catch(() => {});
    return 'go'; }
  return 'wait';
}

test('40 h at 360×740: the review and the raid dialogs take turns; never two aria-modal dialogs at once', async ({ app: { page } }, info) => {
  test.setTimeout(150_000);
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(([k, v, s]) => { if (sessionStorage.getItem('__mstack')) return; sessionStorage.setItem('__mstack', '1'); localStorage.clear(); localStorage.setItem(k, v);
    localStorage.setItem('dungeon-architect:v04:settings', s); }, [SAVE_KEY, save, SETTINGS]);
  await page.goto('./');
  await page.getByRole('dialog', { name: 'While you were away' }).waitFor({ timeout: 5000 }).catch(() => {});
  await dismissAway(page);
  const seen = new Set(); let worst = [];
  const look = async (i, did) => {
    const m = await openModals(page);
    m.forEach(x => seen.add(x.slice(0, 40)));
    if (m.length > worst.length) worst = m;
    expect(m, `step ${i} (${did}): one aria-modal at a time`).toHaveLength(Math.min(m.length, 1));
  };
  for (let i = 0; i < 40; i++) {
    await look(i, 'before');
    const did = await step(page);
    await page.waitForTimeout(did === 'go' ? 1500 : did === 'wait' ? 400 : 250);
    const m = await openModals(page);
    m.forEach(x => seen.add(x.slice(0, 40)));
    if (m.length > worst.length) worst = m;
    expect(m, `step ${i} (${did}): one aria-modal at a time`).toHaveLength(Math.min(m.length, 1));
  }
  info.annotations.push({ type: 'dialogs seen', description: [...seen].join(' | ') });
  // The drive must actually meet the raid dialogs, or it proves nothing.
  expect([...seen].some(x => /^Incident report|^Champion/i.test(x)), `met a raid dialog (seen: ${[...seen].join(' | ')})`).toBe(true);
});
