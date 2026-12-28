// K1, the unlock memo paced (the lead's ruling, 2026-12-27, after Tommy's 4-item memo kept coming back). Replays his
// moment: the half-hour save with eight departments open and none read (Traps, Treasury, the Forge, Workplace
// Incidents, Daily Briefing, Strategy Board, Room levels, Mergers). The memo carries one building's worth; Got it never
// brings it back; each building teaches its own once on arrival; all wait in Everything, A to Z's "New" meanwhile.
// Captures for the lead at each step (phone, 390x844).
import { readFileSync } from 'node:fs';
import { SAVE_KEY, dismissAway, expect, goButton, openMenuItem, selectRoom, test } from './session.mjs';

const raw = JSON.parse(readFileSync(new URL('../fixtures/saves/0.5h.json', import.meta.url), 'utf8'));
// Past the guided raid and baselined (as the v10-guidance test's save): what Dungeon 1 opened is still unread.
raw.company.seen = ['orientation', 'orientation-offer', 'forks', 'cards', 'managers', 'unlocks:baseline'];
// The save's last raid result would hold Dungeons on its Statement (the memo waits behind it, by rule): reach a calm board.
delete raw.company.lastOutcome;
const save = JSON.stringify(raw);
const memo = page => page.locator('.v8u-card');
/** The save's read marks, after asking the app to write it now (it saves on pagehide and on a timer). */
const seen = page => page.evaluate(k => { window.dispatchEvent(new Event('pagehide')); return JSON.parse(localStorage.getItem(k)).company.seen; }, SAVE_KEY);
const shot = async (page, info, name) => { if (info.project.name === 'phone') await page.screenshot({ path: info.outputPath(`${name}.png`), scale: 'css' }); };

async function boot(page) {
  await page.addInitScript(([k, v]) => { if (sessionStorage.getItem('__s')) return; sessionStorage.setItem('__s', '1'); localStorage.clear(); localStorage.setItem(k, v);
    localStorage.setItem('dungeon-architect:v04:settings', JSON.stringify({ sound: false, haptics: false, speed: 1, autopilot: 'off' })); }, [SAVE_KEY, save]);
  await page.goto('./');
  await dismissAway(page);
  await expect(goButton(page)).toBeVisible();
}
/** Wait out the memo's calm-moment delay (700 ms) with margin, so "no memo" is a real absence. */
const quiet = page => page.waitForTimeout(1_800);

/** Tap Got it on the memo up now and check it is gone. */
async function gotIt(page) { await memo(page).getByRole('button', { name: 'Got it' }).tap(); await expect(memo(page)).toBeHidden(); }
const items = page => memo(page).locator('.v8u-item').evaluateAll(els => els.map(e => e.getAttribute('data-unlock')));
/** The departments queued so far (unlockq:<id>) and those read (unlock:<id>). */
const queuedOf = marks => marks.filter(m => m.startsWith('unlockq:') && m !== 'unlockq:skip').map(m => m.slice(8));
const readOf = marks => marks.filter(m => m.startsWith('unlock:')).map(m => m.slice(7));

// I2 (preview, building levels on): the preview build opens one more department in this save (Temp Agency, on the
// Dungeons board), so the queue is read from the save, not listed here: the rules are what is checked.
test('one building per memo, never repeated, the rest taught in place and kept in New', async ({ app: { page } }, info) => {
  test.setTimeout(150_000);
  await boot(page);
  const shown = new Set();
  /** A memo that is up: at most two departments, none ever shown before, each queued earlier (in context) or new. */
  async function readMemo(queued) {
    const ids = await items(page);
    expect(ids.length, `one building per memo: ${ids}`).toBeGreaterThanOrEqual(1);
    expect(ids.length, `one building per memo: ${ids}`).toBeLessThanOrEqual(2);
    for (const id of ids) { expect(shown.has(id), `${id} never comes back`).toBe(false); shown.add(id); }
    if (queued) for (const id of ids) expect(queued, `${id} was queued for its place`).toContain(id);
    return ids;
  }
  /** Arrive at a room: a memo appears there only for departments still queued, at most once each. */
  async function visit(room, queued, { expectMemo }) {
    await selectRoom(page, room);
    const up = await memo(page).waitFor({ timeout: expectMemo ? 10_000 : 2_500 }).then(() => true, () => false);
    if (expectMemo) expect(up, `${room} teaches its queued departments on arrival`).toBe(true);
    if (!up) return [];
    const ids = await readMemo(queued);
    await gotIt(page);
    return ids;
  }

  // 1. The app opens on one memo: Trap building and Workplace Incidents, both on the Dungeons board. No red in it (GO
  //    behind is inert): Got it is secondary and always there (no dead end); Show me is a link. The rest are queued.
  await expect(memo(page)).toBeVisible({ timeout: 10_000 });
  expect(await readMemo(null)).toEqual(['traps', 'incidents']);
  expect(await memo(page).locator('.v8u-show').first().evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
  await expect(memo(page).locator('.ds-btn--primary, .k-btn--primary, .v4-primary')).toHaveCount(0);
  await expect(memo(page).getByRole('button', { name: 'Got it' })).toBeVisible();
  await shot(page, info, '1-first-memo');
  await gotIt(page);
  let marks = await seen(page);
  expect(readOf(marks)).toEqual(expect.arrayContaining(['traps', 'incidents']));
  const queued = queuedOf(marks);
  expect(queued).toEqual(expect.arrayContaining(['treasury', 'forge', 'daily_briefing', 'strategy_board', 'room_levels', 'merging']));

  // 2. It never comes back in the Town.
  await quiet(page);
  await expect(memo(page)).toBeHidden();

  // 3. Every queued department waits in Everything, A to Z's "New", readable any time (from the Menu, which counts them).
  await openMenuItem(page, 'Everything, A to Z');
  const sheet = page.getByRole('dialog', { name: 'Everything, A to Z' });
  await expect(sheet.locator('.v10-new-row')).toHaveCount(queued.length);
  await shot(page, info, '2-new-inbox');
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();

  // 4. The Blacksmith teaches its own on arrival (Treasury and the Forge), once; a return never repeats them.
  expect(await visit('Blacksmith', queued, { expectMemo: true })).toEqual(['treasury', 'forge']);
  await selectRoom(page, 'Town'); await quiet(page);
  await expect(memo(page)).toBeHidden();
  await visit('Blacksmith', queued, { expectMemo: false });

  // 5. So does the Dungeons board, two at a time (a third, if the build opens one, on the next arrival), never twice.
  const board = await visit('Dungeons', queued, { expectMemo: true });
  expect(board[0]).toBe('daily_briefing');
  await selectRoom(page, 'Town'); await quiet(page);
  await visit('Dungeons', queued, { expectMemo: false });
  await selectRoom(page, 'Town'); await quiet(page);
  expect(await visit('Dungeons', queued, { expectMemo: false }), 'everything the board teaches is taught by now').toEqual([]);

  // 6. Everything shown is read; what was never reached (Strategy Board at HQ, Mergers in Crew) is still in New.
  marks = await seen(page);
  expect(readOf(marks)).toEqual(expect.arrayContaining([...shown]));
  expect(readOf(marks)).toContain('room_levels');
  expect(readOf(marks)).not.toContain('strategy_board');
  expect(readOf(marks)).not.toContain('merging');
});
