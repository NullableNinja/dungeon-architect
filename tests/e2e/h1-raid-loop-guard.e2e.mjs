// H1 (20261227-claude-h1-044, the lead): a release gate for the class of bug that shipped in v0.36.2. During raids a
// remounting surface (the Champion intro, s2-044…047) and GO's overlay mirror (h1-038) flipped the GO bar and
// html[data-gobar-slim] ~78 times a second; main's padding transition kept restarting, so the raid's Roll dice sat under
// the GO bar at 360×740 and the raid could not be played. The rest of the suite stayed green, so this measures it:
// during a raid, at 360×740 and 390×844, the bar and the slim flag flip fewer than 5 times a second, and Roll dice
// sits above the bar whenever it shows.
import { readFileSync } from 'node:fs';
import { SAVE_KEY, dismissAway, expect, goButton, selectRoom, test } from './session.mjs';

/**
 * The fresh fixture one win short of clearing Dungeon 1: its next raid is the Champion raid (D1's last party), where the
 * v0.36.2 loop began. Starting there, the drive meets it within a few taps instead of three whole raids.
 */
const championSave = (() => {
  const save = JSON.parse(readFileSync(new URL('../fixtures/saves/fresh.json', import.meta.url), 'utf8'));
  save.company.dungeons[0].raidsWon = 4; // D1 holds 5 parties (partiesToClear(1)); the 5th is the Champion
  return JSON.stringify(save);
})();

const SETTINGS = JSON.stringify({ sound: false, haptics: false, speed: 4, autopilot: 'off' });
const VIEWPORTS = [{ width: 360, height: 740 }, { width: 390, height: 844 }];
const WINDOW_MS = 1000;
const MAX_PER_SECOND = 5;

/** One step of play (S2's s2-modal-stack driver): the open dialog's own button first, then the raid's controls, then GO. */
async function step(page) {
  const tryTap = async loc => { if (await loc.first().isVisible().catch(() => false)) { await loc.first().tap({ timeout: 1500 }).catch(() => {}); return true; } return false; };
  if (await page.locator('[data-accept-review]').isVisible().catch(() => false)) {
    await tryTap(page.locator('[data-perk]')); await tryTap(page.locator('[data-accept-review]:not([disabled])')); return 'review';
  }
  for (const [name, loc] of [
    ['doors', page.getByRole('button', { name: /^open the doors$/i })],
    ['champion', page.locator('[data-champion-go]')],
    ['ack', page.getByRole('button', { name: /^(got it|skip tip|skip|ok|close|next|continue|bring it on|get to work|back to work)$/i })],
    ['corridor', page.locator('.ux2-bigcall-option')],
    ['keep', page.locator('button').filter({ hasText: /^\s*Keep \d/ })],
    ['path', page.locator('.v5-raid [data-fork-option], .v5-raid .v5-fork button')],
    ['roll', page.locator('.v5-roll:not([disabled])')],
    // Q3's C1 runner's raid controls (tests/qa/codex-playthrough.mjs): a card pick, a memo, the battle.
    ['pick', page.locator('.v5-sheet button:not([disabled])')],
    ['memo', page.locator('.v5-memo button:not([disabled])')],
    ['battle', page.locator('.v10-fight-btn, .v4-battle-controls .s2-skip')],
  ]) if (await tryTap(loc)) return name;
  const go = goButton(page);
  if (!await go.isVisible().catch(() => false) || (await go.getAttribute('aria-disabled')) === 'true') return 'wait';
  // GO's task can be anything outside a raid (in the preview build, a Tavern hero hire or a building level). This guard
  // is about raids, so outside one it goes where GO is Defend: the Dungeons page (session.mjs `tapDefend`).
  const id = await go.getAttribute('data-go') ?? '';
  if (!/^(defend|resume-raid|in-raid)/.test(id) && !await page.locator('.v5-raid').isVisible().catch(() => false)) {
    await selectRoom(page, 'Dungeons').catch(() => {});
    if (!/^(defend|resume-raid)/.test(await go.getAttribute('data-go') ?? '')) return 'dungeons';
  }
  await go.tap({ timeout: 1500 }).catch(() => {});
  return 'go';
}

/**
 * Flips of the GO bar over `ms`: real changes of html[data-gobar-slim], of GO's task (`data-go`) and of the bar's class.
 * A genuine change (a raid ending, GO moving on) is a handful; the v0.36.2 loop was ~150 in 2 s. Counted as value
 * changes, not mutation records, so a re-render that writes the same value does not count, and one that rewrites it does.
 */
