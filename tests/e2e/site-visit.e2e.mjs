// v1 Competitor Analysis (docs/54, change 20261225-claude-site-visit-build-001): a Site Visit on a phone. The 8-hour
// golden save has the department open (Dungeon 4 cleared). The visit is deterministic (company seed and visit number),
// so this plays the same visit every run, at 4× under Auto, from HQ to the filed Field Report.
// v2 (docs/58, 20261225-claude-ca-v2-p5-001): the department opens on the Competitor Map; a pin opens the dossier, then
// Choose an agent. A second test jumps a visit to day 30 and crosses the CEO's phase change.
import { readFileSync } from 'node:fs';
import { SAVE_KEY, dismissAway, dismissTip, expect, readCompany, selectRoom, test } from './session.mjs';
import { runAxe } from './a11y-probe.mjs';

const save = readFileSync(new URL('../fixtures/saves/8h.json', import.meta.url), 'utf8');
const PREFS = 'dungeon-architect:site-visit:prefs';
// 20261225-claude-ca-copy2-001: the copy's lines that now show (dossier, phase card, Field Report headline and stop line).
const COPY = JSON.parse(readFileSync(new URL('../../docs/copy/competitor-analysis.json', import.meta.url), 'utf8'));

/** Every visible control in the Site Visit screen is at least 44 px; every visible text at least 12 px. */
async function checkSizes(page, where) {
  const r = await page.evaluate(() => {
    const root = document.querySelector('[data-site-visit]');
    const small = [...root.querySelectorAll('button')].filter(b => b.checkVisibility({ visibilityProperty: true, opacityProperty: true }))
      .map(b => ({ b, r: b.getBoundingClientRect() })).filter(x => x.r.width < 43.5 || x.r.height < 43.5).map(x => `${x.b.getAttribute('aria-label') ?? x.b.textContent} ${Math.round(x.r.width)}x${Math.round(x.r.height)}`);
    const tiny = [];
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.parentElement;
      if (!n.textContent.trim() || !el || !el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || el.closest('[aria-hidden="true"]')) continue;
      const size = parseFloat(getComputedStyle(el).fontSize);
      if (size < 11.9) tiny.push(`${n.textContent.trim().slice(0, 30)} ${size}px`);
    }
    return { small, tiny, width: document.scrollingElement.scrollWidth, inner: window.innerWidth };
  });
  expect(r.small, `${where}: targets under 44 px`).toEqual([]);
  expect(r.tiny, `${where}: text under 12 px`).toEqual([]);
  expect(r.width, `${where}: no sideways scroll`).toBeLessThanOrEqual(r.inner);
}

/**
 * The 8-hour save is old enough now that its "While you were away" sheet can arrive after the shared helper's 2 s wait
 * (it then covers HQ). Wait for it a little longer, then close it as a player would.
 */
/**
 * S5 (Tommy, 2026-12-26): Competitor Analysis is a Tavern section; HQ's row opens it and its one red primary opens the
 * screen. With the rival ladder on (the preview build) and an agent signed, the primary is "Run Level N" and sends the
 * agent at once, so the map opens from its "Open the map" button instead (the same map in both builds).
 */
async function enterDept(page) {
  await page.locator('.v10-hq [data-hq="site_visit"]').tap();
  await expect(page.locator('[data-ca-primary]')).toBeVisible();
  const map = page.locator('[data-ca-open]');
  await ((await map.isVisible()) ? map : page.locator('[data-ca-primary]')).tap();
}
async function settleAway(page) {
  await page.getByRole('dialog', { name: 'While you were away' }).waitFor({ timeout: 8_000 }).catch(() => {});
  await dismissAway(page);
  await dismissTip(page);
}
async function openDepartment(page) {
  await page.addInitScript(({ key, raw, prefs }) => {
    if (sessionStorage.getItem('sv-e2e')) return;
    sessionStorage.setItem('sv-e2e', '1');
    localStorage.setItem(key, raw);
    localStorage.setItem('dungeon-architect:site-visit:prefs', prefs);
  }, { key: SAVE_KEY, raw: save, prefs: JSON.stringify({ auto: true, speed: 4 }) });
  await page.goto('./'); // v0.12 live fix: relative to the app's base path
  await settleAway(page);
  await selectRoom(page, 'HQ');
  await enterDept(page);
  const screen = page.getByRole('dialog', { name: 'Competitor Analysis' }).first();
  await expect(screen).toBeVisible();
  await expect(page.locator('[data-pin]')).toHaveCount(8);
  await checkSizes(page, 'competitor map');
  await page.locator('[data-pin="1"]').tap();
  await expect(page.locator('[data-sheet="dossier"]')).toContainText('Brimstone Solutions');
  await expect(page.locator('[data-sheet="dossier"] [data-dossier-text]')).toHaveText(COPY.rivals.brimstone.dossier);
  await checkSizes(page, 'dossier');
  await page.locator('[data-choose-agent]').tap();
  await expect(page.locator('[data-applicant]')).toHaveCount(3);
  return screen;
}

