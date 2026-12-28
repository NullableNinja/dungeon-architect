// K1, one red primary per screen (the lead's ruling with S2, 2026-12-27): GO is the one constant primary. A page button
// that does what GO's task does goes secondary; a page button for a different action stays primary and GO turns
// neutral (shell/GoBar.tsx usePagePrimary, v2-gobar.css). Counted in the real layout on the 20 h save.
import { readFileSync } from 'node:fs';
import { PREVIEW, SAVE_KEY, backToWhereItWas, dismissAway, dismissTip, enterBuilding, expect, goButton, redPrimaries, selectRoom, test } from './session.mjs';

const save = readFileSync(new URL('../fixtures/saves/20h.json', import.meta.url), 'utf8');
// S5 (v1-s5 f679267e): a won raid opens a banner, not the Statement; a loss (or a clear) still opens it modally.
const lossSave = readFileSync(new URL('../fixtures/saves/8h.json', import.meta.url), 'utf8');
/**
 * The red primaries once the screen has settled, so the count is deterministic under load (I1, I2: a first attempt
 * could count during load). Waits for the web fonts, the network to go quiet (lazy chunks; capped) and every finite
 * animation and transition to end (entrances fade and slide buttons in; GO's colour eases to neutral), then reads until
 * the list has stayed the same for 500 ms (five reads 125 ms apart). Never longer than about 10 s.
 */
async function settledReds(page) {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await page.waitForLoadState('networkidle', { timeout: 5_000 }).catch(() => { /* art streams on use: quiet enough */ });
  const finite = () => page.evaluate(() => Promise.race([
    Promise.all(document.getAnimations().filter(a => a.effect?.getComputedTiming().iterations !== Infinity).map(a => a.finished.catch(() => undefined))),
    new Promise(r => setTimeout(r, 3_000)),
  ]).then(() => undefined));
  await finite();
  let last = JSON.stringify(await redPrimaries(page)), same = 0;
  for (let i = 0; i < 60 && same < 4; i++) {
    await page.waitForTimeout(125);
    const now = JSON.stringify(await redPrimaries(page));
    if (now === last) same++; else { same = 0; last = now; await finite(); }
  }
  return JSON.parse(last);
}
/** Close first-time explainer cards (their own "Got it" is the card's primary): the page underneath is what is counted. */
async function closeExplainers(page) {
  const okay = page.getByRole('button', { name: /^got it$/i });
  await dismissTip(page);
  for (let i = 0; i < 6 && await okay.first().isVisible().catch(() => false); i++) { await okay.first().tap(); await page.waitForTimeout(300); await dismissTip(page); }
}
async function boot(page, url = './', raw = save) {
  await page.addInitScript(([k, v]) => { if (sessionStorage.getItem('__s')) return; sessionStorage.setItem('__s', '1'); localStorage.clear(); localStorage.setItem(k, v);
    localStorage.setItem('dungeon-architect:v04:settings', JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off' })); }, [SAVE_KEY, raw]);
  await page.goto(url);
  await page.getByRole('dialog', { name: 'While you were away' }).waitFor({ timeout: 5000 }).catch(() => {});
  await dismissAway(page); await dismissTip(page);
  await expect(goButton(page)).toBeVisible();
}

test('the Town shows at most one red primary (GO, or the page’s own with GO neutral)', async ({ app: { page } }) => {
  await boot(page);
  expect(await settledReds(page), 'red primaries on the Town').toHaveLength(1);
});

test('the Statement after a loss shows at most one red primary', async ({ app: { page } }) => {
  // S2 applies the ruling on the Statement: "Next raid" is GO's Defend, so it goes secondary (Statement.tsx NextButton).
  // The 8 h save's last raid was lost, so its Statement still opens modally (a won raid's is a banner since S5).
  await boot(page, './', lossSave);
  await backToWhereItWas(page); // the statement is read on Dungeons
  await expect(page.locator('.pa-next')).toBeVisible();
  await expect(goButton(page)).toBeVisible();
  expect((await settledReds(page)).length, 'red primaries on the statement').toBeLessThanOrEqual(1); // the fix (if any) is gold
});

// The lead (A1's captures, 2026-12-27): GO owns the only red. The Blacksmith's "Equip best · N" (its diagnosed fix) and
// the Bestiary's "Claim" / "Claim all +N gems" were red beside GO; they are the kit's gold now.
test('the Blacksmith with better spares waiting shows one red primary (GO); Equip best is gold', async ({ app: { page } }) => {
  await boot(page);
  await selectRoom(page, 'Blacksmith'); await closeExplainers(page);
  const equip = page.getByRole('button', { name: /^Equip best · \d+ better items? waiting$/ });
  await expect(equip).toBeVisible();
  await expect(equip).toHaveAttribute('data-variant', 'buy');
  expect(await settledReds(page), 'red primaries on the Blacksmith').toHaveLength(1);
});

/** True for a red fill (the same test redPrimaries applies). */
const isRed = css => { const n = (css.match(/[\d.]+/g) || []).map(Number); return n.length >= 3 && !(n.length > 3 && n[3] === 0) && n[0] >= 120 && n[0] > 2 * n[1] && n[0] > 2 * n[2]; };

if (PREVIEW) test('the Bestiary with pages ready shows at most one red primary; Claim all is gold, never red', async ({ app: { page } }) => {
  await boot(page, './?features=bestiary');
  await enterBuilding(page, 'bestiary', 'Bestiary'); await closeExplainers(page);
  const claim = page.locator('[data-room="bestiary"] .b-foot .b-primary');
  await expect(claim).toContainText('Claim all');
  expect(isRed(await claim.evaluate(e => getComputedStyle(e).backgroundColor)), 'Claim all is not red').toBe(false);
  expect((await settledReds(page)).length, 'red primaries on the Bestiary').toBeLessThanOrEqual(1);
});
