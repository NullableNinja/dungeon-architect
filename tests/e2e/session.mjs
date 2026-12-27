import { readFileSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test as playwrightTest } from '@playwright/test';

export const SAVE_KEY = 'dungeon-architect:v04:company';
/**
 * H1 (20261226-claude-h1-007): the build under test. `VITE_PREVIEW=1` (Tommy's preview, doc 78 §6) turns every switch in
 * src/v04/engine/features.ts on; a normal build has them all off. Specs read a switch the way the game does.
 */
export const PREVIEW = process.env.VITE_PREVIEW === '1';
export const featureOn = (_id) => PREVIEW;

/**
 * H1: E6's Dungeon 1 walkthrough opens a fresh company on its premise card, over every control. A returning player
 * taps "I've played before · skip the tour", then confirms "Skip tour"; so does the smoke, whenever the card shows
 * (a locator handler, so it never races the card). Installed for every spec by the `app` fixture; a no-op without E6.
 */
export async function skipTour(page) {
  await page.addLocatorHandler(page.getByRole('button', { name: /played before · skip the tour/i }), async skip => {
    await skip.tap();
    const sheet = page.getByRole('alertdialog');
    await sheet.getByRole('button', { name: /^skip tour$/i }).tap();
    await expect(sheet).toBeHidden();
  });
}
const badCopy = /undefined|\bNaN\b|\[object|\{n\}|\{class\}|\broom \d+/i;

export const test = playwrightTest.extend({
  app: async ({ page }, use, info) => {
    // Model a phone without vibration hardware. Headless Chromium exposes the API but logs a
    // policy error when the automatic first briefing invokes it before any touch.
    await page.addInitScript(() => { delete Navigator.prototype.vibrate; });
    await skipTour(page); // H1: E6's premise card (preview builds) is skipped the way a returning player skips it
    const errors = [];
    page.on('pageerror', error => errors.push(`pageerror: ${error.message}`));
    page.on('console', message => {
      if (message.type() === 'error') errors.push(`console error: ${message.text()}`);
    });
    await use({ page, errors });
    expect(errors, `${info.project.name} browser errors`).toEqual([]);
  },
});
export { expect };

/**
 * v0.8 "While you were away" sheet: saves with supervisors open it on load. Collect, then close it, as a player would.
 * A save with nothing waiting never shows it, so a short wait is all this costs.
 */
export async function dismissAway(page) {
  const sheet = page.getByRole('dialog', { name: 'While you were away' });
  // v0.13: the 2 s window counts from the app being up, not from the page load (a loaded runner can take longer to boot).
  await page.getByRole('navigation', { name: 'Main' }).or(sheet).first().waitFor({ timeout: 20_000 }).catch(() => {});
  if (!await sheet.waitFor({ timeout: 2_000 }).then(() => true, () => false)) return;
  const collect = sheet.getByRole('button', { name: /^collect all$/i });
  if (await collect.isEnabled().catch(() => false)) {
    await collect.tap();
    // Some collects close the sheet themselves once the tally finishes.
    await sheet.waitFor({ state: 'hidden', timeout: 3_000 }).catch(() => {});
  }
  if (await sheet.isVisible()) await sheet.getByRole('button', { name: 'Close' }).tap({ timeout: 4_000 }).catch(async () => { if (await sheet.isVisible()) throw new Error('away sheet did not close'); });
  await expect(sheet).toBeHidden();
}

/**
 * v1.0 W4 (R-050): a Spotlight tip (the first Home's empty boss room, a "Show me" tour) can sit over the control a test
 * taps next. A player would read it and tap Skip; so does the smoke.
 */
export async function dismissTip(page) {
  const skip = page.getByRole('button', { name: 'Skip tip' });
  for (let i = 0; i < 3 && await skip.first().isVisible().catch(() => false); i++) await skip.first().tap().catch(() => {});
}

export const mainNav = page => page.getByRole('navigation', { name: 'Main' });
export const button = (page, name) => page.getByRole('button', { name });

/**
 * The company as saved. Saves are coalesced (perf audit, src/v04/ui/saveScheduler.ts: one write after 1.5 s of quiet),
 * so a synthetic `pagehide` first flushes the pending state, exactly as a phone app switch would.
 */
export async function readCompany(page) {
  return page.evaluate(key => { window.dispatchEvent(new Event('pagehide')); return JSON.parse(localStorage.getItem(key) ?? 'null')?.company ?? null; }, SAVE_KEY);
}

/** Package D's shell: the four bar rooms around Defend (Town · Dungeons · DEFEND · Crew · HQ). */
export const BAR_ROOMS = ['Town', 'Dungeons', 'Crew', 'HQ'];
/** Package B: the buildings on the Town's street that open a room, by the room's name. */
const TOWN_ROOMS = { Tavern: ['tavern', 'Tavern'] };
/**
 * K1, the navigation case study (Tommy approved 2026-12-27): with the `goBar` switch (on in the preview build) the bar is
 * ‹ Back · GO · Town. The specs keep one vocabulary: `barItem(page, 'Town')` is the Town button, `defendButton` is GO,
 * `selectRoom` walks the Town's street to a room, and `tapDefend` / `resumeRaid` start or reopen a raid as a player would.
 */
// The switch ships on since v0.34 (features.ts `goBar: true`); the preview build turns every switch on. Read the default
// from the source, so the helpers follow whatever the build under test was built with.
export const GO_BAR = PREVIEW || /^\s*goBar:\s*true\b/m.test(readFileSync(new URL('../../src/v04/engine/features.ts', import.meta.url), 'utf8'));
/** GO, the bar's centre button; `data-go` names its task (defend, resume-raid, in-raid, defend-fix or an engine row). */
export const goButton = page => mainNav(page).locator('.k-gobar-go');
/** A bar item; its name gains ", <what is waiting>" while it has a red dot. Under the GO bar only Town is an item. */
export const barItem = (page, name) => (GO_BAR && /^town$/i.test(name)
  ? mainNav(page).locator('.k-gobar-town')
  : button(mainNav(page), new RegExp(`^${name}(?:, .+)?$`, 'i')));
/** The red Defend button in the bar (its status line is its description, not its name); GO under the GO bar. */
export const defendButton = page => (GO_BAR ? goButton(page) : mainNav(page).getByRole('button', { name: /^(?:defend|resume)$/i }));
/** GO-bar mode: a saved raid opens on the Town (rule 1) and GO resumes it. A no-op with the tab bar (the raid opens itself). */
export async function resumeRaid(page) {
  if (!GO_BAR) return;
  await dismissTip(page);
  const go = goButton(page);
  await expect(go).toBeVisible();
  if (await go.getAttribute('data-go') !== 'resume-raid') return; // no raid in progress (e.g. it ended on a statement)
  await go.tap();
  await expect(go).toHaveAttribute('data-go', 'in-raid');
}
/**
 * GO-bar mode: the game opens to the Town, always (rule 1). A spec that loads a save to test where it was left (a raid in
 * progress, a statement on the desk) goes back there the way a player does: GO resumes the raid; Dungeons shows the
 * statement. A no-op with the tab bar, which opens on the raid or the statement itself.
 */
export async function backToWhereItWas(page) {
  if (!GO_BAR) return;
  await dismissTip(page);
  const go = goButton(page);
  await expect(go).toBeVisible();
  if (await go.getAttribute('data-go') === 'resume-raid') {
    await go.tap();
    await expect(go).toHaveAttribute('data-go', 'in-raid');
    return;
  }
  const c = await readCompany(page);
  if (c?.lastOutcome) await selectRoom(page, 'Dungeons');
}
/** Start (or reopen) a raid: the bar's Defend, or GO, which is Defend on the Dungeons page under the GO bar. */
export async function tapDefend(page) {
  await dismissTip(page);
  if (!GO_BAR) { await defendButton(page).tap(); return; }
  const go = goButton(page);
  if (!/^(defend|resume-raid)$/.test(await go.getAttribute('data-go') ?? '')) await selectRoom(page, 'Dungeons');
  await expect(go).toHaveAttribute('data-go', /^(defend|resume-raid)$/);
  await go.tap();
}
/** GO-bar mode: the Town hub's building (its Directory row) that opens each room. The Blacksmith and Rank open from Head
 * Office's desk (the Blacksmith opens on the street only after Dungeon 1). */
const GO_ROOMS = { Dungeons: 'dungeons', Crew: 'mixer', HQ: 'headoffice', Tavern: 'tavern' };
/** HQ rows whose data-hq id differs from the room's name (v1.0 S4: the Blacksmith room keeps its 'gear' id). */
const HQ_ROW = { Blacksmith: 'gear' };
/** The room header's h1 ("where am I"). */
export const roomTitle = page => page.locator('.v10-room h1');
/**
 * S6 (lead, 2026-12-27: role and test-id selectors, not copy): which room is on screen, by the title bar's data-room id
 * (src/v04/ui/rooms.ts Room), so a rename never breaks a spec. Use this, not the title's text, to check where you are.
 */
export const expectRoom = (page, room) => expect(page.locator('.v10-room')).toHaveAttribute('data-room', room);
/** The title bar's ‹ Back, which goes up to `room` (its data-up id; the label is copy). Under the GO bar (one back
 * pattern, K1 Phase 3) it is the bar's ‹ Back, while the title bar says it goes up to `room`. */
export const roomBack = (page, room) => (GO_BAR
  ? page.locator(`body:has(.v10-room[data-up="${room}"]) nav.k-gobar .k-gobar-back`)
  : page.locator(`.v10-room-back[data-up="${room}"]`));
/** A bar label, HQ row or Town place name, and the room id it opens. */
export const ROOM_ID = { Town: 'town', Dungeons: 'dungeons', Crew: 'crew', HQ: 'hq', Gear: 'gear', Blacksmith: 'gear', Tavern: 'tavern', Company: 'hq', 'Branch Offices': 'branches' };

/** Go into a Town place the way a keyboard or screen-reader player can: the Directory's row opens it in one tap (the
 * navigation case study, Phase 1; the row used to walk the street there, then Go in). `sign` is kept for callers. */
export async function enterBuilding(page, id, sign) { // eslint-disable-line no-unused-vars
  await selectRoom(page, 'Town');
  await page.locator('.tw-district').tap();
  const directory = page.getByRole('dialog', { name: 'Town directory' });
  await expect(directory).toBeVisible();
  await directory.locator(`[data-go="${id}"]`).tap();
  await expect(directory).toBeHidden();
}

/**
 * Go to a room the way a player would: the Town, Dungeons, Crew and HQ from the bar; the Tavern through the Town's
 * street; the Blacksmith and Rank through Head Office. Checks the room by its data-room id and that the bar marks the right item.
 */
export const ROOM_TITLE = { HQ: 'Head Office', Crew: 'Monster Mixer', Gear: 'Blacksmith', Company: 'Rank' }; // S3: restored (dropped in the K1 merge e52fbf0e)
export async function selectRoom(page, name) {
  await dismissTip(page); // v1.0 W4: a tip may sit over the bar
  if (GO_BAR) {
    if (name === 'Town') {
      await barItem(page, 'Town').tap();
      await expect(barItem(page, 'Town')).toHaveAttribute('aria-current', 'page');
    } else if (GO_ROOMS[name]) {
      await enterBuilding(page, GO_ROOMS[name]);
    } else if (name === 'Company') {
      await page.locator('.ds-hud button.ds-rank').tap(); // the HUD's rank ring opens Rank (Head Office's Rank card scrolls its own page)
    } else {
      await selectRoom(page, 'HQ');
      await page.locator(`.v10-hq [data-hq="${HQ_ROW[name] ?? name.toLowerCase()}"]`).tap();
    }
    // I1 (round 34): S6 checks rooms by data-room id; the rank ring may open the Rank room or Head Office's Rank section
    await expectRoom(page, name === 'Company' ? /^(company|hq)$/ : ROOM_ID[name] ?? name.toLowerCase());
    return;
  }
  if (BAR_ROOMS.includes(name)) {
    const item = barItem(page, name);
    await item.tap();
    await expect(item).toHaveAttribute('aria-current', 'page');
  } else if (TOWN_ROOMS[name]) {
    await enterBuilding(page, ...TOWN_ROOMS[name]);
    await expect(barItem(page, 'Town')).toHaveAttribute('aria-current', 'true');
  } else if (name === 'Company') {
    // the six buildings (2026-12-26): Company's rank and training are Head Office's Rank section, not a room under HQ
    await selectRoom(page, 'HQ');
    await page.locator('[data-ho-jump="ho-rank"]').tap();
    await expect(page.locator('#ho-rank [data-career-sheet]')).toBeVisible();
    await expectRoom(page, 'hq');
    return;
  } else {
    await selectRoom(page, 'HQ');
    await page.locator(`.v10-hq [data-hq="${HQ_ROW[name] ?? name.toLowerCase()}"]`).tap();
    await expect(barItem(page, 'HQ')).toHaveAttribute('aria-current', 'true');
  }
  await expectRoom(page, ROOM_ID[name] ?? name.toLowerCase()); // S6: by id, not the title's copy
}
/** Package D: Settings, the Handbook and Everything A to Z live in the HUD's Menu (v1.0 S6: the help hub sheet). */
export async function openMenuItem(page, name) {
  await dismissTip(page);
  await button(page, 'Menu').tap();
  const sheet = page.getByRole('dialog', { name: 'Menu' });
  await expect(sheet).toBeVisible();
  await sheet.getByRole('menuitem', { name: new RegExp(`^${name}`) }).tap();
  await expect(sheet).toBeHidden();
}
/** v0.9 name kept for older callers. */
export const selectTab = selectRoom;

export function recordSkip(info, title, reason) {
  info.annotations.push({ type: 'coverage skip', description: `${title}: ${reason}` });
  console.log(`[${info.project.name}] SKIP ${title} — ${reason}`);
}

export async function checkScreen({ page, errors }, info, name) {
  expect(errors, `${name}: browser errors`).toEqual([]);
  const screen = await page.evaluate(() => {
    const undersized = Array.from(document.querySelectorAll('button, [role="button"]')).flatMap(element => {
      const { width, height } = element.getBoundingClientRect();
      if (element.getAttribute('aria-label')?.trim() || !element.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return [];
      if (width >= 40 && height >= 40) return [];
      return [{ text: (element.innerText || '[unlabelled]').trim(), width: Math.round(width), height: Math.round(height) }];
    });
    // The numeric Break room chip counts unposted employees. A Crew duty line uses the
    // current v0.7 minion-room address until the authored room names are wired.
    let visibleText = document.body.innerText;
    const numberedPosts = [];
    for (const control of document.querySelectorAll('.v61-filters [role="radio"], .v61-duty, [data-crew-filter] b, .cr-group h3')) {
      const copy = control.innerText.trim();
      if (/^break room \d+$/i.test(copy)) visibleText = visibleText.replace(copy, 'Break room');
      if (/^.+ · minion room \d+$/i.test(copy)) {
        numberedPosts.push(copy);
        visibleText = visibleText.replace(copy, copy.replace(/\broom \d+/i, 'room'));
      }
    }
    return {
      width: window.innerWidth,
      scrollWidth: document.scrollingElement.scrollWidth,
      visibleText,
      undersized,
      numberedPosts: [...new Set(numberedPosts)],
    };
  });
  expect(screen.scrollWidth, `${name}: document width`).toBeLessThanOrEqual(screen.width);
  expect(screen.visibleText, `${name}: user-visible copy`).not.toMatch(badCopy);
  if (screen.numberedPosts.length) {
    const report = `${name}: ${screen.numberedPosts.join(', ')}`;
    info.annotations.push({ type: 'existing numbered room addresses', description: report });
    console.log(`[${info.project.name}] numbered Crew addresses ${report}`);
  }
  if (screen.undersized.length) {
    const controls = screen.undersized.map(({ text, width, height }) => `${text} ${width}×${height}`).join(', ');
    const report = `${name}: ${controls}`;
    info.annotations.push({ type: 'touch target report', description: report });
    console.log(`[${info.project.name}] small targets ${report}`);
  }
  const path = fileURLToPath(new URL(`out/${info.project.name}/${name}.png`, import.meta.url));
  await mkdir(dirname(path), { recursive: true });
  await page.screenshot({ path, fullPage: true, animations: 'disabled', scale: 'css' });
}
