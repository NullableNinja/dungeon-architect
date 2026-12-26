// v1.0 C8 screenshot audit (docs/43_V1_PLAN.md C8: "one coherent look"). Report-only walker over a frozen build.
//   URL=http://localhost:4880/ SHOTS=/abs/dir node shots.cjs [NEW fresh.json 3h.json 20h.json FIX]
// Every capture writes <SHOTS>/<save>__<screen>.png (viewport) and, when the screen's main scroller scrolls, a
// <save>__<screen>__full.png (viewport stretched to the scroller's height). It runs an in-page checker on each capture
// (dark leftover panels, clipped text, overlapping or covered controls, broken/stand-in art, emoji) and appends one JSON
// line per capture to <SHOTS>/index.jsonl. It asserts nothing.
process.env.URL = process.env.URL || 'http://localhost:4880/';
const fs = require('fs'); const path = require('path');
const V = require('../v022-pw/lib.cjs');
const SHOTS = process.env.SHOTS || path.join(__dirname, 'out', 'shots');
fs.mkdirSync(SHOTS, { recursive: true });
const INDEX = path.join(SHOTS, 'index.jsonl');
const args = process.argv.slice(2);
const SAVES = args.length ? args : ['NEW', 'fresh.json', '3h.json', '20h.json', 'FIX'];
const FIXTURES = ['raid-roll', 'raid-fork', 'raid-battle', 'raid-pick', 'raid-build', 'raid-memo', 'state-outcome', 'state-item-audit', 'state-temps', 'state-buyout', 'state-division',
  'v022-raid-lord', 'v022-raid-lord-outcome', 'v022-visit-morning', 'v022-visit-roll', 'v022-visit-event', 'v022-visit-dusk', 'v022-visit-pick', 'v022-visit-door', 'v022-visit-over', 'v022-visit-filed', 'v022-intel-agents', 'v022-visit-agent-pick'];
const slug = s => String(s).replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 48).toLowerCase();

