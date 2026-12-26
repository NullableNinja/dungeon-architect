#!/usr/bin/env node
/**
 * v1.0 demo tour (DEMO-2). Drives a `VITE_PREVIEW=1` build at 390×844 (touch, DPR 2) through every new v1.0 feature,
 * takes a screenshot at each key moment and records the whole walk as a webm.
 *
 *   VITE_PREVIEW=1 npx vite build --base=./            # on claude/v1-demo
 *   node tools/demo/tour.mjs --dist dist                # serves dist itself on a free port
 *   node tools/demo/tour.mjs --url http://localhost:4173/dungeon-architect/preview/
 *
 * Options: --out docs/demo (shots/, tour.webm, manifest.json) · --only A,D · --no-video · --headed
 * Needs Playwright (globally installed in the cloud box; else `npm i -D playwright`). Chromium: /opt/pw-browsers/chromium.
 *
 * Every scene is fail-soft: a step that cannot find its control is recorded in manifest.json as `missed` (with the
 * locator) and the tour goes on, so the README can say honestly what did not work.
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync, readdirSync } from 'node:fs';
import { extname, join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(`--${name}`); return i < 0 ? dflt : args[i + 1]; };
const flag = name => args.includes(`--${name}`);
const OUT = resolve(opt('out', join(ROOT, 'docs/demo')));
const SHOTS = join(OUT, 'shots');
const ONLY = (opt('only', '') || '').split(',').filter(Boolean);
const VIDEO = !flag('no-video');

// Playwright: the project's own, else the global one the cloud box ships.
function loadPlaywright() {
  for (const base of [ROOT, join(ROOT, 'tests/e2e'), '/usr/local/lib/node_modules', '/usr/lib/node_modules']) {
    try { return createRequire(join(base, 'noop.js'))('playwright'); } catch { /* next */ }
  }
  throw new Error('playwright not found: npm i -D playwright (do not run playwright install in the cloud box)');
}
const { chromium } = loadPlaywright();

// ---------- static server for --dist ----------
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.webmanifest': 'application/manifest+json', '.jpg': 'image/jpeg' };
async function serve(dir) {
  const root = resolve(dir);
  const server = createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let f = join(root, p);
    if (!f.startsWith(root)) { res.writeHead(403).end(); return; }
    if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
    if (!existsSync(f)) f = join(root, 'index.html');
    res.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  return { server, url: `http://127.0.0.1:${server.address().port}/` };
}

// ---------- saves ----------
const SAVE_KEY = 'dungeon-architect:v04:company';
/** A golden save with every clock moved to "now", so no "While you were away" windfall swamps the scene. */
function goldenNow(name, patch = c => c) {
  const env = JSON.parse(readFileSync(join(ROOT, 'tests/fixtures/saves', name), 'utf8'));
  const now = Date.now();
  for (const d of env.company.dungeons ?? []) d.lastClaim = now;
  env.company.lastActive = now;
  env.company = patch(env.company) ?? env.company;
  return JSON.stringify(env);
}

// ---------- tour state ----------
const manifest = { startedAt: new Date().toISOString(), url: '', build: opt('build', ''), scenes: [], misses: [], pageErrors: [] };
let page, ctx, browser, baseUrl, shotNo = 0, scene = null;

