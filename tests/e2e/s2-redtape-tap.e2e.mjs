// S2 (the lead, Q3's calm-raid gate NO-GO on Red Tape tap-to-land): every Red Tape choice on the board is its own
// unobstructed target of at least 44 px (`elementFromPoint` at its centre is itself), the tags sit inside the screen
// without covering each other, each leads with its choice ("Keep · …" / "Spend 1 tape · …"), and tapping Keep or a Spend
// lands the party there (a Spend costs one Red Tape). Keep is always offered; no tag sits under the Whole-board button. On the 8 h, 20 h and raid-memo saves, at 360×740 and 390×844, in
// the calm raid (raidCalm: the preview build; the live raid keeps its NudgeBar).
import { readFileSync } from 'node:fs';
import { PREVIEW, SAVE_KEY, boardSettled, button, dismissAway, dismissSpeaker, dismissTip, expect, readCompany, tapDefend, test, backToWhereItWas } from './session.mjs';
import { advanceRaid, firstOffer } from './raid-actions.mjs';

const save = name => {
  const raw = readFileSync(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');
  if (name !== 'raid-memo') return raw;
  // The raid-memo save's raid holds no Red Tape yet: give it two, so its board can offer the choice (Q3 met it there).
  const s = JSON.parse(raw); s.company.raid.redTape = 2; return JSON.stringify(s);
};
const choices = page => page.locator('button[data-choice]');
const sig = r => (r ? [r.stage, r.turn, r.pos, r.log.length].join('/') : 'over');

async function boot(page, name, w, h) {
  await page.setViewportSize({ width: w, height: h });
  await page.addInitScript(([k, v]) => { if (sessionStorage.getItem('__rt')) return; sessionStorage.setItem('__rt', '1'); localStorage.clear(); localStorage.setItem(k, v);
    localStorage.setItem('dungeon-architect:v04:settings', JSON.stringify({ sound: false, haptics: false, speed: 2, autopilot: 'off' })); }, [SAVE_KEY, save(name)]);
  await page.goto('./');
  await page.getByRole('dialog', { name: 'While you were away' }).waitFor({ timeout: 4000 }).catch(() => {});
  await dismissAway(page);
  const c = await readCompany(page);
  if (c?.raid) await backToWhereItWas(page); else await tapDefend(page);
  const doors = button(page, /^open the doors$/i);
  if (await doors.waitFor({ timeout: 8000 }).then(() => true, () => false)) await doors.tap();
}

/** Play by hand until the board offers Red Tape choices (or the raid ends). */
async function toChoices(page, steps = 80) {
  for (let i = 0; i < steps; i++) {
    await dismissSpeaker(page); await dismissTip(page);
    for (const n of [/^bring it on$/i, /^open the doors$/i, /^got it$/i, /^skip tip$/i]) { const b = button(page, n).first(); if (await b.isVisible().catch(() => false)) await b.tap().catch(() => {}); } // a champion's intro, the report
    if (await choices(page).first().isVisible().catch(() => false)) return true;
    const shrine = firstOffer(page, 'pick'); // a Card Shrine sheet can be up while the save still reads 'roll'
    if (await shrine.isVisible().catch(() => false)) { await shrine.tap().catch(() => {}); await page.waitForTimeout(400); continue; }
    const c = await readCompany(page);
    if (!c?.raid) return false;
    const stage = c.raid.stage;
    if (stage === 'roll') {
      const roll = firstOffer(page, 'roll');
      if (!(await roll.isEnabled().catch(() => false))) { await page.waitForTimeout(400); continue; }
      await roll.tap().catch(() => {});
      // The pause comes before the roll lands (nothing in the save changes): wait a moment for the choices or for the move.
      await expect.poll(async () => (await choices(page).first().isVisible().catch(() => false)) || sig((await readCompany(page))?.raid) !== sig(c.raid), { timeout: 8000 }).toBe(true).catch(() => { /* a sheet or a card held the roll: the next step clears it */ });
    } else await advanceRaid(page, c, firstOffer(page, stage)).catch(() => {});
  }
  return false;
}

/** The choices as the player sees them: each target is itself at its centre, at least 44 px, inside the screen; no overlaps. */
const measure = page => page.evaluate(() => [...document.querySelectorAll('button[data-choice]')].map(b => {
  const r = b.getBoundingClientRect(), hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
  return { tile: Number(b.dataset.choice), tag: b.textContent, label: b.getAttribute('aria-label'), l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height, self: !!hit && b.contains(hit), over: hit && !b.contains(hit) ? `${hit.tagName}.${String(hit.className).slice(0, 40)} z=${getComputedStyle(hit).zIndex}/${getComputedStyle(b).zIndex}` : '' };
}));
const overlap = (a, b) => a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;

async function checkAndTap(page, want) {
  const vw = page.viewportSize().width;
  // An event card over the board steps aside at a tap (as a player does). S5's audit B01 holds the ticker during the
  // choice (claude/v1-s5), after which this finds none.
  for (let i = 0; i < 6; i++) { const card = page.locator('button.rr-ticker').first(); if (!(await card.isVisible().catch(() => false))) break; await card.tap().catch(() => {}); await page.waitForTimeout(500); }
  await boardSettled(page); // the tags settle with the camera
  const m = await measure(page);
  if (process.env.SHOTS && m.length > 1) await page.screenshot({ path: `${process.env.SHOTS}/redtape-${test.info().title.match(/, (\S+) at (\d+×\d+)/).slice(1).join('-')}-${want}.png` });
  for (const x of m) {
    expect(x.self, `${x.tag}: its centre is its own (unobstructed; covered by ${x.over})`).toBe(true);
    expect(Math.min(x.w, x.h), `${x.tag}: at least 44 px`).toBeGreaterThanOrEqual(43.5); // sub-pixel rounding of a 44 px minimum
    expect(x.l, `${x.tag}: inside the screen (left)`).toBeGreaterThanOrEqual(0);
    expect(x.r, `${x.tag}: inside the screen (right)`).toBeLessThanOrEqual(vw);
    expect(x.tag, `${x.tag}: leads with its choice`).toMatch(/^(Keep|Spend 1 tape) · /);
  }
  for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) expect(overlap(m[i], m[j]), `${m[i].tag} × ${m[j].tag}`).toBe(false);
  // Q3's rerun: Keep is always offered, and no tag sits under the Whole-board button (top left).
  expect(m.some(x => /^Keep · /.test(x.tag)), 'a Keep tag').toBe(true);
  const zoom = await page.evaluate(() => { const r = document.querySelector('.bs-zoom')?.getBoundingClientRect(); return r ? { l: r.left, t: r.top, r: r.right, b: r.bottom } : null; });
  if (zoom) for (const x of m) expect(overlap(x, zoom), `${x.tag} × the Whole-board button`).toBe(false);
  expect(new Set(m.map(x => x.tag)).size, 'no two choices read alike').toBe(m.length);
  const kind = want === 'keep' ? /^Keep · / : /^Spend 1 tape · /;
  const pick = m.find(x => kind.test(x.tag) && !/A fork/.test(x.tag)) ?? m.find(x => kind.test(x.tag));
  if (!pick) return null;
  const before = await readCompany(page);
  await page.locator(`button[data-choice="${pick.tile}"]`).tap();
  await expect(choices(page)).toHaveCount(0);
  if (/A fork/.test(pick.tag)) {
    // A move that stops at a fork: the party walks to the junction and the raid asks for a corridor (or moves on).
    await expect.poll(async () => (await readCompany(page))?.raid?.log?.length ?? Infinity, { message: `${pick.tag}: the move took`, timeout: 15_000 }).toBeGreaterThan(before.raid.log.length);
  } else {
    // The choice took: the party lands on that tile (a fight or a card there can follow); a Spend costs one Red Tape.
    await expect.poll(async () => (await readCompany(page))?.raid?.pos, { message: `${pick.tag}: the party lands on tile ${pick.tile}`, timeout: 15_000 }).toBe(pick.tile);
  }
  const after = await readCompany(page);
  if (want === 'spend') expect(after.raid.redTape, 'a Spend costs one Red Tape').toBe(before.raid.redTape - 1);
  else expect(after.raid.redTape, 'Keep costs nothing').toBe(before.raid.redTape);
  return pick;
}

for (const name of ['8h', '20h', 'raid-memo']) for (const [w, h] of [[360, 740], [390, 844]]) {
  test(`Red Tape on the board, ${name} at ${w}×${h}: Keep and Spend are each a clear 44 px target, and each takes`, async ({ app: { page } }) => {
    test.skip(!PREVIEW, 'board Red Tape choices are the calm raid\'s (raidCalm, preview): the live raid keeps its NudgeBar');
    test.setTimeout(150_000);
    await boot(page, name, w, h);
    const done = { keep: false, spend: false };
    for (let round = 0; round < 6 && !(done.keep && done.spend); round++) {
      if (!await toChoices(page)) break;
      const want = !done.keep ? 'keep' : 'spend';
      const took = await checkAndTap(page, want) ?? await checkAndTap(page, want === 'keep' ? 'spend' : 'keep');
      if (took) done[/^Keep/.test(took.tag) ? 'keep' : 'spend'] = true;
    }
    expect(done, `${name}: both Keep and a Spend were tapped and took`).toEqual({ keep: true, spend: true });
    test.info().annotations.push({ type: 'tapped', description: JSON.stringify(done) });
  });
}