/** In-page checker. Returns the flags for what is on screen now (the whole document, not only the viewport). */
function check() {
  const W = innerWidth, H = innerHeight;
  const lum = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    if (a < 0.6) return null; const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return { L: 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b), r, g, b, a }; };
  const sel = e => { const parts = []; let n = e; for (let i = 0; n && n.nodeType === 1 && i < 4; i++, n = n.parentElement) {
    let s = n.tagName.toLowerCase(); if (n.id) s += '#' + n.id; const c = [...n.classList].slice(0, 3); if (c.length) s += '.' + c.join('.');
    for (const a of ['data-hq', 'role', 'aria-label', 'data-file-tab']) if (n.getAttribute(a)) { s += `[${a}="${n.getAttribute(a).slice(0, 24)}"]`; break; }
    parts.unshift(s); if (n.id) break; } return parts.join(' > '); };
  const vis = e => { if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const all = [...document.querySelectorAll('body *')];
  const out = { dark: [], clip: [], wide: [], overlap: [], covered: [], img: [], standin: [], emoji: [], grey: [] };
  const bodyBg = lum(getComputedStyle(document.body).backgroundColor);
  // the topmost modal: only its controls are expected to be reachable
  const modals = [...document.querySelectorAll('[role=dialog],[role=alertdialog],[aria-modal=true]')].filter(vis);
  const pops = [...document.querySelectorAll('[role=menu],[role=listbox]')].filter(vis);
  const top = pops[pops.length - 1] || modals[modals.length - 1] || null;
  for (const e of all) {
    if (!vis(e)) continue;
    const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
    // 1. dark panels
    if (r.width >= 100 && r.height >= 60 && !/^(CANVAS|IMG|SVG|VIDEO|PICTURE)$/.test(e.tagName)) {
      let l = lum(cs.backgroundColor); let via = 'background-color';
      if (!l && cs.backgroundImage.includes('gradient')) { const m = cs.backgroundImage.match(/rgba?\([^)]+\)/g) || []; const ls = m.map(lum).filter(Boolean); if (ls.length && ls.every(x => x.L < 0.2)) { l = ls[0]; via = 'gradient'; } }
      if (l && l.L < 0.2) out.dark.push({ sel: sel(e), cls: String(e.className).slice(0, 80), w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top), bg: `rgb(${l.r},${l.g},${l.b})`, L: +l.L.toFixed(3), via, text: (e.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 60) });
    }
    // grey boxes: a mid-grey, unsaturated, empty box
    if (r.width >= 40 && r.height >= 40 && !e.children.length && !(e.textContent || '').trim()) { const l = lum(cs.backgroundColor);
      if (l && Math.max(l.r, l.g, l.b) - Math.min(l.r, l.g, l.b) < 10 && l.L > 0.1 && l.L < 0.6 && cs.backgroundImage === 'none') out.grey.push({ sel: sel(e), w: Math.round(r.width), h: Math.round(r.height), bg: cs.backgroundColor }); }
    // 2. clipped text
    const ownText = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    const text = (e.innerText || '').trim();
    const ox = cs.overflowX, oy = cs.overflowY;
    if (text && (ox === 'hidden' || ox === 'clip' || oy === 'hidden' || oy === 'clip') && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName) && !e.classList.contains('a11y-sr') && !(r.width <= 2 && r.height <= 2)) {
      const hx = (ox === 'hidden' || ox === 'clip') && e.scrollWidth > e.clientWidth + 1;
      const hy = (oy === 'hidden' || oy === 'clip') && e.scrollHeight > e.clientHeight + 1 && cs.webkitLineClamp === 'none';
      const clamp = cs.webkitLineClamp !== 'none' && e.scrollHeight > e.clientHeight + 1;
      if ((hx || hy || clamp) && (ownText || e.children.length < 6)) out.clip.push({ sel: sel(e), x: hx, y: hy, clamp, ellipsis: cs.textOverflow === 'ellipsis', sw: e.scrollWidth, cw: e.clientWidth, sh: e.scrollHeight, ch: e.clientHeight,
        hasTitle: !!(e.closest('[title]') || [...[e.closest('button,a,[role=button]')]].some(c => c && (c.getAttribute('aria-label') || '').includes(text.slice(0, 12)))), text: text.replace(/\s+/g, ' ').slice(0, 70) });
    }
    // past the viewport's width, unless inside a horizontal scroller or a clipped ancestor
    if (r.right > W + 1 && ownText) { let a = e.parentElement, ok = false; while (a && a !== document.body) { const s = getComputedStyle(a); if (/(auto|scroll|hidden|clip)/.test(s.overflowX)) { const ar = a.getBoundingClientRect(); if (ar.right <= W + 1) { ok = true; break; } } a = a.parentElement; }
      if (!ok) out.wide.push({ sel: sel(e), right: Math.round(r.right), text: text.slice(0, 50) }); }
    // 4. art
    if (e.tagName === 'IMG' && e.complete && e.naturalWidth === 0) out.img.push({ sel: sel(e), src: (e.currentSrc || e.src || '').slice(-80), alt: e.alt });
    if (e.tagName === 'IMG' && /placeholder|stand-?in|todo/i.test(e.src)) out.standin.push({ sel: sel(e), src: e.src.slice(-80) });
    if (e.dataset.art && /stand/i.test(e.dataset.art)) out.standin.push({ sel: sel(e), dataArt: e.dataset.art });
    if (ownText) { const m = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').match(/\p{Extended_Pictographic}/gu); if (m) out.emoji.push({ sel: sel(e), chars: [...new Set(m)].join(''), text: text.slice(0, 40) }); }
  }
  // 3. overlaps and covered controls, in the viewport, in the topmost modal when one is open
  const ctl = [...document.querySelectorAll('button, a[href], [role=button], [role=tab], [role=menuitem], input, select, summary, [role=switch], [role=checkbox]')]
    .filter(e => vis(e) && !e.disabled && !e.closest('[inert]') && (!top || top.contains(e)) && getComputedStyle(e).pointerEvents !== 'none')
    .map(e => ({ e, r: e.getBoundingClientRect() })).filter(({ r }) => r.bottom > 0 && r.top < H && r.right > 0 && r.left < W && r.width >= 4 && r.height >= 4);
  for (const { e, r } of ctl) {
    const cx = Math.min(W - 1, Math.max(0, r.left + r.width / 2)), cy = Math.min(H - 1, Math.max(0, r.top + r.height / 2));
    if (r.top + r.height / 2 < 0 || r.top + r.height / 2 >= H) continue;
    const hit = document.elementFromPoint(cx, cy);
    if (hit && !e.contains(hit) && !hit.contains(e)) {
      // a sticky/fixed bar over a scrolled control is a real overlap only if the control is not in a scroller
      out.covered.push({ sel: sel(e), label: (e.getAttribute('aria-label') || e.innerText || '').trim().slice(0, 40), by: sel(hit), at: [Math.round(cx), Math.round(cy)] });
    }
  }
  for (let i = 0; i < ctl.length; i++) for (let j = i + 1; j < ctl.length; j++) {
    const a = ctl[i], b = ctl[j]; if (a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (w > 2 && h > 2 && w * h >= 30) out.overlap.push({ a: sel(a.e), al: (a.e.getAttribute('aria-label') || a.e.innerText || '').trim().slice(0, 30), b: sel(b.e), bl: (b.e.getAttribute('aria-label') || b.e.innerText || '').trim().slice(0, 30), px: Math.round(w * h) });
  }
  for (const k of Object.keys(out)) out[k] = out[k].slice(0, 40);
  out.theme = bodyBg ? +bodyBg.L.toFixed(3) : null;
  out.dialogs = modals.map(d => d.getAttribute('aria-label') || d.className.toString().slice(0, 30));
  out.title = document.querySelector('.v10-room h1')?.textContent ?? null;
  out.crashed = /tripped over its own paperwork/.test(document.body.innerText);
  out.bad = (document.body.innerText.match(/undefined|\bNaN\b|\[object|Infinity/g) || []).slice(0, 3);
  return out;
}

/** The screen's largest vertical scroller, if it scrolls. */
async function scroller(p) {
  return p.evaluate(() => { let best = null, area = 0;
    for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e); if (!/(auto|scroll)/.test(s.overflowY) || e.scrollHeight <= e.clientHeight + 20) continue;
      const r = e.getBoundingClientRect(); if (r.width * r.height > area && r.height > 120) { area = r.width * r.height; best = e; } }
    if (!best) return document.scrollingElement.scrollHeight > innerHeight + 20 ? { extra: document.scrollingElement.scrollHeight - innerHeight } : null;
    return { extra: best.scrollHeight - best.clientHeight }; });
}

