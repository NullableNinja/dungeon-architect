import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const playwrightRequire = createRequire(new URL('../e2e/package.json', import.meta.url));
const { chromium } = playwrightRequire('playwright');
const root = fileURLToPath(new URL('../../', import.meta.url));
export const SAVE_KEY = 'dungeon-architect:v04:company';
export const GO = '.k-gobar-go';
export const BASE = process.env.QA_URL || 'http://127.0.0.1:4179/';
const TOWN = '.k-gobar-town';
const VIEWPORTS = [{ width: 390, height: 844 }, { width: 360, height: 640 }];
const SAVES = ['fresh', '1h', '8h', '20h', 'v022-40h'];

const ACTIONS = {
  roll: '.v5-roll:not([disabled])',
  fork: '[aria-label="Choose a corridor"] button:not([disabled])',
  pick: '.v5-sheet button:not([disabled])',
  memo: '.v5-memo button:not([disabled])',
  battle: '.v4-battle-controls .s2-skip',
};

export async function openCompany(browser, viewport, save) {
  const context = await browser.newContext({ viewport, isMobile: true, hasTouch: true, reducedMotion: 'reduce', serviceWorkers: 'block' });
  const speed = Number(process.env.QA_SPEED);
  if ([1, 2, 4].includes(speed)) {
    await context.addInitScript(value => {
      localStorage.setItem('dungeon-architect:v04:settings', JSON.stringify({ speed: value }));
    }, speed);
  }
  if (save !== 'fresh') {
    const data = await readFile(join(root, 'tests/fixtures/saves', save + '.json'), 'utf8');
    await context.addInitScript(({ k, value }) => localStorage.setItem(k, value), { k: SAVE_KEY, value: data });
  }
  const page = await context.newPage();
  page.setDefaultTimeout(18_000);
  return { context, page };
}

/** Flush the game's normal save scheduler and capture only durable progress and visible navigation. */
export async function state(page) {
  return page.evaluate(({ key, go }) => {
    window.dispatchEvent(new Event('pagehide'));
    const save = JSON.parse(localStorage.getItem(key) || 'null')?.company;
    const raid = save?.raid;
    const button = document.querySelector(go);
    const activeSheets = [...document.querySelectorAll('[role="dialog"][aria-modal="true"], [role="alertdialog"]')]
      .filter(node => node.getClientRects().length && !node.closest('[inert], [aria-hidden="true"]'));
    return {
      id: button?.dataset.go,
      disabled: button?.getAttribute('aria-disabled') === 'true' || button?.disabled === true,
      task: button?.querySelector('small')?.textContent,
      town: !!document.querySelector('.tw-card'),
      room: document.querySelector('.v10-room')?.dataset.room,
      sheets: activeSheets.map(node => node.getAttribute('aria-label') || node.querySelector('h1,h2,h3')?.textContent || node.className),
      gold: save?.gold,
      rank: save?.rank,
      owned: save?.monsters?.length,
      wins: save?.counters?.raidsWon,
      losses: save?.counters?.raidsLost,
      deepest: Math.max(0, ...(save?.dungeons ?? []).filter(d => d.cleared).map(d => d.n)),
      raid: raid ? [raid.stage, raid.turn, raid.pos, raid.log.length] : null,
      result: save?.lastOutcome?.won,
      actions: [save?.stats?.hires, save?.stats?.upgrades, save?.stats?.merges, save?.stats?.chestsOpened, save?.stats?.collects],
    };
  }, { key: SAVE_KEY, go: GO });
}

export async function tapIfReady(locator) {
  const first = locator.first();
  if (!await first.count()) return false;
  try {
    const point = await first.evaluate(node => {
      if (node.disabled || node.getAttribute('aria-disabled') === 'true') return null;
      if (!node.getClientRects().length || getComputedStyle(node).visibility !== 'visible') return null;
      const center = () => {
        const box = node.getBoundingClientRect();
        const x = (Math.min(box.right, innerWidth) + Math.max(box.left, 0)) / 2;
        const y = (Math.min(box.bottom, innerHeight) + Math.max(box.top, 0)) / 2;
        const front = document.elementFromPoint(x, y);
        return front && node.contains(front) ? { x, y } : null;
      };
      const hit = center();
      if (hit) return hit;
      node.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
      return center();
    });
    if (!point) return false;
    await first.page().touchscreen.tap(point.x, point.y);
    return true;
  } catch (error) {
    if (error.name !== 'TimeoutError') throw error;
    return false;
  }
}

