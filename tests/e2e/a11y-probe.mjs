// v1.0 W5 (docs/47_ACCESSIBILITY.md) accessibility probe, C9. A manual probe like perf-probe.mjs (no .e2e. in the
// name); the gate that runs with the phone smoke is a11y.e2e.mjs, which shares the in-page helpers below.
//
//   npm run build && npx vite preview --port 47392 --strictPort        (repository root, one terminal)
//   cd tests/e2e && node a11y-probe.mjs http://localhost:47392/          (another terminal)
//
// Env: PW_CHROMIUM=/path/to/chrome, SAVES=fresh,3h,20h (golden saves), ZOOM=2 (root font 200%), VW/VH (390×844),
// SHOTS=/dir (a screenshot per room), FONT=readable / SIZE=large (the Settings text options). Prints, per save and room:
// text under 12 px, axe violations by impact (WCAG 2.2 A/AA rules), horizontal overflow and clipped text.
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from '@playwright/test';

const require = createRequire(import.meta.url);
export const AXE_SOURCE = readFileSync(require.resolve('axe-core/axe.min.js', { paths: [new URL('../..', import.meta.url).pathname] }), 'utf8');
export const SAVE_KEY = 'dungeon-architect:v04:company';
export const SETTINGS_KEY = 'dungeon-architect:v04:settings';
export const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

/** In-page: every rendered text run under 12 px (whole document, not only the viewport). */
export const tinyText = () => {
  const out = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  while (walker.nextNode()) {
    const t = walker.currentNode;
    const text = t.textContent.trim();
    if (!text) continue;
    const el = t.parentElement;
    if (!el || seen.has(el)) continue;
    seen.add(el);
    if (el.closest('[aria-hidden="true"], [hidden], script, style, noscript')) continue;
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    if (r.width <= 0 || r.height <= 0 || s.visibility === 'hidden' || +s.opacity <= 0.05 || el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) === false) continue;
    const px = parseFloat(s.fontSize);
    if (px < 12 - 0.01) out.push({ px: Math.round(px * 100) / 100, text: text.slice(0, 40), cls: (el.className?.baseVal ?? el.className ?? '').toString().slice(0, 60) });
  }
  return out;
};

/**
 * In-page: text whose colour fails WCAG 1.4.3 against the nearest solid background colour behind it (axe marks text
 * over background images "incomplete"; this reads the colour layers and skips text over an image or gradient).
 */
export const lowContrast = () => {
  const parse = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] === undefined ? 1 : p[3] }; };
  const lum = ({ r, g, b }) => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const blend = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
  const hex = c => '#' + [c.r, c.g, c.b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  const out = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  while (walker.nextNode()) {
    const t = walker.currentNode; const el = t.parentElement;
    if (!t.textContent.trim() || !el || seen.has(el) || el.closest('[aria-hidden="true"], [inert], .a11y-sr')) continue; seen.add(el);
    const s = getComputedStyle(el); const r = el.getBoundingClientRect();
    if (r.width <= 0 || s.visibility === 'hidden' || el.checkVisibility?.({ opacityProperty: true }) === false) continue;
    if (el.closest('button:disabled, [aria-disabled="true"]')) continue; // WCAG 1.4.3 exempts inactive controls
    let layers = [], image = false, opacity = 1;
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e); opacity *= +cs.opacity;
      if (cs.backgroundImage && cs.backgroundImage !== 'none') { image = true; break; }
      const c = parse(cs.backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= 0.99) break; }
    }
    if (image) continue;
    let bg = { r: 255, g: 255, b: 255, a: 1 }; for (const l of layers.reverse()) bg = blend(l, bg);
    const fg0 = parse(s.color); if (!fg0) continue; const fg = blend({ ...fg0, a: fg0.a * opacity }, bg);
    const L1 = lum(fg), L2 = lum(bg); const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const px = parseFloat(s.fontSize), bold = +s.fontWeight >= 700; const need = px >= 24 || (bold && px >= 18.66) ? 3 : 4.5;
    if (ratio < need - 0.01) out.push({ ratio: Math.round(ratio * 100) / 100, fg: hex(fg), bg: hex(bg), px, text: t.textContent.trim().slice(0, 30), cls: String(el.className?.baseVal ?? el.className ?? '').slice(0, 50) });
  }
  return out;
};

