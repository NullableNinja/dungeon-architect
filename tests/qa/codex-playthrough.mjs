import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const playwrightRequire = createRequire(new URL('../e2e/package.json', import.meta.url));
const { chromium } = playwrightRequire('playwright');
const root = fileURLToPath(new URL('../../', import.meta.url));
export const SAVE_KEY = 'dungeon-architect:v04:company';
export const GO = '.k-gobar-go';
export const BASE = process.env.QA_URL || 'http://127.0.0.1:4179/';
const TOWN = '.k-gobar-town';
const DIALOGS = '[role="dialog"][aria-modal="true"], [role="alertdialog"]';
const ACKNOWLEDGE = /^(next|get to work|keep going|open the doors|bring it on|close|continue|done|file (?:it|these)|got it|not now|skip tip|back to work|back to the dungeon)[. !›]*$/i;
const KEEP_ROLL = /^(keep the (?:roll|\d+)|use this roll|keep \d+)\b/i;
const READY_MS = 8_000;
const BROWSER_STEP_MS = 20_000;
const VIEWPORTS = [{ width: 390, height: 844 }, { width: 360, height: 640 }];
const SAVES = ['fresh', '1h', '8h', '20h', 'v022-40h'];

const ACTIONS = {
  roll: '.v5-roll:not([disabled])',
  fork: '[aria-label="Choose a corridor"] button:not([disabled]), button[aria-label^="Send them this way"]:not([disabled])', // Q3: raidCalm puts the fork on the board
  pick: '.v5-sheet button:not([disabled])',
  memo: '.v5-memo button:not([disabled])',
  battle: '.v10-fight-btn, .v4-battle-controls .s2-skip',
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

/** Bound renderer calls that do not themselves have a Playwright timeout. */
async function browserStep(label, operation) {
  let timer;
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} exceeded ${BROWSER_STEP_MS / 1000}s.`)), BROWSER_STEP_MS);
  });
  try { return await Promise.race([operation, deadline]); }
  finally { clearTimeout(timer); }
}

async function snapshot(page, durable) {
  return browserStep(durable ? 'Save snapshot' : 'Navigation snapshot', page.evaluate(({ key, go, dialogs, durable }) => {
    const button = document.querySelector(go);
    const activeSheets = [...document.querySelectorAll(dialogs)]
      .filter(node => node.getClientRects().length && !node.closest('[inert], [aria-hidden="true"]'));
    const navigation = {
      id: button?.dataset.go,
      disabled: button?.getAttribute('aria-disabled') === 'true' || button?.disabled === true,
      task: button?.querySelector('small')?.textContent,
      town: !!document.querySelector('.tw-card'),
      room: document.querySelector('.v10-room')?.dataset.room,
      sheets: activeSheets.map(node => node.getAttribute('aria-label') || node.querySelector('h1,h2,h3')?.textContent || node.className),
    };
    if (!durable) return navigation;
    window.dispatchEvent(new Event('pagehide'));
    const save = JSON.parse(localStorage.getItem(key) || 'null')?.company;
    const raid = save?.raid;
    return {
      ...navigation,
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
  }, { key: SAVE_KEY, go: GO, dialogs: DIALOGS, durable }));
}

/** Flush the normal save scheduler at actual gameplay transitions. */
export async function state(page) { return snapshot(page, true); }

export async function tapIfReady(locator, { allowDisabled = false } = {}) {
  try {
    const point = await browserStep('Control hit test', locator.evaluateAll((nodes, allowDisabled) => {
      for (const node of nodes) {
        if (!allowDisabled && (node.disabled || node.getAttribute('aria-disabled') === 'true')) continue;
        if (!node.getClientRects().length || node.closest('[inert], [aria-hidden="true"]') || getComputedStyle(node).visibility !== 'visible') continue;
        const center = () => {
          const box = node.getBoundingClientRect();
          const left = Math.max(box.left, 0), right = Math.min(box.right, innerWidth);
          const top = Math.max(box.top, 0), bottom = Math.min(box.bottom, innerHeight);
          if (right <= left || bottom <= top) return null;
          const x = (left + right) / 2, y = (top + bottom) / 2;
          const front = document.elementFromPoint(x, y);
          return front && node.contains(front) ? { x, y } : null;
        };
        const hit = center();
        if (hit) return hit;
        node.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
        const scrolled = center();
        if (scrolled) return scrolled;
      }
      return null;
    }, allowDisabled));
    if (!point) return false;
    await browserStep('Touch input', locator.page().touchscreen.tap(point.x, point.y));
    return true;
  } catch (error) {
    if (error.name !== 'TimeoutError') throw error;
    return false;
  }
}

async function acknowledge(page) {
  const dialog = page.getByRole('dialog').or(page.getByRole('alertdialog'));
  // Read and dismiss existing receipts and help, leaving choices with real gameplay consequences to playTask.
  if (await tapIfReady(dialog.getByRole('button', { name: ACKNOWLEDGE }))) return true;
  return tapIfReady(page.getByRole('button', { name: /^(back to the dungeon|skip tip)$/i }));
}

async function playTask(page, before) {
  if (await tapIfReady(page.locator('.ix-premise [data-intro="defend"]'))) return true;
  if (await acknowledge(page)) return true;
  if (!before.raid) return false;
  if (await tapIfReady(page.getByRole('button', { name: KEEP_ROLL }))) return true;
  if (before.raid[0] === 'build') {
    const sheet = page.getByRole('dialog', { name: /^build site/i });
    if (await tapIfReady(sheet.getByRole('button', { name: /^sign off on this job$/i }))) return true;
    return tapIfReady(sheet.getByRole('radio'));
  }
  if (before.raid[0] === 'battle' && await tapIfReady(page.locator('.v10-fight-btn'))) return true;
  const selector = ACTIONS[before.raid[0]];
  return selector ? tapIfReady(page.locator(selector)) : false;
}

export async function visibleProblems(page) {
  return browserStep('Visible layout audit', page.evaluate(() => {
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
  }));
}

async function waitForControl(page, before, timeout, { navigation = false } = {}) {
  try {
    await page.waitForFunction(({ before, dialogs, go, selector, acknowledge, keep, navigation }) => {
      const sheets = [...document.querySelectorAll(dialogs)]
        .filter(node => node.getClientRects().length && !node.closest('[inert], [aria-hidden="true"]'))
        .map(node => node.getAttribute('aria-label') || node.querySelector('h1,h2,h3')?.textContent || node.className);
      const button = document.querySelector(go);
      if (document.querySelector('.v10-room')?.dataset.room !== before.room ||
          !!document.querySelector('.tw-card') !== before.town || String(sheets) !== String(before.sheets)) return true;
      if (navigation) return false;
      if (button?.dataset.go !== before.id) return true;
      const ready = node => {
        if (node.disabled || node.getAttribute('aria-disabled') === 'true' || node.closest('[inert], [aria-hidden="true"]')) return false;
        const box = node.getBoundingClientRect();
        const l = Math.max(box.left, 0), r = Math.min(box.right, innerWidth);
        const t = Math.max(box.top, 0), b = Math.min(box.bottom, innerHeight);
        return r > l && b > t && node.contains(document.elementFromPoint((l + r) / 2, (t + b) / 2));
      };
      if (selector && [...document.querySelectorAll(selector)].some(ready)) return true;
      const ack = new RegExp(acknowledge, 'i'), keepRoll = new RegExp(keep, 'i');
      return [...document.querySelectorAll('button')].some(node => {
        const name = (node.getAttribute('aria-label') || node.textContent).trim();
        return (keepRoll.test(name) || (ack.test(name) && (node.closest('[role="dialog"], [role="alertdialog"]') || /^(back to the dungeon|skip tip)$/i.test(name)))) && ready(node);
      });
    }, {
      before, dialogs: DIALOGS, go: GO, navigation,
      selector: ['.ix-premise [data-intro="defend"]', ACTIONS[before.raid?.[0]],
        before.raid?.[0] === 'build' ? '.v61-build [role="radio"], .v61-build button' : null,
        before.id && before.id !== 'in-raid' && !before.sheets.length ? GO : null].filter(Boolean).join(', '),
      acknowledge: ACKNOWLEDGE.source, keep: KEEP_ROLL.source,
    }, { timeout, polling: 150 });
    return true;
  } catch (error) {
    if (error.name !== 'TimeoutError') throw error;
    return false;
  }
}

async function visitTown(page, findings, counters, checkpoint) {
  const cards = page.locator('.tw-card[data-hub]:not(.is-locked)');
  const atTown = async () => {
    try { await cards.first().waitFor({ state: 'visible', timeout: READY_MS }); return true; }
    catch (error) { if (error.name !== 'TimeoutError') throw error; return false; }
  };
  let current = await snapshot(page, false);
  if (current.sheets.length && await acknowledge(page)) current = await snapshot(page, false);
  if (!current.town && !await tapIfReady(page.locator(TOWN))) {
    await findings({ kind: 'town-unreachable', element: TOWN, label: current.room ?? 'Raid', detail: 'The Town button is unavailable.' });
    return;
  }
  if (!await atTown()) {
    await findings({ kind: 'town-unreachable', element: TOWN, label: current.room ?? 'Raid', detail: 'One tap did not bring up the building cards.' });
    return;
  }
  const ids = await browserStep('Town card inventory', cards.evaluateAll(nodes => nodes.map(node => node.dataset.hub)));
  counters.townExpected += ids.length;
  for (const id of ids) {
    current = await snapshot(page, false);
    if (!current.town) return;
    counters.townAttempted++;
    const card = page.locator(`[data-hub="${id}"] .tw-card-body`);
    let opened = false;
    let tapped = 0;
    for (let attempt = 1; attempt <= 2 && !opened; attempt++) {
      if (!await tapIfReady(card)) break;
      tapped++;
      counters.townTaps++;
      opened = await waitForControl(page, current, READY_MS, { navigation: true });
    }
    if (opened) counters.visits++;
    else await findings({
      kind: tapped === 2 ? 'building-depth' : 'building-obstructed',
      label: id,
      element: '.tw-card-body',
      detail: `The unlocked card did not open. Actual taps dispatched: ${tapped}.`,
    });
    for (const problem of await visibleProblems(page)) await findings(problem);
    if (opened) {
      const after = await snapshot(page, false);
      const back = page.locator('.k-gobar-back:not([aria-disabled="true"])');
      const returned = after.town ? String(after.sheets) === String(current.sheets) ||
        await tapIfReady(page.locator('.tw-feature').getByRole('button', { name: 'Back to Town' })) || await acknowledge(page)
        : await tapIfReady(page.locator(TOWN)) || await tapIfReady(back);
      if (!returned || !await atTown()) {
        await findings({ kind: 'no-app-back', label: id, element: '.k-gobar', detail: 'Could not return to the building cards after opening this one.' });
        return;
      }
    }
    await checkpoint();
  }
  counters.townSweeps++;
}

function progress(snapshot) {
  return JSON.stringify(snapshot);
}

const dest = process.env.QA_OUTPUT || join(root, 'docs/qa/codex/receipts');
const fingerprint = issue => [issue.kind, issue.element, issue.kind === 'small-target' || issue.kind === 'overflow' ? '' : issue.label].join('/');

async function run(browser, viewport, save, limit, counters, issues, checkpoint) {
  const { context, page } = await openCompany(browser, viewport, save);
  const runId = counters.id;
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
  };

  try {
    counters.status = 'running';
    counters.phase = 'opening';
    await checkpoint();
    await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 35_000 });
    await page.locator('.v4-app').waitFor({ state: 'visible', timeout: 35_000 });
    let repeat = 0;
    let waitingAt = null;
    let layout = '';
    let stepsWithoutGo = 0;
    const recovery = new Set();
    const waitToAct = async before => {
      waitingAt ??= performance.now();
      const left = Math.floor(READY_MS - (performance.now() - waitingAt));
      if (left <= 0) return false;
      counters.phase = 'waiting-for-control';
      await checkpoint();
      if (!await waitForControl(page, before, left)) return false;
      // A candidate may have become covered between its hit test and the next touch.
      await delay(75);
      return true;
    };

    while (counters.go < limit) {
      const before = await state(page);
      await scan(before);
      const signature = JSON.stringify([counters.go, before.id, before.disabled, before.task, before.room, before.sheets, before.raid]);
      if (signature !== layout) {
        layout = signature;
        for (const issue of await visibleProblems(page)) await record(issue);
      }

      if (before.id === 'in-raid' || before.sheets.length || !before.id) {
        if (stepsWithoutGo >= 150) {
          await record({ kind: 'task-loop', element: GO, label: before.id ?? before.room ?? 'Game',
            detail: '150 normal follow-up steps elapsed without returning to an actionable GO.' });
          counters.stop = 'task-loop';
          break;
        }
        if (await playTask(page, before)) {
          stepsWithoutGo++;
          counters.raidSteps += before.raid ? 1 : 0;
          waitingAt = null;
          counters.phase = 'following-task';
          await checkpoint();
          continue;
        }
        if (await waitToAct(before)) continue;
        const kind = before.raid ? 'raid-stalled' : before.sheets.length ? 'sheet-blocked' : 'go-absent';
        const label = before.sheets.at(-1) ?? before.raid?.[0] ?? before.room ?? 'Game';
        await record({ kind, element: before.raid ? '.v5-raid' : GO, label,
          detail: `No ready follow-up control within ${READY_MS / 1000}s.` });
        const key = JSON.stringify([kind, label, before.raid]);
        if (!recovery.has(key) && await tapIfReady(page.locator(TOWN))) {
          recovery.add(key);
          waitingAt = null;
          continue;
        }
        counters.stop = kind;
        break;
      }

      const go = page.locator(GO);
      if (before.disabled) await record({ kind: 'go-disabled', element: GO, label: before.id, detail: before.task });
      if (!await tapIfReady(go, { allowDisabled: before.disabled })) {
        const settled = await state(page);
        // A lazy raid or overlay may have appeared between the last read and the hit test.
        if (progress(settled) !== progress(before)) { waitingAt = null; continue; }
        if (await waitToAct(before)) continue;
        await record({ kind: 'go-obstructed', element: GO, label: before.id, detail: 'The normal touch tap could not reach GO.' });
        counters.stop = 'go-obstructed';
        break;
      }

      counters.go++;
      counters.phase = 'go-tapped';
      stepsWithoutGo = 0;
      waitingAt = null;
      await checkpoint();
      await browserStep('GO render transition', page.evaluate(() => new Promise(resolve => {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
        setTimeout(resolve, 300);
      })));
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
        counters.phase = 'town-sweep';
        await checkpoint();
        await visitTown(page, record, counters, checkpoint);
        await checkpoint();
        console.log(`${runId}: GO ${counters.go}/${limit}, ${counters.visits} building visits so far`);
      }
    }
  } catch (error) {
    counters.stop = 'runner-blocked';
    await record({ kind: 'runner-blocked', element: 'playthrough', label: error.name, detail: error.message });
  } finally {
    counters.phase = 'closed';
    counters.status = counters.go === limit && counters.townSweeps === Math.floor(limit / 10) && !counters.stop ? 'complete' : 'partial';
    await checkpoint();
    await browserStep('Close test context', context.close());
  }
  console.log(`${runId}: ${counters.go} GO taps, ${counters.visits} visits, ${counters.raidSteps} raid steps`);
}

async function main() {
  await mkdir(dest, { recursive: true });
  const limit = Number(process.env.QA_GO_TAPS ?? 300);
  const saves = process.env.QA_SAVES?.split(',') ?? SAVES;
  const viewports = VIEWPORTS.filter(v => !process.env.QA_WIDTH || v.width === Number(process.env.QA_WIDTH));
  if (!Number.isInteger(limit) || limit < 1 || !viewports.length || saves.some(save => !SAVES.includes(save))) {
    throw new Error('Use a positive QA_GO_TAPS, a known QA_SAVES list, and QA_WIDTH=390 or QA_WIDTH=360.');
  }
  const runs = viewports.flatMap(viewport => saves.map(save => [viewport, save]));
  const issues = new Map();
  const coverage = runs.map(([viewport, save]) => ({
    id: `${save}-${viewport.width}x${viewport.height}`, go: 0, visits: 0, raidSteps: 0,
    townSweeps: 0, townExpected: 0, townAttempted: 0, townTaps: 0, status: 'queued',
  }));
  const output = join(dest, 'findings.json'), temporary = `${output}.tmp`;
  const checkpoint = async () => {
    const completed = coverage.filter(row => row.phase === 'closed');
    await writeFile(temporary, JSON.stringify({ limit, completed, coverage, issues: [...issues.values()] }, null, 2) + '\n');
    await rename(temporary, output);
  };
  await checkpoint();
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH });
  try {
    for (const [index, [viewport, save]] of runs.entries()) {
      await run(browser, viewport, save, limit, coverage[index], issues, checkpoint);
    }
  } finally {
    await browser.close();
  }
  if (coverage.some(row => row.status !== 'complete')) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