async function acknowledge(page) {
  const dialog = page.getByRole('dialog').or(page.getByRole('alertdialog'));
  // Read and dismiss existing receipts and help, leaving choices with real gameplay consequences to playTask.
  const buttons = dialog.getByRole('button', {
    name: /^(open the doors|bring it on|close|continue|done|file (?:it|these)|got it|not now|skip tip|back to work|back to the dungeon)[. !›]*$/i,
  });
  for (const button of await buttons.all()) if (await tapIfReady(button)) return true;
  return tapIfReady(page.getByRole('button', { name: /^(back to the dungeon|skip tip)$/i }));
}

async function playTask(page, before) {
  if (await tapIfReady(page.locator('.ix-premise [data-intro="defend"]'))) return true;
  if (await acknowledge(page)) return true;
  if (!before.raid) return false;
  if (await tapIfReady(page.getByRole('button', { name: /^(keep the (?:roll|\d+)|use this roll|keep \d+)\b/i }))) return true;
  if (before.raid[0] === 'build') {
    const sheet = page.getByRole('dialog', { name: /^build site/i });
    if (await tapIfReady(sheet.getByRole('button', { name: /^sign off on this job$/i }))) return true;
    return tapIfReady(sheet.getByRole('radio'));
  }
  const selector = ACTIONS[before.raid[0]];
  return selector ? tapIfReady(page.locator(selector)) : false;
}

export async function visibleProblems(page) {
  return page.evaluate(() => {
    const describe = node => ({
      label: (node.getAttribute('aria-label') || node.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 120),
      element: node.classList.length ? `${node.localName}.${node.classList[0]}` : node.localName,
    });
    const onScreen = node => {
      const r = node.getBoundingClientRect();
      if (!(r.width && r.height && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight)) return false;
      if (node.closest('[hidden], [inert], [aria-hidden="true"], .ds-sr, .a11y-sr')) return false;
      const x = Math.max(0, Math.min(innerWidth - 1, (Math.max(r.left, 0) + Math.min(r.right, innerWidth)) / 2));
      const y = Math.max(0, Math.min(innerHeight - 1, (Math.max(r.top, 0) + Math.min(r.bottom, innerHeight)) / 2));
      const hit = document.elementFromPoint(x, y);
      return !!hit && (node.contains(hit) || hit.contains(node));
    };
    const found = [];
    for (const button of document.querySelectorAll('button, [role="button"]')) {
      if (button.matches(':disabled, [aria-disabled="true"]') || !onScreen(button)) continue;
      const { width, height } = button.getBoundingClientRect();
      if (width < 43.99 || height < 43.99) found.push({
        kind: 'small-target', ...describe(button), detail: `${Math.round(width)}×${Math.round(height)} px`,
      });
    }
    for (const node of document.querySelectorAll('button, h1, h2, h3, p, label, b, small, span')) {
      if (node.scrollWidth <= node.clientWidth + 1 || node.children.length || !node.textContent?.trim()) continue;
      if (getComputedStyle(node).display === 'inline' || !onScreen(node)) continue;
      found.push({ kind: 'overflow', ...describe(node), detail: `${node.scrollWidth} px needed in ${node.clientWidth} px` });
    }
    return found;
  });
}

async function newScreen(page, old) {
  const now = await state(page);
  return now.room !== old.room || now.town !== old.town || String(now.sheets) !== String(old.sheets);
}