let net = [];
async function capture(ctx, screen, { full = true } = {}) {
  const { p, save } = ctx; const id = `${save}__${slug(screen)}`;
  if (ctx.seen.has(id)) return; ctx.seen.add(id);
  await p.waitForTimeout(250);
  const file = `${id}.png`;
  await p.screenshot({ path: path.join(SHOTS, file) }).catch(() => {});
  let flags = await p.evaluate(check).catch(e => ({ error: String(e).slice(0, 120) }));
  let fullFile = null; const sc = full ? await scroller(p).catch(() => null) : null;
  if (sc && sc.extra > 40) {
    const h = Math.min(844 + sc.extra, 6000); await p.setViewportSize({ width: 390, height: h }); await p.waitForTimeout(400);
    fullFile = `${id}__full.png`; await p.screenshot({ path: path.join(SHOTS, fullFile) }).catch(() => {});
    const f2 = await p.evaluate(check).catch(() => null);
    if (f2) for (const k of ['dark', 'clip', 'wide', 'img', 'standin', 'emoji', 'grey']) { const have = new Set(flags[k].map(x => x.sel)); for (const x of f2[k]) if (!have.has(x.sel)) flags[k].push({ ...x, belowFold: true }); }
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(250);
  }
  flags.net = net.splice(0);
  fs.appendFileSync(INDEX, JSON.stringify({ save, screen, file, full: fullFile, ...flags }) + '\n');
  const n = k => (flags[k] || []).length;
  console.log(`${id}: dark ${n('dark')} clip ${n('clip')} wide ${n('wide')} cov ${n('covered')} ovl ${n('overlap')} img ${n('img')} si ${n('standin')} em ${n('emoji')}${flags.net.length ? ' NET ' + flags.net.length : ''}`);
}

