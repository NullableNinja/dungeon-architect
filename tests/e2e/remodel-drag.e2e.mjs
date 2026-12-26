// Drag-and-drop Remodel (Package A prototype 02, change 20261225-claude-remodel-drag-001) on a phone, on a ring and a
// run board of the 8-hour golden save (Remodel open, Dungeon 1 the original ring, Dungeon 2 the Crypt Annex's long run):
// drag a tray component onto a slot, swap two tiles, sell one on the tray, undo; then the same with tap-tap; refused
// drops say why at the slot and change nothing; the draft reviews and confirms. Touch long-press drag on the phone.
// Every visible control in the editor is at least 44 px and every text at least 12 px, mid-carry included.
import { readFileSync } from 'node:fs';
import { runAxe } from './a11y-probe.mjs';
import { SAVE_KEY, dismissAway, dismissTip, expect, readCompany, selectRoom, test } from './session.mjs';

const serious = violations => violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => `${v.id} (${v.nodes}): ${v.sample.join(' | ')}`);

const golden = JSON.parse(readFileSync(new URL('../fixtures/saves/8h.json', import.meta.url), 'utf8'));
golden.company.lastOutcome = null; // start on the floor plan, not on the last raid's statement
const save = JSON.stringify(golden);

/** First-time explainer cards and Spotlight tips, closed as a player would ("Got it", "Skip tip"). */
async function closeExplainers(page, wait = 0) {
  const okay = page.getByRole('button', { name: /^got it$/i });
  if (wait) await okay.first().waitFor({ timeout: wait }).catch(() => {}); // a queued card can open a beat later
  await dismissTip(page);
  for (let i = 0; i < 6 && await okay.first().isVisible().catch(() => false); i++) { await okay.first().tap(); await dismissTip(page); }
}
async function openEditor(page, n) {
  await page.addInitScript(({ key, raw }) => {
    if (sessionStorage.getItem('remodel-e2e')) return;
    sessionStorage.setItem('remodel-e2e', '1');
    localStorage.setItem(key, raw);
  }, { key: SAVE_KEY, raw: save });
  await page.goto('./');
  await dismissAway(page);
  await closeExplainers(page);
  // v0.14 shell: the app opens on the Town; the Dungeons room is on the bar. Its first visit opens an explainer sheet
  // ("Appoint a Supervisor") over the desk, which a player reads and closes.
  await selectRoom(page, 'Dungeons');
  await closeExplainers(page, 3_000);
  const prev = page.getByRole('button', { name: 'Previous dungeon' });
  for (let i = 0; i < 12 && await prev.isEnabled().catch(() => false); i++) await prev.tap();
  for (let i = 1; i < n; i++) await page.getByRole('button', { name: /^Next dungeon/ }).tap();
  await closeExplainers(page);
  // The Remodel chip sits in the Dungeons desk; on a short screen the desk folds behind its "More" toggle.
  const open = page.locator('[data-remodel-open]');
  const fold = page.locator('.v1p-desk-toggle[aria-expanded="false"]');
  if (!await open.isVisible().catch(() => false) && await fold.isVisible().catch(() => false)) await fold.tap();
  await open.tap();
  // S5 (Tommy's playtest): Remodel opens on the read; "Edit by hand" opens the editor this spec drives.
  await page.locator('[data-remodel-edit]').tap();
  const editor = page.locator('[data-franchise-editor]');
  await expect(editor).toBeVisible();
  await expect(editor.locator('[data-remodel-stage] [data-slot]').first()).toBeVisible();
  return editor;
}
const footer = page => page.locator('[data-remodel-footer] b');
const stage = page => page.locator('[data-remodel-stage]');
const centre = async loc => { const b = await loc.boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
/** A slot fully inside the stage (clear of the auto-scroll edges), matching `selector`, not `not`. */
async function visibleSlot(page, selector, not = -1) {
  for (let pass = 0; pass < 2; pass++) {
    const sb = await stage(page).boundingBox();
    const all = [];
    for (const el of await stage(page).locator(`[data-slot]${selector}`).all()) if (Number(await el.getAttribute('data-slot')) !== not) all.push(el);
    for (const el of all) {
      const b = await el.boundingBox();
      if (b && b.y > sb.y + 40 && b.y + b.height < sb.y + sb.height - 40 && b.x > sb.x + 40 && b.x + b.width < sb.x + sb.width - 40) return el;
    }
    // A long board scrolls: bring the first match to the middle of the stage (as a finger would) and look again.
    if (!all.length) return null;
    await all[0].evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' }));
  }
  return null;
}
async function lift(page, loc) {
  const a = await centre(loc);
  await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(a.x + 10, a.y + 4, { steps: 2 });
  await expect(page.locator('[data-franchise-editor].dl-dragging')).toBeVisible();
  await expect.poll(() => stage(page).locator('[data-slot].dl-ok, [data-slot].dl-warn, [data-slot].dl-bad').count()).toBeGreaterThan(5);
}
const glide = async (page, loc) => { const c = await centre(loc); await page.mouse.move(c.x, c.y, { steps: 8 }); };
/** Every visible control in the editor is at least 44 px; every visible text at least 12 px. */
async function checkSizes(page, where) {
  const r = await page.evaluate(() => {
    const root = document.querySelector('[data-franchise-editor]');
    const visible = el => el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
    const small = [...root.querySelectorAll('button, input')].filter(visible).map(b => ({ b, r: b.getBoundingClientRect() }))
      .filter(x => x.r.width < 43.5 || x.r.height < 43.5).map(x => `${x.b.getAttribute('aria-label') ?? x.b.textContent} ${Math.round(x.r.width)}x${Math.round(x.r.height)}`);
    const tiny = [];
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.parentElement;
      if (!n.textContent.trim() || !el || !visible(el) || el.closest('[aria-hidden="true"]') || el.closest('.a11y-sr')) continue;
      const size = parseFloat(getComputedStyle(el).fontSize);
      if (size < 11.9) tiny.push(`${n.textContent.trim().slice(0, 30)} ${size}px`);
    }
    return { small, tiny, width: document.scrollingElement.scrollWidth, inner: window.innerWidth };
  });
  expect(r.small, `${where}: targets under 44 px`).toEqual([]);
  expect(r.tiny, `${where}: text under 12 px`).toEqual([]);
  expect(r.width, `${where}: no sideways scroll`).toBeLessThanOrEqual(r.inner);
}

