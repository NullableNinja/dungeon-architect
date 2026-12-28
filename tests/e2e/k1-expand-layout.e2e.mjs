// K1 (the lead's audit, 2026-12-28, B46): the Expand section's level table is one row per level and never breaks a word
// in the middle ("Operatio ns Floor"). Preview only (building levels are a preview switch). 390x844, 360x640, 360x740.
import { readFileSync } from 'node:fs';
import { PREVIEW, SAVE_KEY, dismissAway, dismissTip, expect, goButton, selectRoom, test } from './session.mjs';

const save = readFileSync(new URL('../fixtures/saves/20h.json', import.meta.url), 'utf8');

if (PREVIEW) test('the Expand level table: one row per level, words whole', async ({ app: { page } }, info) => {
  await page.addInitScript(([k, v]) => { if (sessionStorage.getItem('__s')) return; sessionStorage.setItem('__s', '1'); localStorage.clear(); localStorage.setItem(k, v);
    localStorage.setItem('dungeon-architect:v04:settings', JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off' })); }, [SAVE_KEY, save]);
  await page.goto('./');
  await dismissAway(page); await dismissTip(page);
  await expect(goButton(page)).toBeVisible();
  await selectRoom(page, 'Blacksmith'); await dismissTip(page);
  const track = page.locator('.k-expand-track').first();
  await expect(track).toBeVisible({ timeout: 10_000 });
  await track.scrollIntoViewIfNeeded();
  const m = await track.evaluate(ol => {
    const w = ol.getBoundingClientRect().width;
    const steps = [...ol.querySelectorAll('.k-expand-step')];
    // A word split across lines: measure each word on its own and compare its line boxes.
    const broken = [];
    for (const el of ol.querySelectorAll('.k-expand-opens, .k-expand-title')) {
      const text = el.textContent ?? '';
      const node = [...el.childNodes].find(n => n.nodeType === 3);
      if (!node) continue;
      let at = 0;
      for (const word of text.split(/\s+/).filter(Boolean)) {
        const i = node.textContent.indexOf(word, at); if (i < 0) continue; at = i + word.length;
        const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + word.length);
        const tops = new Set([...r.getClientRects()].map(x => Math.round(x.top)));
        if (tops.size > 1) broken.push(word);
      }
    }
    return { rows: steps.map(s => Math.round(s.getBoundingClientRect().width / w * 100)), wrap: getComputedStyle(steps[0]).overflowWrap, broken };
  });
  if (info.project.name === 'phone') await page.screenshot({ path: info.outputPath('expand.png'), scale: 'css', clip: await track.boundingBox() });
  expect(m.rows.length).toBe(5);
  expect(m.rows.every(p => p >= 95), `each level is a full-width row: ${m.rows}`).toBe(true);
  expect(m.wrap).not.toBe('anywhere');
  expect(m.broken, 'no word split across lines').toEqual([]);
});
