// S2 / R2, Q1-018 (docs/qa/v1/01_preview.md on claude/v1-q1): on 2 of 9 loss statements in the walkthrough the whole shell
// shifted about 140 px left. A scrollIntoView (the orientation coach points at the statement's red button) scrolled the
// document sideways whenever anything in the room was wider than the phone. The app root now clips sideways overflow,
// so the document cannot scroll horizontally. This opens a loss statement at the phone size, runs the same
// scrollIntoView, and checks the page stays put.
import { readFileSync } from 'node:fs';
import { dismissAway, expect, SAVE_KEY, test, backToWhereItWas } from './session.mjs';

const save = name => readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');

test('Q1-018: a loss statement never scrolls the shell sideways', async ({ app }) => {
  const { page } = app;
  const lost = JSON.parse(save('state-outcome'));
  test.skip(!lost.company?.lastOutcome, 'state-outcome has no statement');
  lost.company.lastOutcome = { ...lost.company.lastOutcome, won: false, abandoned: false, cleared: false, newDungeon: null };
  await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('q1018')) { sessionStorage.setItem('q1018', '1'); localStorage.setItem(key, raw); } }, { key: SAVE_KEY, raw: JSON.stringify(lost) });
  await page.goto('./');
  await dismissAway(page);
  await backToWhereItWas(page); // GO bar (K1): the game opens to the Town; GO resumes the raid, Dungeons shows the statement
  await expect(page.locator('.v5-outcome')).toBeVisible();
  const read = () => page.evaluate(() => ({ x: scrollX, sw: document.documentElement.scrollWidth, bw: document.body.scrollWidth, vw: innerWidth }));
  let m = await read();
  expect(m.x, 'scrollX on open').toBe(0);
  // what the coach does: bring the statement's primary (and every dock button) into view, from any element in the room
  await page.evaluate(() => { for (const el of document.querySelectorAll('.pa-dock button, .pa-links button, .pa-why, .pa-up')) el.scrollIntoView({ block: 'center', inline: 'center' }); });
  await page.waitForTimeout(200);
  m = await read();
  expect(m.x, 'scrollX after scrollIntoView').toBe(0);
  // the worst case: something in the room is wider than the phone (a transition mid-way, a long word), then the coach
  // scrolls to it: the root clips it, so the page still cannot move sideways
  await page.evaluate(() => {
    const wide = Object.assign(document.createElement('div'), { id: 'q1018-wide' });
    wide.style.cssText = 'width: 640px; height: 20px; margin-left: 200px';
    document.querySelector('.v5-outcome').appendChild(wide);
    wide.scrollIntoView({ block: 'center', inline: 'end' });
  });
  await page.waitForTimeout(200);
  m = await read();
  expect(m.x, 'scrollX after scrollIntoView').toBe(0);
  expect(m.sw, 'the document is no wider than the phone').toBeLessThanOrEqual(m.vw);
});

test('Q1-018: the app shell cannot be scrolled sideways (the ember layer overflows it), not even by script', async ({ app }) => {
  const { page } = app;
  await page.goto('./');
  await dismissAway(page);
  const m = await page.evaluate(() => {
    const shell = document.querySelector('main.v4-app');
    shell.scrollLeft = 300; // what a focus() or a scrollIntoView into the overflow did
    const t = document.createElement('button'); t.textContent = 'probe'; t.style.cssText = 'position:absolute; left: 700px; top: 10px';
    shell.appendChild(t); t.focus(); t.scrollIntoView({ inline: 'end' });
    const r = { left: shell.scrollLeft, x: scrollX, appLeft: Math.round(shell.getBoundingClientRect().left), overflow: getComputedStyle(shell).overflowX };
    t.remove(); return r;
  });
  expect(m.overflow).toBe('clip');
  expect(m.left, 'the shell never scrolls sideways').toBe(0);
  expect(m.x).toBe(0);
  expect(m.appLeft).toBe(0);
});
