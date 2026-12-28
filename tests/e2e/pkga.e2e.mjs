// Package A 05 and 07, and Petty Cash, in the real browser at both phone sizes: the performance review (the letter, the
// pick 1 of 3, the crate), a Petty Cash envelope (the ladder, the flip, never blocking Next raid), and one Hostile
// Takeover from the Projects chip to the filed report. axe and the 12 px floor on each new screen.
import { readFileSync } from 'node:fs';
import { runAxe, tinyText } from './a11y-probe.mjs';
import { button, checkScreen, dismissAway, dismissTip, expect, featureOn, readCompany, SAVE_KEY, selectRoom, test, backToWhereItWas } from './session.mjs';

const golden = name => JSON.parse(readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8'));
const serious = violations => violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => `${v.id} (${v.nodes}): ${v.sample.join(' | ')}`);
async function seed(page, env) {
  env.company.lastActive = Date.now();
  for (const d of env.company.dungeons) d.lastClaim = Date.now();
  await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('pkga')) { sessionStorage.setItem('pkga', '1'); localStorage.setItem(key, raw); } }, { key: SAVE_KEY, raw: JSON.stringify(env) });
  await page.goto('./');
  await dismissAway(page);
  await dismissTip(page);
  await backToWhereItWas(page); // GO bar (K1): the game opens to the Town; GO resumes the raid, Dungeons shows the statement
}
async function closeExplainers(page) {
  const okay = button(page, /^(got it|no thanks)$/i);
  for (let i = 0; i < 6 && await okay.first().isVisible().catch(() => false); i++) { await okay.first().tap(); await dismissTip(page); }
}
async function checkHere(page, where) {
  expect(serious(await runAxe(page)), `${where}: axe serious/critical`).toEqual([]);
  expect(await page.evaluate(tinyText), `${where}: text under 12 px`).toEqual([]);
}

test('05: a win that reaches a review opens the letter; one perk of three, then the crate', async ({ app }, info) => {
  const { page } = app;
  // The 8 h golden company's statement (Dungeon 6, raid 1), made a win that takes the dungeon from 7 to 9 stars: the
  // first review (reviews start at Dungeon 4).
  const env = golden('8h');
  const o = env.company.lastOutcome;
  Object.assign(o, { won: true, abandoned: false, cleared: false, newDungeon: null, stolenGold: 0, stolenItem: null });
  env.company.stars = { d: { [String(o.dungeon)]: { p: { '1': ['repelled', 'clean'], '2': ['repelled', 'clean', 'damage'], '3': ['damage'], '4': ['repelled', 'clean', 'par'] } } } };
  o.stars = { party: 1, earned: ['repelled', 'clean'], fresh: ['repelled', 'clean'], partyBefore: 0, partyAfter: 2, before: 7, after: 9, max: 30, par: 20, parRead: true, downTurn: 22, hpLeftPct: 0, sack: 0 };
  await seed(page, env);
  // S5, the raid-won moment: the win is a banner with the rank-up as its highlight; its tap opens the statement and letter
  await expect(page.locator('[data-win-highlight]')).toHaveText('Promoted: performance review');
  await page.locator('[data-win-banner]').tap();
  // S5, redesign C (docs/98 Rule 3, preview): the review is filed in the Statement and opens on its Review tap, not by itself
  if (featureOn('redesignC')) {
    await expect(page.locator('[data-filed]')).toContainText('promotion');
    await page.locator('[data-filed-review]').tap();
  }
  const letter = page.getByRole('dialog', { name: 'Performance review' });
  await expect(letter).toBeVisible();
  await expect(letter.getByRole('radio')).toHaveCount(3);
  await expect(letter.locator('[data-accept-review]')).toBeDisabled();
  await checkHere(page, `${info.project.name} review letter`);
  await letter.locator('[data-perk="desk"]').tap();
  await letter.locator('[data-accept-review]').tap();
  await expect(letter).toBeHidden();
  await expect.poll(async () => (await readCompany(page)).stars.d[String(o.dungeon)].reviews).toEqual(['desk']);
  // the statement carries the star row and the bar
  await expect(page.locator('.pa-stars [data-star]')).toHaveCount(3);
  await closeExplainers(page);
  await checkScreen(app, info, 'pkga-05-statement');
});

test('Petty Cash: the ladder first, one envelope flips, and Next raid never waits for it', async ({ app }, info) => {
  const { page } = app;
  const env = golden('state-outcome');
  const key = 'e2e:petty';
  env.company.pettyCash = { pending: { key, pot: 400, envelopes: [{ tier: 'small', gold: 20 }, { tier: 'large', gold: 140 }, { tier: 'medium', gold: 48 }] } };
  env.company.lastOutcome.pettyCash = { key };
  await seed(page, env);
  await expect(page.locator('[data-win-highlight]')).toHaveText('Petty Cash: pick an envelope'); // S5: the banner first
  await page.locator('[data-win-banner]').tap();
  const petty = page.locator('[data-petty="waiting"]');
  await expect(petty).toBeVisible();
  await expect(petty.locator('.pa-ladder li')).toHaveCount(4);
  await closeExplainers(page);
  await checkHere(page, `${info.project.name} envelopes`);
  const gold = (await readCompany(page)).gold;
  await petty.locator('.pa-env').nth(1).tap();
  await expect(page.locator('[data-petty="opened"]')).toBeVisible();
  await expect.poll(async () => (await readCompany(page)).gold).toBe(gold + 140);
  await checkScreen(app, info, 'pkga-petty-opened');
  const raids = (await readCompany(page)).counters.raids;
  await page.locator('.pa-dock .pa-next').tap();
  await expect.poll(async () => (await readCompany(page)).counters.raids).toBe(raids + 1);
});

test('07: one Hostile Takeover from the Projects chip to the filed report', async ({ app }, info) => {
  const { page } = app;
  const env = golden('20h'); // the first golden company past the Dungeon 6 clear (Special Projects)
  env.company.lastOutcome = null;
  await seed(page, env);
  await selectRoom(page, 'Dungeons'); // v0.14: the app opens in the Town
  await closeExplainers(page);
  await page.locator('[data-dchip="more"]').tap(); // S6 (the lead's ruling b): Projects is in the chip row's More sheet
  const chip = page.locator('[data-more-tools] [data-projects-chip]');
  await expect(chip).toBeVisible();
  await chip.tap();
  const hub = page.getByRole('dialog', { name: 'Special Projects' });
  await expect(hub).toBeVisible();
  await checkHere(page, `${info.project.name} projects hub`);
  await hub.locator('[data-start-takeover]').tap();
  const hud = page.getByRole('dialog', { name: 'Hostile Takeover' });
  await expect(hud).toBeVisible();
  await expect(hud.locator('.pa-ms')).toHaveCount(5);
  await hud.locator('[data-roll-takeover]').tap();
  await expect.poll(async () => (await readCompany(page)).projects.takeover.turn).toBe(1);
  await checkHere(page, `${info.project.name} takeover HUD`);
  await checkScreen(app, info, 'pkga-07-takeover');
  await hud.locator('[data-finish-takeover]').tap();
  await expect(hud.locator('[data-file-takeover]')).toBeVisible();
  await expect(hud.getByRole('status', { name: 'Takeover result' })).toContainText('% of his HP');
  await hud.locator('[data-file-takeover]').tap();
  await expect(hud).toBeHidden();
  const c = await readCompany(page);
  expect(c.projects.takeover).toBeUndefined();
  expect(c.projects.tickets.approval).toBe(0); // a company starts with one approval of each kind
  expect(Object.values(c.projects.best.takeover)[0]).toBeGreaterThan(0);
});
