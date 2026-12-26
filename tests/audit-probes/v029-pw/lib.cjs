// v0.29 Rex final stress re-check: shared helpers (wraps ../v022-pw/lib.cjs; outputs to ./out).
process.env.OUT = process.env.OUT || require('path').join(__dirname, 'out');
process.env.URL = process.env.URL || 'http://localhost:4880/';
const V = require('../v022-pw/lib.cjs');
async function dump(p, scope = 'body') {
  return p.evaluate(s => [...document.querySelector(s).querySelectorAll('button, [role=button], a')].filter(e => e.checkVisibility()).map(e => {
    const d = Object.keys(e.dataset).map(k => 'data-' + k).join(','); return `${(e.getAttribute('aria-label') || e.textContent).trim().replace(/\s+/g, ' ').slice(0, 50)}${e.disabled ? ' [dis]' : ''}${d ? ' {' + d + '}' : ''}`; }), scope);
}
async function burst(p, loc, n = 3) { const l = loc.first(); if (!await l.isVisible().catch(() => false)) return 'hidden'; if (!await l.isEnabled().catch(() => false)) return 'disabled'; await l.scrollIntoViewIfNeeded().catch(() => {}); const box = await l.boundingBox(); if (!box) return 'nobox'; const x = box.x + box.width / 2, y = box.y + box.height / 2; for (let i = 0; i < n; i++) await p.touchscreen.tap(x, y); return 'ok'; }
const inv = c => { const u = new Set(); const dupM = c.monsters.filter(m => u.has(m.uid) || !u.add(m.uid)).length; const u2 = new Set(); const dupI = c.inventory.filter(i => u2.has(i.uid) || !u2.add(i.uid)).length; const neg = ['gold', 'souls', 'gems', 'bones'].filter(k => !(c[k] >= 0 && Number.isFinite(c[k]))); 
  // a monster posted twice
  const seen = new Map(); let dupPost = 0; for (const d of c.dungeons) { for (const arr of [...Object.values(d.bosses || {}), ...Object.values(d.rooms || {})]) for (const uid of arr) { if (seen.has(uid)) dupPost++; seen.set(uid, d.n); } }
  return { dupM, dupI, dupPost, neg, gold: Math.round(c.gold), souls: Math.round(c.souls), bones: Math.round(c.bones), monsters: c.monsters.length, inv: c.inventory.length }; };
module.exports = { ...V, dump, burst, inv };