/** In-page: horizontal overflow of the document, and text boxes clipped by an ancestor (200% zoom). */
export const layoutCheck = () => {
  const width = innerWidth, scrollWidth = document.scrollingElement.scrollWidth;
  const clipped = [];
  for (const el of document.querySelectorAll('button, h1, h2, h3, p, small, b, span, label, a')) {
    if (el.children.length > 3 || !el.textContent.trim() || el.closest('[aria-hidden="true"], .a11y-sr')) continue;
    const s = getComputedStyle(el);
    if (s.visibility === 'hidden' || s.display === 'none') continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 0) continue;
    // text wider than its own box with the overflow hidden (an ellipsis or a cut-off word)
    if ((s.overflow === 'hidden' || s.overflowX === 'hidden' || s.textOverflow === 'ellipsis') && el.scrollWidth > el.clientWidth + 2) clipped.push(el.textContent.trim().slice(0, 40));
    else if (r.right > width + 1 && !el.closest('[data-scroll-x], .v4-tabs, [role="tablist"]')) clipped.push(`off-screen: ${el.textContent.trim().slice(0, 40)}`);
  }
  return { width, scrollWidth, clipped: [...new Set(clipped)].slice(0, 20), clippedCount: new Set(clipped).size };
};

/** Run axe in the page (the source is injected once per page). Returns violations grouped by impact. */
export async function runAxe(page, { include, exclude } = {}) {
  // Evaluated as a page expression (DevTools protocol), so the game's CSP (script-src 'self') does not block it.
  if (!await page.evaluate(() => !!window.axe)) await page.evaluate(`${AXE_SOURCE}
;0`);
  return page.evaluate(async ({ tags, include, exclude }) => {
    const ctx = include ? { include: [include], exclude: exclude ? [exclude] : [] } : exclude ? { exclude: [exclude] } : document;
    const r = await window.axe.run(ctx, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] });
    return r.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, sample: v.nodes.slice(0, window.__axeAll ? 99 : 3).map(n => `${n.target.join(' ')} :: ${(n.failureSummary || '').split('\n').slice(1, 2).join('')}`.slice(0, 220)) }));
  }, { tags: AXE_TAGS, include, exclude });
}

export async function seed(context, raw, settings) {
  await context.addInitScript(([k, v, sk, s]) => {
    if (sessionStorage.getItem('__seeded')) return;
    sessionStorage.setItem('__seeded', '1');
    localStorage.clear();
    if (v) localStorage.setItem(k, v);
    localStorage.setItem(sk, JSON.stringify(s));
  }, [SAVE_KEY, raw, SETTINGS_KEY, settings]);
}

/** Close whatever opens on load (away sheet, tips, explainers, memos) the way a player would. */
export async function settle(page) {
  for (let i = 0; i < 8; i++) {
    let did = false;
    const away = page.getByRole('dialog', { name: 'While you were away' });
    if (await away.isVisible().catch(() => false)) {
      const collect = away.getByRole('button', { name: /^collect all$/i });
      if (await collect.isEnabled().catch(() => false)) await collect.click().catch(() => {});
      await page.waitForTimeout(400);
      if (await away.isVisible().catch(() => false)) await away.getByRole('button', { name: 'Close' }).click().catch(() => {});
      did = true;
    }
    for (const name of [/^skip tip$/i, /^got it$/i, /^file these$/i, /^back to work$/i, /^back to the dungeon$/i]) {
      const b = page.getByRole('button', { name }).first();
      if (await b.isVisible().catch(() => false)) { await b.click().catch(() => {}); did = true; await page.waitForTimeout(200); }
    }
    if (!did) break;
  }
}

export async function goRoom(page, room) {
  const nav = page.getByRole('navigation', { name: 'Main' });
  if (['Dungeons', 'Crew', 'Hire', 'HQ'].includes(room)) await nav.getByRole('button', { name: new RegExp(`^${room}(?:, .+)?$`, 'i') }).click();
  else { await goRoom(page, 'HQ'); await page.locator(`.v10-hq [data-hq="${room.toLowerCase()}"]`).click(); }
  await page.waitForTimeout(500);
  await settle(page);
}