function startScene(id, title) { scene = { id, title, shots: [], misses: [] }; manifest.scenes.push(scene); console.log(`\n== ${id} ${title}`); }
async function shot(slug, caption) {
  shotNo++;
  const file = `${String(shotNo).padStart(2, '0')}-${slug}.png`;
  await page.waitForTimeout(350);
  await page.evaluate(() => { const e = document.scrollingElement; if (e && e.scrollLeft) e.scrollLeft = 0; document.querySelectorAll('*').forEach(n => { if (n.scrollLeft && /visible|hidden|clip/.test(getComputedStyle(n).overflowX)) n.scrollLeft = 0; }); }).catch(() => {});
  await page.screenshot({ path: join(SHOTS, file) });
  scene.shots.push({ file, caption });
  console.log(`  shot ${file}`);
  return file;
}
function miss(what, err) {
  const m = { scene: scene?.id, what, err: String(err?.message ?? err ?? '').split('\n')[0].slice(0, 200) };
  scene?.misses.push(m); manifest.misses.push(m);
  console.log(`  MISS ${what}: ${m.err}`);
}
const pause = ms => page.waitForTimeout(ms);
const btn = name => page.getByRole('button', { name: name instanceof RegExp ? name : new RegExp(name, 'i') }).first();
const visible = async loc => loc.isVisible().catch(() => false);
/** Tap a control a player would tap; a miss is recorded, never fatal. */
async function tap(loc, what, { timeout = 6000, optional = false } = {}) {
  const l = typeof loc === 'string' || loc instanceof RegExp ? btn(loc) : loc;
  try { await l.waitFor({ state: 'visible', timeout }); await l.tap({ timeout }); await pause(500); return true; }
  catch (e) {
    if (!optional) {
      miss(what ?? String(loc), e);
      if (process.env.DEMO_DEBUG) console.log('    buttons:', (await page.getByRole('button').evaluateAll(bs => bs.filter(b => b.getClientRects().length).map(b => (b.getAttribute('aria-label') || b.innerText).replace(/\s+/g, ' ').slice(0, 40)))).filter(Boolean).slice(-25).join(' | '));
    }
    return false;
  }
}
const tapIf = (loc, what, timeout = 1200) => tap(loc, what, { timeout, optional: true });
/** Notices that sit over the next control: a player reads them and taps the dismiss. */
async function clearNotices() {
  for (let i = 0; i < 4; i++) {
    let hit = false;
    for (const n of [/^Got it$/i, /^Skip tip$/i, /^No thanks$/i, /^Not now$/i, /^Later$/i]) if (await tapIf(btn(n), null, 300)) hit = true;
    const away = page.getByRole('dialog', { name: 'While you were away' });
    if (await visible(away)) { await tapIf(away.getByRole('button', { name: /^collect all$/i }), null, 800); await tapIf(away.getByRole('button', { name: /^close$/i }), null, 800); hit = true; }
    if (!hit) return;
  }
}
async function boot(save) {
  if (!page.url().startsWith(baseUrl)) await page.goto(baseUrl, { waitUntil: 'domcontentloaded' }); // the seed rides this origin's sessionStorage
  // A one-shot seed: written by the init script of the next document, after the old page's pagehide flush.
  await page.evaluate(s => { sessionStorage.setItem('demo-seed', s); }, save ?? '__fresh__').catch(() => {});
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await page.getByRole('navigation', { name: 'Main' }).or(page.getByRole('dialog').first()).first().waitFor({ timeout: 25_000 }).catch(() => {});
  await pause(1500);
}
/** Change the live save the way a test kit would: flush it, edit the JSON, boot it again. */
async function patchSave(fn, what) {
  const raw = await page.evaluate(k => { window.dispatchEvent(new Event('pagehide')); return localStorage.getItem(k); }, SAVE_KEY).catch(() => null);
  try { const env = JSON.parse(raw); env.company = fn(env.company) ?? env.company; await boot(JSON.stringify(env)); return true; }
  catch (e) { miss(what, e); return false; }
}
const room = name => page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: new RegExp(`^${name}(?:,.*)?$`, 'i') }).first();
async function goRoom(name) { await clearNotices(); return tap(room(name), `bar: ${name}`); }
async function openHub(entry) {
  await clearNotices();
  const close = page.getByRole('dialog', { name: 'New in preview' }).getByRole('button', { name: /^‹ New in preview$/ });
  if (await visible(close)) await tap(close, 'hub back');
  if (!await visible(page.getByRole('dialog', { name: 'New in preview' }))) await tap(page.locator('button.pv-fab'), 'New · N button');
  if (entry) return tap(page.getByRole('dialog', { name: 'New in preview' }).getByRole('button', { name: new RegExp(`^${entry}`) }), `hub row: ${entry}`);
  return true;
}
async function closeHub() {
  // The hub keeps each feature's own back stack; a reload (same save) is the dependable way back to the street.
  if (!await visible(page.getByRole('dialog', { name: 'New in preview' }))) return;
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide'))).catch(() => {});
  await pause(300);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('navigation', { name: 'Main' }).waitFor({ timeout: 20_000 }).catch(() => {});
  await pause(1200); await clearNotices();
}
/** Taps a tab / chip by its visible text. */
const byText = (t, exact = false) => page.getByText(t, { exact }).first();
async function scrollTo(loc) { await loc.scrollIntoViewIfNeeded({ timeout: 3000 }).catch(() => {}); await pause(300); }


