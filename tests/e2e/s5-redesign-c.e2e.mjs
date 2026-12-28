// S5, redesign C step 1 (docs/98; frames 06 Raid won and 07 Raid lost), preview build only (`redesignC` is P): raids played
// by hand at 4× (H1's tolerant step driver; Auto waits for a clear on these frontiers), so the raid journal fills as in play:
// the loss at the 8 h save's frontier (Dungeon 6), the win on the fresh save's short Dungeon 1 board. Each Statement shows the
// route strip, exactly one red primary (Do the fix / the raid's spend / Next raid), Retry only as a link, and its dock on
// screen with no sideways scroll at 390×844, 360×640 and 360×740. Captures for the lead.
import { readFileSync } from 'node:fs';
import { PREVIEW, SAVE_KEY, checkScreen, dismissAway, dismissSpeaker, dismissTip, expect, readCompany, redPrimaries, tapDefend, test } from './session.mjs';

const fixture = name => readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');

async function seed(page, raw) {
  const env = JSON.parse(raw);
  const c = env.company ?? env;
  c.lastActive = Date.now(); for (const d of c.dungeons) d.lastClaim = Date.now();
  const settings = JSON.stringify({ sound: false, haptics: false, speed: 4, autopilot: 'off' });
  await page.addInitScript(({ key, raw, settings }) => { if (!sessionStorage.getItem('s5c')) { sessionStorage.setItem('s5c', '1'); localStorage.setItem(key, raw); localStorage.setItem('dungeon-architect:v04:settings', settings); } }, { key: SAVE_KEY, raw: JSON.stringify(env), settings });
  await page.goto('./');
  await dismissAway(page);
  await dismissTip(page);
}
/** One step of play (H1's h1-raid-loop-guard driver, raid controls only): a dialog's own button, then the raid's controls. */
async function step(page) {
  const tryTap = async loc => { if (await loc.first().isVisible().catch(() => false)) { await loc.first().tap({ timeout: 1500 }).catch(() => {}); return true; } return false; };
  await dismissSpeaker(page);
  for (const loc of [
    page.getByRole('button', { name: /^open the doors$/i }),
    page.locator('[data-champion-go]'),
    page.getByRole('button', { name: /^(got it|skip tip|skip|ok|close|next|continue|bring it on|get to work|back to work)$/i }),
    page.locator('.ux2-bigcall-option'),
    page.locator('button').filter({ hasText: /^\s*Keep \d/ }).or(page.locator('button[aria-label^="Keep the roll"]')),
    page.locator('.v5-raid [data-fork-option], .v5-raid .v5-fork button, .v5-raid.is-calm .bs-tap.fork-option'),
    page.locator('.v5-roll:not([disabled])'),
    page.locator('[data-calm-take]'),
    page.locator('[data-calm-cards] [data-calm-card]:not([aria-disabled="true"])'),
    page.locator('.v5-sheet button:not([disabled])'),
    page.locator('.v5-memo button:not([disabled])'),
    page.getByRole('dialog', { name: /^build site/i }).getByRole('radio'),
    page.getByRole('button', { name: /^sign off on this job$/i }),
    page.locator('.v10-fight-btn, .v4-battle-controls .s2-skip'),
  ]) if (await tryTap(loc)) return;
  await page.waitForTimeout(150);
}
async function playOut(page) {
  for (let i = 0; i < 900; i++) {
    const c = await readCompany(page);
    if (!c.raid) return c;
    await step(page);
  }
  throw new Error('the raid did not end in 900 steps');
}
/** The statement on screen (a seasoned win is a banner first: tapping it opens the statement). */
async function openStatement(page, won) {
  await dismissSpeaker(page);
  if (won) { const banner = page.locator('[data-win-banner]'); if (await banner.isVisible().catch(() => false)) await banner.tap(); }
  await expect(page.locator('.pa-outcome')).toBeVisible();
  await expect(page.locator('[data-dock-c]')).toBeVisible();
}

/** Raid until one ends `won` (at most `tries`), then check and capture its Statement. */
async function statementCase(app, info, raw, won, tries) {
  const { page } = app;
  await seed(page, raw);
  for (let raid = 0; raid < tries; raid++) {
    await tapDefend(page);
    await expect.poll(async () => !!(await readCompany(page)).raid).toBe(true);
    const o = (await playOut(page)).lastOutcome;
    await openStatement(page, o.won);
    if (o.abandoned || o.won !== won) { await page.locator('[data-dock-c] .pa-back').tap(); continue; }
    const kind = won ? 'won' : 'lost';
    await expect(page.locator('[data-route-strip] li').last()).toHaveAttribute('data-route', won ? 'unreached' : 'breached');
    await expect(page.locator('.pa-headline')).toHaveText(won ? 'Repelled' : 'Breached');
    if (!won && await page.locator('[data-loss-fix="apply"]').count()) {
      await expect(page.locator('[data-raid-again]')).toHaveText(/^Retry anyway/);
      await expect(page.locator('[data-odds-before-after]'), 'the odds before and after the fix come in').toBeVisible({ timeout: 30_000 });
      const before = (await page.locator('[data-odds-before-after] > span').first().textContent()).replace(/ \d+%$/, '');
      await expect(page.locator('[data-raid-again]'), 'Rule 6: Retry names the same odds band as the fix card').toContainText(before);
    }
    expect(await redPrimaries(page), `${kind}: GO is the one red thing`).toHaveLength(1);
    const dock = await page.locator('[data-dock-c]').boundingBox();
    expect(dock.y + dock.height, `${kind}: the dock is on screen`).toBeLessThanOrEqual(page.viewportSize().height + 1);
    await checkScreen(app, info, `s5-redesign-c-${kind}`);
    return;
  }
  test.skip(true, `no ${won ? 'win' : 'loss'} in ${tries} raids on this seed`);
}

test('redesign C: a lost raid\'s Statement (route strip, Why, best fix with odds before and after, Retry a link)', async ({ app }, info) => {
  test.skip(!PREVIEW, 'redesignC is a preview switch');
  test.setTimeout(600_000);
  await statementCase(app, info, fixture('8h'), false, 2);
});

test('redesign C: a won raid\'s Statement (route strip, the raid\'s one spend or Next raid)', async ({ app }, info) => {
  test.skip(!PREVIEW, 'redesignC is a preview switch');
  test.setTimeout(600_000);
  await statementCase(app, info, fixture('fresh'), true, 3);
});
