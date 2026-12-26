/*
 * Redesign v2 · Lane 1 (the core loop) · a thin extension of the kit (load AFTER saves.js, BEFORE kit.js).
 * The kit owns the page, the chrome (K.hud, K.bar, K.head, K.next, K.sheet), numbers (K.fmt) and the live checks.
 * This file adds only what the five core-loop rooms share:
 *   L1.save(key)        real numbers: tests/fixtures/saves read through the v0.30.0 engine (saves.js; do not hand-edit)
 *   L1.mon(m) / hero(h) game art paths for a monster / hero look (src/v04/art/v05, no copies)
 *   L1.odds(threat)     the engine's threat read on LANGUAGE N8's one scale: Easy · Fair · Risky · Long odds
 *   L1.board(host, o)   the dungeon board drawn on ONE canvas (tiles, posts, one badge per tile), tap = hit test
 *   L1.undo(screen,…)   a toast with an Undo button (the kit toast has no action)
 *   L1.link(room, st)   a cross-room link that keeps the company (the state) the player is on
 */
(function () {
  'use strict';
  const L1 = {};
  const game = p => '../../../../../src/v04/art/' + p; // from laneN/<room>/index.html (same depth as kit/template)
  L1.game = game;
  L1.save = k => JSON.parse(JSON.stringify(window.L1SAVES[k]));
  L1.mon = m => game('v05/monsters/' + (m.look || m.type + '_a_01') + '.webp');
  L1.hero = h => game('v05/characters/' + (h.look || h.classId + '_a_01') + '.webp');
  L1.sprite = (src, alt = '', cls = '') => `<img class="ds-art k-sprite ${cls}" src="${src}" alt="${alt}" loading="lazy" decoding="async">`;
  L1.gate = { mini: 'Mini-boss', mid: 'Mid-boss', final: 'Final boss' };
  L1.room = { mini: 'Supervisor on Duty', mid: 'Management Escalation', final: 'The Dungeon Heart' };
  /** LANGUAGE N8: one odds scale. From the engine's read (4 simulated fights): crew wins 4 → Easy, 2–3 → Fair, 1 → Risky, 0 → Long odds. */
  L1.odds = t => { if (!t || !t.staffed) return { id: 'long', word: 'Long odds', pct: 0 }; const w = t.crewWins / t.sims; return w >= 1 ? { id: 'easy', word: 'Easy', pct: Math.round(w * 100) } : w >= 0.5 ? { id: 'fair', word: 'Fair', pct: Math.round(w * 100) } : w > 0 ? { id: 'risky', word: 'Risky', pct: Math.round(w * 100) } : { id: 'long', word: 'Long odds', pct: 0 }; };
  L1.link = (room, state) => `../${room}/index.html#${state}`;
  L1.esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- a toast with Undo (C15 deltas + a way back) ---------- */
  let undoT = 0;
  L1.undo = function undo(screen, text, run) {
    let t = screen.querySelector('.l1-undo');
    if (!t) { t = document.createElement('div'); t.className = 'ds-toast l1-undo'; t.setAttribute('role', 'status'); screen.appendChild(t); }
    t.innerHTML = `<p style="flex:1;margin:0">${L1.esc(text)}</p>` + (run ? '<button type="button" class="ds-btn ds-btn--secondary ds-press" data-l1-undo>Undo</button>' : '');
    t.classList.add('is-open');
    const b = t.querySelector('[data-l1-undo]'); if (b) b.onclick = () => { t.classList.remove('is-open'); run(); };
    clearTimeout(undoT); undoT = setTimeout(() => t.classList.remove('is-open'), run ? 4500 : 2200);
  };

  /* ---------- the board on one canvas ---------- */
  const cache = new Map();
  const img = src => { if (!cache.has(src)) { const i = new Image(); i.src = src; cache.set(src, i); } return cache.get(src); };
  /** Tile centres, normalised 0..1. Loop boards (ring, loop): a rectangle; run boards: a snake in the left two thirds. */
  L1.layout = function layout(n, shape) {
    const pts = [];
    if (shape === 'run') {
      const cols = 4; const rows = Math.ceil(n / cols);
      for (let i = 0; i < n; i++) { const r = Math.floor(i / cols); let c = i % cols; if (r % 2) c = cols - 1 - c; pts.push([0.09 + c * 0.17, 0.95 - r * (0.9 / Math.max(1, rows - 1))]); }
      return pts;
    }
    const W = 0.84, H = 0.9, x0 = 0.08, y0 = 0.05; const per = 2 * (W + H); const step = per / n;
    for (let i = 0; i < n; i++) {
      let d = i * step; let x, y;
      if (d < H) { x = x0; y = y0 + H - d; } else if ((d -= H) < W) { x = x0 + d; y = y0; } else if ((d -= W) < H) { x = x0 + W; y = y0 + d; } else { d -= H; x = x0 + W - d; y = y0 + H; }
      pts.push([x, y]);
    }
    return pts;
  };
  const THEMES = ['basement', 'vault', 'crypt'];
  const COL = { base: 'rgb(239 228 207)', trap: 'rgb(246 217 207)', room: 'rgb(217 239 233)', shadow: 'rgb(30 22 20 / .55)', path: 'rgb(255 240 220 / .26)', hi: 'rgb(234 170 37)', red: 'rgb(204 58 23)', ink: 'rgb(35 48 75)', page: 'rgb(255 250 240)', sky: 'rgb(44 127 176)' };
  L1.cap = t => (t.k === 'minion_room' ? (t.l >= 15 ? 2 : 1) : 0);
  /**
   * L1.board(host, { save, lens:'posts'|'levels'|'traps'|'none', inset:{t,b,r}, highlight:Set, route:[i…], onTile(i,t), onDraw(ctx,pts,s) })
   * Draws everything as pixels; returns { redraw(patch), pts, size }. The canvas gets an aria-label; a hidden list of
   * tiles for screen readers is the live-game answer (noted in the rooms).
   */
  L1.board = function board(host, o) {
    const cv = document.createElement('canvas'); cv.className = 'l1-canvas'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', o.label || 'Dungeon floor plan');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:manipulation';
    host.appendChild(cv); const ctx = cv.getContext('2d'); let pts = []; let s = 40;
    const tiles = () => o.save.cur.tiles;
    function draw() {
      const r = host.getBoundingClientRect(); if (!r.width) return; const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const W = r.width, H = r.height; const th = THEMES.includes(o.save.cur.theme) ? o.save.cur.theme : 'basement';
      const it = (o.inset && o.inset.t) || 0, ib = (o.inset && o.inset.b) || 0, ir = (o.inset && o.inset.r) || 0;
      pts = L1.layout(tiles().length, o.save.cur.shape === 'run' ? 'run' : 'loop').map(([x, y]) => [x * (W - ir), it + y * (H - it - ib)]);
      s = Math.min(46, Math.max(30, (W - ir) / 8.2));
      const floor = img(game(`v05/boardkit/${th}_floor.webp`));
      ctx.fillStyle = 'rgb(45 37 35)'; ctx.fillRect(0, 0, W, H);
      if (floor.complete && floor.naturalWidth) { ctx.globalAlpha = 0.85; ctx.fillStyle = ctx.createPattern(floor, 'repeat'); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
      ctx.strokeStyle = COL.path; ctx.lineWidth = 10; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); if (o.save.cur.shape !== 'run') ctx.closePath(); ctx.stroke();
      if (o.route && o.route.length > 1) { ctx.strokeStyle = o.routeColor || COL.hi; ctx.setLineDash([8, 6]); ctx.lineWidth = 5; ctx.beginPath(); o.route.forEach((t, i) => { const [x, y] = pts[t]; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.setLineDash([]); }
      tiles().forEach((t, i) => {
        const [x, y] = pts[i]; const dim = o.highlight && o.highlight.size && !o.highlight.has(i);
        ctx.globalAlpha = dim ? 0.32 : 1;
        rr(x - s / 2 + 2, y - s / 2 + 3, s, s, 8); ctx.fillStyle = COL.shadow; ctx.fill();
        rr(x - s / 2, y - s / 2, s, s, 8); ctx.fillStyle = t.k === 'trap' ? COL.trap : t.k === 'minion_room' ? COL.room : COL.base; ctx.fill();
        const pic = t.k === 'trap' ? img(game(`v05/traps/${t.trap || 'spikes'}-lv1.webp`)) : img(game(`v05/tiles/${th}-${t.k === 'corridor' ? 'path' : t.k}.webp`));
        if (pic.complete && pic.naturalWidth) ctx.drawImage(pic, x - s * 0.42, y - s * 0.42, s * 0.84, s * 0.84);
        if (o.highlight && o.highlight.has(i)) { rr(x - s / 2 - 3, y - s / 2 - 3, s + 6, s + 6, 10); ctx.strokeStyle = COL.hi; ctx.lineWidth = 3; ctx.stroke(); }
        const b = badge(t, o.lens || 'posts');
        if (b) { ctx.font = '900 12px Nunito, sans-serif'; const tw = ctx.measureText(b.text).width + 10; const bx = x + s / 2 - tw + 5, by = y - s / 2 - 9; rr(bx, by, tw, 18, 9); ctx.fillStyle = b.bg; ctx.fill(); ctx.fillStyle = b.fg; ctx.fillText(b.text, bx + 5, by + 13); }
        ctx.globalAlpha = 1;
      });
      if (o.onDraw) o.onDraw(ctx, pts, s);
    }
    function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function badge(t, lens) {
      if (lens === 'posts' && t.k === 'minion_room') { const n = (t.staff || []).length, c = L1.cap(t); return n < c ? { text: `${n}/${c}`, bg: COL.red, fg: COL.page } : null; }
      if (lens === 'levels' && (t.k === 'minion_room' || t.k === 'trap')) return { text: 'Lv ' + t.l, bg: COL.page, fg: COL.ink };
      if (lens === 'traps' && t.k === 'trap') return { text: 'Lv ' + t.l, bg: COL.red, fg: COL.page };
      return null;
    }
    cv.addEventListener('click', e => {
      if (!o.onTile) return; const r = cv.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top;
      let best = -1, bd = 1e9; pts.forEach(([px, py], i) => { const d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = i; } });
      if (best >= 0 && bd < s * 0.8) o.onTile(best, tiles()[best]);
    });
    const later = () => cache.forEach(i => { if (!i.complete) i.addEventListener('load', () => requestAnimationFrame(draw), { once: true }); });
    requestAnimationFrame(() => { draw(); later(); });
    const ro = new ResizeObserver(() => draw()); ro.observe(host);
    return { canvas: cv, redraw(p) { if (p) Object.assign(o, p); draw(); later(); }, get pts() { return pts; }, get size() { return s; } };
  };

  window.L1 = L1;
})();
