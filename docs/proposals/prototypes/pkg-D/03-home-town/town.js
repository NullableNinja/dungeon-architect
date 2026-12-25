(function () {
  'use strict';
  const DS = window.DS; const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app'); const host = $('#host'); const view = $('#view'); const street = $('#street');
  const shell = DS.mountShell(app, { tab: 'town', defend: 'ready', gold: 912200, onTab: (to) => { if (to !== 'town') { DS.floatText(shell.bar.querySelector(`[data-tab="${to}"]`), 'see 02', { cls: 'is-good', dy: -46 }); setTimeout(() => shell.setTab('town', true), DS.ms(600)); } } });
  shell.setBadge('crew', '');

  /* ---------------------------------------------------------------- the street (design height 728; scaled to the screen) */
  const W = 1540; const Z = 0.78; // design width; the street is drawn at 728 px tall and shown at 78%
  const B = [ // two rows, like a pop-up book: the terrace behind, the street in front. Package B owns the final list.
    { id: 'office', row: 'back', label: 'Dungeon Office', x: 10, w: 240, h: 300, sign: '../shared/ui/ui-dungeons.webp', look: 'gate', caption: 'Opens Dungeons', to: 'dungeons' },
    { id: 'tavern', row: 'front', label: 'Tavern', x: 170, w: 260, h: 300, sign: '../shared/ui/ui-tavern.webp', look: 'tavern', dot: true, caption: 'Free hire' },
    { id: 'smith', row: 'front', label: 'Blacksmith', x: 480, w: 270, h: 270, sign: '../shared/ui/ui-blacksmith.webp', look: 'forge', count: 3, caption: '3 upgrades' },
    { id: 'hq', row: 'back', label: 'Company HQ', x: 700, w: 220, h: 320, sign: '../shared/ui/ui-company.webp', look: 'tower', dot: true, caption: '1 sealed envelope', to: 'hq' },
    { id: 'training', row: 'front', label: 'Training Hall', x: 880, w: 220, h: 250, sign: '../shared/ui/stat-might.webp', look: 'hall', caption: 'Lv 40/50' },
    { id: 'treasury', row: 'back', label: 'Treasury', x: 1080, w: 210, h: 250, sign: '../shared/ui/stat-chest.webp', look: 'vault', timer: '2h 10m', caption: 'Free crate in 2h' },
    { id: 'market', row: 'front', label: 'Market', x: 1180, w: 190, h: 220, sign: '../shared/company/talent_finance_01.webp', look: 'stall', lock: 'D15', caption: 'Opens at dungeon 15' },
    { id: 'notice', row: 'front', label: 'Notice Board', x: 1400, w: 120, h: 200, sign: '../shared/ui/emblem-goal_today.webp', look: 'kiosk', count: 2, caption: 'Daily Briefing' },
  ];
  const LOOK = {
    gate: { wall: '#4a3d39', roof: '#241c1a', rcls: 'crenel', wh: '82%', rh: '12%', st: '20%', dw: '44%', dh: '46%', win: [], chim: null },
    tavern: { wall: '#d2ab7c', roof: '#16695f', wh: '58%', rh: '40%', st: '-2%', win: [[18, 30], [66, 30]], chim: [70, 8], smoke: [74, 6] },
    forge: { wall: '#8c5f34', roof: '#3a2f2c', rcls: 'flat', wh: '62%', rh: '30%', st: '0%', dw: '38%', dh: '36%', win: [[14, 46]], chim: [16, 2], smoke: [20, 0], sparks: [50, 66] },
    hall: { wall: '#e7d8bd', roof: '#92250b', rcls: 'flat', wh: '64%', rh: '28%', st: '6%', win: [[14, 40], [70, 40]], chim: null },
    vault: { wall: '#ecd29c', roof: '#b07a0d', rcls: 'dome', wh: '62%', rh: '30%', st: '8%', dw: '32%', win: [], chim: null },
    tower: { wall: '#55296f', roof: '#23304b', rcls: 'spire', wh: '66%', rh: '36%', st: '4%', win: [[18, 30], [66, 30], [18, 58], [66, 58]], chim: null },
    stall: { wall: '#d2ab7c', roof: '', rcls: 'awning', wh: '56%', rh: '18%', st: '14%', dw: '60%', dh: '24%', win: [], chim: null },
    kiosk: { wall: '#8c5f34', roof: '#3a2f2c', rcls: 'flat', wh: '82%', rh: '12%', st: '12%', dw: '0%', win: [], chim: null },
  };
  street.innerHTML = '<div class="tw-ridge"></div><div class="tw-ground"></div>' + [450, 860, 1165, 1385].map((x) => `<span class="tw-lamp" style="left:${x}px" aria-hidden="true"></span>`).join('') +
    B.map((b) => {
      const L = LOOK[b.look];
      const badge = b.dot ? '<i class="ds-badge ds-badge--dot tw-badge" style="top:-6px;left:calc(50% + 30px)"></i>'
        : b.count ? `<i class="ds-badge ds-badge--count tw-badge" style="top:-8px;left:calc(50% + 26px)">${b.count}</i>`
        : b.timer ? `<i class="ds-badge ds-badge--timer tw-badge" style="top:-10px;left:calc(50% + 18px)">${DS.icon('clock')}${b.timer}</i>`
        : b.lock ? `<i class="ds-badge ds-badge--lock tw-badge" style="top:-10px;left:calc(50% + 18px)">${DS.icon('lock')}${b.lock}</i>` : '';
      const signTop = `calc(100% - ${L.wh} + ${L.st})`;
      const name = `${b.label}${b.caption ? ', ' + b.caption : ''}${b.dot ? ', free' : ''}`;
      return `<button type="button" class="tw-bld tw-${b.row} ds-press${b.lock ? ' is-locked' : ''}" data-b="${b.id}" aria-label="${name}" style="left:${b.x}px;bottom:${b.row === 'back' ? 392 : 150}px;width:${b.w}px;height:${b.h}px;--wall:${L.wall};--roof:${L.roof};--wh:${L.wh};--rh:${L.rh};--dw:${L.dw || '26%'};--dh:${L.dh || '30%'}">
        <span class="tw-art">
          ${L.chim ? `<span class="tw-chim" style="left:${L.chim[0]}%;top:${L.chim[1]}%"></span>` : ''}
          <span class="tw-roof ${L.rcls || ''}"></span><span class="tw-wall"></span>
          ${L.win.map(([l, t]) => `<span class="tw-win" style="left:${l}%;top:${t + 30}%"></span>`).join('')}
          <span class="tw-door"></span>
        </span>
        ${b.lock ? '<span class="tw-scaf"></span>' : ''}
        ${L.smoke ? `<span class="tw-smoke" style="left:${L.smoke[0] + 4}%;top:${L.smoke[1]}%"><i></i><i></i><i></i></span>` : ''}
        ${L.sparks ? `<span class="tw-sparks" style="left:${L.sparks[0]}%;top:${L.sparks[1]}%"><i></i><i></i><i></i></span>` : ''}
        <span class="tw-sign" style="top:${signTop}"><img class="ds-art" src="${b.sign}" alt=""></span>${badge}
        <span class="tw-tag" style="top:calc(${signTop} + 84px)">${b.label}${b.caption && (b.dot || b.count || b.timer || b.lock) ? ` <small${b.dot ? '' : ' class="is-quiet"'}>${b.caption}</small>` : ''}</span>
      </button>`;
    }).join('') +
    '<span class="tw-idle" style="left:420px;background-image:url(../shared/monsters/slime_intern_a_02.webp)" aria-hidden="true"></span>' +
    '<span class="tw-idle" style="left:780px;background-image:url(../shared/monsters/goblin_grunt_a_03.webp)" aria-hidden="true"></span>' +
    '<span class="tw-idle" style="left:960px;bottom:400px;width:60px;height:60px;background-image:url(../shared/monsters/imp_marketing_a_04.webp)" aria-hidden="true"></span>' +
    '<span class="tw-walker" id="walker" aria-hidden="true"><i style="background-image:url(../shared/monsters/hellhound_courier_01.webp)"></i></span>';
  // far silhouettes and bunting, as inline SVG
  const far = document.querySelector('.tw-far'); let pts = '0,330 '; let wins = '';
  for (let x = 0; x <= 1800; x += 60) { const h = 120 + ((x * 37) % 140); pts += `${x},${330 - h} ${x + 30},${330 - h - ((x * 13) % 50)} ${x + 60},${330 - h} `; if (x % 120 === 0) wins += `<rect x="${x + 22}" y="${360 - h}" width="10" height="14" rx="3" fill="#ffb347" opacity=".55"/>`; }
  far.innerHTML = `<svg viewBox="0 0 1800 330" preserveAspectRatio="none"><polygon points="${pts}1800,330" fill="#3a2427"/>${wins}</svg>`;
  const fore = document.querySelector('.tw-fore'); let flags = ''; const cols = ['#cc3a17', '#eaaa25', '#23968b', '#fffaf0'];
  for (let i = 0; i < 32; i++) { const x = i * 34 + 10; const y = 22 + 14 * Math.sin((i % 10) / 10 * Math.PI); flags += `<polygon points="${x},${y} ${x + 24},${y} ${x + 12},${y + 26}" fill="${cols[i % 4]}" stroke="#fffaf0" stroke-width="2"/>`; }
  let curve = 'M0,22 '; for (let i = 0; i <= 32; i++) curve += `L${i * 34 + 10},${22 + 14 * Math.sin((i % 10) / 10 * Math.PI)} `;
  fore.innerHTML = `<svg viewBox="0 0 1100 90" preserveAspectRatio="none"><path d="${curve}" stroke="#241c1a" stroke-width="2" fill="none"/>${flags}</svg>` +
    [[120, 150], [330, 210], [560, 130], [760, 190], [980, 150]].map(([lx, ly], i) => `<span class="tw-hang" style="left:${lx}px;height:${ly}px;animation-delay:${-i * 0.7}s"><i></i></span>`).join('');
  // every badge sits on its sign's top-right corner
  $$('.tw-bld').forEach((b) => { const badge = b.querySelector('.tw-badge'); const sign = b.querySelector('.tw-sign'); if (!badge) return; badge.style.top = `calc(${sign.style.top} - 10px)`; badge.style.left = 'calc(50% + 24px)'; });

  /* ---------------------------------------------------------------- scrolling: drag, momentum, snap, wheel, keys */
  const layers = $$('.tw-layer', view).map((el) => ({ el, flat: el.classList.contains('tw-sky') || el.classList.contains('tw-fore'), w: el === street ? W : parseFloat(getComputedStyle(el).width) }));
  let x = 0, sc = 1, vw = 390, maxX = 0, v = 0, raf = 0, snap = false, anim = null;
  function measure() { const r = view.getBoundingClientRect(); vw = r.width; sc = (r.height / 728) * Z; maxX = Math.max(0, W * sc - vw); }
  function render() {
    layers.forEach((L) => { const s2 = L.flat ? 1 : sc; const ratio = maxX ? Math.max(0, (L.w * s2 - vw) / maxX) : 0; L.el.style.transform = `translateX(${-x * Math.min(ratio, 1.6)}px)${L.flat ? '' : ` scale(${sc})`}`; });
    // map + edges
    const win = $('.tw-map-win'); if (win) { win.style.width = (vw / (W * sc)) * 100 + '%'; win.style.left = (x / (W * sc)) * 100 + '%'; }
    const left = $('#edge-l'), right = $('#edge-r'); left.classList.toggle('is-off', x < 8); right.classList.toggle('is-off', x > maxX - 8);
    const off = (dir) => B.some((b) => b.dot && (dir < 0 ? (b.x + b.w) * sc < x : b.x * sc > x + vw));
    left.querySelector('.ds-badge')?.remove(); right.querySelector('.ds-badge')?.remove();
    if (off(-1)) left.insertAdjacentHTML('beforeend', '<i class="ds-badge ds-badge--dot"></i>');
    if (off(1)) right.insertAdjacentHTML('beforeend', '<i class="ds-badge ds-badge--dot"></i>');
    left.setAttribute('aria-label', 'Walk left' + (off(-1) ? ', something free that way' : '')); right.setAttribute('aria-label', 'Walk right' + (off(1) ? ', something free that way' : ''));
  }
  const clamp = (n) => Math.max(0, Math.min(maxX, n));
  function stopAll() { cancelAnimationFrame(raf); anim = null; v = 0; }
  function glideTo(target, dur = 320) {
    stopAll(); target = clamp(target); const from = x; const t0 = performance.now(); const D = DS.reduced() ? 0 : DS.ms(dur);
    const e = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2); // e-inout stand-in
    const step = (t) => { const p = D ? Math.min(1, (t - t0) / D) : 1; x = from + (target - from) * e(p); render(); if (p < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  }
  function nearest() { const c = x + vw / 2; let best = B[0], d = 1e9; B.forEach((b) => { const bc = (b.x + b.w / 2) * sc; if (Math.abs(bc - c) < d) { d = Math.abs(bc - c); best = b; } }); return (best.x + best.w / 2) * sc - vw / 2; }
  function inertia() {
    const v0 = v; stopAll(); v = v0; if (DS.reduced()) { // reduced: no glide; jump the same distance with a short fade cue
      x = clamp(x + v * 16 / 0.06); if (snap) x = clamp(nearest()); render(); return; }
    let last = performance.now();
    const step = (t) => {
      const dt = Math.min(40, t - last); last = t; x += v * dt; v *= Math.pow(0.94, dt / 16 / DS.K());
      if (x < 0 || x > maxX) { x = clamp(x); v = 0; }
      render();
      if (Math.abs(v) > 0.03) raf = requestAnimationFrame(step); else if (snap) glideTo(nearest());
    };
    raf = requestAnimationFrame(step);
  }
  let drag = null, swallow = false;
  view.addEventListener('pointerdown', (e) => { stopAll(); drag = { x0: e.clientX, sx: x, moved: false, samples: [[performance.now(), e.clientX]], id: e.pointerId }; });
  view.addEventListener('pointermove', (e) => {
    if (!drag) return; const dx = e.clientX - drag.x0;
    if (!drag.moved && Math.abs(dx) > 6) { drag.moved = true; view.setPointerCapture(drag.id); view.classList.add('is-drag'); const p = view.querySelector('.is-pressed'); p && p.classList.remove('is-pressed'); }
    if (!drag.moved) return; let nx = drag.sx - dx; if (nx < 0) nx = nx / 3; if (nx > maxX) nx = maxX + (nx - maxX) / 3; x = nx; render();
    drag.samples.push([performance.now(), e.clientX]); if (drag.samples.length > 6) drag.samples.shift();
  });
  const end = () => {
    if (!drag) return; const d = drag; drag = null; view.classList.remove('is-drag'); if (!d.moved) return; swallow = true; setTimeout(() => (swallow = false), 50);
    const [t1, x1] = d.samples[0]; const [t2, x2] = d.samples[d.samples.length - 1]; v = -(x2 - x1) / Math.max(1, t2 - t1);
    if (x < 0 || x > maxX) { glideTo(clamp(x), 260); return; } inertia();
  };
  view.addEventListener('pointerup', end); view.addEventListener('pointercancel', end);
  view.addEventListener('click', (e) => { if (swallow) { e.stopPropagation(); e.preventDefault(); } }, true);
  view.addEventListener('wheel', (e) => { e.preventDefault(); stopAll(); x = clamp(x + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY)); render(); }, { passive: false });
  view.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { glideTo(x + 240); e.preventDefault(); } if (e.key === 'ArrowLeft') { glideTo(x - 240); e.preventDefault(); } });
  view.addEventListener('focusin', (e) => { const b = e.target.closest('.tw-bld'); if (!b || drag) return; const d = B.find((q) => q.id === b.dataset.b); const bx = d.x * sc, bw = d.w * sc; view.scrollLeft = 0; if (bx < x || bx + bw > x + vw) glideTo(bx + bw / 2 - vw / 2); });
  $('#edge-l').addEventListener('click', () => { DS.sound('tap'); glideTo(x - vw * 0.8, 420); });
  $('#edge-r').addEventListener('click', () => { DS.sound('tap'); glideTo(x + vw * 0.8, 420); });
  const map = $('#map'); map.innerHTML = '<div class="tw-map-track"><span class="tw-map-win"></span></div>' + B.map((b) => `<button type="button" class="${b.dot ? 'has-dot' : ''}" style="left:${((b.x + b.w / 2) / W) * 100}%" aria-label="Go to ${b.label}${b.dot ? ', free' : ''}" data-hit="44"></button>`).join('');
  map.addEventListener('click', (e) => { const i = [...map.querySelectorAll('button')].indexOf(e.target.closest('button')); if (i >= 0) { DS.sound('tap'); DS.haptic('tick', e.target); glideTo((B[i].x + B[i].w / 2) * sc - vw / 2, 420); } });
  document.querySelectorAll('[data-snap]').forEach((b) => b.addEventListener('click', () => { snap = b.dataset.snap === 'on'; document.querySelectorAll('[data-snap]').forEach((q) => q.setAttribute('aria-pressed', String(q === b))); if (snap) glideTo(nearest()); }));
  new ResizeObserver(() => { measure(); x = clamp(x); render(); }).observe(view);

  /* the courier walks the street, loops forever (ambient life; sleeps under reduced motion) */
  const walker = $('#walker'); let wx = -100, wdir = 1, wlast = performance.now();
  (function walk(t) { const dt = Math.min(50, t - wlast); wlast = t; if (!DS.reduced()) { wx += wdir * dt * 0.06 / DS.K(); if (wx > W + 40) { wdir = -1; walker.classList.add('is-flip'); } if (wx < -120) { wdir = 1; walker.classList.remove('is-flip'); } }
    walker.style.left = wx + 'px'; requestAnimationFrame(walk); })(wlast);

  /* ---------------------------------------------------------------- buildings: walk in (the room grows out of the building) */
  const inside = $('#inside'); const CANDS = [['goblin_grunt_b_02', 'Goblin Grunt', 'common', 12], ['skeleton_clerk_b_01', 'Skeleton Clerk', 'uncommon', 14], ['spider_hr_b_03', 'Spider HR', 'rare', 15]];
  const RC = { common: 'var(--r-common)', uncommon: 'var(--r-uncommon)', rare: 'var(--r-rare)' };
  $('#cands').innerHTML = CANDS.map(([f, n, r, lv]) => `<div class="tw-cand" style="--rc:${RC[r]}"><span class="tw-face" style="background-image:url(../shared/monsters/${f}.webp)"></span><b>${n.split(' ')[0]}</b><small>Lv ${lv} · ${r}</small><i class="ds-badge ds-badge--rarity" style="--rc:${RC[r]}" aria-hidden="true">${r[0].toUpperCase()}</i></div>`).join('');
  let entered = null;
  function enter(btn) {
    const d = B.find((q) => q.id === btn.dataset.b);
    if (d.lock) { DS.nope(btn); DS.floatText(btn.querySelector('.tw-tag'), 'Opens at D15', { cls: 'is-loss', dy: -30 }); return; }
    if (d.to) { DS.sound('page'); DS.haptic('light', btn); DS.floatText(btn.querySelector('.tw-tag'), 'Opens the ' + (d.to === 'hq' ? 'HQ' : 'Dungeons') + ' tab', { cls: 'is-good', dy: -30 }); return; }
    DS.sound('page'); DS.haptic('light', btn);
    const r = btn.querySelector('.tw-art').getBoundingClientRect(); const h = host.getBoundingClientRect();
    inside.style.setProperty('--ct', Math.max(0, r.top - h.top) + 'px'); inside.style.setProperty('--cl', Math.max(0, r.left - h.left) + 'px');
    inside.style.setProperty('--cr', Math.max(0, h.right - r.right) + 'px'); inside.style.setProperty('--cb', Math.max(0, h.bottom - r.bottom) + 'px');
    $('#in-title').textContent = d.label; $('.tw-in-quote').textContent = d.id === 'tavern' ? '"Buy a round later. Hire a crew now."' : 'Placeholder room: Package B designs it';
    $('#cands').parentElement.style.display = d.id === 'tavern' ? '' : 'none';
    inside.hidden = false; inside.classList.remove('is-shrink'); inside.classList.add('is-grow'); inside.scrollTop = 0; entered = btn;
    shell.bar.querySelector('.ds-defend').classList.add('ds-defend--compact');
    setTimeout(() => $('#in-title').focus({ preventScroll: true }), DS.ms(320));
  }
  function leave() { if (!entered) return; DS.sound('page'); inside.classList.remove('is-grow'); inside.classList.add('is-shrink'); const b = entered; entered = null;
    shell.bar.querySelector('.ds-defend').classList.remove('ds-defend--compact');
    setTimeout(() => { inside.hidden = true; inside.classList.remove('is-shrink'); b.focus({ preventScroll: true }); }, DS.ms(230)); }
  street.addEventListener('click', (e) => { const b = e.target.closest('.tw-bld'); if (b) enter(b); });
  $('#in-back').addEventListener('click', leave);
  app.addEventListener('keydown', (e) => { if (e.key === 'Escape' && entered) leave(); });

  /* hiring: repeat hires never block. One toast, counting up; the polaroid flies to Crew */
  const toast = $('#toast'); let hired = 0, toastT = 0; const crewTab = shell.bar.querySelector('[data-tab="crew"]'); let crewCount = 0;
  function hire(n) {
    const btn = n === 1 ? $('#hire1') : $('#hire5'); DS.sound('claim'); DS.haptic('light', btn);
    shell.coinEl('gold').classList.add('is-dip'); setTimeout(() => shell.coinEl('gold').classList.remove('is-dip'), DS.ms(260)); shell.odo.gold.to(shell.odo.gold.value - 2400 * n);
    const fx = DS.fxLayer(btn); const src = DS.rel($$('.tw-cand')[0], fx); const dst = DS.rel(crewTab, fx);
    for (let i = 0; i < Math.min(n, 3); i++) {
      const f = document.createElement('div'); f.className = 'tw-fly'; f.style.backgroundImage = `url(../shared/monsters/${CANDS[i % 3][0]}.webp)`; f.style.backgroundSize = '120px 60px'; f.style.backgroundPosition = '5px 6px'; fx.appendChild(f);
      const a = DS.reduced() ? f.animate([{ transform: `translate(${dst.cx}px,${dst.cy}px) scale(.3)`, opacity: 0 }], { duration: 1 })
        : f.animate([{ transform: `translate(${src.cx}px,${src.cy}px) scale(1)` }, { transform: `translate(${(src.cx + dst.cx) / 2}px,${src.cy - 90}px) scale(.8) rotate(-6deg)`, offset: 0.45 }, { transform: `translate(${dst.cx}px,${dst.cy}px) scale(.25)`, opacity: 0.4 }],
          { duration: DS.ms(520), delay: DS.ms(i * 90), easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' });
      a.onfinish = () => { f.remove(); if (i === Math.min(n, 3) - 1) { crewCount += n; shell.setBadge('crew', `<i class="ds-badge ds-badge--count is-pop">+${crewCount}</i>`); DS.bump(crewTab); DS.sound('tick', 4); } };
    }
    hired += n; $('#toast-t').textContent = `Hired x${hired} · ${n === 1 ? 'Goblin Grunt' : 'new crew'}`;
    if (!toast.classList.contains('is-open')) toast.classList.add('is-open'); else { toast.querySelector('p').classList.remove('ds-hx-light'); void toast.offsetWidth; toast.querySelector('p').classList.add('ds-hx-light'); }
    clearTimeout(toastT); toastT = setTimeout(() => { toast.classList.remove('is-open'); hired = 0; }, DS.ms(2500));
  }
  $('#hire1').addEventListener('click', () => hire(1)); $('#hire5').addEventListener('click', () => hire(5));
  $('#toast-go').addEventListener('click', () => toast.classList.remove('is-open'));

  /* ---------------------------------------------------------------- demo hooks */
  window.T = {
    reset() { stopAll(); measure(); x = 0; render(); inside.hidden = true; inside.className = 'ds-room is-paper tw-inside'; entered = null; toast.classList.remove('is-open'); hired = 0; crewCount = 0; shell.setBadge('crew', ''); shell.odo.gold.set(912200);
      shell.bar.querySelector('.ds-defend').classList.remove('ds-defend--compact'); },
    flick(fv) { // a visible finger swipe, then the same momentum a real flick gets
      const fx = DS.fxLayer(view); const dot = document.createElement('i'); dot.className = 'pf-finger'; const y = view.getBoundingClientRect().height * 0.62;
      const sx = fv < 0 ? 300 : 90; dot.style.left = sx + 'px'; dot.style.top = y + 'px'; fx.appendChild(dot);
      dot.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${fv < 0 ? -200 : 200}px)` }], { duration: DS.ms(200), fill: 'forwards' });
      setTimeout(() => { dot.classList.add('is-up'); setTimeout(() => dot.remove(), DS.ms(300)); }, DS.ms(200));
      stopAll(); x = clamp(x - fv * 40); render(); v = -fv; inertia();
    },
    get x() { return x; },
  };
  measure(); render();
})();
