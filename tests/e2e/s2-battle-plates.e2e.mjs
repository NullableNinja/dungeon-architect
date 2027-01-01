// S2 (A1 / the lead): in a room fight with a four-hero party at true scale (v022-raid-lord, D12 Deposition Room: two
// huge monsters against a paladin, a mage and two rogues), the back row's plates hid behind the front row and the front
// row's HP numbers ran together ("62.6K88.6K"). Now a back-row fighter carries its plate over its head and a plate's HP is
// the HP left. At 390×844, 360×740 and 360×640: no two plates overlap, and every plate is on top at its own centre.
import { readFileSync } from 'node:fs';
import { SAVE_KEY, button, dismissAway, expect, test } from './session.mjs';

const save = readFileSync(new URL('../fixtures/saves/v022-raid-lord.json', import.meta.url), 'utf8');

test('a four-hero room fight: every name and HP plate is readable, none overlaps or hides behind a fighter', async ({ app: { page } }, info) => {
  test.setTimeout(120_000);
  await page.addInitScript(([k, v]) => { if (sessionStorage.getItem('__plates')) return; sessionStorage.setItem('__plates', '1'); localStorage.clear(); localStorage.setItem(k, v);
    localStorage.setItem('dungeon-architect:v04:settings', JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off' })); }, [SAVE_KEY, save]);
  await page.goto('./');
  await page.getByRole('dialog', { name: 'While you were away' }).waitFor({ timeout: 5000 }).catch(() => {});
  const collect = button(page, /collect all/i).first(); if (await collect.isVisible().catch(() => false)) await collect.tap();
  await dismissAway(page);
  await page.locator('.k-gobar-go').tap(); // Resume the raid: the room fight
  await expect(page.locator('.v5-battle-overlay [data-fighter]')).toHaveCount(6, { timeout: 20_000 });
  for (const [w, h] of [[390, 844], [360, 740], [360, 640]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(500);
    const r = await page.evaluate(() => {
      const plates = [...document.querySelectorAll('.v5-battle-overlay [data-fighter]')].flatMap(f => [...f.querySelectorAll('.v4-fighter-name, .s2-hp-n')].map(e => ({ f: f.getAttribute('data-fighter'), e })));
      const box = plates.map(({ f, e }) => { const b = e.getBoundingClientRect(); return { f, cls: e.className, text: e.textContent, l: b.left, t: b.top, r: b.right, b: b.bottom }; });
      const overlaps = [];
      for (let i = 0; i < box.length; i++) for (let j = i + 1; j < box.length; j++) {
        const a = box[i], c = box[j];
        if (a.f !== c.f && a.l < c.r - 1 && c.l < a.r - 1 && a.t < c.b - 1 && c.t < a.b - 1) overlaps.push(`${a.text} × ${c.text}`);
      }
      // Covered = another fighter of the plate's own side is on top at its centre (the reported bug: the back row's plates
      // behind the front row). A big crew sprite's transparent box edge across the arena isn't a cover in the picture.
      const side = el => el?.closest('[data-fighter]')?.classList.contains('v4-enemy') ? 'enemy' : 'crew';
      const hidden = plates.filter(({ f, e }) => { const b = e.getBoundingClientRect(); const top = document.elementFromPoint((b.left + b.right) / 2, (b.top + b.bottom) / 2);
        const other = top?.closest('[data-fighter]'); return !!other && other.getAttribute('data-fighter') !== f && side(other) === side(e); }).map(({ e }) => e.textContent);
      return { overlaps, hidden, hp: box.filter(x => x.cls.includes('s2-hp-n')).map(x => x.text) };
    });
    info.annotations.push({ type: 'plates', description: `${w}x${h}: ${r.hp.join(', ')}` });
    expect(r.overlaps, `${w}x${h}: plates run together`).toEqual([]);
    expect(r.hidden, `${w}x${h}: plates covered by a fighter`).toEqual([]);
    expect(r.hp.every(t => !t.includes('/')), `${w}x${h}: a plate's HP is the HP left`).toBe(true);
  }
});