async function main() {
  const BASE = process.argv[2] ?? 'http://localhost:4173/';
  const SAVES = (process.env.SAVES ?? 'fresh,3h,20h').split(',');
  const zoom = Number(process.env.ZOOM ?? 1);
  const vw = Number(process.env.VW ?? 390), vh = Number(process.env.VH ?? 844);
  const shots = process.env.SHOTS;
  if (shots) mkdirSync(shots, { recursive: true });
  const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
  const total = { tiny: 0, serious: 0, critical: 0, overflow: 0, clipped: 0 };
  for (const save of SAVES) {
    const raw = save === 'none' ? null : readFileSync(new URL(`../fixtures/saves/${save}.json`, import.meta.url), 'utf8');
    const context = await browser.newContext({ viewport: { width: vw, height: vh }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: 'reduce' });
    await seed(context, raw, { sound: false, haptics: false, speed: 1, autopilot: 'off', ...(process.env.FONT ? { font: process.env.FONT } : {}), ...(process.env.SIZE ? { textSize: process.env.SIZE } : {}) });
    const zoomTo = async page => { if (zoom === 1) return; const cdp = await page.context().newCDPSession(page); await cdp.send('Page.enable'); await cdp.send('Page.setFontSizes', { fontSizes: { standard: 16 * zoom, fixed: 13 * zoom } }); };
    const page = await context.newPage();
    await zoomTo(page);
    if (process.env.AXEALL) await page.addInitScript(() => { window.__axeAll = true; });
    await page.goto(BASE);
    await page.waitForSelector('nav[aria-label="Main"], .v6-raid-mode', { timeout: 30_000 });
    await page.waitForTimeout(800);
    await settle(page);
    const rooms = save.startsWith('raid-') ? ['Raid'] : ['Dungeons', 'Crew', 'Gear', 'Hire', 'HQ', 'Company'];
    for (const room of rooms) {
      if (room !== 'Raid') await goRoom(page, room);
      else {
        const doors = page.getByRole('button', { name: /^open the doors$/i });
        await page.waitForTimeout(600);
        if (await doors.isVisible().catch(() => false)) {
          const intro = await runAxe(page);
          report(save, 'Incident Report', await page.evaluate(tinyText), intro, await page.evaluate(layoutCheck), total);
          if (shots) await page.screenshot({ path: `${shots}/${save}-incident.png` });
          await doors.click();
          await page.waitForTimeout(600);
          await settle(page);
        }
      }
      const tiny = await page.evaluate(tinyText);
      const contrast = await page.evaluate(lowContrast);
      if (contrast.length) { total.contrast = (total.contrast ?? 0) + contrast.length; console.log(`   contrast ${save}/${room}: ${contrast.length}`); if (process.env.VERBOSE) for (const c of contrast.slice(0, 30)) console.log(`   low ${c.ratio} ${c.fg} on ${c.bg} ${c.px}px "${c.text}" .${c.cls}`); }
      const axe = await runAxe(page);
      const lay = await page.evaluate(layoutCheck);
      report(save, room, tiny, axe, lay, total);
      if (shots) await page.screenshot({ path: `${shots}/${save}-${room.toLowerCase()}.png`, fullPage: !!process.env.FULL });
    }
    await context.close();
  }
  await browser.close();
  console.log(`TOTAL contrast ${total.contrast ?? 0} · tiny ${total.tiny} · axe serious ${total.serious} critical ${total.critical} · overflow ${total.overflow} · clipped ${total.clipped}`);
}

function report(save, room, tiny, axe, lay, total) {
  total.tiny += tiny.length;
  const bad = axe.filter(v => v.impact === 'serious' || v.impact === 'critical');
  total.serious += axe.filter(v => v.impact === 'serious').length;
  total.critical += axe.filter(v => v.impact === 'critical').length;
  if (lay.scrollWidth > lay.width) total.overflow++;
  total.clipped += lay.clippedCount;
  const sizes = {};
  for (const t of tiny) sizes[t.px] = (sizes[t.px] ?? 0) + 1;
  console.log(`\n== ${save} · ${room}: tiny ${tiny.length} ${JSON.stringify(sizes)} · axe ${axe.map(v => `${v.id}(${v.impact[0]}${v.nodes})`).join(' ') || 'clean'} · width ${lay.scrollWidth}/${lay.width} · clipped ${lay.clippedCount}`);
  if (process.env.VERBOSE) {
    for (const t of tiny.slice(0, 40)) console.log(`   tiny ${t.px}px "${t.text}" .${t.cls}`);
    for (const v of bad) for (const s of v.sample) console.log(`   axe ${v.id}: ${s}`);
    for (const c of lay.clipped) console.log(`   clip ${c}`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) await main();

/**
 * v1.0 S3: a page with the kit's sticky FootBar (the Monster Mixer) scrolls its controls under it; one straddling the
 * footer's top edge is a sliver axe calls an obscured target. The player scrolls it clear; so does a scan, first.
 */
export async function clearOfFooter(page) {
  for (let i = 0; i < 4; i++) {
    const nudge = await page.evaluate(() => {
      const foot = document.querySelector('.k-footbar');
      if (!foot) return 0;
      const top = foot.getBoundingClientRect().top;
      for (const el of foot.parentElement.querySelectorAll('button, summary, input')) { // the footer's own page only
        if (foot.contains(el) || !el.checkVisibility()) continue;
        const r = el.getBoundingClientRect();
        if (r.top < top && r.bottom > top) return r.bottom - top + 8;
      }
      return 0;
    });
    if (!nudge) return;
    await page.evaluate(dy => { let el = document.querySelector('.k-footbar')?.parentElement; while (el && !(el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY))) el = el.parentElement; (el ?? document.scrollingElement).scrollBy(0, dy); }, nudge);
    await page.waitForTimeout(50);
  }
}
