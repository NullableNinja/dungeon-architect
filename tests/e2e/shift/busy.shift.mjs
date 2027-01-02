// K1, L-18 (the lead: one place per hero; H1's busyOf, tripStartBlock, guildDispatchBlock; S2's `busy` formation prop).
// A hero on a Guild sortie is shown away in Expedition prep (greyed, with when they are back) and can't set out; a hero on
// an Expedition is greyed in the Guild formation and the party can't be sent, with the engine's reason on the live line.
import { expect, test } from '@playwright/test';
import { AXE_SOURCE, AXE_TAGS } from '../a11y-probe.mjs';

async function axe(page, where) {
  if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ content: AXE_SOURCE });
  const out = await page.evaluate(tags => window.axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] }), AXE_TAGS);
  return out.violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => `${where}: ${v.id} ${v.nodes.slice(0, 3).map(n => n.target).join(' ')}`);
}
const openMode = async (page, mode) => {
  await page.evaluate(m => localStorage.setItem('da:shift:mode:1', m), mode);
  await page.reload();
};
const seen = () => localStorage.setItem('da:intro:1', JSON.stringify(['defense', 'expedition', 'enterprise', 'guild']));

test('a hero on a Guild sortie is away in Expedition prep and cannot set out', async ({ page }) => {
  await page.goto('./');
  await page.evaluate(seen); await page.evaluate(() => { for (const k of Object.keys(localStorage)) if (k !== 'da:intro:1') localStorage.removeItem(k); });
  await openMode(page, 'guild');
  await page.locator('[data-dest="mushroom_grotto"]').tap();
  await page.locator('[data-send]').tap();
  await expect(page.locator('main[data-mode="guild"]')).toHaveAttribute('data-guild', 'away');
  const party = (await page.evaluate(() => JSON.parse(localStorage.getItem('da:guild:1')))).party;
  expect(party).toHaveLength(4);
  await openMode(page, 'expedition');
  const prep = page.locator('[data-screen="expedition-prep"]');
  await expect(prep).toBeVisible();
  // The party's heroes are all away: each card says so and when they are back; Set out is refused.
  for (const id of party) {
    const card = page.locator(`[data-recruit="${id}"]`);
    await expect(card).toHaveAttribute('aria-disabled', 'true');
    await expect(card).toContainText(/On a Guild sortie · back in \d+ min/);
  }
  await expect(page.locator('[data-set-out]')).toBeDisabled();
  await page.locator(`[data-recruit="${party[0]}"]`).tap({ force: true });
  expect(await page.evaluate(() => localStorage.getItem('da:expedition:1'))).toBeNull();
  expect(await axe(page, 'prep with the party away')).toEqual([]);
});

test('a hero on an Expedition is greyed in the Guild formation and the party cannot be sent', async ({ page }) => {
  await page.goto('./');
  await page.evaluate(seen); await page.evaluate(() => { for (const k of Object.keys(localStorage)) if (k !== 'da:intro:1') localStorage.removeItem(k); });
  await openMode(page, 'expedition');
  await page.locator('[data-recruit="h1"]').tap();
  await page.locator('[data-set-out]').tap();
  await expect(page.locator('main[data-mode="expedition"][data-phase="ready"]')).toBeVisible();
  await openMode(page, 'guild');
  await expect(page.locator('main[data-mode="guild"]')).toHaveAttribute('data-guild', 'home');
  // S2: the placed hero is greyed in their place, and the dispatch card won't send a party with someone away.
  await expect(page.locator('[data-place][data-busy="true"]')).toHaveCount(1);
  await expect(page.locator('[data-place][data-busy="true"]')).toContainText('On an Expedition');
  await page.locator('[data-dest="mushroom_grotto"]').tap();
  await expect(page.locator('[data-send]')).toBeDisabled();
  await expect(page.locator('main[data-mode="guild"]')).toContainText('away');
  expect((await page.evaluate(() => JSON.parse(localStorage.getItem('da:guild:1')))).sortie).toBeNull();
  expect(await axe(page, 'formation with a hero away')).toEqual([]);
});
