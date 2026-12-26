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
  // Behaviour, not the row id (S6: S2's boss-desk row may be the one shown): one Go puts someone in the Mini-boss room
  // and leaves no boss room that had guards empty.
  const before = await readCompany(page);
  const d0 = before.dungeons[0].bosses;
  expect(d0.mini, 'the fresh company starts with the Mini-boss empty').toHaveLength(0);
  await expect(card.locator('[data-next-go]'), 'the answer has a Go').toBeVisible();
  const step = await card.getAttribute('data-step'); // read before Go: the sheet closes
  await card.locator('[data-next-go]').tap();
  await expect.poll(async () => (await readCompany(page)).dungeons[0].bosses.mini.length, { message: 'one tap staffs the Mini-boss' }).toBeGreaterThan(0);
  const after = (await readCompany(page)).dungeons[0].bosses;
  for (const room of Object.keys(d0)) if (d0[room].length) expect(after[room].length, `the ${room} boss room keeps a guard`).toBeGreaterThan(0);
  info.annotations.push({ type: 'what next on fresh', description: String(step) });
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

test('a raid left mid-way: Go reopens it in one tap (Q1-013)', async ({ app }, info) => {
  const { page } = app;
  await load(page, 'raid-roll'); // raid-fork opens on the Big Call, which cannot be left without choosing
  // The raid may open on load; step out to the Dungeons room the way a player would, then ask.
  const out = page.getByRole('button', { name: /^‹\s*dungeons$/i }).first();
  if (await out.isVisible().catch(() => false)) await out.tap();
  const card = await askWhatNext(page, info, 'raid waiting');
  if (!card) return;
  await expect(card).toHaveAttribute('data-step', 'resume-raid');
  await card.locator('[data-next-go]').tap();
  // One tap (S6 b3b91bf): Go reopens the raid where it stopped, with no stop on the Dungeons room and no Resume needed.
  await expect(page.getByRole('button', { name: /^(?:boss! )?roll dice/i }), 'Go reopens the raid at its roll').toBeVisible();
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
