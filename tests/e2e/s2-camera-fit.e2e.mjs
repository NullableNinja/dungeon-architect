// S2, camera fit (the lead: "the raid board still leaves the bottom ~35% of the stage empty purple"): the raid board's floor
// reaches the stage's bottom edge (within 8% of the stage height) at 390×844 and 360×740, whether the party stands near
// the start or near the board's front row. Run in the live build (raidCalm off) and in the preview build (on). With SHOTS
// set, it also saves a capture of each.
import { readFileSync } from 'node:fs';
import { SAVE_KEY, boardSettled, button, dismissAway, dismissSpeaker, expect, test, backToWhereItWas } from './session.mjs';

const save = name => readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');
async function boot(page, name) {
  await page.addInitScript(([k, v]) => { if (sessionStorage.getItem('__fit')) return; sessionStorage.setItem('__fit', '1'); localStorage.clear(); localStorage.setItem(k, v);
    localStorage.setItem('dungeon-architect:v04:settings', JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off' })); }, [SAVE_KEY, save(name)]);
  await page.goto('./');
  await page.getByRole('dialog', { name: 'While you were away' }).waitFor({ timeout: 5000 }).catch(() => {});
  await dismissAway(page);
}
const gap = page => page.evaluate(() => {
  const stage = document.querySelector('.v5-raid .bs-stage')?.getBoundingClientRect();
  const floor = document.querySelector('.v5-raid .bs-floor')?.getBoundingClientRect();
  return stage && floor ? { stageH: stage.height, below: Math.max(0, stage.bottom - floor.bottom), above: Math.max(0, floor.top - stage.top) } : null;
});

for (const [w, h] of [[390, 844], [360, 740]]) {
  test(`the raid board fills its stage at ${w}×${h}: no empty band under the board`, async ({ app: { page } }, info) => {
    await page.setViewportSize({ width: w, height: h });
    await boot(page, 'raid-roll');
    await backToWhereItWas(page);
    const doors = button(page, /^open the doors$/i); await doors.waitFor({ timeout: 20_000 }); await doors.tap();
    await dismissSpeaker(page);
    for (const n of [/^got it$/i, /^skip tip$/i, /^skip$/i]) { const b = button(page, n).first(); if (await b.isVisible().catch(() => false)) await b.tap(); }
    await expect(page.locator('.v5-raid .bs-floor')).toBeVisible();
    await boardSettled(page); // the camera settles
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/raid-board-${process.env.VITE_PREVIEW ? 'calm' : 'live'}-${w}x${h}.png` });
    const g = await gap(page);
    info.annotations.push({ type: 'gap', description: JSON.stringify(g) });
    expect(g, 'the stage and its floor').toBeTruthy();
    expect(g.below, `empty band under the board (stage ${Math.round(g.stageH)} px)`).toBeLessThanOrEqual(g.stageH * 0.08);
  });
}
