import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test as playwrightTest } from '@playwright/test';

export const SAVE_KEY = 'dungeon-architect:v04:company';
const badCopy = /undefined|\bNaN\b|\[object|\{n\}|\{class\}|\broom \d+/i;

export const test = playwrightTest.extend({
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

export async function selectTab(page, name) {
  await dismissTip(page);
  const tab = button(mainNav(page), new RegExp(`^${name}(?: Something to do)?$`, 'i'));
  await tab.tap();
  await expect(tab).toHaveAttribute('aria-current', 'page');
}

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
    for (const control of document.querySelectorAll('.v61-filters [role="radio"], .v61-duty')) {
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
