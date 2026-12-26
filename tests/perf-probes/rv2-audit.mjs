// Q3 (doc 78 §1.4) audit of the Redesign v2 prototypes before they are built: every room page of the gallery
// (docs/proposals/redesign-v2/ on claude/redesign-v2), every state in its state switcher, inside the 390×844 phone screen
// (.kp-screen) only. A manual probe; findings go to the orchestrator, which owns the kit.
//
//   git archive origin/claude/redesign-v2 docs/proposals/redesign-v2 | tar -x -C /some/dir
//   PW_CHROMIUM=/opt/pw-browsers/chromium node tests/perf-probes/rv2-audit.mjs /some/dir/docs/proposals/redesign-v2 > rv2.jsonl
//
// Per page and state (JSON lines):
//   axe      WCAG 2.2 A/AA + best-practice violations in the screen (color-contrast, target-size (24 px) and the rest)
//   small    visible controls under 44 px in either dimension (LANGUAGE.md's --tap), not counting [data-hit] exemptions
//   contrast text under 4.5:1 (3:1 large) on a solid background (a11y-probe.mjs's lowContrast, colours read via canvas)
//   focus    Tab from the top of the screen: stops that are invisible (zero size, hidden or inside a closed sheet), that
//            show no focus indicator, and upward jumps of more than 120 px (reading order broken)
//   motion   infinite animations running with Full motion; with Reduced (the kit's own switch): animations over 200 ms
//            or infinite still running, and elements whose transform/opacity changes on 6+ of 45 frames
// Env: ONLY=lane3 (a path filter), STATES=1 (first state only).
import { readdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { AXE_SOURCE } from '../e2e/a11y-probe.mjs';

const { chromium } = createRequire(new URL('../e2e/package.json', import.meta.url))('@playwright/test');
const ROOT = process.argv[2];
if (!ROOT) throw new Error('usage: rv2-audit.mjs <path to docs/proposals/redesign-v2>');
const pages = [];
const walk = d => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else if (n === 'index.html') pages.push(p); } };
walk(ROOT);
pages.sort();

const small = () => {
  const screen = document.querySelector('.kp-screen');
  const sel = 'button, a[href], [role="button"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"], [role="menuitem"], input:not([type="hidden"]), select, summary, [tabindex]:not([tabindex="-1"])';
  const sr = screen.getBoundingClientRect();
  const out = [];
  for (const el of screen.querySelectorAll(sel)) {
    if (el.closest('[aria-hidden="true"], [inert], [hidden]') || el.hasAttribute('data-hit') || el.closest('[data-hit]')) continue;
    const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
    if (r.width <= 0 || r.height <= 0 || s.visibility === 'hidden' || +s.opacity < 0.05 || s.pointerEvents === 'none') continue;
    if (r.right < sr.left || r.left > sr.right || r.bottom < sr.top || r.top > sr.bottom + 2000) continue;
    if (Math.min(r.width, r.height) < 44) out.push(`${Math.round(r.width)}×${Math.round(r.height)} ${String(el.className?.baseVal ?? el.className ?? el.tagName).split(' ')[0] || el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 24)}"`);
  }
  return out;
};

/** Tab through the screen: returns the stops (in the screen only) with flags. */
async function focusWalk(page) {
  await page.evaluate(() => { const s = document.querySelector('.kp-screen'); s.setAttribute('tabindex', '-1'); s.focus(); });
  const stops = [];
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press('Tab');
    const st = await page.evaluate(() => {
      const el = document.activeElement; const screen = document.querySelector('.kp-screen');
      if (!el || !screen.contains(el)) return null;
      const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
      let hidden = r.width <= 0 || r.height <= 0 || s.visibility === 'hidden';
      for (let e = el; e && e !== screen; e = e.parentElement) { const cs = getComputedStyle(e); if (+cs.opacity < 0.05 || cs.visibility === 'hidden' || cs.display === 'none') { hidden = true; break; } if (/\b(ds-sheet|ds-popover|ds-popup|ds-takeover)\b/.test(String(e.className)) && !/\bis-open\b/.test(String(e.className))) { hidden = true; break; } }
      const ring = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== 'none' && el.matches(':focus-visible'));
      return { y: Math.round(r.top), x: Math.round(r.left), hidden, ring, what: `${String(el.className?.baseVal ?? el.className ?? el.tagName).split(' ')[0] || el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 20)}"` };
    });
    if (!st) { if (stops.length) break; else continue; }
    if (stops.length && stops[0].what === st.what && stops[0].y === st.y) break; // wrapped
    stops.push(st);
  }
  const up = [];
  for (let i = 1; i < stops.length; i++) if (stops[i].y < stops[i - 1].y - 120 && !stops[i].hidden && !stops[i - 1].hidden) up.push(`${stops[i - 1].what} → ${stops[i].what}`);
  return { stops: stops.length, hidden: stops.filter(s => s.hidden).map(s => s.what), noRing: stops.filter(s => !s.ring && !s.hidden).map(s => s.what), upward: up };
}

