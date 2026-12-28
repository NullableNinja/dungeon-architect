// S2 (the lead, from Q3: "the Incident report's party title ellipsizes badly at 360×740"): with a long party name, the
// Incident Report at 360×740 shows the party's whole name (no "…", nothing clipped), and every button's words stay inside
// the button (the Best fix label ran past both edges: it wraps now). Live and preview (raidCalm) builds alike.
import { readFileSync } from 'node:fs';
import { SAVE_KEY, dismissAway, expect, test, backToWhereItWas } from './session.mjs';

const LONG = 'The Extremely Litigious Office Archaeologists of the Northern Annex';
const save = name => readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8').replace(/The Office Archaeologists/g, LONG);

test('the Incident Report at 360×740: the whole party name, every button label inside its button', async ({ app: { page } }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(([k, v]) => { if (sessionStorage.getItem('__ir')) return; sessionStorage.setItem('__ir', '1'); localStorage.clear(); localStorage.setItem(k, v); }, [SAVE_KEY, save('raid-roll')]);
  await page.goto('./');
  await page.getByRole('dialog', { name: 'While you were away' }).waitFor({ timeout: 4000 }).catch(() => {});
  await dismissAway(page);
  await backToWhereItWas(page);
  const report = page.getByRole('dialog', { name: /^incident report/i });
  await expect(report).toBeVisible();
  const m = await report.evaluate(d => {
    const h = d.querySelector('h2'), cs = getComputedStyle(h);
    const buttons = [...d.querySelectorAll('button')].map(b => ({ name: b.textContent.trim().slice(0, 40), over: b.scrollWidth > b.clientWidth + 1 }));
    return { title: h.textContent, clipped: h.scrollWidth > h.clientWidth + 1 || h.scrollHeight > h.clientHeight + 1, ellipsis: cs.textOverflow === 'ellipsis' || cs.webkitLineClamp !== 'none' && cs.webkitLineClamp !== '', buttons };
  });
  expect(m.title).toBe(LONG);
  expect(m.clipped, 'the party name is clipped').toBe(false);
  expect(m.ellipsis, 'the party name is cut with "…"').toBe(false);
  expect(m.buttons.filter(b => b.over), 'a button label runs out of its button').toEqual([]);
});