/** The raid, played as a player would: each step taps the first control that is up, in the order a raid offers them. */
const RAID_STEPS = [/^Open the doors/i, /^Bring it on/i, /^Roll dice/i, /^Boss!/i, /^Skip to the result/i, /^Fight on/i, /^Skip$/i, /^Continue$/i, /^Keep\b/i, /^Sign off on this job/i];
async function raidLoop({ max = 80, onStep } = {}) {
  const log = [];
  for (let i = 0; i < max; i++) {
    if (await visible(btn(/^Back to the dungeon$/i))) return { done: true, log };
    if (onStep && await onStep(i)) continue;
    if (await visible(page.getByText(/This fork decides the raid/i).first())) {
      if (process.env.DEMO_DEBUG) console.log('    fork options:', await page.locator('button.ux2-bigcall-option').count(), await page.locator('.ux2-bigcall').evaluate(n => n.outerHTML.slice(0, 600)).catch(e => String(e))); await page.locator('button.ux2-bigcall-option[data-recommended]').or(page.locator('button.ux2-bigcall-option')).first().click({ timeout: 2000 }).catch(e => miss('Big Call fork', e)); log.push('fork'); await pause(600); continue; }
    if (await visible(page.getByText(/^Pick their corridor/).first())) {
      const pick = page.locator('button').filter({ hasText: /Autopilot.s pick/i }).first();
      await (await visible(pick) ? pick : page.locator('button').filter({ hasText: /corridor|shortcut/i }).last()).click({ timeout: 2000 }).catch(e => miss('corridor', e));
      log.push('corridor'); await pause(600); continue;
    }
    if (await visible(page.getByText(/^You rolled a/).first())) { await tapIf(page.locator('button').filter({ hasText: /^Keep/ }).first(), 'Red Tape choice: Keep', 800); log.push('keep'); await pause(600); continue; }
    let did = null;
    for (const r of RAID_STEPS) { const l = btn(r); if (await visible(l) && await l.isEnabled().catch(() => false)) { await l.tap({ timeout: 3000 }).catch(() => {}); did = r; break; } }
    log.push(did ? String(did) : '-');
    // Forks and offers: the first option (the walkthrough marks the one it wants).
    if (!did && await visible(page.getByText(/^You rolled a/).first())) { await tapIf(page.locator('button').filter({ hasText: /^Keep/ }).first(), null, 500); continue; }
    // Offers (card shrine, memos): take the first card, else the first button of the top dialog.
    if (!did) {
      const card = page.locator('button.v4-card').first();
      if (await visible(card)) { await card.click({ timeout: 2000 }).catch(() => {}); log.push('card'); }
      else {
        const dlg = page.locator('.v5-overlay[role="dialog"], [role="dialog"][aria-modal="true"]').last();
        if (await visible(dlg)) { const b = dlg.locator('button:not([disabled])').first(); if (await visible(b)) { log.push('dlg:' + (await b.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 20)); await b.click({ timeout: 2000 }).catch(() => {}); } }
      }
    }
    await pause(did ? 700 : 600);
  }
  return { done: false, log };
}


/** DEMO_DEBUG: what a player could tap right now. */
async function dump(label) {
  if (!process.env.DEMO_DEBUG) return;
  const names = (await page.getByRole('button').evaluateAll(bs => bs.filter(b => b.getClientRects().length).map(b => (b.getAttribute('aria-label') || b.innerText).replace(/\s+/g, ' ').slice(0, 60)))).filter(x => x && !/^\d*$/.test(x));
  console.log(`    [${label}] ${names.slice(-30).join(' | ')}`);
}

// ---------- scenes ----------
async function sceneA() {
  startScene('A', 'A brand-new company: the Dungeon 1 walkthrough');
  await boot('__fresh__');
  await shot('premise', 'Premise card');
  // The first raid: the walkthrough's guaranteed teaching win, coach marks one at a time.
  await tap(/^Defend the Basement$/i, 'premise: Defend the Basement');
  await pause(1500);
  let coach = 0; const seenMarks = new Set();
  const r1 = await raidLoop({ onStep: async () => {
    const mark = page.locator('.ix-coach').filter({ hasText: /\w/ }).first();
    if (coach < 4 && await visible(mark)) {
      const t = (await mark.innerText().catch(() => '')).replace(/\s+/g, ' ').trim();
      if (t && !seenMarks.has(t)) { seenMarks.add(t); coach++; await shot(`coach-${coach}`, `Coach mark: "${t.slice(0, 70)}"`); }
    }
    const brief = page.getByRole('button', { name: /^Open the doors/i });
    if (!seenMarks.has('brief') && await visible(brief)) { seenMarks.add('brief'); await shot('raid1-brief', 'Raid 1 brief'); }
    return false;
  } });
  manifest.raid1 = { coach, marks: [...seenMarks], done: r1.done, steps: r1.log.length };
  await shot('raid1-result', 'Raid 1 result (should be the guaranteed teaching win)');
  // A few tour beats after the raid.
  await tapIf(btn(/^Back to the dungeon$/i), null, 2500);
  await pause(800);
  await shot('tour-beat-1', 'After raid 1: the next tour beat');
  const tourChip = page.locator('.ix-tourchip').first();
  if (await visible(tourChip)) manifest.tourChip = (await tourChip.innerText()).replace(/\s+/g, ' ');
  await goRoom('Town');
  await pause(800);
  await shot('tour-beat-town', 'Tour beat in Town (b4: the Tavern)');
}