async function back(p) {
  for (let i = 0; i < 4; i++) {
    const open = await p.evaluate(() => [...document.querySelectorAll('[role=dialog],[role=alertdialog],[role=menu]')].filter(d => d.checkVisibility()).length);
    if (!open) return;
    const close = p.locator('[role=dialog]:visible, [role=alertdialog]:visible').last().getByRole('button', { name: /^(close|back|done|not now|cancel|×)$/i }).first();
    if (await close.isVisible().catch(() => false)) await close.tap({ timeout: 2000 }).catch(() => p.keyboard.press('Escape')); else await p.keyboard.press('Escape');
    await p.waitForTimeout(250);
  }
}
/** Scroll an element to the middle of its scroller, then tap it only if it is the thing under its centre. */
async function safeTap(p, l) {
  if (!await l.count()) return false;
  const ok = await l.evaluate(e => { e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (e === h || e.contains(h)); }).catch(() => false);
  if (!ok) return false; await p.waitForTimeout(150); await l.tap({ timeout: 3000 }).catch(() => {}); return true;
}
async function tips(p) { await V.skipTips(p); }
async function room(p, name) { await back(p); await tips(p); await V.bar(p, name).tap({ timeout: 4000 }); await p.waitForTimeout(600); await tips(p); }

async function newCtx(b, save) {
  const raw = save === 'NEW' ? null : V.save(save.endsWith('.json') ? save : save + '.json');
  const o = await V.open(b, { save: raw });
  o.p.on('response', r => { if (r.status() >= 400) net.push(`${r.status()} ${r.url().slice(-80)}`); });
  o.p.on('requestfailed', r => net.push(`failed ${r.url().slice(-80)} ${r.failure()?.errorText}`));
  return { ...o, save: save.replace(/\.json$/, '') };
}

/** Tap each visible [role=tab] in scope (a locator), capturing each. */
async function tabs(ctx, scope, prefix) {
  const names = await scope.locator('[role=tab]:visible').evaluateAll(es => es.map(e => e.textContent.trim().slice(0, 30))).catch(() => []);
  for (const [i, t] of names.entries()) {
    await scope.locator('[role=tab]:visible').nth(i).tap({ timeout: 2500 }).catch(() => {}); await ctx.p.waitForTimeout(400);
    await capture(ctx, `${prefix} tab ${t}`);
  }
  return names;
}

