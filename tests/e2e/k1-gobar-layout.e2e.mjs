// K1, the GO bar's layout (C1's playthrough via Q3's triage, docs/qa/v1/c1-triage): a popup taller than the space above
// the bar keeps its action row above the bar (B3), and GO's task line shows a long task in full, price included (finding
// #1), without the bar growing. Both are measured in the real layout at 390×844 and 360×640.
import { readFileSync } from 'node:fs';
import { SAVE_KEY, dismissAway, dismissTip, expect, goButton, mainNav, test } from './session.mjs';

const save = readFileSync(new URL('../fixtures/saves/8h.json', import.meta.url), 'utf8');
async function boot(page, raw = save) {
  await page.addInitScript(([k, v]) => { if (sessionStorage.getItem('__s')) return; sessionStorage.setItem('__s', '1'); localStorage.clear(); localStorage.setItem(k, v);
    localStorage.setItem('dungeon-architect:v04:settings', JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off' })); }, [SAVE_KEY, raw]);
  await page.goto('./');
  await page.getByRole('dialog', { name: 'While you were away' }).waitFor({ timeout: 5000 }).catch(() => {});
  await dismissAway(page); await dismissTip(page);
  await expect(goButton(page)).toBeVisible();
}

test('a popup taller than the space above the GO bar keeps Got it above the bar; its body scrolls', async ({ app: { page } }) => {
  // C1's B3 hit this with a five-department unlock memo. Since k1-072 a memo carries at most two departments, so the
  // guard lengthens the memo's body in the page: the cap (v2-gobar.css .ds-popup) must hold for any tall popup.
  const raw = JSON.parse(save);
  raw.company.seen = ['unlocks:baseline', 'unlocks:explain'];
  await boot(page, JSON.stringify(raw));
  const done = page.locator('.v8u-done');
  await expect(done).toBeVisible({ timeout: 15_000 });
  const m = await page.evaluate(() => {
    const pop = document.querySelector('.ds-popup.v8u-card'), body = pop.querySelector('.ds-popup-body');
    const rows = pop.querySelectorAll('[data-unlock]').length;
    const tall = document.createElement('div'); tall.style.height = `${innerHeight * 1.5}px`; body.appendChild(tall); // taller than the screen
    return { barTop: document.querySelector('nav.k-gobar').getBoundingClientRect().top, popTop: pop.getBoundingClientRect().top,
      doneBottom: pop.querySelector('.v8u-done').getBoundingClientRect().bottom, rows, scrolls: body.scrollHeight > body.clientHeight + 1 };
  });
  expect(m.rows, 'one building per memo (k1-072)').toBeLessThanOrEqual(2);
  expect(m.doneBottom, 'Got it sits above the GO bar').toBeLessThanOrEqual(m.barTop);
  expect(m.popTop, 'the memo starts on screen').toBeGreaterThanOrEqual(0);
  expect(m.scrolls, 'the long body scrolls inside the memo').toBe(true);
  await done.tap(); // and it can be tapped
  await expect(done).toBeHidden();
});

test('GO shows a long task in full (its price included) on two lines, and the bar keeps its height', async ({ app: { page } }) => {
  await boot(page);
  const before = await mainNav(page).evaluate(el => el.getBoundingClientRect().height);
  const text = 'Train 2 levels: all five to Lv 60 · 334.4K gold';
  const m = await goButton(page).evaluate((go, t) => {
    const small = go.querySelector('small'); small.textContent = t;
    const lh = parseFloat(getComputedStyle(small).lineHeight);
    // the full text's own height, unclamped: a clamp that hid a third line would pass the visible-box check alone
    const free = small.cloneNode(true); free.style.cssText = 'display:block;-webkit-line-clamp:none;line-clamp:none;position:absolute;visibility:hidden';
    small.parentElement.appendChild(free); const natural = Math.round(free.getBoundingClientRect().height / lh); free.remove();
    return { natural, clipped: small.scrollHeight > small.clientHeight + 1 || small.scrollWidth > small.clientWidth + 1, lines: Math.round(small.clientHeight / lh),
      goBottom: go.getBoundingClientRect().bottom, barBottom: go.closest('nav').getBoundingClientRect().bottom };
  }, text);
  expect(m.clipped, 'no part of the task is cut off').toBe(false);
  expect(m.lines).toBeLessThanOrEqual(2);
  expect(m.natural, 'the whole task fits in the two lines shown').toBeLessThanOrEqual(2);
  expect(await mainNav(page).evaluate(el => el.getBoundingClientRect().height), 'the bar does not grow').toBeLessThanOrEqual(before + 0.5);
  expect(m.goBottom).toBeLessThanOrEqual(m.barBottom);
});
