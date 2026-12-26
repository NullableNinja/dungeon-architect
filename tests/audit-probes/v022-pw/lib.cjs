// v0.22 Rex stress pass (docs/audits/2026-12-25-v022-qa-rex.md): shared helpers. URL defaults to http://localhost:4862/.
const fs = require('fs'); const path = require('path');
const L = require('../rex-pw/lib.cjs');
const URL = process.env.URL || 'http://localhost:4862/';
L.URL = URL;
const OUT = process.env.OUT || require('path').join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });
const SAVES = path.resolve(__dirname, '../../fixtures/saves');
const save = name => fs.readFileSync(path.join(SAVES, name), 'utf8');
const SETTINGS = (o = {}) => JSON.stringify({ sound: false, haptics: false, speed: 4, autopilot: 'off', ...o });
async function open(b, { w = 390, h = 844, save: raw = null, settings = SETTINGS(), reducedMotion = 'reduce', init } = {}) {
  const context = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, reducedMotion });
  await context.addInitScript(() => { try { delete Navigator.prototype.vibrate; } catch {} });
  const entries = { [L.KEY]: raw, [L.SKEY]: settings };
  await L.seed(context, entries);
  if (init) await context.addInitScript(init);
  const p = await context.newPage(); const errs = L.watch(p);
  await p.goto(URL);
  await p.getByRole('navigation', { name: 'Main' }).waitFor({ timeout: 20000 }).catch(() => errs.push('no Main nav after 20 s'));
  await p.waitForTimeout(1500);
  return { context, p, errs };
}
const nav = p => p.getByRole('navigation', { name: 'Main' });
const bar = (p, name) => nav(p).getByRole('button', { name: new RegExp(`^${name}(?:, .+)?$`, 'i') });
async function closeAway(p) {
  const s = p.getByRole('dialog', { name: 'While you were away' });
  if (!await s.isVisible().catch(() => false)) return false;
  const c = s.getByRole('button', { name: /^collect all$/i });
  if (await c.isEnabled().catch(() => false)) await c.tap().catch(() => {});
  await p.waitForTimeout(400);
  if (await s.isVisible().catch(() => false)) await s.getByRole('button', { name: 'Close' }).tap().catch(() => {});
  await p.waitForTimeout(300); return true;
}
async function skipTips(p) { for (let i = 0; i < 5; i++) { const s = p.getByRole('button', { name: /^(skip tip|got it)$/i }).first(); if (await s.isVisible().catch(() => false)) await s.tap().catch(() => {}); else break; await p.waitForTimeout(150); } }
async function state(p) {
  return p.evaluate(() => ({
    crashed: !!document.body.innerText.match(/tripped over its own paperwork/),
    sideScroll: document.scrollingElement.scrollWidth > window.innerWidth + 1,
    dialogs: [...document.querySelectorAll('[role=dialog],[role=alertdialog]')].filter(d => d.checkVisibility()).map(d => d.getAttribute('aria-label') || d.getAttribute('aria-labelledby') || d.className.slice(0, 30)),
    title: document.querySelector('.v10-room h1')?.textContent ?? null,
    bad: (document.body.innerText.match(/undefined|\bNaN\b|\[object|Infinity/g) || []).slice(0, 3),
  }));
}
async function company(p) { return p.evaluate(k => { window.dispatchEvent(new Event('pagehide')); const t = localStorage.getItem(k); return t ? JSON.parse(t).company : null; }, L.KEY); }
module.exports = { ...L, URL, OUT, save, SETTINGS, open, nav, bar, closeAway, skipTips, state, company };