for (const [n, board] of [[1, 'ring'], [2, 'run']]) {
  test(`Remodel drag and drop on the ${board} board: drag in, swap, refused, sell, undo; then tap-tap; review and confirm`, async ({ app }) => {
    const { page } = app;
    test.setTimeout(6 * 60_000);
    await openEditor(page, n);
    const before = (await readCompany(page)).dungeons.find(d => d.n === n).tiles;
    await checkSizes(page, `${board} idle`);
    expect(serious(await runAxe(page, { include: '[data-franchise-editor]' })), `${board} idle: axe serious/critical`).toEqual([]);
    await expect(footer(page)).toHaveText('No changes yet');

    // 1. A tray component dragged onto a lit slot: the badge says what it does and what it costs.
    await lift(page, page.locator('[data-component="trap:spikes"]'));
    await checkSizes(page, `${board} carrying a component`);
    const buyAt = await visibleSlot(page, '.dl-ok');
    expect(buyAt, 'a legal place for a trap').toBeTruthy();
    await glide(page, buyAt);
    await expect(page.locator('[data-drop-badge="ok"]')).toContainText(/^(Buy|Replace) Surprise Floor Spikes|Replace .+ with Surprise Floor Spikes/);
    await page.mouse.up();
    await expect(footer(page)).toHaveText('1 change');

    // 2. Swap two tiles by dragging one onto the other.
    const room = await visibleSlot(page, '.v5-tile-minion_room');
    const from = Number(await room.getAttribute('data-slot'));
    await lift(page, room);
    await expect(room).toHaveClass(/dl-source/);
    const mate = await visibleSlot(page, '.dl-ok:not(.v5-tile-corridor)', from);
    await glide(page, mate);
    await expect(page.locator('[data-drop-badge="ok"]')).toContainText(/^Swap with/);
    await page.mouse.up();
    await expect(footer(page)).toHaveText('2 changes');

    // 3. A refused place: red, with the reason at the slot; dropping there changes nothing.
    const anyTile = await visibleSlot(page, ':not(.v5-tile-corridor):not(.v5-tile-start)');
    await lift(page, anyTile);
    const bad = await visibleSlot(page, '.dl-bad', Number(await anyTile.getAttribute('data-slot')));
    if (bad) {
      await glide(page, bad);
      await expect(page.locator('[data-drop-badge="bad"]')).toContainText(/Not allowed here/);
      await page.mouse.up();
      await expect(footer(page)).toHaveText('2 changes');
      await expect(page.locator('[data-drop-badge="bad"]')).toBeVisible(); // the reason stays at the slot a moment
    } else { await page.keyboard.press('Escape'); await page.mouse.up(); }

    // 4. Sell: drag a tile onto the tray, which turns into the sell zone with the Remodel rate.
    const sold = await visibleSlot(page, '.v5-tile-trap');
    const soldAt = Number(await sold.getAttribute('data-slot'));
    await lift(page, sold);
    const tray = page.locator('[data-drop-tray]');
    await expect(tray).toHaveAttribute('aria-label', 'Sell zone');
    await glide(page, tray);
    await expect(tray).toHaveClass(/dl-hot/);
    await expect(tray).toContainText(/Drop here to sell/);
    await page.mouse.up();
    await expect(footer(page)).toHaveText('3 changes');
    await expect(stage(page).locator(`[data-slot="${soldAt}"]`)).toHaveClass(/v5-tile-corridor/);

    // 5. Undo brings it back; Redo sells it again; Undo once more.
    await page.getByRole('button', { name: 'Undo', exact: true }).tap();
    await expect(footer(page)).toHaveText('2 changes');
    await expect(stage(page).locator(`[data-slot="${soldAt}"]`)).toHaveClass(/v5-tile-trap/);
    await page.getByRole('button', { name: 'Redo', exact: true }).tap();
    await expect(footer(page)).toHaveText('3 changes');
    await page.getByRole('button', { name: 'Undo', exact: true }).tap();
    await expect(footer(page)).toHaveText('2 changes');

    // 6. The same with tap-tap: a tray item, then a lit slot.
    const jet = page.locator('[data-component="trap:fire_jet"]');
    await jet.tap();
    await expect(jet).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => stage(page).locator('[data-slot].dl-ok, [data-slot].dl-warn').count()).toBeGreaterThan(0);
    await checkSizes(page, `${board} tap-carrying`);
    expect(serious(await runAxe(page, { include: '[data-franchise-editor]' })), `${board} tap-carrying: axe serious/critical`).toEqual([]);
    await (await visibleSlot(page, '.dl-ok, .dl-warn')).tap();
    await expect(footer(page)).toHaveText('3 changes');
    // a tile, then another tile: a swap
    const t1 = await visibleSlot(page, '.v5-tile-minion_room');
    await t1.tap(); // Q1 item 4: a tap selects and shows the tile's card; Move lifts it
    await expect(page.locator('[data-drop-tray] .v8-selected-panel')).toBeVisible();
    await page.locator('[data-move-selected]').tap();
    await expect(t1).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => stage(page).locator('[data-slot].dl-ok').count()).toBeGreaterThan(0);
    await (await visibleSlot(page, '.dl-ok:not(.v5-tile-corridor)', Number(await t1.getAttribute('data-slot')))).tap();
    await expect(footer(page)).toHaveText('4 changes');
    // a tile, then Remove on its card
    const t2 = await visibleSlot(page, '.v5-tile-trap');
    const t2At = Number(await t2.getAttribute('data-slot'));
    await t2.tap();
    await expect(page.locator('[data-drop-tray] .v8-selected-panel')).toBeVisible();
    await page.locator('[data-drop-tray]').getByRole('button', { name: /^Remove/ }).tap();
    await expect(footer(page)).toHaveText('5 changes');
    await expect(stage(page).locator(`[data-slot="${t2At}"]`)).toHaveClass(/v5-tile-corridor/);
    await page.getByRole('button', { name: 'Undo', exact: true }).tap();
    await expect(footer(page)).toHaveText('4 changes');
    // a refused tap says why and keeps it in hand; tapping it again puts it down
    const t3 = await visibleSlot(page, ':not(.v5-tile-corridor):not(.v5-tile-start)');
    await t3.tap();
    await page.locator('[data-move-selected]').tap();
    await expect.poll(() => stage(page).locator('[data-slot].dl-ok, [data-slot].dl-bad').count()).toBeGreaterThan(0);
    const refuse = await visibleSlot(page, '.dl-bad', Number(await t3.getAttribute('data-slot')));
    if (refuse) { await refuse.tap(); await expect(page.locator('[data-drop-badge="bad"]')).toBeVisible(); await expect(footer(page)).toHaveText('4 changes'); }
    await t3.tap();
    await expect(page.locator('[data-remodel-hint]')).not.toContainText('Carrying');

    // 7. Review and confirm: the floor plan changes for real.
    await page.locator('[data-remodel-review-btn]').tap();
    await page.locator('[data-remodel-confirm]').tap();
    await expect(page.locator('[data-remodel-done]')).toContainText('Remodel approved');
    await expect(footer(page)).toHaveText('No changes yet');
    const after = (await readCompany(page)).dungeons.find(d => d.n === n).tiles;
    expect(JSON.stringify(after)).not.toBe(JSON.stringify(before));
  });
}