async function sceneB() {
  startScene('B', 'The new look: Town, Crew, Gear, HQ, Help');
  await boot(goldenNow('20h.json'));
  await clearNotices();
  await tapIf(btn(/^Back to the dungeon$/i), null, 2000);
  await clearNotices();
  await goRoom('Town'); await clearNotices();
  await shot('town', 'Town: the repainted street');
  // Walk the street ‹ ›.
  const right = page.getByRole('button', { name: /next|›|walk right|east/i }).filter({ hasNotText: /raid/i }).first();
  if (await tap(page.locator('.tw-arrow-right, [aria-label*="Next place" i], [aria-label*="Walk right" i], [aria-label*="next" i]').first(), 'Town › arrow', { optional: true }) || await tapIf(right, null, 800)) {
    await pause(700); await shot('town-walk', 'Town after one › step');
  } else miss('Town › arrow', 'no arrow found');
  if (await tap(page.getByRole('button', { name: /^Directory$/i }).or(page.locator('.tw-district')).first().or(page.locator('.tw-district')).first(), 'Town Directory')) {
    await pause(600); await shot('town-directory', 'Town Directory');
    await tapIf(page.getByRole('dialog', { name: /directory/i }).getByRole('button', { name: /close|‹|back/i }), null, 1500);
    await page.keyboard.press('Escape').catch(() => {});
  }
  await goRoom('Crew'); await clearNotices(); await shot('crew', 'Crew');
  await tapIf(page.locator('.crew-card, [class*="portrait"] button, [class*="Portrait"]').first(), null, 1500) && await shot('crew-file', 'Crew: a monster file');
  await page.keyboard.press('Escape').catch(() => {});
  await tapIf(btn(/^‹|^Back$|^Close$/i), null, 800);
  // Gear lives on HQ or in the bar depending on build; try both.
  await goRoom('HQ'); await clearNotices(); await shot('hq', 'HQ (Silent Partners up front)');
  if (await tap(page.getByRole('button', { name: /^Gear\b|Armoury|Armory/i }).or(byText(/^Gear$/)).first(), 'HQ → Gear', { optional: true })) { await clearNotices(); await shot('gear', 'Gear'); await tapIf(btn(/^‹|^Back$/i), null, 800); }
  else miss('Gear room', 'no Gear entry on HQ');
  // Help: the menu's "What should I do next?"
  await clearNotices();
  if (await tap(page.getByRole('button', { name: /^menu$|open menu|help/i }).first(), 'Menu button')) {
    await pause(500); await shot('menu', 'Menu: the help hub');
    if (await tap(page.getByRole('button', { name: /what should I do next/i }).or(byText(/What should I do next/i)).first(), 'What should I do next?')) { await pause(600); await shot('help-next', 'Help: "What should I do next?"'); }
    await page.keyboard.press('Escape').catch(() => {});
    await tapIf(btn(/^Close$|^‹/i), null, 800);
  }
}

async function sceneC() {
  startScene('C', 'The economy: one magnitude per dungeon');
  // C1: a new company runs economy v2 (the save carries econ: 2). Dungeon 1 pays in the hundreds.
  await boot('__fresh__');
  await tapIf(btn(/skip the tour/i), null, 3000); await pause(600); await tapIf(btn(/^Skip tour$/i), null, 2000); await pause(800); await clearNotices();
  await goRoom('HQ'); await clearNotices(); await shot('v2-d1-hq', 'New company, Dungeon 1: prices in the tens and hundreds');
  await goRoom('Dungeons'); await clearNotices(); await shot('v2-d1-dungeons', 'New company: Dungeon 1');
  // C2: the 20 h golden company (Dungeon 13), switched to economy v2 the way a Buyout switches it.
  await boot(goldenNow('20h.json', c => ({ ...c, econ: 2 })));
  await clearNotices(); await tapIf(btn(/^Back to the dungeon$/i), null, 2000); await clearNotices();
  await goRoom('HQ'); await clearNotices(); await shot('v2-d13-hq', 'Dungeon 13 company on economy v2: rank cap and prices');
  await goRoom('Crew'); await clearNotices(); await shot('v2-d13-crew', 'Crew on economy v2: caps per dungeon');
  await goRoom('Town'); await clearNotices();
  if (await tap(page.getByRole('button', { name: /^Directory$/i }).or(page.locator('.tw-district')).first(), 'Town Directory')) {
    if (await tap(page.getByRole('dialog').getByRole('button', { name: /^Tavern/ }).first(), 'Directory: Tavern')) {
      await tapIf(btn(/^Go in/i), null, 2000); await pause(900); await clearNotices();
      await shot('v2-tavern', 'Tavern on economy v2: hire prices and grade locks');
    }
  }
  // C3: "Ready for Dungeon N" and the soft-wall line, from the kit gallery (dev server only; not wired into a room yet).
  const kit = opt('kit');
  if (kit) {
    await page.goto(kit, { waitUntil: 'domcontentloaded' }).catch(() => {});
    await pause(2500);
    const ready = page.getByText(/Ready for Dungeon/i).first();
    if (await ready.count()) { await ready.scrollIntoViewIfNeeded().catch(() => {}); await page.evaluate(() => window.scrollBy(0, -120)); await shot('kit-ready-card', 'Kit gallery: "Ready for Dungeon N" card'); }
    else miss('kit gallery Ready card', 'not found');
    const wall = page.locator('.k-softwall, [class*="softwall" i], [class*="soft-wall" i]').first();
    if (await wall.count()) { await wall.scrollIntoViewIfNeeded().catch(() => {}); await page.evaluate(() => window.scrollBy(0, -160)); await shot('kit-soft-wall', 'Kit gallery: the soft-wall line'); }
    else miss('kit gallery soft-wall line', 'not found');
  } else miss('kit gallery', 'no --kit URL (vite dev server) given');
}

