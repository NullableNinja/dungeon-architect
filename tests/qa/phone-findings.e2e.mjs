import { readFile } from 'node:fs/promises';
import { test, expect } from '../e2e/node_modules/@playwright/test/index.mjs';

const SAVE_KEY = 'dungeon-architect:v04:company';

async function openSave(page, name) {
  if (name) {
    const fixture = await readFile(new URL(`../fixtures/saves/${name}.json`, import.meta.url), 'utf8');
    await page.addInitScript(({ key, value }) => localStorage.setItem(key, value), { key: SAVE_KEY, value: fixture });
  }
  await page.goto('./', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.v4-app')).toBeVisible();
}

async function openFirstRaid(page) {
  await openSave(page);
  await page.locator('.ix-premise [data-intro="defend"]').tap();
  await expect(page.locator('.v5-raid')).toBeVisible();
}

async function expectTouchTarget(target) {
  await expect(target).toBeVisible();
  const bounds = await target.boundingBox();
  expect(bounds).not.toBeNull();
  expect(Math.min(bounds.width, bounds.height)).toBeGreaterThanOrEqual(44);
}

test('the preview hub pill has a 44 px touch target', async ({ page }) => {
  await openSave(page, '20h');
  const button = page.locator('.pv-fab');
  await expect(button).toBeVisible();
  test.fail();
  await expectTouchTarget(button);
});

test('the raid wallet button has a 44 px touch target', async ({ page }) => {
  await openFirstRaid(page);
  const button = page.locator('.s2-amt[data-currency="gold"]');
  await expect(button).toBeVisible();
  test.fail();
  await expectTouchTarget(button);
});

test('the first raiding party name fits in its header', async ({ page }) => {
  await openFirstRaid(page);
  const name = page.locator('.s2-title > b');
  await expect(name).toHaveText('The One-Man Committee');
  test.fail();
  expect(await name.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
});

test('the quoted gold remains visible inside the GO button', async ({ page }) => {
  await openSave(page, '20h');
  const label = page.locator('.k-gobar-go > small');
  await expect(label).toBeVisible();
  // Exercise the exact caption from the 20 h receipt without replaying a time-sensitive GO ranking.
  const fits = await label.evaluate((node, recordedCaption) => {
    const original = node.textContent;
    node.textContent = recordedCaption;
    try {
      return node.scrollWidth <= node.clientWidth;
    } finally {
      node.textContent = original;
    }
  }, 'Train 2 levels: all five to Lv 60 · 334.4K gold');
  test.fail();
  expect(fits).toBe(true);
});