test('Competitor Analysis: start a Site Visit from HQ and play it to the Field Report at 4×', async ({ app }, info) => {
  const { page } = app;
  test.setTimeout(9 * 60_000);
  await openDepartment(page);
  await checkSizes(page, 'applicants');
  await page.locator('[data-start-visit]').tap();
  await expect(page.locator('[data-sheet="pick"]')).toBeVisible({ timeout: 15_000 });
  await checkSizes(page, 'onboarding pick');
  if (info.project.name !== 'phone') return; // the small phone checks the layout; the full visit plays once
  await expect(page.locator('.sv-battle').first()).toBeAttached({ timeout: 60_000 });
  await checkSizes(page, 'battle');
  const report = page.locator('[data-sheet="report"]');
  await expect(report).toBeVisible({ timeout: 8 * 60_000 });
  await checkSizes(page, 'field report');
  await expect(report.locator('[data-report="gold"]')).toBeVisible();
  // The title and the stop cue stay fixed; a headline from the copy sits under the title, a stop line under the cue.
  await expect(report.locator('h2')).toHaveText('Field Report');
  await expect(report.locator('[data-report-headline]')).toBeVisible();
  expect(COPY.report.headlines).toContain(await report.locator('[data-report-headline]').textContent());
  await expect(report.locator('[data-stop-cue]')).toContainText('Good place to stop');
  await report.locator('[data-stop-copy]').scrollIntoViewIfNeeded();
  await expect(report.locator('[data-stop-copy]')).toBeVisible();
  expect(COPY.report.stopLines).toContain(await report.locator('[data-stop-copy]').textContent());
  const before = await readCompany(page);
  expect(before.siteVisit.stage).toBe('over');
  await page.locator('[data-file-report]').tap();
  await expect(page.locator('[data-stop-line]')).toContainText('good place to stop');
  await expect(page.locator('[data-pin]')).toHaveCount(8);
  const after = await readCompany(page);
  expect(after.siteVisit ?? null).toBeNull();
  expect(after.siteVisits.filed).toBe(1);
  expect(after.gold).toBeGreaterThan(before.gold);
  expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)), PREFS)).toEqual({ auto: true, speed: 4 });
});