async function sceneD() {
  startScene('D', 'The "New · N" hub');
  await boot(goldenNow('20h.json'));
  await clearNotices(); await tapIf(btn(/^Back to the dungeon$/i), null, 2000); await clearNotices();
  await openHub(); await shot('hub', 'The "New · N" hub');
  // Store
  if (await openHub('Store')) {
    await shot('store-gems', 'Store: what gems buy');
    if (await tap(byText(/^Get gems$/), 'Store: Get gems tab', { optional: true })) await shot('store-get-gems', 'Store: Get gems (packs coming with the app)');
    else { const app = page.getByText(/^Coming with the app$/i).first(); if (await app.count()) { await app.scrollIntoViewIfNeeded().catch(() => {}); await shot('store-get-gems', 'Store: packs coming with the app'); } }
  }
  // Chests (gold) and contracts (souls) live in the Treasury on the street, not in the hub's Store screen.
  await closeHub(); await closeHub();
  await goRoom('Town'); await clearNotices();
  if (await tap(page.getByRole('button', { name: /^Directory$/i }).or(page.locator('.tw-district')).first(), 'Town Directory')) {
    if (await tap(page.getByRole('dialog').getByRole('button', { name: /^Treasury/ }).or(page.getByRole('dialog').getByText(/^Treasury$/)).first(), 'Directory: Treasury')) {
      await tapIf(btn(/^Go in/i), null, 2000); await pause(800); await clearNotices();
      await shot('store-treasury', 'Treasury: chests for gold, contracts for souls');
      await tapIf(btn(/^‹/), null, 800);
    }
  }
  // Bestiary
  await closeHub();
  if (await openHub('Bestiary')) {
    await shot('bestiary-home', 'Bestiary home');
    if (await tap(byText(/^Crew Files$/), 'Bestiary: Crew Files')) {
      await shot('bestiary-page', 'Bestiary: a page (Crew Files)');
      if (await tap(page.locator('.pv-body').getByText(/Confirmed$/).first(), 'Bestiary: a dossier', { optional: true })) { await pause(700); await shot('bestiary-dossier', 'Bestiary: a dossier'); }
      else miss('Bestiary dossier', 'no dossier tile');
      await page.keyboard.press('Escape').catch(() => {});
      await tapIf(btn(/^Close$|^Done$/), null, 600); await tapIf(btn(/Bestiary$/), null, 800);
    }
    if (await tap(btn(/^Claim all/), 'Bestiary: Claim all')) { await pause(500); await shot('bestiary-ceremony', 'Bestiary: page-complete ceremony'); await page.getByRole('button', { name: /^Claim all$/ }).last().tap({ timeout: 2000 }).catch(() => {}); await pause(800); await tapIf(btn(/^Continue$|^Done$|^Close$/i), null, 800); }
    else if (await tap(byText(/claim it/i), 'Bestiary: claim a page', { optional: true })) { await shot('bestiary-ceremony', 'Bestiary: page-complete ceremony'); }
  }
  // Endless
  await closeHub();
  if (await openHub('Endless Dungeon')) {
    await pause(1200); await shot('endless-open', 'Endless Dungeon: the offer');
    await tap(btn(/^Open your dungeon$/), 'Endless: Open your dungeon', { optional: true });
    if (await tap(btn(/^Build your first board/), 'Endless: Build your first board', { optional: true })) {
      await pause(1200); await shot('endless-first-board', 'Endless: Build your first board opens the board picker');
      if (await tap(btn(/^Use this board/), 'Endless: Use this board', { optional: true, timeout: 1500 })) { await pause(1500); await clearNotices(); }
      if (process.env.DEMO_DEBUG) console.log('    endless buttons:', (await page.getByRole('button').evaluateAll(bs => bs.filter(b => b.getClientRects().length).map(b => (b.getAttribute('aria-label') || b.innerText).replace(/\s+/g, ' ').slice(0, 50)))).filter(Boolean).slice(-20).join(' | '));
    }
    await tapIf(page.getByText(/^Board$/).first(), null, 1500);
    await pause(1500); await clearNotices(); await shot('endless-board', 'Endless: your dungeon');
    if (await tap(page.getByRole('button', { name: /^Floor plan/ }), 'Endless: Floor plan (builder)', { optional: true })) {
      await pause(1200); await shot('endless-builder', 'Endless: the builder (the Remodel floor plan)');
      await tapIf(btn(/^Close$/), null, 1500);
    }
    if (await tap(page.getByText(/^Boards \d/).first(), 'Endless: Boards tab', { optional: true })) { await pause(600); await shot('endless-boards', 'Endless: board picker'); }
    if (await tap(page.getByText(/^Crew \d/).first(), 'Endless: Crew tab')) {
      for (let i = 0; i < 3; i++) {
        if (!await tap(btn(/^Post a monster$/), 'Endless: Post a monster', { optional: i > 0 })) break;
        await tap(page.getByRole('button', { name: /leaves Dungeon/ }).nth(i), 'Endless: pick a monster');
        await tapIf(btn(/^Post|^Confirm|^Yes/i), null, 800);
      }
      await page.keyboard.press('Escape').catch(() => {}); await tapIf(btn(/^Cancel$/), null, 600); await shot('endless-crew', 'Endless: the crew tab after posting');
      await tapIf(page.getByText(/^Board$/).first(), null, 1500);
    }
    if (await tap(page.getByRole('button', { name: /^Clock in/ }), 'Endless: Clock in')) {
      await pause(1200); await shot('endless-run', 'Endless: Overtime, floor 1');
      await tapIf(btn(/^4×$/), null, 800);
      let floors = 0;
      for (let i = 0; i < 40 && floors < 3; i++) {
        if (await tapIf(btn(/^Clock in · floor/), null, 600)) { floors++; await pause(4000); if (floors === 2) await shot('endless-run-floor', 'Endless: a party walks the floor'); continue; }
        await tapIf(btn(/^Skip to the result|^Skip$|^Continue$|^Fight on/i), null, 400);
        await pause(800);
      }
      manifest.endlessRun = { floors };
      await shot('endless-run-end', `Endless: after ${floors} floors`);
      await tapIf(btn(/^Clock out/), null, 1500); await pause(1000);
      await shot('endless-clock-out', 'Endless: clocked out, the bank paid');
    }
  }
  // Live events
  await closeHub();
  if (await openHub('Live events')) {
    await shot('events-week', 'Live events: Shred Week');
    if (await tap(byText(/^Track$/, true), 'Events: Track tab')) await shot('events-track', 'Live events: the track');
    if (await tap(byText(/^The Shredder$/, true), 'Events: Shredder tab')) await shot('events-shredder', 'Live events: the Shredder');
    if (await tap(byText(/^The Shredder$/, true), 'Events: Shredder')) { /* already shot above */ }
    if (await tap(byText(/^Season$/, true), 'Events: Season tab')) {
      await shot('season-kit', 'Season pass: the preview test kit');
      await tap(btn(/^Grant$/), 'Season: Grant test kit');
      await pause(600); await shot('season-pass', 'Season pass after the test kit');
      if (await tap(byText(/^Album$/, true), 'Season: Album tab')) {
        await pause(600); await shot('season-album', 'Season: the album');
        if (await tap(page.getByRole('button', { name: /^Open a Swag Bag/i }).first(), 'Season: open a Swag Bag', { optional: true })) { await pause(1200); await shot('season-bag', 'Season: opening a Swag Bag'); await tapIf(btn(/^Continue|^Done|^OK|^Close|^Nice|^Keep/i), null, 1500); }
      }
      if (await tap(byText(/^Calendar$/, true), 'Season: Calendar tab', { optional: true })) { await pause(500); await shot('season-calendar', 'Season: the 7-week calendar'); }
    }
  }
  // The Shredder needs Raffle Tickets and the preview's test kit grants none, so the tour puts 6 in the save.
  await closeHub();
  if (await patchSave(c => (c.liveEvents ? { ...c, liveEvents: { ...c.liveEvents, tickets: (c.liveEvents.tickets ?? 0) + 6 } } : c), 'add Raffle Tickets')) {
    await clearNotices(); await tapIf(btn(/^Back to the dungeon$/i), null, 2000); await goRoom('Town'); await clearNotices();
    if (await openHub('Live events') && await tap(byText(/^The Shredder$/, true), 'Events: Shredder')) {
      await pause(600); await shot('shredder-tickets', 'The Shredder with 6 Raffle Tickets (added by the tour)');
      if (await tap(btn(/^Drop$/), 'Shredder: Drop')) {
        await pause(600); await shot('shredder-drop', 'The Shredder: a ticket drops');
        await pause(3500); await shot('shredder-result', 'The Shredder: the payout');
        await tapIf(btn(/^Collect|^OK|^Nice|^Done|^Continue/i), null, 1500);
        if (await tap(btn(/^Drop ×5/), 'Shredder: Drop ×5', { optional: true })) { await pause(5000); await shot('shredder-drop5', 'The Shredder: Drop ×5'); await tapIf(btn(/^Collect|^OK|^Nice|^Done|^Continue/i), null, 1500); }
      }
    }
  }
  await closeHub();
}

