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
/** Switches on in every build (`true` in features.ts: the v0.36.1 demo set and v0.36.2's acts). */
const LIVE_SWITCHES = new Set(['intro', 'names2', 'recruitTiers', 'trueScale', 'leapfrog', 'rivalLadder', 'acts', 'townCompact']);
export const featureOn = (id) => PREVIEW || LIVE_SWITCHES.has(id);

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
/**
 * C3 three acts (preview builds, `acts` on): an established save lands in Act 2 or later and queues that act's arrival
 * cards (docs/90: "at most the arrival memo"). Read them through the way a player would, and file a beat line that sits
 * over the header. The walkthrough's own premise (also `data-act-card`, but `.ix-premise`) is skipTour's.
 */
export async function readActCards(page) {
  // An arrival is two cards (Next, then Get to work), then often a beat line: tap until the acts layer is quiet.
  await page.addLocatorHandler(page.locator('.ix-acts'), async () => {
    for (let i = 0; i < 8; i++) {
      const go = page.locator('.ix-acts .ix-act .ix-go'), line = page.locator('.ix-acts .ix-beat');
      if (await go.isVisible().catch(() => false)) await go.tap();
      else if (await line.isVisible().catch(() => false)) await line.tap();
      else break;
      await page.waitForTimeout(50);
    }
  });
}
const badCopy = /undefined|\bNaN\b|\[object|\{n\}|\{class\}|\broom \d+/i;

export const test = playwrightTest.extend({
  // Every page of every spec (the bare `page`, and pages a spec opens itself): the preview builds' walkthrough premise
  // and act cards are read through the way a returning player would.
  context: async ({ context }, use) => {
    const arm = p => { void skipTour(p); void readActCards(p); }; // H1: E6's premise card; C3: an act's arrival cards and beat lines
    context.pages().forEach(arm);
    context.on('page', arm);
    await use(context);
  },
  app: async ({ page }, use, info) => {
    // Model a phone without vibration hardware. Headless Chromium exposes the API but logs a
    // policy error when the automatic first briefing invokes it before any touch.
    await page.addInitScript(() => { delete Navigator.prototype.vibrate; });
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
  await dismissSpeaker(page);
}
/** S5: the speaker dialogue card (a party's line at a raid's start): a player reads it and taps Continue. */
export async function dismissSpeaker(page) {
  const go = page.locator('[data-speaker-continue]');
  for (let i = 0; i < 3 && await go.first().isVisible().catch(() => false); i++) await go.first().tap().catch(() => {});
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

/**
 * K1, the navigation case study (Tommy approved 2026-12-27; live since v0.34, and since the lead's 2026-12-27 ruling the
 * only bar, with no switch): the bar is ‹ Back · GO · Town. The specs keep one vocabulary: `barItem(page, 'Town')` is the
 * Town button, `defendButton` is GO, `selectRoom` walks the Town to a room, and `tapDefend` / `resumeRaid` start or reopen
 * a raid as a player would.
 */
/** GO, the bar's centre button; `data-go` names its task (defend, resume-raid, in-raid, defend-fix or an engine row). */
export const goButton = page => mainNav(page).locator('.k-gobar-go');
/** The bar's Town button (its name gains ", <what is waiting>" while it has a red dot). The bar has no other room item. */
export const barItem = (page, name) => (/^town$/i.test(name)
  ? mainNav(page).locator('.k-gobar-town')
  : button(mainNav(page), new RegExp(`^${name}(?:, .+)?$`, 'i')));
/** GO: Defend on the Dungeons page, Resume raid while one waits. */
export const defendButton = page => goButton(page);
/** A saved raid opens on the Town (rule 1) and GO resumes it. */
export async function resumeRaid(page) {
  await dismissTip(page);
  const go = goButton(page);
  await expect(go).toBeVisible();
  if (await go.getAttribute('data-go') !== 'resume-raid') return; // no raid in progress (e.g. it ended on a statement)
  await go.tap();
  await expect(go).toHaveAttribute('data-go', 'in-raid');
}
/**
 * The game opens to the Town, always (rule 1). A spec that loads a save to test where it was left (a raid in progress, a
 * statement on the desk) goes back there the way a player does: GO resumes the raid; Dungeons shows the statement.
 */
export async function backToWhereItWas(page) {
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
/** Start (or reopen) a raid: GO, which is Defend on the Dungeons page. */
export async function tapDefend(page) {
  await dismissTip(page);
  const go = goButton(page);
  if (!/^(defend|resume-raid)$/.test(await go.getAttribute('data-go') ?? '')) await selectRoom(page, 'Dungeons');
  await expect(go).toHaveAttribute('data-go', /^(defend|resume-raid)$/);
  await go.tap();
}
/** The Town hub's building (its Directory row) that opens each room. The Blacksmith and Rank open from Head Office's desk
 * (the Blacksmith opens on the street only after Dungeon 1). */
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
/** The way up to `room`: the bar's ‹ Back (one back pattern, K1 Phase 3), while the title bar says it goes up to `room`
 * (its data-up id; the label is copy). */
export const roomBack = (page, room) => page.locator(`body:has(.v10-room[data-up="${room}"]) nav.k-gobar .k-gobar-back`);
/** A room or Town place name, and the room id it opens. */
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
 * Go to a room the way a player would: the Town from the bar; Dungeons, Crew, HQ and the Tavern through the Town's
 * Directory; the Blacksmith through Head Office; Rank from the HUD's rank ring. Checks the room by its data-room id.
 */
export const ROOM_TITLE = { HQ: 'Head Office', Crew: 'Monster Mixer', Gear: 'Blacksmith', Company: 'Rank' }; // S3: restored (dropped in the K1 merge e52fbf0e)
export async function selectRoom(page, name) {
  await dismissTip(page); // v1.0 W4: a tip may sit over the bar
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

/**
 * One red primary per screen (lead, with S2, 2026-12-27): the visible buttons drawn in deep red, GO included. A button
 * counts when its own background, or its ::before / ::after (the paper skin paints there), is a saturated red. Returns
 * a short label per button.
 */
export const redPrimaries = page => page.evaluate(() => {
  const red = s => { const n = (s.match(/[\d.]+/g) || []).map(Number); if (n.length < 3 || (n.length > 3 && n[3] === 0)) return false; const [r, g, b] = n; return r >= 120 && r > 2 * g && r > 2 * b; };
  const paints = cs => [cs.backgroundColor, ...(cs.backgroundImage.match(/rgba?\([^)]*\)/g) || [])];
  const out = [];
  for (const el of document.querySelectorAll('button, a[href], [role="button"]')) {
    const r = el.getBoundingClientRect();
    if (r.width < 24 || r.height < 24 || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) continue;
    if (!el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    const hit = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2)));
    if (!hit || !(hit === el || el.contains(hit))) continue; // covered (a sheet over it): not on screen
    const layers = [getComputedStyle(el), getComputedStyle(el, '::before'), getComputedStyle(el, '::after')];
    if (layers.some(cs => paints(cs).some(red))) out.push(`${[...el.classList].slice(0, 3).join('.')} "${(el.textContent || '').trim().slice(0, 28)}"`);
  }
  return out;
});
/**
 * S2: wait until the board stands still (the camera has eased in, the plates and tags have settled, the party has landed):
 * the plane's and the party's transforms are unchanged over three looks, 120 ms apart. Measure the board after this.
 */
/**
 * S2 (the lead, a11y:144): on a settled board every tile button keeps a clear target. Each tile button on the board (not
 * clipped away as an off-board stop) must have a 24 × 24 px area that is its own (WCAG 2.5.8, what axe target-size checks):
 * no other button's box (a tile button, a name plate, a Red Tape tag; not its aria-hidden badges) over all of it: the
 * a11y:144 failure. Returns
 * the ones that do not, with what covers them. `art: true` counts non-interactive cover too (badges, art, the party), and
 * `centres: true` lists every tile button whose centre is under anything else: stricter, diagnostic reads.
 */
export const tapsCovered = (page, { centres = false, art = false } = {}) => page.evaluate(([centres, art]) => {
  const stage = document.querySelector('.bs-stage')?.getBoundingClientRect();
  if (!stage) return [];
  const name = e => `${e.tagName.toLowerCase()}.${String(e.className).trim().split(/\s+/).join('.')}${e.closest('.bs-stage') ? '' : ' (outside the board)'}`;
  return [...document.querySelectorAll('.bs-stage button.bs-tap')].flatMap(b => {
    if (!b.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || getComputedStyle(b).clipPath.startsWith('inset(50%')) return [];
    const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (!(x > stage.left && x < stage.right && y > stage.top && y < stage.bottom && x < innerWidth && y < innerHeight && y > 0)) return [];
    const at = (px, py) => px >= Math.max(0, stage.left) && px < Math.min(innerWidth, stage.right) && py >= Math.max(0, stage.top) && py < Math.min(innerHeight, stage.bottom) ? document.elementFromPoint(px, py) : null;
    if (centres) { const hit = at(x, y); return hit && !b.contains(hit) ? [`${b.getAttribute('aria-label')} under ${name(hit)}`] : []; }
    const S = 4, cols = Math.floor(r.width / S) + 1, rows = Math.floor(r.height / S) + 1, own = [], by = new Set();
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const hit = at(Math.min(r.right - 0.5, r.left + i * S), Math.min(r.bottom - 0.5, r.top + j * S));
      const lost = !!hit && !b.contains(hit) && (art || (!!hit.closest('button') && !hit.closest('[aria-hidden="true"]')));
      own.push(!!hit && !lost); if (lost) by.add(name(hit));
    }
    const n = 24 / S; // a 24 px window spans n + 1 grid points
    for (let j = 0; j + n < rows; j++) for (let i = 0; i + n < cols; i++) {
      let clear = true;
      for (let v = 0; v <= n && clear; v++) for (let u = 0; u <= n && clear; u++) clear = own[(j + v) * cols + i + u];
      if (clear) return [];
    }
    return [`${b.getAttribute('aria-label')}: no clear 24 px, under ${[...by].join(', ') || 'the board edge'}`];
  });
}, [centres, art]);

export async function boardSettled(page, timeout = 10_000) {
  // The board mounts as a transition (slow under the full parallel run): wait for it first, or an empty board reads as
  // never settled and this returns early at its timeout, unsettled (I1, round 73).
  await page.locator('.bs-stage .bs-plane').first().waitFor({ state: 'attached', timeout: 20_000 }).catch(() => {});
  let last = '', same = 0;
  const end = Date.now() + timeout;
  while (Date.now() < end && same < 2) {
    // Positions and sizes (a plate re-measured once a late web font loads grows in place: I1), after the fonts are in.
    const now = await page.evaluate(() => document.fonts.ready.then(() => [...document.querySelectorAll('.bs-plane, .bs-token, .bs-room, button[data-choice]')].map(e => `${e.style.transform}/${e.offsetWidth}x${e.offsetHeight}/${e.style.pointerEvents}`).join('|'))).catch(() => '');
    same = now && now === last ? same + 1 : 0; last = now;
    await page.waitForTimeout(120);
  }
}