test('Competitor Analysis: the CEO on day 30 fights in two phases, with the phase card between them', async ({ app }, info) => {
  const { page } = app;
  test.setTimeout(4 * 60_000);
  if (info.project.name !== 'phone') return;
  await openDepartment(page);
  await page.locator('[data-start-visit]').tap();
  await expect(page.locator('[data-sheet="pick"]')).toBeVisible({ timeout: 15_000 });
  // Jump the visit to the morning of day 30 with a strong build (the save is the game's own JSON), then reload.
  await page.evaluate(key => {
    window.dispatchEvent(new Event('pagehide'));
    const save = JSON.parse(localStorage.getItem(key));
    const v = save.company.siteVisit;
    Object.assign(v, { day: 30, stage: 'morning', level: 30, hp: 999999, picks: [], kinds: Array.from({ length: 29 }, () => 'enemy'),
      owned: { fireball: 5, ice_shard: 5, meteor: 5, chain_lightning: 5, office_snack_stash: 5, ergonomic_workshop: 5, mandatory_fun_day: 5 } });
    delete v.offer; delete v.last;
    localStorage.setItem(key, JSON.stringify(save));
  }, SAVE_KEY);
  // Deterministic under load (DEMO-1: a 3-worker run timed out waiting for the brief CEO DOWN banner): the fight runs at
  // 4×, and every banner is recorded the moment it mounts, so its short life on screen can't be missed.
  await page.evaluate(k => localStorage.setItem(k, JSON.stringify({ auto: true, speed: 4 })), PREFS);
  await page.addInitScript(() => {
    window.__svBanners = [];
    new MutationObserver(() => document.querySelectorAll('[data-banner]').forEach(b => { const t = b.getAttribute('data-banner'); if (!window.__svBanners.includes(t)) window.__svBanners.push(t); }))
      .observe(document, { childList: true, subtree: true });
  });
  await page.reload();
  await settleAway(page);
  await selectRoom(page, 'HQ');
  await enterDept(page);
  await expect(page.locator('[data-intro="lord"]')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('[data-intro="lord"]')).toContainText('Mortimer Coalbrook');
  await expect(page.locator('.sv-battle [data-phase-bar]')).toBeAttached({ timeout: 30_000 });
  await expect(page.locator('[data-phase-card]')).toBeVisible({ timeout: 90_000 });
  await expect(page.locator('[data-phase-card]')).toContainText('PHASE 2');
  await expect(page.locator('[data-phase-card] [data-phase-quote]')).toHaveText(COPY.ceos.brimstone.phase2);
  await checkSizes(page, 'phase card');
  // The banner that ends the fight, as recorded when it mounted (not its brief moment on screen); the save agrees.
  await expect.poll(() => page.evaluate(() => window.__svBanners ?? []), { timeout: 150_000, intervals: [250, 500] }).toContain('CEO DOWN');
  await expect.poll(async () => (await readCompany(page))?.siteVisit?.tally?.bosses ?? 0, { timeout: 10_000 }).toBe(1);
  const c = await readCompany(page);
  expect(c.siteVisit.tally.bosses).toBe(1);
  expect(c.siteVisit.last.phases).toHaveLength(1);
});

/** Put an event on today's table in the saved visit (the save is the game's own JSON), then reload and reopen the mode. */
async function stageEvent(page, id, kind, extra = {}) {
  await page.evaluate(({ key, id, kind, extra }) => {
    window.dispatchEvent(new Event('pagehide'));
    const save = JSON.parse(localStorage.getItem(key));
    const v = save.company.siteVisit;
    Object.assign(v, { day: 6, stage: 'event', event: { id }, picks: [], cash: 200, kinds: ['start', 'enemy', 'enemy', 'enemy', 'enemy', kind], last: { day: 6, kind, event: { id } }, ...extra });
    delete v.offer;
    localStorage.setItem(key, JSON.stringify(save));
  }, { key: SAVE_KEY, id, kind, extra });
  await page.reload();
  await settleAway(page);
  await selectRoom(page, 'HQ');
  await enterDept(page);
}

test('Competitor Analysis (P6): a rival\u2019s signature event and a Petty Cash envelope on a phone', async ({ app }, info) => {
  const { page } = app;
  test.setTimeout(4 * 60_000);
  if (info.project.name !== 'phone') return;
  // Hand play from the first reload on. The preview build (VITE_PREVIEW) reads its own `preview:` copy of each game key,
  // copied from the plain key only on its first open, so once that copy exists it is set too (same timing in both builds).
  await page.addInitScript(({ key, prefs }) => {
    localStorage.setItem(key, prefs);
    if (localStorage.getItem(`preview:${key}`) !== null) localStorage.setItem(`preview:${key}`, prefs);
  }, { key: PREFS, prefs: JSON.stringify({ auto: false, speed: 1 }) });
  await openDepartment(page);
  await page.locator('[data-start-visit]').tap();
  await expect(page.locator('[data-sheet="pick"]')).toBeVisible({ timeout: 15_000 });
  // Brimstone's Out of Order (chapter 1): its kicker, odds on the card, and a walk past.
  await stageEvent(page, 'BR1', 'mystery');
  const sheet = page.locator('[data-sheet="mystery"]');
  await expect(sheet).toBeVisible({ timeout: 20_000 });
  await expect(sheet.locator('[data-rival-kick]')).toContainText('Brimstone Solutions');
  await expect(sheet.locator('[data-option="0"] .sv-rar')).toHaveText('60%');
  await checkSizes(page, 'rival event');
  await sheet.locator('[data-option="1"]').tap();
  await expect.poll(async () => (await readCompany(page)).siteVisit.last.event.choice).toBe(1);
  // The envelopes: the ladder before the pick, then the reveal.
  await stageEvent(page, 'PC1', 'treasure');
  const petty = page.locator('[data-sheet="petty"]');
  await expect(petty.locator('.sv-ladder')).toBeVisible({ timeout: 20_000 });
  await checkSizes(page, 'petty cash');
  await petty.locator('[data-envelope="0"]').tap();
  await expect(page.locator('[data-prize-result]')).toBeVisible({ timeout: 5_000 });
  const c = await readCompany(page);
  expect(['blank', 'small', 'medium', 'large']).toContain(c.siteVisit.last.prize.tier);
});