async function visitTown(page, findings, counters) {
  let current = await state(page);
  if (!current.town && !await tapIfReady(page.locator(TOWN))) {
    await findings({ kind: 'town-unreachable', element: TOWN, label: current.room ?? 'Raid', detail: 'The Town button is unavailable.' });
    return;
  }
  const cards = page.locator('.tw-card[data-hub]:not(.is-locked)');
  try { await cards.first().waitFor({ state: 'visible', timeout: 3000 }); }
  catch { await findings({ kind: 'town-unreachable', element: TOWN, label: current.room ?? 'Raid', detail: 'One tap did not bring up the building cards.' }); return; }
  const ids = await cards.evaluateAll(nodes => nodes.map(node => node.dataset.hub));
  for (const id of ids) {
    if (!(await state(page)).town) break;
    current = await state(page);
    const card = page.locator(`[data-hub="${id}"] .tw-card-body`);
    let opened = false;
    let tapped = 0;
    for (let attempt = 1; attempt <= 2 && !opened; attempt++) {
      if (!await tapIfReady(card)) break;
      tapped++;
      try {
        await page.waitForFunction(({ was }) => {
          const liveRoom = document.querySelector('.v10-room')?.dataset.room;
          const liveSheets = document.querySelectorAll('[role="dialog"][aria-modal="true"], [role="alertdialog"]').length;
          return liveRoom !== was.room || !document.querySelector('.tw-card') || liveSheets > was.sheets.length;
        }, { was: current }, { timeout: 1100 });
      } catch { /* a stationary card gets a second tap */ }
      opened = await newScreen(page, current);
    }
    if (opened) counters.visits++;
    else await findings({
      kind: tapped === 2 ? 'building-depth' : 'building-obstructed',
      label: id,
      element: '.tw-card-body',
      detail: `The unlocked card did not open. Actual taps dispatched: ${tapped}.`,
    });
    for (const problem of await visibleProblems(page)) await findings(problem);
    if (opened && !(await state(page)).town && !await tapIfReady(page.locator(TOWN))) {
      const back = page.locator('.k-gobar-back:not([aria-disabled="true"])');
      if (!await tapIfReady(back)) await findings({ kind: 'no-app-back', label: id, element: '.k-gobar', detail: 'No tappable Town or Back control on the room reached from the card.' });
    }
  }
}

function progress(snapshot) {
  return JSON.stringify(snapshot);
}

const dest = process.env.QA_OUTPUT || join(root, 'docs/qa/codex/receipts');
const fingerprint = issue => [issue.kind, issue.element, issue.kind === 'small-target' || issue.kind === 'overflow' ? '' : issue.label].join('/');