async function walkSave(b, save, log) {
  // ---- A: first screen, the rooms, the Dungeons statement and board, the drawers on the board
  let ctx = await newCtx(b, save); ctx.seen = new Set(); const { p } = ctx; const seen = ctx.seen;
  await capture(ctx, 'boot (away sheet or first screen)');
  if (await V.closeAway(p)) await capture(ctx, 'after away');
  const d0 = (await V.state(p)).dialogs; if (d0.length) { await capture(ctx, 'popup ' + d0.join(' ')); }
  await tips(p); await back(p);
  for (const r of ['Town', 'Dungeons', 'Crew', 'HQ']) {
    try { await room(p, r); await capture(ctx, `room ${r}`); } catch (e) { log.push(`room ${r}: ${e.message.split('\n')[0]}`); }
  }
  // Dungeons: a waiting statement first, then the board
  try {
    await room(p, 'Dungeons');
    if (await p.getByText('Quarterly Statement').first().isVisible().catch(() => false)) {
      await capture(ctx, 'statement');
      const pc = p.locator('[class*=petty], [data-petty], [aria-label*="Petty" i]').first();
      if (await pc.isVisible().catch(() => false)) { await pc.tap().catch(() => {}); await p.waitForTimeout(500); await capture(ctx, 'statement petty cash'); await back(p); }
      const det = p.getByRole('button', { name: /^Details/ }).first();
      if (await det.isVisible().catch(() => false)) { await det.tap().catch(() => {}); await p.waitForTimeout(500); await capture(ctx, 'statement details'); await back(p); }
      const gs = p.getByRole('button', { name: /^Get stronger/ }).first();
      if (await gs.isVisible().catch(() => false)) { await gs.tap().catch(() => {}); await p.waitForTimeout(500); await capture(ctx, 'statement get stronger'); await back(p); }
      const bk = p.getByRole('button', { name: /^Back to the dungeon/ }).first();
      if (await bk.isVisible().catch(() => false)) { await bk.tap().catch(() => {}); await p.waitForTimeout(700); await tips(p); await capture(ctx, 'dungeon board'); }
    } else await capture(ctx, 'dungeon board');
    const pairs = [['[data-office-open]', 'office drawer'], ['.df-name', 'all dungeons (portfolio)'], ['[data-break-room-open]', 'break room / staffing board'], ['.df-tr button', 'special projects'], ['[data-remodel-open]', 'remodel']];
    for (const [s, nm] of pairs) {
      const l = p.locator(s).first(); if (!await l.isVisible().catch(() => false)) { log.push(`${nm}: not on screen`); continue; }
      if (await l.isDisabled().catch(() => false)) { log.push(`${nm}: disabled`); continue; }
      await l.tap({ timeout: 2500 }).catch(e => log.push(`${nm}: ${e.message.split('\n')[0]}`)); await p.waitForTimeout(800); await tips(p);
      await capture(ctx, nm);
      if (nm === 'office drawer') await tabs(ctx, p.locator('[role=dialog]:visible').last(), 'office');
      if (nm === 'special projects') await tabs(ctx, p.locator('[role=dialog]:visible').last(), 'projects');
      if (nm === 'break room / staffing board') { await l.tap().catch(() => {}); await p.waitForTimeout(400); }
      await back(p); await room(p, 'Dungeons').catch(() => {});
    }
    // a tile on the board opens its manage drawer
    const tile = p.locator('.df-board [data-tile], .df-board [data-room], .df-board button').first();
    if (await tile.isVisible().catch(() => false)) { await tile.tap({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(600); if ((await V.state(p)).dialogs.length) await capture(ctx, 'board tile manage drawer'); await back(p); }
  } catch (e) { log.push('dungeons: ' + e.message.split('\n')[0]); }
  // Crew: org chart, a monster file and its tabs, the filter sheet, the actions menu
  try {
    await room(p, 'Crew');
    for (const [s, nm] of [['.cr-mode >> nth=0', 'crew filter'], ['.cr-mode >> nth=1', 'crew sort'], ['[data-crew-actions]', 'crew actions menu']]) {
      const l = p.locator(s); if (await l.isVisible().catch(() => false)) { await l.tap().catch(() => {}); await p.waitForTimeout(500); await capture(ctx, nm, { full: false }); await back(p); await room(p, 'Crew'); }
    }
    const org = p.getByRole('button', { name: /org chart/i }).first();
    if (await org.isVisible().catch(() => false)) { await org.tap().catch(() => {}); await p.waitForTimeout(600); await capture(ctx, 'org chart'); await back(p); await room(p, 'Crew'); }
    const t = p.locator('.cr-tile').first();
    if (await t.isVisible().catch(() => false)) {
      await t.tap().catch(() => {}); await p.waitForTimeout(800); await tips(p); await capture(ctx, 'monster file');
      await tabs(ctx, p.locator('body'), 'monster file');
      await back(p);
    } else log.push('crew: no tile');
  } catch (e) { log.push('crew: ' + e.message.split('\n')[0]); }
  await ctx.context.close();

  // ---- B: HQ desk and every department (fresh context, so nothing above leaks in)
  ctx = await newCtx(b, save); ctx.seen = seen; await V.closeAway(ctx.p); await tips(ctx.p);
  try {
    await room(ctx.p, 'HQ');
    const ids = await ctx.p.locator('.v10-hq [data-hq]').evaluateAll(es => es.map(e => e.getAttribute('data-hq')));
    // HQ in-tray / desk items
    const tray = ctx.p.locator('.v10-hq [data-intray] button, .hq-tray button, [aria-label*="In-tray" i] button').first();
    if (await tray.isVisible().catch(() => false)) { await tray.tap().catch(() => {}); await ctx.p.waitForTimeout(600); await capture(ctx, 'hq in-tray item'); await back(ctx.p); }
    for (const id of ids) {
      await room(ctx.p, 'HQ');
      const row = ctx.p.locator(`.v10-hq [data-hq="${id}"]`).first();
      if (!await safeTap(ctx.p, row)) { log.push(`hq ${id}: row not tappable (covered)`); continue; }
      await ctx.p.waitForTimeout(900); await tips(ctx.p);
      const st = await V.state(ctx.p);
      if (st.title === 'Company HQ' && !st.dialogs.length) { log.push(`hq ${id}: locked (stays on HQ)`); continue; }
      await capture(ctx, `hq ${id}`);
      if (id === 'gear') {
        await tabs(ctx, ctx.p.locator('.g6-tabs'), 'gear');
        await ctx.p.locator('.g6-tab').first().tap().catch(() => {}); await ctx.p.waitForTimeout(300);
        const it = ctx.p.locator('.g6-cell').first();
        if (await it.isVisible().catch(() => false)) { await it.tap().catch(() => {}); await ctx.p.waitForTimeout(700); await capture(ctx, 'gear item detail'); await back(ctx.p); } else log.push('gear: no item tile');
      } else if (!['dungeons', 'crew', 'settings', 'handbook'].includes(id)) {
        await tabs(ctx, ctx.p.locator('main, [role=dialog]:visible').last(), `hq ${id}`);
      }
      if (id === 'buyout') { const sp = ctx.p.getByRole('button', { name: /silent partners|investor buyout|open/i }).first(); if (await sp.isVisible().catch(() => false)) { await sp.tap().catch(() => {}); await ctx.p.waitForTimeout(600); await capture(ctx, 'hq buyout opened'); } }
      await back(ctx.p);
    }
    log.push('hq ids: ' + ids.join(','));
  } catch (e) { log.push('hq: ' + e.message.split('\n')[0]); }
  // Company via the header badge
  try { await back(ctx.p); await ctx.p.locator('header button').first().tap(); await ctx.p.waitForTimeout(700); await tips(ctx.p); await capture(ctx, 'company (header badge)'); await tabs(ctx, ctx.p.locator('main'), 'company'); await back(ctx.p); } catch (e) { log.push('company: ' + e.message.split('\n')[0]); }
  await ctx.context.close();

  // ---- C: Town directory and each building; the Menu
  ctx = await newCtx(b, save); ctx.seen = seen; await V.closeAway(ctx.p); await tips(ctx.p);
  try {
    await room(ctx.p, 'Town');
    await ctx.p.locator('.tw-district').first().tap(); await ctx.p.waitForTimeout(500); await capture(ctx, 'town directory');
    const goes = await ctx.p.locator('[data-go]').evaluateAll(es => es.map(e => e.getAttribute('data-go'))); await back(ctx.p);
    for (const id of goes) {
      await room(ctx.p, 'Town'); await ctx.p.locator('.tw-district').first().tap().catch(() => {}); await ctx.p.waitForTimeout(300);
      await ctx.p.locator(`[data-go="${id}"]`).tap({ timeout: 2500 }).catch(e => log.push(`go ${id}: ${e.message.split('\n')[0]}`)); await ctx.p.waitForTimeout(500);
      await capture(ctx, `town street ${id}`, { full: false });
      const go = ctx.p.locator('.tw-ticket').getByRole('button', { name: /^Go (in|down)/ });
      if (await go.isVisible().catch(() => false)) { await go.tap().catch(() => {}); await ctx.p.waitForTimeout(900); await tips(ctx.p); await capture(ctx, `town ${id}`); await tabs(ctx, ctx.p.locator('main, [role=dialog]:visible').last(), `town ${id}`); }
      await back(ctx.p);
    }
  } catch (e) { log.push('town: ' + e.message.split('\n')[0]); }
  try {
    await back(ctx.p); await ctx.p.getByRole('button', { name: 'Menu' }).tap(); await ctx.p.waitForTimeout(300); await capture(ctx, 'menu', { full: false });
    const items = await ctx.p.getByRole('menuitem').evaluateAll(es => es.map(e => e.textContent.trim()));
    await ctx.p.keyboard.press('Escape');
    for (const it of items) {
      if (/clock out/i.test(it)) continue;
      await back(ctx.p); await ctx.p.getByRole('button', { name: 'Menu' }).tap(); await ctx.p.waitForTimeout(250);
      await ctx.p.getByRole('menuitem').filter({ hasText: it.slice(0, 12) }).first().tap({ timeout: 2500 }).catch(() => {}); await ctx.p.waitForTimeout(700);
      const nm = it.split(/(?=[A-Z][a-z]+ [a-z])/)[0].slice(0, 22);
      await capture(ctx, `menu ${nm}`);
      if (/handbook/i.test(it)) {
        const dlg = ctx.p.locator('[role=dialog]:visible').last();
        const entries = await dlg.locator('button, summary').evaluateAll(es => es.map(e => e.textContent.trim().slice(0, 40)).filter(t => t && !/^(close|done|back|×)$/i.test(t)));
        log.push('handbook entries: ' + entries.length + ' ' + entries.slice(0, 50).join(' | '));
        const pick = [...new Set(entries)]; const sample = pick.length <= 14 ? pick : [...pick.slice(0, 6), ...pick.slice(-8)];
        for (const en of sample) {
          const l = dlg.locator('button, summary').filter({ hasText: en }).first();
          if (!await l.isVisible().catch(() => false)) continue;
          await l.tap({ timeout: 2000 }).catch(() => {}); await ctx.p.waitForTimeout(450);
          await capture(ctx, `handbook ${en}`);
          const bk = ctx.p.locator('[role=dialog]:visible').last().getByRole('button', { name: /^(back|contents|all pages|‹)/i }).first();
          if (await bk.isVisible().catch(() => false)) { await bk.tap().catch(() => {}); await ctx.p.waitForTimeout(250); }
        }
      }
      if (/settings/i.test(it)) await tabs(ctx, ctx.p.locator('[role=dialog]:visible').last(), 'settings');
      await back(ctx.p);
    }
  } catch (e) { log.push('menu: ' + e.message.split('\n')[0]); }
  await ctx.context.close();

  // ---- D: Defend -> the raid screen
  ctx = await newCtx(b, save); ctx.seen = seen; await V.closeAway(ctx.p); await tips(ctx.p);
  try { await raid(ctx, 'raid', log); } catch (e) { log.push('raid: ' + e.message.split('\n')[0]); }
  await ctx.context.close();
}

async function raid(ctx, prefix, log, steps = 3) {
  const { p } = ctx;
  await V.bar(p, '(?:defend|resume)').tap({ timeout: 4000 }).catch(e => log.push(`${prefix} defend: ${e.message.split('\n')[0]}`));
  await p.waitForTimeout(1500); await tips(p);
  await capture(ctx, `${prefix} start`);
  const open = p.getByRole('button', { name: /^open the doors$/i });
  if (await open.isVisible().catch(() => false)) { await open.tap().catch(() => {}); await p.waitForTimeout(1500); await tips(p); await capture(ctx, `${prefix} board`); }
  // a few steps: take the first offered choice / roll
  for (let i = 0; i < steps; i++) {
    const b = p.locator('main button:visible, [role=dialog]:visible button').filter({ hasText: /^(roll|continue|next|take|pick|choose|go|fight|file|ok|got it)/i }).first();
    if (!await b.isVisible().catch(() => false)) break;
    const t = (await b.innerText().catch(() => '')).trim().slice(0, 20);
    await b.tap({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(1800); await tips(p);
    await capture(ctx, `${prefix} after ${t} ${i}`);
  }
}

async function walkFixture(b, fx, log) {
  const ctx = await newCtx(b, fx); ctx.seen = new Set(); const { p } = ctx;
  await capture(ctx, 'boot');
  if (await V.closeAway(p)) await capture(ctx, 'after away');
  await tips(p);
  if (/^raid-|raid-lord$/.test(fx)) { await raid(ctx, 'raid', log, 2); }
  else if (/outcome/.test(fx)) { await room(p, 'Dungeons').catch(() => {}); await capture(ctx, 'statement'); const s = p.locator('[class*=star], [data-stars]').first(); if (await s.isVisible().catch(() => false)) { await s.scrollIntoViewIfNeeded().catch(() => {}); await capture(ctx, 'statement stars', { full: false }); } }
  else if (/visit/.test(fx)) {
    await room(p, 'HQ').catch(() => {}); const row = p.locator('.v10-hq [data-hq="site_visit"]').first();
    if (!await safeTap(p, row)) log.push(`${fx} site_visit row not tappable`); await p.waitForTimeout(1200); await tips(p);
    await capture(ctx, 'site visit'); await tabs(ctx, p.locator('main, [role=dialog]:visible').last(), 'site visit');
    const resume = p.getByRole('button', { name: /^(resume|continue|watch|open|start)/i }).first();
    if (await resume.isVisible().catch(() => false)) { await resume.tap().catch(() => {}); await p.waitForTimeout(1500); await capture(ctx, 'site visit opened'); }
  } else if (/buyout|division/.test(fx)) {
    for (const id of ['buyout', 'branches', 'directors', 'company']) { await room(p, 'HQ').catch(() => {}); const row = p.locator(`.v10-hq [data-hq="${id}"]`).first(); if (!await safeTap(p, row)) { log.push(`${fx} hq ${id} not tappable`); continue; } await p.waitForTimeout(900); await tips(p); await capture(ctx, `hq ${id}`); await tabs(ctx, p.locator('main, [role=dialog]:visible').last(), `hq ${id}`); await back(p); }
    await room(p, 'Dungeons').catch(() => {}); await capture(ctx, 'dungeons');
  } else { await room(p, 'Dungeons').catch(() => {}); await capture(ctx, 'dungeons'); await room(p, 'Crew').catch(() => {}); await capture(ctx, 'crew'); }
  await ctx.context.close();
}

(async () => {
  const b = await V.launch();
  for (const s of SAVES) {
    const log = []; const t0 = Date.now();
    try {
      if (s === 'FIX') { for (const fx of (process.env.FIX || FIXTURES.join(',')).split(',')) { try { await walkFixture(b, fx, log); } catch (e) { log.push(`${fx}: ${e.message.split('\n')[0]}`); } } }
      else await walkSave(b, s, log);
    } catch (e) { log.push('fatal: ' + e.message.split('\n')[0]); }
    fs.appendFileSync(path.join(SHOTS, 'walk-log.jsonl'), JSON.stringify({ save: s, secs: Math.round((Date.now() - t0) / 1000), log }) + '\n');
    console.log('LOG', s, JSON.stringify(log).slice(0, 3000));
  }
  await b.close();
})();