/** Put a pick on the table in the saved visit (the save is the game's own JSON), then reload and reopen the mode. */
async function stagePick(page, extra) {
  await page.evaluate(({ key, extra }) => {
    window.dispatchEvent(new Event('pagehide'));
    const save = JSON.parse(localStorage.getItem(key));
    const v = save.company.siteVisit;
    Object.assign(v, { day: 6, stage: 'pick', picks: ['level', 'level'], offerN: 1, level: 8, kinds: ['start', 'enemy', 'enemy', 'enemy', 'enemy', 'enemy'], ...extra });
    delete v.last; delete v.event;
    localStorage.setItem(key, JSON.stringify(save));
  }, { key: SAVE_KEY, extra });
  await page.reload();
  await settleAway(page);
  await selectRoom(page, 'HQ');
  await enterDept(page);
}

test('Competitor Analysis (P7): a card evolves, then its Merger is proposed, filed and staged on a phone', async ({ app }, info) => {
  const { page } = app;
  test.setTimeout(4 * 60_000);
  if (info.project.name !== 'phone') return;
  // Hand play from the first reload on. The preview build (VITE_PREVIEW) reads its own `preview:` copy of each game key,
  // copied from the plain key only on its first open, so once that copy exists it is set too (same timing in both builds).
  await page.addInitScript(({ key, prefs }) => {
    localStorage.setItem(key, prefs);
    if (localStorage.getItem(`preview:${key}`) !== null) localStorage.setItem(`preview:${key}`, prefs);
  }, { key: PREFS, prefs: JSON.stringify({ auto: false, speed: 1 }) });
  await openDepartment(page);
  await page.locator('[data-start-visit]').tap();
  await expect(page.locator('[data-sheet="pick"]')).toBeVisible({ timeout: 15_000 });
  // Fireball at Lv 4 and its catalyst, Espresso Policy: the hand on the table offers Fireball's evolution.
  await stagePick(page, { owned: { fireball: 4, espresso_policy: 1, paper_cut: 1 }, offer: ['fireball', 'peer_review', 'office_snack_stash'], epicPity: 2 });
  const pick = page.locator('[data-sheet="pick"]');
  await expect(pick.locator('[data-card="fireball"]')).toContainText('EVOLVES', { timeout: 20_000 });
  await expect(pick.locator('[data-pity]')).toBeVisible();
  await checkSizes(page, 'pick with the Epic pity');
  await pick.locator('[data-card="fireball"]').tap();
  // The next hand leads with the Merger proposal.
  await expect(pick.locator('[data-card]').first()).toHaveAttribute('data-card', 'burnout', { timeout: 5_000 });
  await expect(pick.locator('[data-card="burnout"]')).toContainText('Merger');
  expect((await readCompany(page)).siteVisit.owned.fireball).toBe(5);
  await checkSizes(page, 'merger proposal');
  await pick.locator('[data-card="burnout"]').tap();
  const scene = page.locator('[data-sheet="merger"]');
  await expect(scene).toBeVisible({ timeout: 5_000 });
  await expect(scene.locator('h2')).toHaveText('Merger approved: Burnout');
  await checkSizes(page, 'merger scene');
  await scene.locator('[data-merger-ok]').tap();
  await expect(scene).toHaveCount(0);
  const c = await readCompany(page);
  expect(c.siteVisit.owned).toMatchObject({ burnout: 1, espresso_policy: 1 });
  expect(c.siteVisit.owned.fireball).toBeUndefined();
  await expect(page.locator('.sv-build-row li[data-merged]')).toHaveCount(1);
});