async function sceneE() {
  startScene('E', 'A raid on the new HUD');
  await boot(goldenNow('20h.json'));
  await clearNotices();
  if (!await tapIf(btn(/^Next raid/i), null, 3000)) { await goRoom('Defend'); }
  await clearNotices(); await pause(1200);
  await tapIf(btn(/^Start|^Defend|^Begin|^Go$/i), null, 1500);
  let stickerShot = false, multShot = false, hudShot = false;
  const r = await raidLoop({ max: 170, onStep: async i => {
    if (!hudShot && await visible(btn(/^Roll dice/i)) && i > 1) { hudShot = true; await shot('raid-hud', 'Raid HUD mid-raid'); }
    const sticker = page.locator('.le-sticker').first();
    if (!stickerShot && hudShot && await visible(sticker)) { stickerShot = true; await shot('raid-sticker', 'Event stickers on the board'); }
    const mult = page.locator('button.le-mult').first();
    if (!multShot && hudShot && await visible(mult)) {
      multShot = true; await mult.tap().catch(() => {}); await pause(500);
      await shot('raid-multiplier', 'The Multiplier popover');
      const x2 = page.getByRole('dialog', { name: 'Multiplier' }).getByRole('button').nth(1);
      if (await tapIf(x2, null, 800)) { await pause(300); } else { await page.keyboard.press('Escape').catch(() => {}); await mult.tap().catch(() => {}); }
      return true;
    }
    return false;
  } });
  manifest.raidE = { done: r.done, steps: r.log.length, log: r.log.join(',') };
  if (!stickerShot) miss('event sticker', 'none seen in 40 steps');
  if (!multShot) miss('Multiplier', 'no Multiplier control seen');
  await shot('raid-end', 'Raid result');
}


