// S2, the board's layers (the lead's contract, Tommy: "lots of layering issues"): on the Dungeons board (the 8 h save's D6)
// and the raid board, at 390×844 and 360×740. Room name plates never overlap each other and stay inside the board; a tile
// badge paints over the stand-ups; in the raid the party paints over its tile's ring, and only the room it heads for shows
// its name (the rest are their crown).
import { readFileSync } from 'node:fs';
import { SAVE_KEY, boardSettled, button, dismissAway, dismissSpeaker, expect, selectRoom, test, backToWhereItWas } from './session.mjs';

const save = name => readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');
async function boot(page, name) {
  await page.addInitScript(([k, v]) => { if (sessionStorage.getItem('__layers')) return; sessionStorage.setItem('__layers', '1'); localStorage.clear(); localStorage.setItem(k, v);
    localStorage.setItem('dungeon-architect:v04:settings', JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off' })); }, [SAVE_KEY, save(name)]);
  await page.goto('./');
  await page.getByRole('dialog', { name: 'While you were away' }).waitFor({ timeout: 5000 }).catch(() => {});
  await dismissAway(page);
}
/** The board's plates, badges and stand-ups, measured. */
const measure = page => page.evaluate(() => {
  const stage = document.querySelector('.bs-stage')?.getBoundingClientRect();
  const rect = e => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
  const plates = [...document.querySelectorAll('.bs-room')].filter(e => getComputedStyle(e).opacity !== '0').map(e => ({ name: e.textContent.trim().slice(0, 40), collapsed: e.hasAttribute('data-collapsed'), next: e.classList.contains('next'), ...rect(e) }))
    .filter(p => p.b > stage.top && p.t < stage.bottom && p.r > stage.left && p.l < stage.right); // on the board (an off-board plate stays off)
  const z = e => Number(getComputedStyle(e).zIndex) || 0;
  const badge = document.querySelector('.bs-tap > .v8b-tag, .bs-tap > .bs-step');
  const stands = [...document.querySelectorAll('.bs-over > .bs-stand')].map(z);
  const here = document.querySelector('.bs-tap.here'), token = document.querySelector('.bs-token');
  // The lead: a badge never covers a character's face (a posted monster's portrait in its tile's corner): no badge of its
  // own tile overlaps it, and a neighbour's badge that does paints under it.
  const zOf = e => Number(getComputedStyle(e).zIndex) || 0;
  const allBadges = [...document.querySelectorAll('.bs-tap > :is(.v8b-tag, .bs-step, .bs-level, .bs-staff)')].filter(b => getComputedStyle(b).opacity !== '0');
  const faceHits = [...document.querySelectorAll('.bs-tap > .df-face')].flatMap(face => {
    const f = rect(face), t = face.parentElement;
    return allBadges.filter(b => { const r = rect(b); return r.w && r.l < f.r - 2 && f.l < r.r - 2 && r.t < f.b - 2 && f.t < r.b - 2 && (b.parentElement === t || zOf(b) >= zOf(face)); })
      .map(b => `${t.getAttribute('aria-label')}: ${b.className}`);
  });
  const faces = document.querySelectorAll('.bs-tap > .df-face').length;
  return { faceHits, faces, stage: stage && { l: stage.left, t: stage.top, r: stage.right, b: stage.bottom }, plates, badgeZ: badge ? z(badge) : null, standMax: stands.length ? Math.max(...stands) : null,
    hereZ: here ? getComputedStyle(here).zIndex : null, hereRow: here ? Number(here.style.getPropertyValue('--bs-row')) : null, tokenZ: token ? z(token) : null };
});
const overlap = (a, b) => a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;

for (const [w, h] of [[390, 844], [360, 740]]) {
  test(`the Dungeons board (8 h, D6) at ${w}×${h}: plates never overlap, stay on the board; badges over the stand-ups`, async ({ app: { page } }, info) => {
    await page.setViewportSize({ width: w, height: h });
    await boot(page, '8h');
    await selectRoom(page, 'Dungeons');
    // The 8 h save's last raid ends on its statement, which can open a moment after the room does (I1: under the full run
    // the statement came up after the check and the board never showed): wait for the statement or the board.
    const back = button(page, /^back to the dungeon$/i), stage = page.locator('[data-board-first] .bs-stage');
    await expect(back.or(stage).first()).toBeVisible({ timeout: 20_000 });
    if (await back.isVisible().catch(() => false)) await back.tap();
    await expect(stage).toBeVisible({ timeout: 20_000 }); // the board mounts as a transition (slow under full load)
    await boardSettled(page);
    const m = await measure(page);
    info.annotations.push({ type: 'plates', description: m.plates.map(p => `${p.name} ${Math.round(p.l)},${Math.round(p.t)} ${Math.round(p.w)}×${Math.round(p.h)}`).join(' | ') });
    for (let i = 0; i < m.plates.length; i++) for (let j = i + 1; j < m.plates.length; j++) expect(overlap(m.plates[i], m.plates[j]), `${m.plates[i].name} × ${m.plates[j].name}`).toBe(false);
    for (const p of m.plates) { expect(p.l, `${p.name} left`).toBeGreaterThanOrEqual(m.stage.l - 1); expect(p.r, `${p.name} right`).toBeLessThanOrEqual(m.stage.r + 1); }
    if (m.badgeZ !== null && m.standMax !== null) expect(m.badgeZ, 'a tile badge paints over the stand-ups').toBeGreaterThan(m.standMax);
    expect(m.faces, 'posted monsters show their faces').toBeGreaterThan(0);
    expect(m.faceHits, 'no badge covers a posted monster\'s face').toEqual([]);
  });

  test(`the raid board at ${w}×${h}: the party over its tile's ring; only the next room shows its name`, async ({ app: { page } }) => {
    await page.setViewportSize({ width: w, height: h });
    await boot(page, 'raid-roll');
    await backToWhereItWas(page);
    const doors = button(page, /^open the doors$/i); await doors.waitFor({ timeout: 20_000 }); await doors.tap();
    await dismissSpeaker(page); // S5: a pool leader's first line is a card
    for (const n of [/^got it$/i, /^skip tip$/i, /^skip$/i]) { const b = button(page, n).first(); if (await b.isVisible().catch(() => false)) await b.tap(); }
    await boardSettled(page);
    const m = await measure(page);
    expect(m.hereZ, 'the tile under the party has no z of its own (its ring stays under the art)').toBe('auto');
    expect(m.tokenZ, 'the party paints over its tile').toBeGreaterThan(m.hereRow);
    for (const p of m.plates) expect(p.collapsed, `${p.name}: collapsed unless next`).toBe(!p.next);
    for (let i = 0; i < m.plates.length; i++) for (let j = i + 1; j < m.plates.length; j++) expect(overlap(m.plates[i], m.plates[j]), `${m.plates[i].name} × ${m.plates[j].name}`).toBe(false);
  });
}