test('Competitor Analysis (P8): recruit a Field Agent, merge and equip their Field Kit, open the Album, send them on a phone', async ({ app }, info) => {
  const { page } = app;
  test.setTimeout(4 * 60_000);
  if (info.project.name !== 'phone') return;
  // Hand play from the first reload on. The preview build (VITE_PREVIEW) reads its own `preview:` copy of each game key,
  // copied from the plain key only on its first open, so once that copy exists it is set too (same timing in both builds).
  await page.addInitScript(({ key, prefs }) => {
    localStorage.setItem(key, prefs);
    if (localStorage.getItem(`preview:${key}`) !== null) localStorage.setItem(`preview:${key}`, prefs);
  }, { key: PREFS, prefs: JSON.stringify({ auto: false, speed: 1 }) });
  await openDepartment(page);
  await checkSizes(page, 'field agents');
  await page.locator('[data-recruit]').tap();
  await expect(page.locator('[data-agent-file]')).toBeVisible();
  await expect.poll(async () => (await readCompany(page)).siteVisits.roster?.length ?? 0).toBe(1);
  // Items from earlier visits (the save is the game's own JSON): three staplers and a jacket.
  await page.evaluate(key => {
    window.dispatchEvent(new Event('pagehide'));
    const save = JSON.parse(localStorage.getItem(key));
    save.company.siteVisits.items = [{ u: 'a1', d: 'kit_stapler', g: 1 }, { u: 'a2', d: 'kit_stapler', g: 1 }, { u: 'a3', d: 'kit_stapler', g: 1 }, { u: 'a4', d: 'kit_jacket', g: 1 }];
    localStorage.setItem(key, JSON.stringify(save));
  }, SAVE_KEY);
  await page.reload();
  await settleAway(page);
  await selectRoom(page, 'HQ');
  await enterDept(page);
  await page.locator('[data-pin="1"]').tap();
  await page.locator('[data-choose-agent]').tap();
  await expect(page.locator('[data-agent-file]')).toBeVisible();
  await page.locator('[data-slot="weapon"]').tap();
  const kit = page.locator('[data-sheet="kit"]');
  await expect(kit).toBeVisible();
  await checkSizes(page, 'field kit');
  await kit.locator('[data-merge-all]').tap();
  await kit.locator('[data-auto-equip]').tap();
  await kit.locator('[data-primary]').tap();
  await expect(page.locator('[data-slot="weapon"]')).toHaveAttribute('data-grade', '2');
  await checkSizes(page, 'paper doll');
  await page.locator('[data-album]').tap();
  await expect(page.locator('[data-sheet="album"] [data-page]')).toHaveCount(8);
  await checkSizes(page, 'album');
  await page.locator('[data-sheet="album"] [data-primary]').tap();
  await page.locator('[data-start-visit]').tap();
  await expect.poll(async () => (await readCompany(page)).siteVisit?.chaperone?.type ?? null).toBe('slime_intern');
  const c = await readCompany(page);
  expect(c.siteVisit.owned).toMatchObject({ kit_stapler: 2, kit_jacket: 1 });
  expect(c.siteVisits.roster[0].kit).toMatchObject({ weapon: 'a1', armour: 'a4' });
});

