// K1, more of C1's B3 class (Q3's 300-tap rerun at 360×740, via the lead): a full screen that ends at the GO bar and
// scrolls must keep its action row above the bar without scrolling. The Performance review's "Accept / Later" and the
// battle's "Skip to the result" are pinned to the bottom of their scroller (v2-gobar.css).
import { readFileSync } from 'node:fs';
import { SAVE_KEY, backToWhereItWas, dismissAway, dismissTip, expect, mainNav, resumeRaid, test } from './session.mjs';

const golden = name => JSON.parse(readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8'));
test.use({ viewport: { width: 360, height: 740 } });

async function seed(page, env) {
  env.company.lastActive = Date.now();
  for (const d of env.company.dungeons) d.lastClaim = Date.now();
  await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('k1s')) { sessionStorage.setItem('k1s', '1'); localStorage.setItem(key, raw);
    localStorage.setItem('dungeon-architect:v04:settings', JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off' })); } }, { key: SAVE_KEY, raw: JSON.stringify(env) });
  await page.goto('./');
  await dismissAway(page);
  await dismissTip(page);
}
/** The control is on screen above the GO bar, and a tap at its centre lands on it (nothing over it), without scrolling. */
async function tappableAboveBar(page, locator, what) {
  const m = await locator.evaluate(el => {
    const r = el.getBoundingClientRect(), bar = document.querySelector('nav.k-gobar').getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { bottom: r.bottom, top: r.top, barTop: bar.top, hit: !!hit && (hit === el || el.contains(hit)), on: hit ? `${hit.tagName}.${hit.className}` : '' };
  });
  expect(m.bottom, `${what} sits above the GO bar`).toBeLessThanOrEqual(m.barTop + 0.5);
  expect(m.top, `${what} is on screen`).toBeGreaterThanOrEqual(0);
  expect(m.hit, `${what} takes a tap at its centre (hit: ${m.on})`).toBe(true);
}

test('the Performance review keeps Accept and Later above the GO bar at 360×740', async ({ app: { page } }) => {
  // pkga.e2e's review setup: the 8 h statement made a win that takes the dungeon from 7 to 9 stars (the first review).
  const env = golden('8h');
  const o = env.company.lastOutcome;
  Object.assign(o, { won: true, abandoned: false, cleared: false, newDungeon: null, stolenGold: 0, stolenItem: null });
  env.company.stars = { d: { [String(o.dungeon)]: { p: { '1': ['repelled', 'clean'], '2': ['repelled', 'clean', 'damage'], '3': ['damage'], '4': ['repelled', 'clean', 'par'] } } } };
  o.stars = { party: 1, earned: ['repelled', 'clean'], fresh: ['repelled', 'clean'], partyBefore: 0, partyAfter: 2, before: 7, after: 9, max: 30, par: 20, parRead: true, downTurn: 22, hpLeftPct: 0, sack: 0 };
  await seed(page, env);
  await backToWhereItWas(page);
  // S5 (v1-s5, the raid-won moment): a seasoned won raid shows a banner (3 s) carrying the review highlight; tapping it
  // opens the Statement, and the letter with it (pkga.e2e 05 does the same). Before S5 the Statement opens directly.
  const banner = page.locator('[data-win-banner]');
  if (await banner.waitFor({ timeout: 1_500 }).then(() => true, () => false)) {
    await expect(page.locator('[data-win-highlight]')).toHaveText('Promoted: performance review');
    await banner.tap();
  }
  const letter = page.getByRole('dialog', { name: 'Performance review' });
  await expect(letter).toBeVisible();
  await expect(mainNav(page)).toBeVisible();
  await page.waitForTimeout(600); // the ceremony's entrance
  await tappableAboveBar(page, letter.locator('[data-accept-review]'), 'Accept');
  await tappableAboveBar(page, letter.locator('.ds-takeover-cta button').last(), 'Later');
  await letter.locator('[data-perk="desk"]').tap();
  await letter.locator('[data-accept-review]').tap();
  await expect(letter).toBeHidden();
});

test('the battle keeps "Skip to the result" above the GO bar at 360×740', async ({ app: { page } }) => {
  await seed(page, golden('raid-battle'));
  await resumeRaid(page);
  const skip = page.locator('.v4-battle-controls').getByRole('button', { name: /^skip(?: to the result)?/i });
  await expect(skip).toBeVisible({ timeout: 15_000 });
  await tappableAboveBar(page, skip, 'Skip to the result');
});