test('Remodel: a touch long-press lifts a tile and drops it, with the ghost above the finger', async ({ app }, info) => {
  const { page } = app;
  test.skip(info.project.name !== 'phone', 'the touch path runs once');
  await openEditor(page, 1);
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: Math.round(x), y: Math.round(y) }] });
  const room = await visibleSlot(page, '.v5-tile-minion_room');
  const a = await centre(room);
  await touch('touchStart', a.x, a.y);
  await page.waitForTimeout(400); // the 220 ms long press
  await expect(page.locator('[data-franchise-editor].dl-dragging')).toBeVisible();
  await expect.poll(() => stage(page).locator('[data-slot].dl-ok').count()).toBeGreaterThan(0);
  const target = await visibleSlot(page, '.dl-ok:not(.v5-tile-corridor)', Number(await room.getAttribute('data-slot')));
  const c = await centre(target);
  for (let k = 1; k <= 8; k++) { await touch('touchMove', a.x + (c.x - a.x) * k / 8, a.y + (c.y + 56 - a.y) * k / 8); await page.waitForTimeout(30); }
  await expect(page.locator('[data-drop-badge="ok"]')).toContainText(/^Swap with/);
  await touch('touchEnd', c.x, c.y + 56);
  await expect(footer(page)).toHaveText('1 change');
  // A finger that moves before the long press pans the board, never drags. Dispatched inside the page, so the move lands
  // well within the 220 ms (CDP round trips on a loaded machine can take longer than that).
  await page.evaluate(() => {
    const el = document.querySelector('[data-remodel-stage] [data-slot].v5-tile-minion_room');
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const ev = (type, dy) => new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 41, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y + dy });
    el.dispatchEvent(ev('pointerdown', 0)); el.dispatchEvent(ev('pointermove', -30)); el.dispatchEvent(ev('pointermove', -60));
  });
  await page.waitForTimeout(500);
  await expect(page.locator('[data-franchise-editor].dl-carrying')).toHaveCount(0);
  await page.evaluate(() => window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 41, pointerType: 'touch' })));
  // Two fingers pinch the plan bigger (committed on release: the plan is re-drawn at the new size, tap boxes kept).
  const width = () => page.locator('[data-remodel-stage] .v8-plan').evaluate(e => e.getBoundingClientRect().width);
  const w0 = await width();
  const s = await stage(page).boundingBox(), cx = s.x + s.width / 2, cy = s.y + s.height / 2;
  const two = (type, d) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: Math.round(cx - d), y: Math.round(cy), id: 1 }, { x: Math.round(cx + d), y: Math.round(cy), id: 2 }] });
  await two('touchStart', 40);
  for (let d = 50; d <= 120; d += 10) await two('touchMove', d);
  await two('touchEnd', 120);
  await expect.poll(width).toBeGreaterThan(w0 * 1.3);
  await expect(page.getByRole('button', { name: 'Fit all' })).toBeVisible();
  await page.getByRole('button', { name: 'Fit all' }).tap();
  await expect.poll(width).toBeLessThan(w0 * 1.01);
  await expect(footer(page)).toHaveText('1 change');
});
