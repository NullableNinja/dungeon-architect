// Q1 (docs/78 §1.4): "What should I do next?" (S6, claude/v1-s6) answers each moment where the baseline playtest found
// players lost (docs/qa/v1/00_BASELINE.md). The Menu behind the HUD ☰ ([data-help-menu]) opens a sheet whose answer card
// is [data-next-answer] (its kind), with the row id in data-step (stable ids, agreed with S6) and Go in [data-next-go].
// Each case checks the answer names the right fix and that one tap on Go does it. The copy is free to change.
// On a build without S6's Menu the coverage is reported as skipped (recordSkip), so this file can land before S6 does.
import { readFileSync } from 'node:fs';
import { SAVE_KEY, dismissAway, dismissTip, expect, readCompany, recordSkip, test } from './session.mjs';

const fixture = name => readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');
const posted = c => new Set(c.dungeons.flatMap(d => [...Object.values(d.bosses).flat(), ...Object.values(d.rooms).flat()]));
const idle = c => c.monsters.filter(m => !posted(c).has(m.uid)).length;

async function load(page, save) {
  if (save) await page.addInitScript(({ key, raw }) => { if (!sessionStorage.getItem('wn-e2e')) { sessionStorage.setItem('wn-e2e', '1'); localStorage.setItem(key, raw); } }, { key: SAVE_KEY, raw: fixture(save) });
  await page.goto('./');
  await page.locator('[data-help-menu], nav[aria-label="Main"], [data-raid-mode-chip]').first().waitFor({ timeout: 30_000 }); // a raid save opens in the raid room
  await dismissAway(page);
  await dismissTip(page);
  for (let i = 0; i < 4; i++) { const got = page.getByRole('button', { name: /^got it$/i }).first(); if (!await got.isVisible().catch(() => false)) break; await got.tap(); }
}

/** Opens the Menu and returns the answer card, or null on a build without S6's Menu. */
async function askWhatNext(page, info, title) {
  const menu = page.locator('[data-help-menu]');
  if (!await menu.count()) { recordSkip(info, title, 'no S6 Menu ([data-help-menu]) on this build'); return null; }
  await menu.first().tap();
  const card = page.locator('[data-next-answer]');
  await expect(card, 'the Menu shows a "What should I do next?" answer').toBeVisible();
  return card;
}

test('fresh company: staff the empty Mini-boss (Q1-002/003/004)', async ({ app }, info) => {
  const { page } = app;
  await load(page, null);
  const card = await askWhatNext(page, info, 'fresh company');
  if (!card) return;
  const step = await card.getAttribute('data-step');
  expect(step, 'the first answer fixes the empty Mini-boss').toMatch(/^(boss-move:\d+:mini|free-hire)$/);
  const before = await readCompany(page);
  expect(before.dungeons[0].bosses.mini, 'the fresh company starts with the Mini-boss empty').toHaveLength(0);
  await card.locator('[data-next-go]').tap();
  await expect.poll(async () => (await readCompany(page)).dungeons[0].bosses.mini.length, { message: 'one tap staffs the Mini-boss' }).toBeGreaterThan(0);
});

test('3h save: post the idle monsters before anything paid (Q1-014)', async ({ app }, info) => {
  const { page } = app;
  await load(page, '3h');
  const card = await askWhatNext(page, info, '3h save');
  if (!card) return;
  const before = await readCompany(page);
  expect(idle(before), 'the 3h save has idle monsters beside open desks').toBeGreaterThan(0);
  await expect(card).toHaveAttribute('data-step', 'post-idle');
  await card.locator('[data-next-go]').tap();
  await expect.poll(async () => idle(await readCompany(page)), { message: 'one tap posts the idle monsters' }).toBeLessThan(idle(before));
});

test('a raid left mid-way: resume it (Q1-013)', async ({ app }, info) => {
  const { page } = app;
  await load(page, 'raid-roll'); // raid-fork opens on the Big Call, which cannot be left without choosing
  // The raid may open on load; step out to the Dungeons room the way a player would, then ask.
  const out = page.getByRole('button', { name: /^‹\s*dungeons$/i }).first();
  if (await out.isVisible().catch(() => false)) await out.tap();
  const card = await askWhatNext(page, info, 'raid waiting');
  if (!card) return;
  await expect(card).toHaveAttribute('data-step', 'resume-raid');
  await card.locator('[data-next-go]').tap();
  // Go lands on the raid's dungeon with Resume on the bar (S6 go: { dungeon }); one more tap reopens the raid where it
  // stopped. Q1 asked S6 whether Go itself should reopen it (the Q1 hand-back); until then this pins today's two taps.
  await page.waitForTimeout(400);
  // A first-visit explainer can open over the bar on arrival; a player reads it and taps Got it / Close.
  for (let i = 0; i < 3; i++) { const ok = page.locator('.v6-drawer-scrim').getByRole('button', { name: /^(got it|close|×)$/i }).first(); if (!await ok.isVisible().catch(() => false)) break; await ok.tap(); }
  await dismissTip(page);
  const resume = page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: /^resume/i });
  await expect(resume, 'Go leaves Resume one tap away').toBeVisible();
  await resume.tap();
  await expect(page.locator('[data-raid-mode-chip], [data-coach="raid.back"]').first(), 'Resume reopens the raid').toBeVisible();
  expect((await readCompany(page)).raid?.stage).toBe('roll');
});

test('20h save: the Menu still has an answer (Q1-008)', async ({ app }, info) => {
  const { page } = app;
  await load(page, '20h');
  const card = await askWhatNext(page, info, '20h save');
  if (!card) return;
  const kind = await card.getAttribute('data-next-answer');
  if (kind !== 'caught-up') {
    expect(await card.getAttribute('data-step'), 'an answer names its row').toBeTruthy();
    await expect(card.locator('[data-next-go]')).toBeVisible();
  }
  info.annotations.push({ type: 'what next on 20h', description: `${kind} ${await card.getAttribute('data-step')}` });
});