async function run(browser, viewport, save, limit, issues) {
  const { context, page } = await openCompany(browser, viewport, save);
  const runId = `${save}-${viewport.width}x${viewport.height}`;
  const counters = { id: runId, go: 0, visits: 0, raidSteps: 0 };
  const errors = [];
  page.on('pageerror', error => errors.push(error.stack || error.message));

  const record = async issue => {
    const key = fingerprint(issue);
    let entry = issues.get(key);
    if (entry) {
      entry.runs[runId] ??= counters.go;
      return;
    }
    const screenshot = `${issue.kind}-${String(issues.size + 1).padStart(2, '0')}.png`;
    entry = { ...issue, screenshot, first: runId, tap: counters.go, runs: { [runId]: counters.go } };
    issues.set(key, entry);
    try { await page.screenshot({ path: join(dest, screenshot), animations: 'disabled', timeout: 8500 }); }
    catch { entry.screenshot = null; }
    console.log(`${runId} GO ${counters.go}: ${issue.kind} ${issue.label} ${issue.detail}`);
  };

  const scan = async snapshot => {
    for (const error of errors.splice(0)) await record({ kind: 'page-error', element: 'pageerror', label: error.split('\n')[0], detail: error });
    if (snapshot.sheets.length > 1) await record({ kind: 'stacked-modal', element: '[aria-modal]', label: snapshot.sheets.join(' / '), detail: 'Multiple active modal dialogs.' });
    for (const issue of await visibleProblems(page)) await record(issue);
  };

  try {
    await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 35_000 });
    await page.locator('.v4-app').waitFor({ state: 'visible', timeout: 35_000 });
    let repeat = 0;
    let stalled = 0;
    let stepsWithoutGo = 0;

    while (counters.go < limit) {
      const before = await state(page);
      await scan(before);

      if (before.id === 'in-raid' || before.sheets.length || !before.id) {
        if (++stepsWithoutGo > 150) {
          await record({ kind: 'task-loop', element: GO, label: before.id ?? before.room ?? 'Game',
            detail: '150 normal follow-up steps elapsed without returning to an actionable GO.' });
          break;
        }
        if (await playTask(page, before)) {
          counters.raidSteps += before.raid ? 1 : 0;
          stalled = 0;
          continue;
        }
        if (before.id === 'in-raid' || !before.id) {
          await page.waitForTimeout(120);
          if (++stalled < 12) continue;
          await record({ kind: before.raid ? 'raid-stalled' : 'go-absent', element: before.raid ? '.v5-raid' : GO,
            label: before.raid?.[0] ?? before.room ?? 'Game', detail: 'No ready task control after waiting for the screen to settle.' });
          if (!await tapIfReady(page.locator(TOWN))) break;
          stalled = 0;
          continue;
        }
      }
      stalled = 0;

      const go = page.locator(GO);
      if (before.disabled) {
        await record({ kind: 'go-disabled', element: GO, label: before.id, detail: before.task });
        const box = await go.boundingBox();
        if (!box) break;
        await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      } else if (!await tapIfReady(go)) {
        const settled = await state(page);
        // A lazy raid or overlay may have appeared between the last read and the hit test.
        if (progress(settled) !== progress(before)) continue;
        await record({ kind: 'go-obstructed', element: GO, label: before.id, detail: 'The normal touch tap could not reach GO.' });
        break;
      }

      counters.go++;
      stepsWithoutGo = 0;
      await page.evaluate(() => new Promise(resolve => {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
        setTimeout(resolve, 300);
      }));
      const after = await state(page);
      if (progress(after) === progress(before)) repeat++;
      else repeat = 0;
      if (repeat === 3) {
        await record({ kind: 'go-no-progress', element: GO, label: before.id, detail: `${before.task}: no saved state, task, sheet or room change after three taps.` });
        // Try the ordinary Town route once. Repeated stationary taps are still counted and reported.
        await tapIfReady(page.locator(TOWN));
      }
      const regressions = ['rank', 'wins', 'deepest'].filter(metric => Number(after[metric]) < Number(before[metric]));
      if (regressions.length && after.losses === before.losses) await record({
        kind: 'progress-regressed', element: GO, label: before.id, detail: regressions.map(m => `${m}: ${before[m]} → ${after[m]}`).join(', '),
      });
      if (after.gold < before.gold && after.losses === before.losses && !before.raid && !after.raid) await record({
        kind: 'gold-debit', element: GO, label: before.id, detail: `${before.gold} → ${after.gold}; check the displayed price for ${before.task}.`,
      });
      if (counters.go % 10 === 0) {
        await visitTown(page, record, counters);
        console.log(`${runId}: GO ${counters.go}/${limit}, ${counters.visits} building visits so far`);
      }
    }
  } catch (error) {
    await record({ kind: 'runner-blocked', element: 'playthrough', label: error.name, detail: error.message });
  } finally {
    await context.close();
  }
  console.log(`${runId}: ${counters.go} GO taps, ${counters.visits} visits, ${counters.raidSteps} raid steps`);
  return counters;
}

async function main() {
  await mkdir(dest, { recursive: true });
  const limit = Number(process.env.QA_GO_TAPS ?? 300);
  const saves = process.env.QA_SAVES?.split(',') ?? SAVES;
  const viewports = VIEWPORTS.filter(v => !process.env.QA_WIDTH || v.width === Number(process.env.QA_WIDTH));
  if (!Number.isInteger(limit) || limit < 1 || !viewports.length || saves.some(save => !SAVES.includes(save))) {
    throw new Error('Use a positive QA_GO_TAPS, a known QA_SAVES list, and QA_WIDTH=390 or QA_WIDTH=360.');
  }
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH });
  const runs = viewports.flatMap(viewport => saves.map(save => [viewport, save]));
  const issues = new Map();
  const completed = [];
  try {
    // One context per save/viewport. Each context has its own save and real touch input.
    const concurrency = Math.min(runs.length, 2);
    const workers = Array.from({ length: concurrency }, async () => {
      for (let next = runs.shift(); next; next = runs.shift()) {
        const [viewport, save] = next;
        completed.push(await run(browser, viewport, save, limit, issues));
      }
    });
    await Promise.all(workers);
  } finally {
    await browser.close();
  }
  await writeFile(join(dest, 'findings.json'), JSON.stringify({ limit, completed, issues: [...issues.values()] }, null, 2) + '\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