test('Competitor Analysis (P9–P10): buy a Division node, file a report with its timeline and render the share card on a phone', async ({ app }, info) => {
  const { page } = app;
  test.setTimeout(4 * 60_000);
  if (info.project.name !== 'phone') return;
  // A department with Intel to spend and a best day at Brimstone (the save is the game's own JSON).
  const base = JSON.parse(save);
  const raw = JSON.stringify({ ...base, company: { ...base.company, siteVisits: { vouchers: 1, nextAt: null, started: 0, filed: 0, chapters: 1, best: { 1: 12 }, agents: {}, intel: 0, intelPoints: 300 } } });
  await page.addInitScript(({ key, raw, prefs }) => {
    if (sessionStorage.getItem('sv-e2e')) return;
    sessionStorage.setItem('sv-e2e', '1');
    localStorage.setItem(key, raw);
    localStorage.setItem('dungeon-architect:site-visit:prefs', prefs);
  }, { key: SAVE_KEY, raw, prefs: JSON.stringify({ auto: false, speed: 1 }) });
  await page.goto('./');
  await settleAway(page);
  await selectRoom(page, 'HQ');
  await enterDept(page);
  // The Intelligence Division: buy Fitness Allowance with Intel.
  await page.locator('[data-tab="intel"]').tap();
  await expect(page.locator('[data-node]')).toHaveCount(24);
  await checkSizes(page, 'intelligence division');
  // Q3's sweep (the lead, 2026-12-27): no axe violations on the Division (each node's name starts with its visible name and cost)
  expect(await runAxe(page, { include: '[data-intel-division]' }), 'axe: intelligence division').toEqual([]);
  await page.locator('[data-node="fo_1"]').tap();
  await checkSizes(page, 'division node');
  await page.locator('[data-buy-node="fo_1"]').tap();
  await expect.poll(async () => (await readCompany(page)).siteVisits.tree?.fo ?? 0).toBe(1);
  expect((await readCompany(page)).siteVisits.intelPoints).toBe(255);
  await page.locator('[data-tab="briefs"]').tap();
  await expect(page.locator('[data-market-research]')).toBeVisible();
  await checkSizes(page, 'market research');
  expect(await runAxe(page, { include: '[data-market-research]' }), 'axe: market research (fine print contrast on the plum page)').toEqual([]);
  await page.locator('[data-tab="records"]').tap();
  await expect(page.locator('[data-hall-of-records]')).toContainText('Your best day');
  await checkSizes(page, 'hall of records');
  await page.locator('[data-tab="map"]').tap();
  await page.locator('[data-pin="1"]').tap();
  await page.locator('[data-choose-agent]').tap();
  await page.locator('[data-start-visit]').tap();
  await page.locator('[data-next-day]').tap(); // Auto is off: Start day 1
  await expect(page.locator('[data-sheet="pick"]')).toBeVisible({ timeout: 15_000 });
  expect((await readCompany(page)).siteVisit.owned.div_fo_1).toBe(1);
  // The evening of day 6, with a secret room on day 4 and a best moment; then clock out from the menu.
  await page.evaluate(key => {
    window.dispatchEvent(new Event('pagehide'));
    const s = JSON.parse(localStorage.getItem(key));
    const v = s.company.siteVisit;
    Object.assign(v, { day: 6, stage: 'dusk', picks: [], kinds: ['start', 'enemy', 'treasure', 'enemy', 'shrine', 'enemy'], secretDays: [4], owned: { ...v.owned, fireball: 3 },
      moment: { d: 5, n: 157, foe: 'the Night Courier', by: 'fireball' } });
    delete v.offer; delete v.last; delete v.event;
    localStorage.setItem(key, JSON.stringify(s));
  }, SAVE_KEY);
  await page.reload();
  await settleAway(page);
  await selectRoom(page, 'HQ');
  await enterDept(page);
  await expect(page.locator('[data-ticker]')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('[data-ghost-pin]')).toHaveText('Your best: 12');
  await checkSizes(page, 'notes ticker');
  await page.locator('[data-menu]').tap();
  await page.locator('[data-clock-out]').tap();
  const report = page.locator('[data-sheet="report"]');
  await expect(report).toBeVisible({ timeout: 15_000 });
  await expect(report.locator('[data-timeline] i')).toHaveCount(6);
  await expect(report.locator('[data-timeline] i[data-secret]')).toHaveCount(1);
  await expect(report.locator('[data-best-moment]')).toContainText('Fireball hit the Night Courier for 157');
  await checkSizes(page, 'field report v2');
  // The share card: a 1080 x 1350 PNG, downloaded where the browser cannot share files.
  await page.evaluate(() => { Object.defineProperty(navigator, 'canShare', { value: undefined, configurable: true }); });
  const [download] = await Promise.all([page.waitForEvent('download'), report.locator('[data-share-card]').tap()]);
  expect(download.suggestedFilename()).toBe('site-visit-day-6.png');
  const png = readFileSync(await download.path());
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1080, 1350]);
  await page.locator('[data-spend-intel]').tap();
  await expect(page.locator('[data-intel-division]')).toBeVisible();
  const c = await readCompany(page);
  expect(c.siteVisit ?? null).toBeNull();
  expect(c.siteVisits.filed).toBe(1);
  expect(c.siteVisits.intelPoints).toBeGreaterThan(255);
});