/** Town: walk to a street place by its name (the street's own buttons), then Go in. */
async function enterPlace(name) {
  await goRoom('Town'); await clearNotices();
  const place = page.getByRole('button', { name: new RegExp(`^${name}\\.`) }).first();
  if (!await tap(place, `Town place: ${name}`)) return false;
  await pause(700);
  await tapIf(btn(/^Go in/), null, 2000); await pause(1200); await clearNotices();
  return true;
}
async function sceneF() {
  startScene('F', 'Fixed from your playtest');
  await boot(goldenNow('20h.json'));
  await clearNotices(); await tapIf(btn(/^Back to the dungeon$/i), null, 2000); await clearNotices();
  // F1 Branch Offices: a place on the street, its own room.
  await goRoom('Town'); await clearNotices();
  const bo = page.getByRole('button', { name: /^Branch Offices\./ }).first();
  if (await tap(bo, 'Town place: Branch Offices')) { await pause(800); await shot('fx-bo-place', 'Branch Offices on the Town street'); await dump('bo place'); }
  await tapIf(btn(/^Go in/), null, 2000); await pause(1200); await clearNotices();
  await shot('fx-bo-room', 'The Branch Offices room'); await dump('bo room');
  // F2 every feature from the Town: the Directory and "More in the Town".
  await goRoom('Town'); await clearNotices();
  if (await tap(page.getByRole('button', { name: /^Directory/ }).first(), 'Town Directory')) {
    await pause(700); await shot('fx-directory', 'Town Directory');
    const more = page.getByText(/^More in the Town$/).first();
    if (await more.count()) { await more.scrollIntoViewIfNeeded().catch(() => {}); await pause(400); await shot('fx-more-in-town', 'Directory: More in the Town'); }
    else miss('More in the Town', 'not found');
    await dump('directory');
    await page.keyboard.press('Escape').catch(() => {}); await tapIf(btn(/^Close$/), null, 800);
  }
  // F3 attributes picker, high gold (the 20 h company), then low gold (the 1 h company).
  const career = async (tag, cap) => {
    await goRoom('HQ'); await clearNotices();
    if (await tap(page.getByRole('button', { name: /^(Vice President|Dungeon Intern|[A-Z][a-z]+( [A-Z][a-z]+)*) Rank \d+ of 12/ }).first(), 'HQ rank card')) {
      await pause(900); await clearNotices(); await pause(300); const attrs = page.getByRole('list', { name: 'Attributes' });
      if (await attrs.count()) await attrs.scrollIntoViewIfNeeded().catch(() => {});
      await pause(400); await shot(`fx-attrs-${tag}`, cap); await dump(`career ${tag}`);
      await page.keyboard.press('Escape').catch(() => {}); await tapIf(btn(/^Close$|^‹ HQ$|^Back$/), null, 800);
    }
  };
  await career('high', 'Attributes at high gold: Max +N');
  // F5 a Risky raid: the brief's red primary is the Best fix. F4: play it; the loss statement says why and leads with the fix.
  await clearNotices();
  if (!await tapIf(page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: /^Defend/ }), null, 3000)) miss('Defend', 'no Defend');
  await pause(1500); await clearNotices();
  await tapIf(btn(/^Bring it on/i), null, 2500); await pause(1200); await clearNotices();
  await shot('fx-risky-brief', 'A Risky raid: Best fix as the red primary'); await dump('risky brief');
  const r = await raidLoop({ max: 170 });
  manifest.raidF = { done: r.done, steps: r.log.length };
  await pause(1200); await shot('fx-loss-statement', 'A lost raid: Why, and the best fix'); await dump('loss');
  const stmt = page.locator('[data-loss-why]').first();
  if (await stmt.count()) { await stmt.scrollIntoViewIfNeeded().catch(() => {}); await pause(300); await shot('fx-loss-why', 'The statement: Why: … and the fix'); }
  await tapIf(btn(/^Back to the dungeon$/i), null, 2000); await clearNotices();
  if (await tap(page.getByRole('button', { name: /^Menu$/ }).first(), 'Menu')) { await pause(700); await shot('fx-whatnext-loss', 'What should I do next? after a loss'); await dump('menu'); await page.keyboard.press('Escape').catch(() => {}); await tapIf(btn(/^Close$/), null, 800); }
  // F6 the one-screen Remodel, from the Directory.
  await goRoom('Town'); await clearNotices();
  if (await tap(page.getByRole('button', { name: /^Directory/ }).first(), 'Town Directory')) {
    if (await tap(page.getByRole('dialog').getByRole('button', { name: /^Remodel/ }).first(), 'Directory: Remodel')) { await tapIf(btn(/^Go in/), null, 1500); await pause(1500); await clearNotices(); await shot('fx-remodel', 'Remodel on one screen'); await dump('remodel'); }
  }
  // F3b low gold.
  await boot(goldenNow('1h.json', c => ({ ...c, gold: 40, bones: 0 })));
  await clearNotices(); await tapIf(btn(/^Back to the dungeon$/i), null, 2000); await clearNotices();
  await career('low', 'Attributes at low gold: +1 · price · Affordable in N min');
}

