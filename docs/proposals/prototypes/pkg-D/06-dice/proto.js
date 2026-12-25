(function () {
  'use strict';
  const DS = window.DS; const $ = (s, r = document) => r.querySelector(s);
  const app = $('#app'); const board = $('#board'); const world = $('#world'); const roll = $('#roll'); const wGold = $('#w-gold');
  const goldOdo = new DS.Odometer($('#g-n'), 45000);
  const KINDS = ['start', 'minion_room', 'path', 'corridor', 'trap', 'vault', 'shrine', 'build', 'campfire', 'trap', 'memo', 'mini', 'path', 'card_shrine', 'minion_room', 'vault', 'trap', 'corridor', 'mid', 'path', 'shrine', 'trap', 'campfire', 'final'];
  const TC = { trap: 'var(--v9-tomato)', vault: 'var(--v9-mustard)', shrine: 'var(--v9-sky)', card_shrine: 'var(--v9-sky)', mini: 'var(--v9-plum)', mid: 'var(--v9-plum)', final: 'var(--v9-plum)', minion_room: 'var(--v9-teal)', build: 'var(--v9-ink-2)' };
  const NAMES = { start: 'Start', minion_room: 'Monster Room', path: 'Path', corridor: 'Corridor', trap: 'Trap', vault: 'Vault', shrine: 'Shrine', build: 'Build site (fork)', campfire: 'Campfire', memo: 'Memo', mini: 'Mini-boss', card_shrine: 'Card shrine', mid: 'Mid-boss', final: 'Final boss' };
  let P = []; let tiles = []; let W = 390, VH = 500; const WH = 1000;
  function layout() {
    W = board.clientWidth; VH = board.clientHeight; P = [];
    const xs = [0.15, 0.38, 0.62, 0.85].map((f) => f * W);
    KINDS.forEach((k, i) => { const row = Math.floor(i / 4); const col = i % 4; const x = row % 2 ? xs[3 - col] : xs[col]; P.push([x, WH - 70 - row * 150]); });
    world.innerHTML = P.slice(1).map((p, i) => { const a = P[i]; const dx = p[0] - a[0], dy = p[1] - a[1]; return `<span class="dc-link" style="left:${a[0]}px;top:${a[1]}px;width:${Math.hypot(dx, dy)}px;transform:rotate(${Math.atan2(dy, dx)}rad)"></span>`; }).join('') +
      P.map((p, i) => `<span class="dc-tile" style="left:${p[0]}px;top:${p[1]}px;--tc:${TC[KINDS[i]] || 'var(--v9-tab-dk)'};background-image:url(../shared/tiles/basement-${KINDS[i]}.webp)"></span>`).join('') + '<span class="dc-token" id="token"></span>';
    tiles = [...world.querySelectorAll('.dc-tile')];
  }
  let at = 0; let cam = 0; let speed = 1; let busy = false; let timers = [];
  const T = (ms, fn) => timers.push(setTimeout(fn, DS.ms(ms)));
  const token = () => $('#token');
  function place(i) { const t = token(); t.style.left = P[i][0] + 'px'; t.style.top = P[i][1] + 'px'; }
  function camTarget(i) { return Math.max(0, Math.min(WH - VH, P[i][1] - VH * 0.62)); }
  function setCam(y) { cam = y; world.style.transform = `translateY(${-y}px)`; }
  function easeCam(y, ms = 320) {
    if (DS.reduced()) { setCam(y); return; } const from = cam; const t0 = performance.now(); const D = DS.ms(ms);
    const e = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
    const step = (t) => { const p = Math.min(1, (t - t0) / D); setCam(from + (y - from) * e(p)); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
  }
  function hope(on) { tiles.forEach((t, i) => t.classList.toggle('is-hope', on && i > at && i <= at + 6)); }
  const here = () => { $('#here').innerHTML = `<b>Here</b> ${NAMES[KINDS[at]]} <span aria-hidden="true">·</span> <b>Ahead</b> Mini-boss in ${Math.max(0, 11 - at)}`; };

  /* ---------------------------------------------------------------- hold to roll */
  let charge = 0, chargeRaf = 0, holdStart = 0, rattleT = 0;
  function startHold() {
    if (busy) return; holdStart = performance.now(); roll.classList.add('is-charging'); roll.style.setProperty('--charge-on', 1); hope(true); DS.sound('rattle');
    rattleT = setInterval(() => DS.sound('rattle'), DS.ms(240));
    const step = (t) => { charge = Math.min(1, (t - holdStart) / DS.ms(600)); roll.style.setProperty('--charge', charge); if (roll.classList.contains('is-charging')) chargeRaf = requestAnimationFrame(step); }; chargeRaf = requestAnimationFrame(step);
  }
  function release(result) {
    if (busy) return; clearInterval(rattleT); cancelAnimationFrame(chargeRaf); roll.classList.remove('is-charging'); roll.style.setProperty('--charge-on', 0); roll.style.setProperty('--charge', 0);
    busy = true; throwDie(result ?? next.shift() ?? 1 + Math.floor(Math.random() * 6));
  }
  roll.addEventListener('pointerdown', (e) => { if (e.button === 0) startHold(); });
  roll.addEventListener('pointerup', () => { if (roll.classList.contains('is-charging')) release(); });
  roll.addEventListener('pointerleave', () => { if (roll.classList.contains('is-charging')) release(); });
  roll.addEventListener('click', (e) => { if (e.detail === 0 && !busy) { startHold(); release(); } }); // keyboard Enter / Space
  let next = [];

  /* ---------------------------------------------------------------- throw, tumble, thunk */
  const FACE = { 1: [0, 0], 2: [90, 0], 3: [0, -90], 4: [0, 90], 5: [-90, 0], 6: [0, 180] };
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const FACES = [[1, 'translateZ(32px)'], [6, 'rotateY(180deg) translateZ(32px)'], [3, 'rotateY(90deg) translateZ(32px)'], [4, 'rotateY(-90deg) translateZ(32px)'], [5, 'rotateX(90deg) translateZ(32px)'], [2, 'rotateX(-90deg) translateZ(32px)']];
  function throwDie(n) {
    const th = document.createElement('div'); th.className = 'dc-thrower';
    th.innerHTML = '<span class="dc-shadow"></span><div class="dc-cube">' + FACES.map(([f, tr]) => `<div class="dc-face6" style="transform:${tr}">${[...Array(9)].map((_, i) => `<i class="${PIPS[f].includes(i) ? 'on' : ''}"></i>`).join('')}</div>`).join('') + '</div>';
    app.appendChild(th); const cube = th.querySelector('.dc-cube');
    const a = DS.rel(roll.querySelector('.dc-mini-die'), app); const b = DS.rel(board, app); const bx = b.x + b.w / 2, by = b.y + b.h * 0.45;
    const [fx, fy] = FACE[n];
    hope(false); DS.sound('whoosh');
    if (DS.reduced()) {
      th.style.transform = `translate(${bx}px,${by}px)`; cube.style.transform = `rotateX(${fx}deg) rotateY(${fy}deg)`; th.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DS.ms(150) });
      DS.sound('thunk'); DS.haptic('medium', th); showResult(n, bx, by); T(150, () => move(n, th)); return;
    }
    th.animate([{ transform: `translate(${a.cx}px,${a.cy}px) scale(.55)` }, { transform: `translate(${(a.cx + bx) / 2}px,${Math.min(a.cy, by) - 110}px) scale(1.2)`, offset: 0.5 }, { transform: `translate(${bx}px,${by}px) scale(1)` }],
      { duration: DS.ms(280), easing: 'cubic-bezier(.3,.1,.5,1)', fill: 'forwards' });
    const sx = 720 + Math.random() * 360, sy = 540 + Math.random() * 360;
    cube.animate([{ transform: 'rotateX(0) rotateY(0) rotateZ(0)' }, { transform: `rotateX(${fx + sx}deg) rotateY(${fy + sy}deg) rotateZ(40deg)`, offset: 0.7 }, { transform: `rotateX(${fx + 720}deg) rotateY(${fy + 360}deg) rotateZ(0deg)` }],
      { duration: DS.ms(880), easing: 'cubic-bezier(.25,.6,.3,1)', fill: 'forwards' });
    for (let i = 0; i < 5; i++) T(280 + i * 120, () => DS.sound('rattle'));
    T(880, () => { DS.sound('thunk'); DS.haptic('medium', th); th.animate([{ transform: `translate(${bx}px,${by}px) scale(1.25)` }, { transform: `translate(${bx}px,${by}px) scale(.94)`, offset: 0.6 }, { transform: `translate(${bx}px,${by}px) scale(1)` }],
      { duration: DS.ms(280), easing: 'cubic-bezier(.3,1.6,.6,1)', fill: 'forwards' }); showResult(n, bx, by); });
    T(1000, () => move(n, th));
  }
  function showResult(n, x, y) {
    const r = document.createElement('div'); r.className = 'dc-result'; r.textContent = n; r.style.left = x + 'px'; r.style.top = y - 92 + 'px'; app.appendChild(r);
    r.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1, offset: 0.6 }, { transform: 'scale(1)', opacity: 1 }], { duration: DS.ms(DS.reduced() ? 1 : 300), easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'forwards' });
    setTimeout(() => r.animate([{ opacity: 1 }, { opacity: 0 }], { duration: DS.ms(200), fill: 'forwards' }).onfinish = () => r.remove(), DS.ms(900));
  }
  /* ---------------------------------------------------------------- camera once, then hops with rising pitch and squash */
  function move(n, th) {
    const dest = Math.min(KINDS.length - 1, at + n); easeCam(camTarget(dest), 320);
    const hopMs = Math.max(110, 220 / speed); const start = at;
    for (let k = 1; k <= dest - start; k++) {
      T((k - 1) * hopMs, () => {
        const i = start + k; const t = token(); place(i - 1); const [x0, y0] = P[i - 1]; const [x1, y1] = P[i];
        DS.sound('hop', (k - 1) * 1);
        if (DS.reduced()) { at = i; place(at); }
        else {
          t.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${(x1 - x0) / 2}px,${(y1 - y0) / 2 - 34}px) scale(1.04)`, offset: 0.5 }, { transform: `translate(${x1 - x0}px,${y1 - y0}px) scale(1,.9)`, offset: 0.85 }, { transform: `translate(${x1 - x0}px,${y1 - y0}px) scale(1)` }],
            { duration: DS.ms(hopMs), easing: 'linear' }).onfinish = () => { at = i; place(at); };
        }
      });
    }
    T((dest - start) * hopMs + 40, () => { th.animate([{ opacity: 1 }, { opacity: 0 }], { duration: DS.ms(200), fill: 'forwards' }).onfinish = () => th.remove(); land(dest); });
  }
  function land(i) {
    at = i; place(at); here(); const tile = tiles[i]; tile.classList.remove('is-stamp'); void tile.offsetWidth; tile.classList.add('is-stamp'); DS.sound('stamp'); DS.haptic('light', tile);
    const k = KINDS[i];
    if (k === 'trap') { DS.floatText(tile, '+27', { rise: 28 }); $('#ticker').textContent = 'Trap sprung: +27 gold from the visitors.';
      DS.chits(tile, wGold, 4, { onLand: (j, last) => { DS.sound('tick', j + 2); DS.bump(wGold, last); if (j === 0) goldOdo.to(goldOdo.value + 27); } }); busy = false; }
    else if (k === 'build') { $('#ticker').textContent = 'A fork: pick the route.'; fork(i); }
    else busy = false;
  }
  function fork(i) {
    DS.sound('flip'); const f = document.createElement('div'); f.className = 'dc-fork'; const tp = DS.rel(token(), app); f.style.left = Math.max(130, Math.min(app.clientWidth - 130, tp.cx)) + 'px'; f.style.top = tp.y - 64 + 'px';
    f.innerHTML = '<button type="button" class="ds-press" data-go="2">Left<small>3 traps</small></button><button type="button" class="ds-press" data-go="3">Right<small>Vault, more loot</small></button>';
    app.appendChild(f); f.animate([{ transform: 'translate(-50%, 40px) scale(.6)', opacity: 0 }, { transform: 'translate(-50%, 0) scale(1)', opacity: 1 }], { duration: DS.ms(DS.reduced() ? 1 : 280), easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'forwards' });
    f.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (!b) return; DS.sound('tap'); DS.haptic('light', b); f.remove(); const th = document.createElement('div'); app.appendChild(th); move(+b.dataset.go, th); });
  }
  $('#speed').addEventListener('click', () => { speed = speed === 4 ? 1 : speed * 2; $('#speed').textContent = 'x' + speed; $('#speed').setAttribute('aria-label', `Raid speed x${speed}. Tap to change`); DS.sound('tap'); DS.haptic('tick', $('#speed')); });
  document.querySelector('.dc-auto').addEventListener('click', (e) => { DS.sound('tap'); DS.floatText(e.currentTarget, 'Pop-over: see 07', { cls: 'is-good', dy: -40 }); });

  window.D = {
    reset() { timers.forEach(clearTimeout); timers = []; app.querySelectorAll('.dc-thrower,.dc-result,.dc-fork').forEach((n) => n.remove()); layout(); at = 0; place(0); setCam(camTarget(0)); busy = false; next = [4, 3]; here(); goldOdo.set(45000);
      roll.classList.remove('is-charging'); roll.style.setProperty('--charge-on', 0); clearInterval(rattleT); },
    demoHold(ms) { const fx = DS.fxLayer(roll); const r = DS.rel(roll, fx); const dot = document.createElement('i'); dot.className = 'pf-finger'; dot.style.left = r.cx + 'px'; dot.style.top = r.cy + 'px'; fx.appendChild(dot);
      roll.classList.add('is-pressed'); startHold(); T(ms, () => { roll.classList.remove('is-pressed'); dot.classList.add('is-up'); setTimeout(() => dot.remove(), 300); release(); }); },
    demoTap() { this.demoHold(90); },
    pick() { const b = app.querySelector('.dc-fork [data-go="3"]'); if (b) DS.tap(b); },
  };
  new ResizeObserver(() => { if (!busy) { layout(); place(at); setCam(camTarget(at)); } }).observe(board);
})();
