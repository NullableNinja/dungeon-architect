/*
 * Package A prototype kit: small helpers shared by the seven prototypes (no build step, no dependencies).
 * - Kit.h            tiny element builder
 * - Kit.sheet        bottom sheet with a draggable grip (drag down to dismiss), sticky footer, scrim
 * - Kit.popover      anchored pop-over with focus handling, Escape and outside-tap to close
 * - Kit.toast        one toast at a time, optional action (Undo)
 * - Kit.layouts      board stand-ins: 'loop' (today's ring) and 'run' (a long straight run with diverging paths)
 * - Kit.board        renders a layout with the v0.11 chit art, a camera (fit or follow), pan, pinch and wheel zoom
 * - Kit.dragger      pointer drag with a lifted ghost, long-press lift on touch, hit testing, and a scripted path for demos
 * - Kit.demo         a looped demo that stops the moment a person touches the screen
 * Everything visual is a stand-in for the board team's docs/53 redesign; the HUD code reads only tile positions.
 */
(function () {
  'use strict';
  const ART = (document.currentScript && document.currentScript.src.replace(/kit\.js.*$/, '')) + 'art/';
  const Kit = { art: (p) => ART + p };

  /* ---------- element builder ---------- */
  Kit.h = function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') { for (const [sk, sv] of Object.entries(v)) { if (sk.startsWith('--')) el.style.setProperty(sk, sv); else el.style[sk] = sv; } }
      else if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    return el;
  };
  const h = Kit.h;
  Kit.$ = (sel, root = document) => root.querySelector(sel);
  Kit.$$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  Kit.img = (p, alt = '', cls) => h('img', { src: Kit.art(p), alt, class: cls, draggable: 'false' });
  Kit.fmt = (n) => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M' : n >= 1e3 ? (n / 1e3).toFixed(n >= 1e4 ? 0 : 1).replace(/\.0$/, '') + 'K' : String(Math.round(n));
  Kit.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  Kit.reduced = () => document.documentElement.classList.contains('reduce') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  Kit.sleep = (ms) => new Promise((r) => setTimeout(r, Kit.reduced() ? Math.min(ms, 60) : ms));

  /* ---------- live region ---------- */
  let live;
  Kit.announce = function (msg) {
    if (!live) { live = h('div', { class: 'sr-only', 'aria-live': 'polite', role: 'status' }); document.body.append(live); }
    live.textContent = ''; setTimeout(() => { live.textContent = msg; }, 30);
  };

  /* ---------- the stage controls (Demo loop, Reduced motion, small phone) ---------- */
  Kit.controls = function ({ host, phone, demo, extra = [] }) {
    const mk = (label, pressed, onClick, title) => {
      const b = h('button', { type: 'button', 'aria-pressed': String(!!pressed), title }, label);
      b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); onClick(on, b); });
      return b;
    };
    const row = h('div', { class: 'k-ctl' });
    if (demo) { const b = mk('Demo loop', false, (on) => on ? demo.start() : demo.stop()); demo.button = b; row.append(b); }
    row.append(mk('Reduced motion', Kit.reduced(), (on) => document.documentElement.classList.toggle('reduce', on)));
    if (phone) row.append(mk('360 × 640 phone', false, (on) => { phone.dataset.size = on ? 'small' : ''; window.dispatchEvent(new Event('k-resize')); }));
    for (const x of extra) row.append(x.toggle === false ? (() => { const b = h('button', { type: 'button' }, x.label); b.addEventListener('click', x.onClick); return b; })() : mk(x.label, x.pressed, x.onClick));
    host.append(row);
    return row;
  };

  /* ---------- bottom sheet ---------- */
  Kit.sheet = function (screen, { title, label, body, foot, height, onClose, head } = {}) {
    const scrim = h('div', { class: 'k-scrim' });
    const close = h('button', { class: 'k-close', type: 'button', 'aria-label': 'Close' }, '✕');
    const titleEl = h('h2', { id: 'sh' + Math.random().toString(36).slice(2) }, title || '');
    const headEl = h('div', { class: 'k-sheet-head' }, titleEl, head || null, close);
    const bodyEl = h('div', { class: 'k-sheet-body' }, body || null);
    const footEl = foot ? h('div', { class: 'k-sheet-foot' }, foot) : null;
    const grip = h('div', { class: 'k-sheet-grip', 'aria-hidden': 'true' });
    const el = h('section', { class: 'k-sheet', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleEl.id, 'aria-label': label, tabindex: '-1', hidden: true }, grip, headEl, bodyEl, footEl);
    if (height) el.style.height = height;
    screen.append(scrim, el);
    let returnTo = null; let isOpen = false;
    const api = {
      el, body: bodyEl, foot: footEl, head: headEl, title: titleEl,
      open() {
        if (isOpen) return; isOpen = true; returnTo = document.activeElement; el.hidden = false;
        requestAnimationFrame(() => { el.classList.add('on'); scrim.classList.add('on'); });
        setTimeout(() => el.focus({ preventScroll: true }), 50);
      },
      close(why) {
        if (!isOpen) return; isOpen = false; el.classList.remove('on'); scrim.classList.remove('on'); el.style.transform = '';
        setTimeout(() => { if (!isOpen) el.hidden = true; }, Kit.reduced() ? 0 : 320);
        if (returnTo && returnTo.focus) returnTo.focus({ preventScroll: true });
        onClose && onClose(why);
      },
      get isOpen() { return isOpen; },
    };
    close.addEventListener('click', () => api.close('x'));
    scrim.addEventListener('click', () => api.close('scrim'));
    el.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); api.close('esc'); } });
    // drag the grip or the header down to dismiss (the ✕ is always there too)
    const dragStart = (e) => {
      if (e.target.closest('button')) return;
      const y0 = e.clientY; const hgt = el.offsetHeight; el.classList.add('dragging'); let dy = 0;
      const mv = (ev) => { dy = Math.max(0, ev.clientY - y0); el.style.transform = `translateY(${dy}px)`; };
      const up = () => { el.classList.remove('dragging'); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
        if (dy > Math.min(140, hgt * .3)) api.close('drag'); else el.style.transform = ''; };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    };
    grip.addEventListener('pointerdown', dragStart); headEl.addEventListener('pointerdown', dragStart);
    return api;
  };

  /* ---------- pop-over anchored to a button ---------- */
  Kit.popover = function (screen, anchor, content, { below = false, width = 312, label, onOpen, onClose } = {}) {
    const el = h('div', { class: 'k-pop' + (below ? ' below' : ''), role: 'dialog', 'aria-label': label || anchor.getAttribute('aria-label') || '', hidden: true, tabindex: '-1' }, content);
    el.style.width = width + 'px';
    screen.append(el);
    anchor.setAttribute('aria-haspopup', 'dialog'); anchor.setAttribute('aria-expanded', 'false');
    let isOpen = false;
    const place = () => {
      const s = screen.getBoundingClientRect(); const a = anchor.getBoundingClientRect();
      const w = Math.min(width, s.width - 16); el.style.width = w + 'px';
      let left = a.left - s.left + a.width / 2 - w / 2; left = Kit.clamp(left, 8, s.width - w - 8);
      el.style.left = left + 'px';
      el.style.setProperty('--ax', (a.left - s.left + a.width / 2 - left) + 'px');
      el.style.setProperty('--ox', (a.left - s.left + a.width / 2 - left) + 'px');
      if (below) { el.style.top = (a.bottom - s.top + 12) + 'px'; el.style.bottom = ''; }
      else { el.style.bottom = (s.bottom - a.top + 12) + 'px'; el.style.top = ''; }
    };
    const outside = (e) => { if (!el.contains(e.target) && !anchor.contains(e.target)) api.close(); };
    const api = {
      el,
      open() { if (isOpen) return; isOpen = true; el.hidden = false; place(); anchor.setAttribute('aria-expanded', 'true');
        requestAnimationFrame(() => el.classList.add('on')); setTimeout(() => { const f = el.querySelector('[aria-checked="true"], button, [tabindex="0"]'); (f || el).focus({ preventScroll: true }); }, 40);
        setTimeout(() => screen.addEventListener('pointerdown', outside, true), 0); onOpen && onOpen(); },
      close() { if (!isOpen) return; isOpen = false; el.classList.remove('on'); anchor.setAttribute('aria-expanded', 'false'); screen.removeEventListener('pointerdown', outside, true);
        setTimeout(() => { if (!isOpen) el.hidden = true; }, Kit.reduced() ? 0 : 200); onClose && onClose(); },
      toggle() { isOpen ? api.close() : api.open(); },
      place,
      get isOpen() { return isOpen; },
    };
    anchor.addEventListener('click', () => api.toggle());
    el.addEventListener('keydown', (e) => { if (e.key === 'Escape') { api.close(); anchor.focus(); } });
    window.addEventListener('k-resize', () => isOpen && place());
    return api;
  };

  /* ---------- toast ---------- */
  Kit.toast = function (screen, text, { action, onAction, ms = 2600, bottom } = {}) {
    let t = screen.querySelector('.k-toast');
    if (!t) { t = h('div', { class: 'k-toast', role: 'status' }); screen.append(t); }
    t.innerHTML = ''; t.append(h('span', null, text));
    if (action) { const b = h('button', { type: 'button' }, action); b.addEventListener('click', () => { t.classList.remove('on'); onAction && onAction(); }); t.append(b); }
    if (bottom != null) t.style.bottom = bottom + 'px';
    t.classList.add('on'); clearTimeout(t._tm); t._tm = setTimeout(() => t.classList.remove('on'), ms);
    Kit.announce(text);
  };

  /* ---------- tiles: kinds, categories, art ---------- */
  const KIND = {
    start: { cat: 'start', name: 'Front Desk', art: (b) => `tiles/${b}-start.webp` },
    path: { cat: 'neutral', name: 'Corridor', art: (b) => `tiles/${b}-path.webp` },
    trap: { cat: 'danger', name: 'Trap', glyph: 'icons/board-2.webp' },
    minion: { cat: 'danger', name: 'Minion Room', art: (b) => `tiles/${b}-minion_room.webp`, glyph: 'icons/board-1.webp' },
    shrine: { cat: 'help', name: 'Wellness Shrine', art: (b) => `tiles/${b}-shrine.webp`, glyph: 'icons/board-5.webp' },
    campfire: { cat: 'help', name: 'Break Room Campfire', art: (b) => `tiles/${b}-campfire.webp`, glyph: 'icons/board-4.webp' },
    vault: { cat: 'loot', name: 'Petty Cash Vault', art: (b) => `tiles/${b}-vault.webp`, glyph: 'icons/board-3.webp' },
    memo: { cat: 'perk', name: 'Memo Desk', art: (b) => `tiles/${b}-memo.webp`, glyph: 'icons/board-8.webp' },
    card: { cat: 'perk', name: 'Card Shrine', art: (b) => `tiles/${b}-card_shrine.webp`, glyph: 'icons/board-7.webp' },
    build: { cat: 'perk', name: 'Build Site', art: (b) => `tiles/${b}-build.webp`, glyph: 'icons/board-6.webp' },
    mini: { cat: 'boss', name: 'Supervisor on Duty', art: (b) => `tiles/${b}-mini.webp`, glyph: 'icons/board-10.webp' },
    mid: { cat: 'boss', name: 'Management Escalation', art: (b) => `tiles/${b}-mid.webp`, glyph: 'icons/board-11.webp' },
    final: { cat: 'boss', name: 'The Dungeon Heart', art: (b) => `tiles/${b}-final.webp`, glyph: 'icons/board-12.webp' },
  };
  const TRAPS = {
    spikes: 'Spike Strip', fire_jet: 'Emergency Fire Jet', ice_floor: 'Freshly Mopped Ice', lightning_rod: 'Lightning Rod', net: 'Paperwork Net', poison_gas: 'Air Freshener Gas',
  };
  Kit.KIND = KIND; Kit.TRAPS = TRAPS;
  Kit.tileName = (t) => t.kind === 'trap' ? TRAPS[t.trap] || 'Trap' : (t.name || KIND[t.kind].name);
  Kit.tileArt = (t, biome) => t.kind === 'trap' ? `traps/${t.trap}-lv1.webp` : KIND[t.kind].art(biome);

  /* ---------- layouts ---------- */
  // Each layout: { w, h, tiles: [{id, x, y, kind, trap?, next: [ids]}], rooms: [{x, y, title, sub, boss}], edges }
  Kit.layouts = {
    // Today's ring (D6 Arcane Tower-like): 24 tiles on the rim, a 3-tile shortcut across the middle, boss rooms inside.
    loop(spec, { top: mt = 76, bottom: mb = 46 } = {}) {
      const W = 370, H = 590, L = 36, R = W - 36, T = mt, B = H - mb;
      const pts = [];
      const top = 6, side = 8;
      for (let i = 0; i < top; i++) pts.push([L + (R - L) * i / (top - 1), T]);
      for (let i = 1; i < side; i++) pts.push([R, T + (B - T) * i / (side - 1)]);
      for (let i = top - 2; i >= 0; i--) pts.push([L + (R - L) * i / (top - 1), B]);
      for (let i = side - 2; i >= 1; i--) pts.push([L, T + (B - T) * i / (side - 1)]);
      const kinds = spec || ['start', 'trap:spikes', 'minion', 'card', 'trap:fire_jet', 'trap:lightning_rod', 'minion', 'shrine', 'vault', 'trap:ice_floor', 'memo', 'minion', 'trap:net',
        'campfire', 'trap:poison_gas', 'minion', 'build', 'trap:spikes', 'vault', 'minion', 'shrine', 'trap:fire_jet', 'card', 'memo'];
      const tiles = pts.map((p, i) => mk(i, p[0], p[1], kinds[i % kinds.length]));
      for (let i = 0; i < tiles.length; i++) tiles[i].next = [(i + 1) % tiles.length];
      // shortcut: from the left side (index forkFrom) across the middle to the right side (index joinTo)
      const forkFrom = tiles.length - 3; const joinTo = top + 2; // left side, 3rd from top-left going up; right side 3rd row
      const fy = tiles[forkFrom].y; const sc = [];
      ['trap:lightning_rod', 'minion', 'trap:ice_floor'].forEach((k, j) => sc.push(mk(tiles.length + j, L + (R - L) * (j + 1) / 4, fy, k)));
      sc.forEach((t, j) => { t.next = [j < sc.length - 1 ? sc[j + 1].id : joinTo]; t.branch = true; });
      tiles[forkFrom].next = [tiles[forkFrom].next[0], sc[0].id];
      tiles[forkFrom].forkNames = ['Outer corridor', 'Shortcut'];
      // align the join tile's y with the shortcut so the line is straight
      const all = tiles.concat(sc);
      return { kind: 'loop', w: W, h: H, tiles: all, start: 0,
        rooms: [
          { x: W / 2 - 62, y: (T + fy) / 2, title: 'Supervisor on Duty', sub: 'Mini-boss · 2 crew', boss: 'mini', turn: 10 },
          { x: W / 2 + 62, y: (T + fy) / 2, title: 'Management Escalation', sub: 'Mid-boss · 3 crew', boss: 'mid', turn: 20 },
          { x: W / 2, y: (fy + B) / 2, title: 'The Dungeon Heart', sub: 'Final boss · 4 crew', boss: 'final', turn: 30 },
        ] };
    },
    // A docs/53-style long run: bottom to top, two diverging stretches that rejoin, bosses as gates on the path.
    run() {
      const W = 370, step = 74; const cx = W / 2; const tiles = []; let y = 0; let id = 0;
      const seq = ['start', 'trap:spikes', 'minion', 'memo', 'fork', 'mini', 'shrine', 'trap:fire_jet', 'minion', 'card', 'fork2', 'mid', 'vault', 'trap:poison_gas', 'minion', 'campfire', 'trap:lightning_rod', 'final'];
      const rows = [];
      for (const s of seq) {
        if (s === 'fork' || s === 'fork2') {
          const a = s === 'fork' ? ['trap:ice_floor', 'trap:net', 'vault'] : ['minion', 'trap:fire_jet', 'trap:spikes'];
          const b = s === 'fork' ? ['campfire', 'card', 'minion'] : ['shrine', 'build', 'memo'];
          const left = a.map((k, j) => mk(id++, cx - 96, 0, k)); const right = b.map((k, j) => mk(id++, cx + 96, 0, k));
          rows.push({ pair: [left, right] });
        } else rows.push({ one: mk(id++, cx, 0, s) });
      }
      // y positions from the bottom
      let n = 0; for (const r of rows) n += r.pair ? r.pair[0].length : 1;
      const H = n * step + 80; y = H - 50;
      let prev = null;
      for (const r of rows) {
        if (r.one) { r.one.y = y; r.one.x = cx; y -= step; tiles.push(r.one); if (prev) link(prev, r.one); prev = [r.one]; }
        else {
          const [L, Rr] = r.pair; for (let j = 0; j < L.length; j++) { L[j].y = y - j * step; Rr[j].y = y - j * step; L[j].x = cx - 96 + (j === 0 ? 30 : 0); Rr[j].x = cx + 96 - (j === 0 ? 30 : 0); }
          y -= L.length * step; tiles.push(...L, ...Rr);
          const from = prev[0]; from.next = [L[0].id, Rr[0].id]; from.forkNames = ['West wing', 'East wing'];
          for (let j = 0; j < L.length - 1; j++) { L[j].next = [L[j + 1].id]; Rr[j].next = [Rr[j + 1].id]; }
          L.forEach((t) => t.branch = 'a'); Rr.forEach((t) => t.branch = 'b');
          prev = [L[L.length - 1], Rr[Rr.length - 1]];
        }
      }
      function link(prevs, t) { for (const p of prevs) p.next = [t.id]; }
      const last = tiles.find((t) => t.kind === 'final'); last.next = [];
      return { kind: 'run', w: W, h: H, tiles, start: 0, rooms: [] };
    },
  };
  function mk(id, x, y, spec) { const [kind, trap] = spec.split(':'); return { id, x, y, kind, trap, next: [] }; }

  /* ---------- board renderer with camera ---------- */
  Kit.board = function (host, layout, { biome = 'tower', mode = 'auto', onTile, interactive = true, chitSize, badges = 'glyph', label = 'Floor plan' } = {}) {
    host.classList.add('k-board');
    host.setAttribute('role', 'group'); host.setAttribute('aria-label', label);
    const world = h('div', { class: 'k-world' });
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'k-paths'); svg.setAttribute('width', layout.w); svg.setAttribute('height', layout.h); svg.setAttribute('aria-hidden', 'true');
    world.style.width = layout.w + 'px'; world.style.height = layout.h + 'px';
    world.append(svg); host.append(world);
    const byId = new Map(layout.tiles.map((t) => [t.id, t]));
    const lines = new Map();
    for (const t of layout.tiles) for (const n of t.next) {
      const u = byId.get(n); const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      ln.setAttribute('x1', t.x); ln.setAttribute('y1', t.y); ln.setAttribute('x2', u.x); ln.setAttribute('y2', u.y);
      if (t.branch || u.branch) ln.setAttribute('class', 'branch');
      svg.append(ln); lines.set(t.id + '>' + n, ln);
    }
    for (const r of layout.rooms || []) {
      const el = h('div', { class: 'k-room', 'data-boss': r.boss, style: { left: r.x + 'px', top: r.y + 'px' } }, h('b', null, r.title), h('small', null, r.sub));
      world.append(el); r.el = el;
    }
    const chits = new Map();
    const renderChit = (t) => {
      const k = KIND[t.kind];
      const name = Kit.tileName(t);
      const el = h(interactive ? 'button' : 'div', { class: 'k-chit', type: interactive ? 'button' : null, 'data-cat': k.cat, 'data-id': t.id, 'aria-label': name + (t.level ? ', level ' + t.level : ''),
        style: { left: t.x + 'px', top: t.y + 'px', border: '0', padding: '0', cursor: interactive ? 'pointer' : 'default' } });
      if (chitSize) el.style.setProperty('--size', chitSize + 'px');
      el.append(Kit.img(Kit.tileArt(t, biome), '', 'art'));
      if (badges === 'glyph' && k.glyph) el.append(h('span', { class: 'badge', 'aria-hidden': 'true' }, Kit.img(k.glyph)));
      if (badges === 'level' && t.level) el.append(h('span', { class: 'lvl', 'aria-hidden': 'true' }, t.level));
      if (onTile && interactive) el.addEventListener('click', (e) => { if (!api.suppressClick) onTile(t, el, e); });
      return el;
    };
    for (const t of layout.tiles) { const el = renderChit(t); chits.set(t.id, el); world.append(el); }

    // camera
    const cam = { s: 1, x: 0, y: 0, follow: mode !== 'free', user: false };
    const vp = () => ({ w: host.clientWidth, h: host.clientHeight });
    const fitScale = () => { const v = vp(); return Math.min(v.w / layout.w, v.h / layout.h); };
    const widthScale = () => vp().w / layout.w;
    const apply = (glide) => {
      world.classList.toggle('glide', !!glide && !Kit.reduced());
      world.style.transform = `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})`;
      api.onCamera && api.onCamera(cam);
    };
    const clampCam = () => {
      const v = vp(); const ww = layout.w * cam.s, wh = layout.h * cam.s;
      cam.x = ww <= v.w ? (v.w - ww) / 2 : Kit.clamp(cam.x, v.w - ww, 0);
      cam.y = wh <= v.h ? (v.h - wh) / 2 : Kit.clamp(cam.y, v.h - wh, 0);
    };
    const api = {
      el: host, world, layout, byId, chits, lines, cam, biome,
      chit: (id) => chits.get(id),
      tile: (id) => byId.get(id),
      // 'fit' shows the whole board; 'follow' fits the width and keeps a point in view (long boards)
      frame(glide = true) {
        const fs = fitScale();
        if (layout.kind !== 'run' || mode === 'fit') { if (!cam.user) cam.s = fs; cam.follow = false; }
        else if (!cam.user) { cam.s = widthScale(); }
        clampCam(); apply(glide);
      },
      focus(x, y, glide = true, bias = .58) { // keep (x,y) at `bias` of the viewport height (a little below centre: you look ahead)
        if (cam.user) return;
        const v = vp(); cam.x = v.w / 2 - x * cam.s; cam.y = v.h * bias - y * cam.s; clampCam(); apply(glide);
      },
      focusTwo(a, b, glide = true) { const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2; api.focus(x, y, glide, .5); },
      focusBox(list, glide = true) { const ys = list.map((t) => t.y); api.focus(list[0].x, (Math.min(...ys) + Math.max(...ys)) / 2, glide, .5); },
      recentre() { cam.user = false; api.frame(true); api.onRecentre && api.onRecentre(); },
      toScreen(x, y) { return { x: cam.x + x * cam.s, y: cam.y + y * cam.s }; },
      isLong: () => layout.kind === 'run',
      setTile(id, patch) { const t = byId.get(id); Object.assign(t, patch); const old = chits.get(id); const el = renderChit(t); old.replaceWith(el); chits.set(id, el); return el; },
      rerender() { for (const t of layout.tiles) api.setTile(t.id, {}); },
      suppressClick: false,
    };
    // user pan / pinch / wheel (never in the way of a chit drag: the dragger sets api.lock)
    const pts = new Map(); let panStart = null; let pinch0 = null; let lastTap = 0;
    host.addEventListener('pointerdown', (e) => {
      if (api.lock) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) panStart = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, moved: false };
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), s: cam.s }; }
      const now = performance.now(); if (now - lastTap < 300 && e.target === host) api.recentre(); lastTap = now;
    });
    host.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId) || api.lock) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2 && pinch0) { const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); cam.s = Kit.clamp(pinch0.s * d / pinch0.d, fitScale() * .9, 2.2); cam.user = true; clampCam(); apply(false); return; }
      if (panStart) { const dx = e.clientX - panStart.x, dy = e.clientY - panStart.y;
        if (!panStart.moved && Math.hypot(dx, dy) > 8) { panStart.moved = true; }
        if (panStart.moved) { cam.x = panStart.cx + dx; cam.y = panStart.cy + dy; const before = { x: cam.x, y: cam.y }; clampCam();
          if (Math.abs(before.y - cam.y) + Math.abs(before.x - cam.x) < 400) { cam.user = true; api.suppressClick = true; } apply(false); api.onPan && api.onPan(); } }
    });
    const end = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch0 = null; if (!pts.size) { panStart = null; setTimeout(() => { api.suppressClick = false; }, 0); } };
    host.addEventListener('pointerup', end); host.addEventListener('pointercancel', end);
    host.addEventListener('wheel', (e) => { e.preventDefault(); if (e.ctrlKey) { cam.s = Kit.clamp(cam.s * (1 - e.deltaY * .01), fitScale() * .9, 2.2); } else { cam.y -= e.deltaY; cam.x -= e.deltaX; } cam.user = true; clampCam(); apply(false); api.onPan && api.onPan(); }, { passive: false });
    new ResizeObserver(() => { api.frame(false); api.onResize && api.onResize(); }).observe(host);
    requestAnimationFrame(() => api.frame(false));
    return api;
  };

  /* ---------- the demo finger ---------- */
  Kit.finger = function (screen) {
    const f = h('div', { class: 'k-finger', 'aria-hidden': 'true' }); screen.append(f);
    const at = (el, dx = 0, dy = 0) => { const s = screen.getBoundingClientRect(); const r = el.getBoundingClientRect(); return { x: r.left - s.left + r.width / 2 + dx, y: r.top - s.top + r.height / 2 + dy }; };
    return {
      el: f,
      async move(el, dx, dy) { const p = el.x != null ? el : at(el, dx, dy); f.classList.add('on'); f.style.left = p.x + 'px'; f.style.top = p.y + 'px'; await Kit.sleep(460); return p; },
      async tap(el, dx, dy) { await this.move(el, dx, dy); f.classList.add('press'); await Kit.sleep(120); f.classList.remove('press'); if (el.click) el.click(); await Kit.sleep(220); },
      async press(el, ms) { await this.move(el); f.classList.add('press'); await Kit.sleep(ms); f.classList.remove('press'); },
      jump(p) { f.classList.add('fast'); f.style.left = p.x + 'px'; f.style.top = p.y + 'px'; f.classList.remove('fast'); },
      hide() { f.classList.remove('on'); },
      at,
    };
  };

  /* ---------- the looped demo ---------- */
  Kit.demo = function (screen, script, { onStop } = {}) {
    let run = 0; const api = { running: false, button: null };
    const abortable = (id) => (ms) => new Promise((res, rej) => setTimeout(() => (id === run && api.running ? res() : rej(new Error('stop'))), Kit.reduced() ? Math.min(ms, 120) : ms));
    api.start = async () => {
      if (api.running) return; api.running = true; const id = ++run; if (api.button) api.button.setAttribute('aria-pressed', 'true');
      const wait = abortable(id);
      try { for (;;) { await script(wait, () => id === run && api.running); await wait(800); } } catch (e) { if (e.message !== 'stop') console.error(e); }
    };
    api.stop = () => { if (!api.running) return; api.running = false; run++; if (api.button) api.button.setAttribute('aria-pressed', 'false'); onStop && onStop(); };
    // a real touch stops the demo, so the person can take over at once
    screen.addEventListener('pointerdown', (e) => { if (e.isTrusted && api.running) api.stop(); }, true);
    return api;
  };

  /* ---------- pointer drag with a lifted ghost ---------- */
  // opts: root (screen), source(el)→payload|null, ghost(payload)→el, targets(payload)→[{el, ok, reason, data}],
  //       onLift(payload), onHover(target|null, payload), onDrop(target, payload), onCancel(payload), longPress ms for touch (0 = move threshold), lockBoard (board api)
  Kit.dragger = function (opts) {
    const { root } = opts; const lift = opts.lift || 56;
    let cur = null;
    const begin = (payload, x, y, srcEl) => {
      const g = opts.ghost(payload); g.classList.add('k-ghost'); Object.assign(g.style, { position: 'absolute', zIndex: 150, pointerEvents: 'none', left: '0', top: '0', transition: 'none' });
      root.append(g);
      const targets = opts.targets(payload);
      cur = { payload, g, targets, hover: null, srcEl };
      if (opts.board) opts.board.lock = true;
      srcEl && srcEl.classList.add('k-lifted');
      opts.onLift && opts.onLift(payload, targets);
      move(x, y);
    };
    const move = (x, y) => {
      if (!cur) return;
      const s = root.getBoundingClientRect();
      const gx = x - s.left, gy = y - s.top - lift;
      cur.g.style.transform = `translate(${gx - cur.g.offsetWidth / 2}px, ${gy - cur.g.offsetHeight / 2}px) scale(1.12)`;
      // hit test at the ghost's centre: the nearest target within 40 px
      let best = null, bd = 44;
      for (const t of cur.targets) { const r = t.el.getBoundingClientRect(); const cx = r.left - s.left + r.width / 2, cy = r.top - s.top + r.height / 2; const d = Math.hypot(cx - gx, cy - gy) - Math.min(r.width, r.height) / 2 + 20; if (d < bd) { bd = d; best = t; } }
      if (best !== cur.hover) { cur.hover = best; opts.onHover && opts.onHover(best, cur.payload, cur.g); }
    };
    const finish = (cancel) => {
      if (!cur) return; const c = cur; cur = null;
      if (opts.board) opts.board.lock = false;
      c.srcEl && c.srcEl.classList.remove('k-lifted');
      c.g.remove();
      if (!cancel && c.hover && c.hover.ok) opts.onDrop(c.hover, c.payload); else opts.onCancel && opts.onCancel(c.payload, c.hover);
      opts.onEnd && opts.onEnd();
    };
    root.addEventListener('pointerdown', (e) => {
      const src = e.target.closest(opts.selector); if (!src || !root.contains(src)) return;
      const payload = opts.source(src); if (payload == null) return;
      const x0 = e.clientX, y0 = e.clientY; let lx = x0, ly = y0; let started = false; let timer = null;
      const touchy = e.pointerType !== 'mouse';
      const lp = touchy ? (opts.longPress ?? 250) : 0;
      const kill = () => { clearTimeout(timer); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', cc); };
      const start = () => { if (started) return; started = true; if (opts.board) { opts.board.suppressClick = true; } begin(payload, lx, ly, src); };
      if (lp) timer = setTimeout(start, lp);
      const mv = (ev) => {
        lx = ev.clientX; ly = ev.clientY;
        if (started) { ev.preventDefault(); move(lx, ly); return; }
        const dx = lx - x0, dy = ly - y0; const d = Math.hypot(dx, dy);
        if (lp && d > 8) { // moved before the long press: let the tray scroll sideways, but an upward flick lifts (Card Guardians)
          if (opts.flickUp && dy < -10 && Math.abs(dy) > Math.abs(dx) * 1.2) { clearTimeout(timer); start(); return; }
          kill(); return;
        }
        if (!lp && d > 6) start();
      };
      const up = () => { kill(); if (started) { finish(false); setTimeout(() => { if (opts.board) opts.board.suppressClick = false; }, 0); } };
      const cc = () => { kill(); if (started) finish(true); };
      window.addEventListener('pointermove', mv, { passive: false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', cc);
    });
    document.addEventListener('keydown', (e) => { if (cur && e.key === 'Escape') finish(true); });
    // scripted drag for the demo: same code path, synthetic coordinates
    return {
      get active() { return !!cur; },
      async simulate(srcEl, dstEl, finger, ms = 900) {
        const payload = opts.source(srcEl); if (payload == null) return;
        const a = srcEl.getBoundingClientRect(), b = dstEl.getBoundingClientRect(); const s = root.getBoundingClientRect();
        if (finger) { await finger.move(srcEl); finger.el.classList.add('press'); await Kit.sleep(260); }
        const ax = a.left + a.width / 2, ay = a.top + a.height / 2, bx = b.left + b.width / 2, by = b.top + b.height / 2 + lift;
        begin(payload, ax, ay, srcEl);
        const n = Kit.reduced() ? 2 : Math.max(8, Math.round(ms / 30));
        for (let i = 1; i <= n; i++) { const k = i / n; const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; const x = ax + (bx - ax) * e, y = ay + (by - ay) * e; move(x, y); if (finger) finger.jump({ x: x - s.left, y: y - s.top }); await Kit.sleep(ms / n); }
        await Kit.sleep(380);
        finish(false);
        if (finger) finger.el.classList.remove('press');
      },
      cancel: () => finish(true),
    };
  };

  /* ---------- long press ---------- */
  Kit.longPress = function (el, ms, cb) {
    let t = null; let x0 = 0, y0 = 0;
    el.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; t = setTimeout(() => { t = null; cb(e); el._lp = true; setTimeout(() => { el._lp = false; }, 400); }, ms); });
    el.addEventListener('pointermove', (e) => { if (t && Math.hypot(e.clientX - x0, e.clientY - y0) > 8) { clearTimeout(t); t = null; } });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => el.addEventListener(n, () => { clearTimeout(t); t = null; }));
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  };

  /* ---------- the party (the 8 h save's D6 raid: four paladins from the Inspection Bureau) ---------- */
  Kit.HEROES = [
    { id: 'h1', name: 'Dame Odile Brassbuckle', cls: 'paladin', hp: 100, max: 2840, status: [] },
    { id: 'h2', name: 'Sir Hollis Writ', cls: 'knight', hp: 100, max: 3120, status: ['winded'] },
    { id: 'h3', name: 'Sister Dorne Ledger', cls: 'cleric', hp: 100, max: 2210, status: [] },
    { id: 'h4', name: 'Sir Bertram Stamp', cls: 'paladin', hp: 100, max: 2960, status: [] },
  ];
  Kit.CLASS = { paladin: 'Paladin', knight: 'Knight', cleric: 'Cleric', mage: 'Mage', ranger: 'Ranger', rogue: 'Rogue', bard: 'Bard', barbarian: 'Barbarian' };
  // class glyphs drawn as tiny SVGs (no emoji): shield, sword, cross, star, bow, dagger, note, axe
  const G = {
    paladin: '<path d="M8 1 14 3v5c0 3.5-2.6 6-6 7-3.4-1-6-3.5-6-7V3z" fill="currentColor"/><path d="M8 4v8M5 7h6" stroke="#fff" stroke-width="1.6"/>',
    knight: '<path d="M8 1l2 2-1 7H7L6 3z M4 11h8v1.6H4z M7 12.5h2V15H7z" fill="currentColor"/>',
    cleric: '<path d="M6.5 1h3v4.5H14v3H9.5V15h-3V8.5H2v-3h4.5z" fill="currentColor"/>',
    mage: '<path d="M8 1l1.8 4.6L14.6 6l-3.7 3.1 1.2 4.8L8 11.3 3.9 13.9l1.2-4.8L1.4 6l4.8-.4z" fill="currentColor"/>',
    ranger: '<path d="M3 2c6 1 9 5 10 11M3 2l10 11" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M2 14 12 4" stroke="currentColor" stroke-width="1.4"/>',
    rogue: '<path d="M12.5 1.5 14.5 3.5 6 12 4 10z M3 11l2 2-2.5 2.5-2-2z" fill="currentColor"/>',
    bard: '<path d="M6 2h8v2.2L8 5.3V12a2.5 2.5 0 1 1-2-2.4z" fill="currentColor"/>',
    barbarian: '<path d="M7 1h2v14H7z M9 2c4 0 5 3 5 5-2-1-3-1-5-1z M7 2C3 2 2 5 2 7c2-1 3-1 5-1z" fill="currentColor"/>',
  };
  Kit.classGlyph = (cls) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 16 16'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = G[cls] || G.knight; return s; };
  // heroes use the idle frame of the class strip (docs/51 §8.2: the ornate _2 variants are dropped from selection)
  Kit.heroArt = (cls) => `characters/${cls}_a_01.webp`;
  Kit.hero = (cls, size = 40, cls2 = '') => h('span', { class: 'k-hero ' + cls2, role: 'img', 'aria-hidden': 'true',
    style: { display: 'inline-block', width: size + 'px', height: size + 'px', background: `url(${Kit.art(Kit.heroArt(cls))}) 0 50% / 200% auto no-repeat`, flex: 'none' } });

  Kit.MONSTERS = [
    { id: 'm1', name: 'Cragwell', art: 'ogre_bouncer_a', pwr: 2500 }, { id: 'm2', name: 'Zoglet', art: 'goblin_grunt_a', pwr: 1400 },
    { id: 'm3', name: 'Clobber', art: 'orc_union_rep', pwr: 1000 }, { id: 'm4', name: 'Lady Sludgemire', art: 'slime_intern_a', pwr: 3100 },
    { id: 'm5', name: 'Gristle', art: 'minotaur_middle_manager', pwr: 2900 }, { id: 'm6', name: 'Pell', art: 'imp_marketing_a', pwr: 900 },
    { id: 'm7', name: 'Ossian', art: 'skeleton_clerk_a', pwr: 1250 }, { id: 'm8', name: 'Mother Tallow', art: 'lich_accountant', pwr: 3600 },
    { id: 'm9', name: 'Grout', art: 'gargoyle_night_guard', pwr: 2200 }, { id: 'm10', name: 'Webster', art: 'spider_hr_a', pwr: 1700 },
    { id: 'm11', name: 'Tinker Vex', art: 'kobold_trap_technician', pwr: 800 }, { id: 'm12', name: 'Wailing Wendy', art: 'banshee_receptionist', pwr: 1900 },
    { id: 'm13', name: 'Ember Ledgerfang', art: 'dragon_cfo', pwr: 4200 }, { id: 'm14', name: 'Howl', art: 'werewolf_night_lead', pwr: 2700 },
    { id: 'm15', name: 'Chestnut', art: 'mimic_accountant_a', pwr: 1600 }, { id: 'm16', name: 'Dispatch', art: 'hellhound_courier', pwr: 2050 },
  ];
  // the monster sheets hold two frames side by side: show the first
  Kit.monster = (m, size = 44) => h('span', { class: 'k-mon', role: 'img', 'aria-label': m.name,
    style: { display: 'inline-block', width: size + 'px', height: size + 'px', background: `url(${Kit.art('monsters/' + m.art + '_01.webp')}) 0 50% / 200% auto no-repeat`, flex: 'none' } });

  window.Kit = Kit;
})();