// ---------- main ----------
async function main() {
  rmSync(SHOTS, { recursive: true, force: true }); mkdirSync(SHOTS, { recursive: true });
  let srv;
  if (opt('dist')) { srv = await serve(opt('dist')); baseUrl = srv.url; } else baseUrl = opt('url', 'http://127.0.0.1:4173/');
  manifest.url = baseUrl;
  const exe = existsSync('/opt/pw-browsers/chromium') ? undefined : undefined; // chromium.launch() finds the cloud box's browser
  browser = await chromium.launch({ headless: !flag('headed'), ...(exe ? { executablePath: exe } : {}) });
  const vdir = join(OUT, '.video');
  ctx = await browser.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true,
    ...(VIDEO ? { recordVideo: { dir: vdir, size: { width: 390, height: 844 } } } : {}),
  });
  await ctx.addInitScript(() => {
    delete Navigator.prototype.vibrate;
    const s = sessionStorage.getItem('demo-seed');
    if (s !== null) {
      sessionStorage.removeItem('demo-seed');
      localStorage.clear();
      if (s !== '__fresh__') localStorage.setItem('preview:dungeon-architect:v04:company', s);
    }
  });
  page = await ctx.newPage();
  page.on('pageerror', e => { manifest.pageErrors.push(e.message); console.log('  PAGEERROR', e.message); });
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  const scenes = { F: sceneF, A: sceneA, B: sceneB, C: sceneC, D: sceneD, E: sceneE };
  for (const [id, fn] of Object.entries(scenes)) {
    if (ONLY.length && !ONLY.includes(id)) continue;
    try { await fn(); } catch (e) { miss(`scene ${id} aborted`, e); await shot(`${id}-aborted`, `Scene ${id} stopped here`).catch(() => {}); }
  }
  const video = page.video();
  await ctx.close();
  if (VIDEO && video) { const p = await video.path(); renameSync(p, join(OUT, 'tour.webm')); rmSync(vdir, { recursive: true, force: true }); }
  await browser.close();
  srv?.server.close();
  manifest.finishedAt = new Date().toISOString();
  writeFileSync(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log(`\n${manifest.scenes.reduce((n, s) => n + s.shots.length, 0)} shots, ${manifest.misses.length} misses, ${manifest.pageErrors.length} page errors → ${OUT}`);
}
main().catch(e => { console.error(e); process.exit(1); });
