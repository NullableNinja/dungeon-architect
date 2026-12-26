const L = require('./lib.cjs');
const fs = require('fs');
const nav = (p, n) => p.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: new RegExp('^' + n) });
async function t(page, loc, label) { await loc.scrollIntoViewIfNeeded({ timeout: 3000 }).catch(() => {}); await loc.tap({ timeout: 6000 }); page.taps++; page.trail.push(label); await page.waitForTimeout(1200); await L.clean(page, /^(got it|skip tip)$/i); }
const FLOWS = {
  async seat(page) { await t(page, nav(page, 'HQ'), 'HQ tab'); await t(page, page.locator('[data-hq="directors"]'), 'Directors tile'); await t(page, page.getByRole('button', { name: /^Seat / }).first(), 'Seat primary'); },
  async levelall(page) { await t(page, nav(page, 'HQ'), 'HQ tab'); await t(page, page.locator('[data-hq="branches"]'), 'Branch Offices tile'); await t(page, page.getByRole('button', { name: /Level all/ }).last(), 'Level all'); },
  async sell(page) { await t(page, nav(page, 'HQ'), 'HQ tab'); await t(page, page.locator('[data-hq="buyout"]'), 'Buyout tile'); await t(page, page.getByRole('button', { name: /^Sell the company/ }).first(), 'Sell the company'); await L.shot(page, 'flow-sell-confirm'); },
  async briefing(page) { await t(page, nav(page, 'HQ'), 'HQ tab'); await t(page, page.locator('[data-hq="briefing"]'), 'Briefing tile'); },
  async trap(page) {
    await t(page, nav(page, 'Dungeons'), 'Dungeons tab');
    const open = page.locator('[data-remodel-open]');
    if (!await open.isVisible().catch(() => false)) await t(page, page.locator('.v1p-desk-toggle[aria-expanded="false"]'), 'More');
    await t(page, open, 'Remodel');
    await t(page, page.locator('[data-franchise-editor] button').filter({ hasText: /Floor Spikes/ }).first(), 'pick Surprise Floor Spikes');
    await L.shot(page, 'flow-trap-carry');
    const slot = page.locator('[data-remodel-stage] [data-slot][aria-label*="Replace Build Permit with"]').first();
    await t(page, slot, 'tap empty slot');
    await L.shot(page, 'flow-trap-placed');
    await t(page, page.getByRole('button', { name: /^Review/ }).first(), 'Review');
    await L.shot(page, 'flow-trap-review');
    await t(page, page.getByRole('button', { name: /^Confirm/ }).first(), 'Confirm');
  },
};
(async () => {
  const [save, flow] = process.argv.slice(2);
  const { browser, page } = await L.open(save); page.trail = [];
  await L.clean(page);
  try { await FLOWS[flow](page); } catch (e) { page.trail.push('FAIL ' + e.message.split('\n')[0]); await L.shot(page, `flow-${flow}-fail`); }
  console.log(save, flow, page.taps, page.trail.join(' → '));
  await browser.close();
})();
