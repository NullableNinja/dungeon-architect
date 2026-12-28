// S2 (the lead; Tommy has flagged the empty purple band): on the build site's card choice the board fills the room the
// sheet leaves. The raid-build save at 390×844 and 360×740. Wherever the sheet does not cover the stage, the board's last
// row reaches the stage's foot (a spotlit tile keeps the fit), and in the calm raid the stage runs down to the sheet (an
// empty action dock takes no room).
import { readFileSync } from 'node:fs';
import { PREVIEW, SAVE_KEY, boardSettled, button, dismissAway, dismissTip, backToWhereItWas, expect, test } from './session.mjs';

const save = n => readFileSync(new URL(`../fixtures/saves/${n}.json`, import.meta.url), 'utf8');
for (const [w, h] of [[390, 844], [360, 740]]) {
  test(`the build site at ${w}×${h}: no empty band under the board`, async ({ app: { page } }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.addInitScript(([k, v]) => { if (sessionStorage.getItem('__b')) return; sessionStorage.setItem('__b', '1'); localStorage.clear(); localStorage.setItem(k, v); }, [SAVE_KEY, save('raid-build')]);
    await page.goto('./');
    await page.getByRole('dialog', { name: 'While you were away' }).waitFor({ timeout: 4000 }).catch(() => {});
    await dismissAway(page); await backToWhereItWas(page).catch(() => {});
    for (const n of [/^open the doors$/i, /^got it$/i, /^bring it on$/i]) { const b = button(page, n).first(); if (await b.isVisible().catch(() => false)) await b.tap().catch(() => {}); }
    await dismissTip(page);
    const sheet = page.locator('.v61-build, [data-calm-cards]').first(); // the sheet, or S7's calm card zone (town-091)
    await expect(sheet).toBeVisible();
    await boardSettled(page);
    const m = await page.evaluate(() => {
      const st = document.querySelector('.bs-stage').getBoundingClientRect(), sh = document.querySelector('.v61-build, [data-calm-cards]').getBoundingClientRect();
      const slabs = [...document.querySelectorAll('.bs-slab')].map(e => e.getBoundingClientRect()).filter(r => r.height);
      return { stageBottom: st.bottom, sheetTop: sh.top, boardBottom: Math.max(...slabs.map(r => r.bottom)), calm: !!document.querySelector('.v5-raid.is-calm') };
    });
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/build-site-${w}x${h}.png` });
    test.info().annotations.push({ type: 'band', description: JSON.stringify(m) });
    if (m.sheetTop >= m.stageBottom - 8) expect(m.stageBottom - m.boardBottom, 'the board reaches the stage\'s foot (no purple band)').toBeLessThanOrEqual(40);
    if (m.calm) expect(m.sheetTop - m.stageBottom, 'the stage runs down to the sheet (no empty dock)').toBeLessThanOrEqual(12);
    expect(PREVIEW || !m.calm).toBe(true);
  });
}
