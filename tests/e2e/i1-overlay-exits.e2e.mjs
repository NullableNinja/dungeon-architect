// I1 (the lead, from the 2026-12-28 full-app audit: P-01 Live events and P-05 the Bestiary claim trapped the player):
// "Back, Town and the scrim always close the top overlay." Every overlay a player can open from the shell is opened,
// then left by each of the three ways in turn; after each exit no aria-modal dialog may remain on screen.
// An overlay that a new stream adds belongs in OVERLAYS, so the rule is checked for it too.
import { readFileSync } from 'node:fs';
import { PREVIEW, SAVE_KEY, button, dismissAway, dismissTip, expect, mainNav, selectRoom, test } from './session.mjs';

const save = name => readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');

/** Visible aria-modal dialogs: what the player sees on top (a waiting surface renders nothing). */
const openModals = page => page.evaluate(() => [...document.querySelectorAll('[aria-modal="true"]')]
  .filter(e => { const b = e.getBoundingClientRect(); const s = getComputedStyle(e); return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; })
  .map(e => e.getAttribute('aria-label') || e.querySelector('h1,h2')?.textContent || e.className));

async function calm(page) {
  await dismissTip(page);
  const okay = button(page, /^got it$/i);
  for (let i = 0; i < 6 && await okay.first().isVisible().catch(() => false); i++) { await okay.first().tap(); await dismissTip(page); }
}

/** Each opener returns the dialog it opened (already visible). */
const OVERLAYS = {
  Menu: async page => { await button(page, 'Menu').tap(); return page.getByRole('dialog', { name: 'Menu' }); },
  Settings: async page => {
    await button(page, 'Menu').tap();
    await page.getByRole('dialog', { name: 'Menu' }).getByRole('menuitem', { name: /^Settings/ }).tap();
    return page.getByRole('dialog', { name: 'Settings' });
  },
  Handbook: async page => {
    await button(page, 'Menu').tap();
    await page.getByRole('dialog', { name: 'Menu' }).getByRole('menuitem', { name: /^Employee Handbook/ }).tap();
    return page.getByRole('dialog', { name: 'Employee Handbook' });
  },
  'Everything, A to Z': async page => {
    await button(page, 'Menu').tap();
    await page.getByRole('dialog', { name: 'Menu' }).getByRole('menuitem', { name: /^Everything, A to Z/ }).tap();
    return page.getByRole('dialog', { name: 'Everything, A to Z' });
  },
  'Personnel file': async page => {
    await selectRoom(page, 'Crew'); await calm(page);
    await page.locator('.v4-monster-list').getByRole('button').first().tap();
    return page.getByRole('dialog', { name: 'Personnel file' });
  },
  'Town directory': async page => {
    await selectRoom(page, 'Town'); await calm(page);
    const district = page.locator('.tw-district');
    if (!(await district.first().isVisible().catch(() => false))) return null; // the compact Town has no district sign
    await district.first().tap();
    return page.getByRole('dialog', { name: 'Town directory' });
  },
  Wallet: async page => { await page.locator('.ds-hud .ds-coin').first().tap(); return page.getByRole('dialog', { name: 'Wallet' }); },
  // E3 (audit P-01): preview only, under the "New in preview" menu. Back steps out one level (to that menu), so only
  // Town and the scrim must leave nothing modal (NESTED below).
  'Live events': async page => {
    if (!PREVIEW) return null;
    await page.locator('.pv-fab').tap();
    await page.locator('.pv-row', { hasText: 'Live events' }).tap();
    return page.locator('.pv-sheet .le-hub--embedded');
  },
};
/** Overlays opened from a parent sheet: Back closes them and returns to the parent, which is the rule. */
const NESTED = new Set(['Live events']);

/** The three exits the rule names. */
const EXITS = {
  Back: page => mainNav(page).locator('.k-gobar-back').tap(),
  Town: page => mainNav(page).locator('.k-gobar-town').tap(),
  // The scrim: its top-left corner, which no bottom sheet covers.
  scrim: page => page.locator('.ds-scrim:not(.is-under)').last().click({ position: { x: 6, y: 6 } }),
};

for (const [name, open] of Object.entries(OVERLAYS)) {
  test(`${name}: Back, Town and the scrim each close it, and nothing modal is left on top`, async ({ app: { page } }) => {
    test.setTimeout(90_000);
    await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('i1-exits')) { sessionStorage.setItem('i1-exits', '1'); localStorage.setItem(key, raw); } }, { key: SAVE_KEY, raw: save('20h') });
    await page.goto('./');
    await expect(mainNav(page)).toBeVisible();
    await dismissAway(page);
    await calm(page);
    for (const exit of Object.keys(EXITS)) {
      await calm(page);
      const dialog = await open(page);
      if (!dialog) { test.info().annotations.push({ type: 'skip', description: `${name}: not in this build` }); return; }
      await expect(dialog, `${name} opens`).toBeVisible();
      let by = exit;
      if (exit === 'scrim' && !(await page.locator('.ds-scrim:not(.is-under)').last().isVisible().catch(() => false))) {
        test.info().annotations.push({ type: 'note', description: `${name}: a full screen, no scrim; Back instead` });
        by = 'Back';
      }
      await EXITS[by](page);
      await expect(dialog, `${exit} closes ${name}`).toBeHidden();
      if (NESTED.has(name) && by === 'Back') { await EXITS.Town(page); continue; } // back to its parent, which Town then closes
      await expect.poll(() => openModals(page), { message: `nothing modal left after ${exit} on ${name}` }).toEqual([]);
    }
  });
}