const motionNow = reduced => new Promise(done => {
  const screen = document.querySelector('.kp-screen');
  const running = document.getAnimations().filter(a => a.playState === 'running' && screen.contains(a.effect?.target ?? null)).map(a => {
    const t = a.effect.getComputedTiming(); return { name: a.animationName ?? a.transitionProperty ?? 'waapi', dur: Math.round(Number(t.duration) || 0), inf: t.iterations === Infinity, cls: String(a.effect.target.className?.baseVal ?? a.effect.target.className ?? '').split(' ')[0] };
  });
  const els = [...screen.querySelectorAll('*')].filter(e => e.getClientRects().length);
  const snap = () => els.map(e => { const s = getComputedStyle(e); return `${s.transform}|${s.opacity}`; });
  let prev = snap(); const ch = new Array(els.length).fill(0); let n = 0;
  const tick = () => { const cur = snap(); for (let i = 0; i < els.length; i++) if (cur[i] !== prev[i]) ch[i]++; prev = cur; if (++n < 45) requestAnimationFrame(tick); else done({ infinite: running.filter(a => a.inf).map(a => `${a.name}@${a.cls} ${a.dur}ms`), long: reduced ? running.filter(a => a.dur > 200 || a.inf).map(a => `${a.name}@${a.cls} ${a.dur}ms${a.inf ? ' ∞' : ''}`) : [], moving: [...new Set(els.filter((_, i) => ch[i] >= 6).map(e => String(e.className?.baseVal ?? e.className ?? e.tagName).split(' ')[0]))] }); };
  requestAnimationFrame(tick);
});

/**
 * In-page: a11y-probe.mjs's lowContrast, with colours read through a canvas pixel, so the kit's color-mix() results
 * (serialised as color(srgb …)) are understood; text over an image or a gradient is skipped as there.
 */
const lowContrast = () => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const g = cv.getContext('2d', { willReadFrequently: true });
  const cache = new Map();
  const parse = c => {
    if (!c || c === 'transparent') return null; if (cache.has(c)) return cache.get(c);
    g.clearRect(0, 0, 1, 1); g.fillStyle = '#000'; g.fillStyle = c; g.fillRect(0, 0, 1, 1); const [r, gg, b, a] = g.getImageData(0, 0, 1, 1).data;
    const v = a === 0 ? null : { r, g: gg, b, a: a / 255 }; /* getImageData is not premultiplied */ cache.set(c, v); return v;
  };
  const lum = ({ r, g, b }) => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const blend = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
  const hex = c => '#' + [c.r, c.g, c.b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  const out = []; const screen = document.querySelector('.kp-screen');
  const walker = document.createTreeWalker(screen, NodeFilter.SHOW_TEXT); const seen = new Set();
  while (walker.nextNode()) {
    const t = walker.currentNode; const el = t.parentElement;
    if (!t.textContent.trim() || !el || seen.has(el) || el.closest('[aria-hidden="true"], [inert], .a11y-sr, .ds-sr')) continue; seen.add(el);
    const s = getComputedStyle(el); const r = el.getBoundingClientRect();
    if (r.width <= 1 || r.height <= 1 || s.visibility === 'hidden' || el.checkVisibility?.({ opacityProperty: true }) === false) continue;
    if (el.closest('button:disabled, [aria-disabled="true"]')) continue;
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
    if (ratio < need - 0.01) out.push({ ratio: Math.round(ratio * 100) / 100, fg: hex(fg), bg: hex(bg), px, text: t.textContent.trim().slice(0, 30), cls: String(el.className?.baseVal ?? el.className ?? '').split(' ')[0].slice(0, 40) });
  }
  return out;
};

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const ctx = await browser.newContext({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 1 });
for (const file of pages) {
  const rel = relative(ROOT, file);
  if (process.env.ONLY && !rel.includes(process.env.ONLY)) continue;
  const page = await ctx.newPage();
  await page.goto(pathToFileURL(file).href);
  await page.waitForTimeout(400);
  if (!await page.locator('.kp-screen').count()) { await page.close(); continue; }
  const states = await page.evaluate(() => [...document.querySelectorAll('.kp-states button[data-s]:not([disabled])')].map(b => b.dataset.s));
  const title = await page.evaluate(() => window.ROOM?.title ?? document.title);
  for (const state of process.env.STATES ? states.slice(0, 1) : states) {
    await page.evaluate(s => document.querySelector(`.kp-states button[data-s="${s}"]`)?.click(), state);
    await page.evaluate(() => document.querySelector('[data-m="full"]')?.click());
    await page.waitForTimeout(500);
    if (!await page.evaluate(() => !!window.axe)) await page.evaluate(`${AXE_SOURCE}\n;0`);
    const axe = await page.evaluate(async () => {
      const r = await window.axe.run({ include: [['.kp-screen']] }, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }, resultTypes: ['violations'] });
      return r.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, sample: v.nodes.slice(0, 2).map(n => `${n.target.join(' ')} :: ${(n.failureSummary || '').split('\n').slice(1, 2).join('')}`.slice(0, 160)) }));
    });
    const smalls = await page.evaluate(small);
    const contrast = await page.evaluate(lowContrast);
    const focus = await focusWalk(page);
    const full = await page.evaluate(motionNow, false);
    await page.evaluate(() => document.querySelector('[data-m="reduced"]')?.click());
    await page.waitForTimeout(300);
    const reduced = await page.evaluate(motionNow, true);
    await page.evaluate(() => document.querySelector('[data-m="full"]')?.click());
    console.log(JSON.stringify({ page: rel.replace(/\/index\.html$/, ''), title, state, axe, small: smalls, contrastCount: contrast.length, contrast: contrast.slice(0, 4).map(c => `${c.ratio} ${c.fg}/${c.bg} ${c.px}px "${c.text}" .${c.cls}`), focus, motion: { fullInfinite: full.infinite, reducedLong: reduced.long, reducedMoving: reduced.moving } }));
  }
  await page.close();
}
await browser.close();