const barFlips = (page, ms) => page.evaluate(async ms => {
  let n = 0;
  const slim = () => document.documentElement.dataset.gobarSlim ?? '';
  const goId = () => document.querySelector('nav.k-gobar .k-gobar-go')?.getAttribute('data-go') ?? '';
  const cls = () => document.querySelector('nav.k-gobar')?.className ?? '';
  let last = [slim(), goId(), cls()];
  const check = () => { const now = [slim(), goId(), cls()]; for (let k = 0; k < 3; k++) if (now[k] !== last[k]) n += 1; last = now; };
  // A removal and re-add inside one task is invisible to a value check, so slim attribute records count as flips too.
  const html = new MutationObserver(list => { n += list.length; last[0] = slim(); });
  html.observe(document.documentElement, { attributes: true, attributeFilter: ['data-gobar-slim'] });
  const bar = new MutationObserver(check);
  const nav = document.querySelector('nav.k-gobar');
  if (nav) bar.observe(nav, { subtree: true, attributes: true, attributeFilter: ['data-go', 'class'] });
  await new Promise(r => setTimeout(r, ms));
  html.disconnect(); bar.disconnect();
  return n;
}, ms);

/** Roll dice's box against the GO bar's top: Roll must sit wholly above the bar. */
const rollAboveBar = page => page.evaluate(() => {
  const roll = document.querySelector('.v5-roll'), bar = document.querySelector('nav.k-gobar');
  if (!roll || !bar) return null;
  const r = roll.getBoundingClientRect(), g = bar.getBoundingClientRect();
  if (r.width === 0 || r.height === 0) return null;
  return { rollBottom: Math.round(r.bottom), barTop: Math.round(g.top) };
});

for (const vp of VIEWPORTS) {
  test(`raids at ${vp.width}×${vp.height}: the GO bar and its slim flag stay still, and Roll dice sits above the bar`, async ({ app: { page } }, info) => {
    test.skip(info.project.name !== 'phone', 'sets its own viewports; once is enough');
    test.setTimeout(180_000);
    await page.setViewportSize(vp);
    await page.addInitScript(([k, v, s]) => { if (sessionStorage.getItem('__h1loop')) return; sessionStorage.setItem('__h1loop', '1'); localStorage.clear(); localStorage.setItem(k, v); localStorage.setItem('dungeon-architect:v04:settings', s); }, [SAVE_KEY, championSave, SETTINGS]);
    await page.goto('./');
    await expect(goButton(page)).toBeVisible();
    await dismissAway(page);
    // Play into the Champion raid and through it, sampling every raid moment, until it has been met and sampled a few times.
    let samples = 0, rolls = 0, worst = 0, champion = false, afterChampion = 0;
    for (let i = 0; i < 60 && afterChampion < 6; i++) {
      if (await page.locator('[data-champion-intro]').isVisible().catch(() => false)) champion = true;
      if (champion && await page.locator('.v5-raid').isVisible().catch(() => false)) afterChampion += 1;
      const did = await step(page);
      if (await page.locator('.v5-raid').isVisible().catch(() => false)) {
        const n = await barFlips(page, WINDOW_MS);
        worst = Math.max(worst, n);
        samples += 1;
        expect(n, `step ${i} (${did}): GO bar and slim flips in ${WINDOW_MS} ms during a raid`).toBeLessThan(MAX_PER_SECOND * WINDOW_MS / 1000);
        const box = await rollAboveBar(page);
        if (box) { rolls += 1; expect(box.rollBottom, `step ${i}: Roll dice (bottom ${box.rollBottom}) above the GO bar (top ${box.barTop})`).toBeLessThanOrEqual(box.barTop); }
      } else await page.waitForTimeout(did === 'go' ? 1200 : 250);
    }
    info.annotations.push({ type: 'raid samples', description: `${samples} windows, ${rolls} Roll checks, worst ${worst} flips / ${WINDOW_MS} ms, Champion raid met: ${champion}` });
    // The drive must meet the Champion raid and see Roll dice, or it proves nothing.
    expect(champion, 'met the Champion intro (the v0.36.2 trigger)').toBe(true);
    expect(samples, 'raid windows sampled').toBeGreaterThanOrEqual(3);
    expect(rolls, 'Roll dice checks').toBeGreaterThanOrEqual(1);
  });
}
