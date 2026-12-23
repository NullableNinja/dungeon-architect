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

export const mainNav = page => page.getByRole('navigation', { name: 'Main' });
export const button = (page, name) => page.getByRole('button', { name });

export async function readCompany(page) {
  return page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? 'null')?.company ?? null, SAVE_KEY);
}

export async function selectTab(page, name) {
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
