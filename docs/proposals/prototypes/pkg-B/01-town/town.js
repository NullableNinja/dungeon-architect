/* Package B · 01 The Town home. The street, its momentum scroll, the facades, the directory and the interiors. */
(function () {
  'use strict';
  const DS = window.DS, BK = window.BK, $ = BK.$, $$ = BK.$$;
  const app = $('#app'), host = $('#host'), view = $('#view'), street = $('#street'), far = $('#far'), mid = $('#mid'), fore = $('#fore');
  const shell = DS.mountShell(app, { tab: 'town', gold: 47900, souls: 2, gems: 22 });
  BK.patchRank(shell);
  shell.setBadge('crew', '<span class="ds-badge ds-badge--count">9</span>');

  /* ---------------------------------------------------------------- the company: 8 h golden save, or a fresh one */
  const FRESH_LOCK = { hr: 'Opens with your third duplicate', notice: 'Opens after 10 raids', forge: 'Opens after Dungeon 1', treasury: 'Opens after Dungeon 1',
    temps: 'Opens after Dungeon 3', health: 'Opens after Dungeon 4', board: 'Opens after Dungeon 3', training: 'Opens after Dungeon 5', archive: 'Opens after Dungeon 2',
    bank: 'Opens after Dungeon 5', branch: 'Opens after Dungeon 10' };
  const FRESH_STATUS = { elevator: 'Dungeon 1 · raid 1 of 3 next', tavern: '4 free hires left · then 50 gold', head: 'Performance review 1 of 3' };
  const S = { co: '8h', snap: false, done: new Set(), open: null };
  const B = () => BK.BUILDINGS.map((b) => {
    if (S.co === 'fresh' && FRESH_LOCK[b.id] && !S.done.has('d1-' + b.id)) return Object.assign({}, b, { locked: FRESH_LOCK[b.id] });
    if (S.co === 'fresh' && FRESH_STATUS[b.id]) return Object.assign({}, b, { status: FRESH_STATUS[b.id], count: null, dot: b.id === 'tavern' ? 4 : null, tag: b.id === 'tavern' ? '4 free' : null,
      meter: b.id === 'elevator' ? ['Raid 1 of 3 · The Basement', 0] : b.id === 'head' ? ['Review 1 of 3', 0.33] : b.id === 'tavern' ? null : b.meter });
    if (S.co === 'fresh' && (b.id === 'forge' || b.id === 'treasury')) return Object.assign({}, b, { status: b.id === 'forge' ? 'Opened: upgrade your first gear' : 'Opened: 1 free crate', count: null, dot: b.id === 'treasury' ? 1 : null, tag: b.id === 'treasury' ? '1 free' : null, meter: null });
    if (S.done.has(b.id)) return Object.assign({}, b, { dot: null, count: null, tag: null, status: DONE_STATUS[b.id] || b.status });
    return b;
  });
  const DONE_STATUS = { forge: 'All worn gear upgraded · bones 4', tavern: 'No free hires · next 107', treasury: 'No free crates · next in 21 h', notice: 'All briefings claimed',
    board: 'No sealed envelopes', archive: 'All pages claimed', hr: 'No mergers ready', training: 'Every career chosen' };

  /* ---------------------------------------------------------------- lay out the street */
  const GAP = 20, LEFT = 30; let W = 0; let POS = [];
  function layout() {
    const list = B(); let x = LEFT; POS = []; const row = [];
    list.forEach((b) => { POS.push({ b, x, w: b.w }); row.push(`<div class="tw-slot" style="left:${x}px" data-slot="${b.id}">${BK.facade(b)}</div>`); x += b.w + GAP; });
    W = x + LEFT;
    const lamps = POS.filter((p, i) => i % 3 === 1).map((p) => `<span class="tw-lamp" style="left:${p.x - GAP / 2 - 3}px"></span>`).join('');
    const walkers = `<span class="tw-walker" id="walk1" style="left:300px">${BK.face('../shared/monsters/imp_marketing_a_01.webp')}</span>
      <span class="tw-walker" id="walk2" style="left:1500px">${BK.face('../shared/monsters/goblin_grunt_a_02.webp', 'bk-face--flip')}</span>
      <span class="tw-walker" id="walk3" style="left:2300px">${BK.face('../shared/monsters/slime_intern_a_06.webp')}</span>`;
    street.style.width = W + 'px';
    street.innerHTML = `<div class="tw-road"></div>${lamps}<div class="tw-row">${row.join('')}</div>${walkers}`;
    const bunting = POS.filter((p, i) => i % 3 === 1).map((p, i, a) => (a[i + 1] ? `<span class="tw-bunting" style="left:${p.x - GAP / 2}px;width:${a[i + 1].x - p.x}px"></span>` : '')).join('');
    street.querySelector('.tw-road').insertAdjacentHTML('afterend', bunting);
    far.style.width = (W * 0.25 + 420) + 'px'; far.innerHTML = '<span class="tw-glow" style="left:250px"></span><span class="tw-volcano" style="left:130px"></span><span class="tw-sun"></span><span class="tw-ridge"></span>' + [80, 330, 610].map((l, i) => `<span class="tw-cloud" style="left:${l}px;top:${110 + i * 46}px;width:${70 + i * 20}px"></span>`).join('');
    mid.style.width = (W * 0.5 + 420) + 'px'; mid.innerHTML = '<span class="tw-ridge"></span><span class="tw-banner" style="left:140px">Hellmouth Business Park<small>Est. Fiscal Day 1</small></span>' + [[120, 150], [190, 110], [560, 170], [880, 130], [1240, 160], [1300, 120]].map(([l, h]) => `<span class="tw-tower" style="left:${l}px;height:${h}px"><i style="top:${h * 0.3}px"></i></span>`).join('') + Array.from({ length: 22 }, (_, i) => `<span class="tw-tree" style="left:${40 + i * 73 + (i % 3) * 17}px;transform:scale(${0.7 + (i % 4) * 0.12})"></span>`).join('');
    fore.style.width = (W * 1.15 + 420) + 'px'; fore.innerHTML = '';
    // walkers stroll the sidewalk and turn round
    $$('.tw-walker', street).forEach((w, i) => {
      if (DS.reduced()) return; const x0 = parseFloat(w.style.left); const span = 260 + i * 80; const face = w.querySelector('.bk-face');
      w.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${span}px)`, offset: 0.48 }, { transform: `translateX(${span}px)`, offset: 0.52 }, { transform: 'translateX(0)' }],
        { duration: DS.ms(14000 + i * 3000), iterations: Infinity, easing: 'linear' });
      face.animate([{ scale: '1 1' }, { scale: '1 1', offset: 0.49 }, { scale: '-1 1', offset: 0.5 }, { scale: '-1 1', offset: 0.99 }, { scale: '1 1' }], { duration: DS.ms(14000 + i * 3000), iterations: Infinity });
      void x0;
    });
    candidates(); pips(); apply(); centred(true);
  }
  // the tavern's windows show tonight's candidates as silhouettes; a rare one glows
  function candidates() {
    const t = $('[data-b="tavern"]', street); if (!t || !window.CREW_LOOKS) return;
    $$('.bk-win', t).forEach((w, i) => { w.innerHTML = BK.face(window.CREW_LOOKS[i]); if (i === 0) w.classList.add('is-rare'); });
  }
  window.CREW_LOOKS = ['../shared/monsters/gargoyle_night_guard_01.webp', '../shared/monsters/mimic_accountant_a_07.webp', '../shared/monsters/kobold_trap_technician_01.webp'];

  /* ---------------------------------------------------------------- scroll: drag, momentum, glide, snap, wheel, keys */
  let X = 0, V = 0, raf = 0, glide = null;
  const VW = () => view.clientWidth;
  const clamp = (x) => Math.max(0, Math.min(W - VW(), x));
  function apply() {
    const x = X;
    street.style.transform = `translate3d(${-x}px,0,0)`; far.style.transform = `translate3d(${-x * 0.25}px,0,0)`; mid.style.transform = `translate3d(${-x * 0.5}px,0,0)`; fore.style.transform = `translate3d(${-x * 1.15}px,0,0)`;
    $('#edge-l').setAttribute('aria-disabled', String(x <= 1)); $('#edge-r').setAttribute('aria-disabled', String(x >= W - VW() - 1));
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; glide = null; V = 0; }
  function momentum() {
    let last = performance.now();
    const step = (t) => {
      const dt = Math.min(48, t - last); last = t;
      X += V * dt; const c = clamp(X); if (c !== X) { X = c; V = 0; }
      V *= Math.pow(0.94, dt / 16.7); apply(); centred();
      if (Math.abs(V) > 0.02) raf = requestAnimationFrame(step); else { raf = 0; if (S.snap) snapTo(); }
    };
    cancelAnimationFrame(raf); raf = requestAnimationFrame(step);
  }
  function glideTo(x, ms) {
    stop(); const from = X, to = clamp(x); const d = Math.abs(to - from); if (d < 1) return Promise.resolve();
    const dur = DS.reduced() ? 0 : DS.ms(ms || Math.min(1100, 320 * Math.max(1, d / VW())));
    if (!dur) { X = to; apply(); centred(); return Promise.resolve(); }
    return new Promise((res) => {
      const t0 = performance.now(); glide = true;
      const step = (t) => { if (!glide) return res(); const p = Math.min(1, (t - t0) / dur); const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        X = from + (to - from) * e; apply(); centred(); if (p < 1) raf = requestAnimationFrame(step); else { glide = null; res(); } };
      raf = requestAnimationFrame(step);
    });
  }
  const centreOf = (id) => { const p = POS.find((q) => q.b.id === id); return p ? p.x + p.w / 2 - VW() / 2 : 0; };
  function snapTo() { const c = X + VW() / 2; let best = null; POS.filter((p) => !p.b.sign).forEach((p) => { const d = Math.abs(p.x + p.w / 2 - c); if (!best || d < best.d) best = { d, p }; }); if (best) glideTo(best.p.x + best.p.w / 2 - VW() / 2, 320); }
  // drag with pointer events; a drag never fires the building's tap
  let drag = null, dragged = false;
  view.addEventListener('pointerdown', (e) => { if (e.button > 0) return; stop(); drag = { x: e.clientX, y: e.clientY, X, t: performance.now(), hist: [[performance.now(), e.clientX]], id: e.pointerId }; dragged = false; });
  view.addEventListener('pointermove', (e) => {
    if (!drag) return; const dx = e.clientX - drag.x;
    if (!dragged && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(e.clientY - drag.y)) { dragged = true; view.setPointerCapture(drag.id); view.classList.add('is-dragging'); const p = $('.ds-press.is-pressed', view); p && p.classList.remove('is-pressed'); }
    if (!dragged) return;
    let nx = drag.X - dx; if (nx < 0) nx = nx / 3; if (nx > W - VW()) nx = W - VW() + (nx - (W - VW())) / 3; // rubber band at the ends
    X = nx; apply(); centred(); drag.hist.push([performance.now(), e.clientX]); if (drag.hist.length > 6) drag.hist.shift();
  });
  const end = () => {
    if (!drag) return; view.classList.remove('is-dragging');
    if (dragged) { const h = drag.hist; const a = h[0], b = h[h.length - 1]; const dt = Math.max(16, b[0] - a[0]); V = -(b[1] - a[1]) / dt; if (performance.now() - b[0] > 90) V = 0;
      if (X < 0 || X > W - VW()) { glideTo(clamp(X), 260); } else momentum(); }
    drag = null;
  };
  view.addEventListener('pointerup', end); view.addEventListener('pointercancel', end);
  view.addEventListener('click', (e) => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true);
  view.addEventListener('wheel', (e) => { e.preventDefault(); stop(); X = clamp(X + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY)); apply(); centred(); }, { passive: false });
  view.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); walk(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); walk(-1); } });
  function walk(dir) { const list = POS.filter((p) => !p.b.sign); const c = X + VW() / 2; const i = list.findIndex((p) => p.x + p.w / 2 > c + (dir > 0 ? 4 : -4)); let j = dir > 0 ? i : i - 1; if (dir < 0) j = list.filter((p) => p.x + p.w / 2 < c - 4).length - 1; j = Math.max(0, Math.min(list.length - 1, j));
    DS.sound('tap'); glideTo(list[j].x + list[j].w / 2 - VW() / 2, 320); }
  $('#edge-l').addEventListener('click', () => walk(-1)); $('#edge-r').addEventListener('click', () => walk(1));

  /* ---------------------------------------------------------------- what is in the middle: the ticket and the district chip */
  let cur = null;
  function centred(force) {
    const c = X + VW() / 2; let best = null;
    POS.filter((p) => !p.b.sign).forEach((p) => { const d = Math.abs(p.x + p.w / 2 - c); if (!best || d < best.d) best = { d, p }; });
    if (!best) return; const b = B().find((x) => x.id === best.p.b.id); if (!force && cur === b.id) return; cur = b.id;
    const t = $('#ticket'); t.classList.remove('is-swap'); void t.offsetWidth; t.classList.add('is-swap');
    $('#t-img').src = b.emblem || '../shared/ui/ui-lock.webp'; $('#t-name').textContent = b.name;
    const sub = $('#t-sub'); sub.textContent = b.locked ? b.locked : b.status; sub.classList.toggle('is-free', !!b.dot && !b.locked);
    $('#t-go').innerHTML = (b.locked ? 'Locked' : b.id === 'elevator' ? 'Go down' : 'Go in') + DS.icon(b.locked ? 'lock' : 'next');
    t.setAttribute('aria-label', `${b.name}. ${sub.textContent}. ${b.locked ? 'Locked' : 'Go in'}`);
    const dist = distOf(b.id); $('#d-name').textContent = dist;
    const built = B().filter((x) => !x.sign); const idx = built.findIndex((x) => x.id === b.id);
    const todo = built.filter((x) => !x.locked && (x.dot || x.count)).length;
    $('#d-sub').textContent = `${idx + 1} of ${built.length} · ${todo} to do`;
    $('#district').setAttribute('aria-label', `${dist}, building ${idx + 1} of ${built.length}, ${todo} with something to do. Open the Town directory`);
    $$('#pips i').forEach((i) => i.classList.toggle('on', i.dataset.b === b.id));
  }
  const distOf = (id) => { let d = 'Main Street'; for (const b of BK.BUILDINGS) { if (b.sign) d = b.name; if (b.id === id) return d; } return d; };
  function pips() { $('#pips').innerHTML = B().map((b) => (b.sign ? (b.id === 'main' ? '' : '<i class="sep"></i>') : `<i data-b="${b.id}" class="${b.dot && !b.locked ? 'dot' : ''}"></i>`)).join(''); }
  $('#ticket').addEventListener('click', () => enter(cur));

  /* ---------------------------------------------------------------- the directory sheet (every building, one tap to walk there) */
  function openDir() {
    const list = B(); let html = '<div class="ds-ov-head"><h2 class="ds-h1" tabindex="-1">Town directory</h2><button type="button" class="ds-close ds-press" data-close aria-label="Close"><span data-icon="close"></span></button></div><div class="ds-ov-body tw-dir">';
    list.forEach((b) => {
      if (b.sign) { html += `<h3 class="ds-cap-label">${b.name}</h3>`; return; }
      const badge = b.locked ? `<span class="ds-badge ds-badge--lock">${DS.icon('lock')}</span>` : b.dot ? `<span class="ds-badge ds-badge--count is-free">${b.dot}</span>` : b.count ? `<span class="ds-badge ds-badge--count">${b.count}</span>` : '';
      html += `<button type="button" class="ds-card ds-row ds-press" data-go="${b.id}" style="margin-bottom:6px"><img class="ds-art" src="${b.emblem || '../shared/ui/ui-lock.webp'}" alt="">
        <span><span class="ds-row-title">${b.name}</span><span class="ds-row-meta${b.dot && !b.locked ? ' is-free' : ''}" style="display:block">${b.locked ? b.locked : b.status}</span></span>${badge}</button>`;
    });
    html += '</div>';
    const s = BK.sheet(app, html, { cls: 'ds-sheet--tall', title: 'Town directory', onClose: () => $('#district').setAttribute('aria-expanded', 'false') });
    $('#district').setAttribute('aria-expanded', 'true');
    s.sheet.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (!g) return; DS.sound('tap'); s.close(); setTimeout(() => glideTo(centreOf(g.dataset.go)), DS.ms(180)); });
    return s;
  }
  $('#district').addEventListener('click', () => { DS.sound('tap'); openDir(); });

  /* ---------------------------------------------------------------- interiors: one layout for every building */
  const IN = {
    tavern: { q: 'Free coffee, competitive screaming, dental.', lv: [2, 'Seats 3 of 6'], rows: [['Next hire, back-office rate', '107 gold'], ['Today\'s rate for the same hire', '315 gold'], ['Free-hire vouchers', '1 held']],
      primary: ['Job Fair x10', '10 hires · 1,070 gold (today 4,362)'], up: ['Raise to Lv 3', '+1 candidate seat', 46800], link: ['../04-tavern/index.html', 'The full Tavern: prototype 04'] },
    hr: { q: 'Two become one. One becomes a referral.', lv: [1, 'Merger Desk'], rows: [['Mergers ready', '6'], ['Payroll', '33 → 21'], ['Desks filled', '24 → 18'], ['Free-hire vouchers back (proposed)', '+6']],
      primary: ['Review 6 mergers', 'Nothing merges until you confirm'], up: ['Raise to Lv 2', 'One free Merger fee a day', 26000], link: ['../06-merge/index.html', 'The merge preview: prototype 06'] },
    head: { q: 'Your career, laminated.', lv: [1, 'Rank 4'], rows: [['Rank', '4 · Regional Manager'], ['Performance review', '3 of 5'], ['Supervisor pay waiting', '44.5K gold']],
      primary: ['Clock out', 'Collect every supervisor and end the shift'], up: null, link: null, note: 'Ranks and reviews are Package C\'s redesign; this building is their home.' },
    notice: { q: 'Three tasks. One of them is "read this".', lv: [1, 'Daily Briefing'], rows: [['Done today', '2 of 3'], ['Ready to claim', '1 reward']], primary: ['Claim the briefing reward', 'Resets at 04:00'], up: null },
    forge: { q: 'If it isn\'t broken, upgrade it anyway.', lv: [3, 'Auto-upgrade 50%'], rows: [['Worn gear', '99 items'], ['+1 for every worn item', '2,305 bones']],
      primary: ['Optimise and upgrade all', '+31 levels · 751 bones · 990 gold'], up: ['Raise to Lv 4', 'Auto-upgrade can spend 75%', 84200], link: ['../07-forge-treasury/index.html', 'The full Forge: prototype 07'], plaque: true },
    treasury: { q: 'Crates in, crates out, no questions.', lv: [2, 'Daily crate'], rows: [['Free crates waiting', '2'], ['Supply Crate', '2,309 gold'], ['Rare Chest', '40 gems · 22 held']],
      primary: ['Open 2 free crates', 'Milestone crate and daily crate'], up: ['Raise to Lv 3', 'Daily crate +1 item', 46800], link: ['../07-forge-treasury/index.html', 'The full Treasury: prototype 07'] },
    temps: { q: 'Cardboard, but punctual.', lv: [1, 'Temps at 70%'], rows: [['Empty desks', '60'], ['Temps', 'fight at 70% · no supervisor bonus']], primary: ['Fill empty desks with temps', 'Paid from raid pots'], up: null },
    health: { q: 'Lie down. Fill in form 7B while lying down.', lv: [1, 'Proposed'], rows: [['Resting after last raid', 'Gristle, Pip'], ['Back', 'next raid · +10% XP for 3 raids']], primary: ['Cover their desks for one raid', 'From the break room'], up: null,
      note: 'A new building (B2 §7.2, row 9). XP only; healing rules are Tommy\'s call.' },
    board: { q: 'Minutes were taken. Souls were spent.', lv: [1, '1 Director seated'], rows: [['Souls', '2'], ['Board Meeting', '1 sealed envelope'], ['Fine-Tuning, next level', '13 souls']], primary: ['Open the sealed envelope', 'Free'], up: null },
    training: { q: 'Mandatory fun, now with certificates.', lv: [1, 'Benchmark 5 seats'], rows: [['Can choose a career', '3 monsters'], ['Benchmark (proposed)', '5 seats at your 5th-best level']], primary: ['Choose 3 careers', 'One sheet, three picks'], up: null },
    archive: { q: 'Everything is filed. Nothing is found.', lv: [1, 'Case Files'], rows: [['Pages to claim', '1'], ['Handbook', 'every room, one page each']], primary: ['Claim the page', 'Free'], up: null },
    bank: { q: 'The shareholders would like a word. Several.', lv: [1, 'Buyout +6%'], rows: [['Investor Buyout pays', '+6% income'], ['Building levels', 'kept through a buyout (proposed)'], ['Silent Partners', 'Package C']],
      primary: ['See the buyout offer', 'Nothing is sold until you sign'], up: null },
  };
  function enter(id) {
    const b = B().find((x) => x.id === id); if (!b) return; const fac = $(`[data-b="${id}"]`, street);
    if (b.locked) { DS.nope(fac); BK.toast(app, `${b.name}: ${b.locked}`, { img: '../shared/ui/ui-lock.webp', tone: 'var(--text-2)' }); return; }
    if (id === 'elevator') { DS.sound('whoosh'); shell.setTab('dungeons'); BK.toast(app, 'Going down: the Dungeons tab (Package A)', { img: '../shared/ui/ui-dungeons.webp' }); setTimeout(() => shell.setTab('town', true), DS.ms(1400)); return; }
    const d = IN[id]; if (!d || S.open) return;
    const room = document.createElement('section'); room.className = 'ds-room is-paper tw-room'; room.setAttribute('aria-labelledby', 'in-title');
    const doneNow = S.done.has(id);
    room.innerHTML = `<div class="bk-tb"><button type="button" class="ds-back ds-press" data-back data-hit="44"><span data-icon="back"></span>Town</button><h2 class="ds-h1" id="in-title" tabindex="-1">${b.name}</h2>
        <button type="button" class="ds-info ds-press" aria-label="How the ${b.name} works"><span>i</span></button></div>
      <div class="bk-band"><div class="bk-band-fac">${BK.facade(b, { badge: false })}</div><div class="bk-band-txt"><span class="bk-band-lv"><b>Lv ${d.lv[0]}</b>${d.lv[1]}</span><q>${d.q}</q></div></div>
      <div class="tw-room-body">
        <div class="bk-section"><span class="ds-cap-label">${b.sub}</span>
          ${d.plaque ? `<div class="ds-stat" style="margin-bottom:6px"><img class="ds-art" src="../shared/ui/stat-bones.webp" alt=""><span><small>Bones</small><b id="bones">755</b></span></div>` : ''}
          <dl class="bk-ledger">${d.rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
          ${d.up ? `<div class="tw-up"><span><b>${d.up[0]} <span class="bk-proposed">Proposed</span></b><small>${d.up[1]}. Building levels are the late-gold sink and survive a buyout.</small></span>
            <button type="button" class="ds-btn ds-btn--buy ds-press" aria-label="${d.up[0]} for ${BK.n(d.up[2])} gold"><span class="ds-price"><img class="ds-art" src="../shared/ui/ui-gold.webp" alt="">${BK.k(d.up[2])}</span></button></div>` : ''}
          ${d.note ? `<p class="bk-note" style="margin-top:8px">${d.note}</p>` : ''}
          ${d.link ? `<a class="tw-link" href="${d.link[0]}">${d.link[1]}</a>` : ''}
        </div>
      </div>
      <div class="bk-dock"><div class="bk-dock-inner"><button type="button" class="ds-btn ds-btn--primary ds-btn--wide ds-press" data-primary ${doneNow ? 'aria-disabled="true"' : ''}><span class="ds-btn-stack"><span>${doneNow ? 'Done for now' : d.primary[0]}</span><small style="color:inherit">${doneNow ? 'Nothing waiting' : d.primary[1]}</small></span></button></div></div>`;
    host.appendChild(room); DS.hydrateIcons(room); S.open = { id, room };
    // grow out of the facade
    const r = DS.rel(fac, host); const ox = r.cx, oy = r.cy;
    room.style.transformOrigin = `${ox}px ${oy}px`;
    if (DS.reduced()) room.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DS.ms(150) });
    else room.animate([{ transform: 'scale(.18)', opacity: 0, borderRadius: '24px' }, { transform: 'scale(1)', opacity: 1, borderRadius: '0' }], { duration: DS.ms(300), easing: 'cubic-bezier(.05,.7,.1,1)' });
    DS.sound('page'); DS.haptic('light', fac);
    setTimeout(() => $('#in-title', room).focus({ preventScroll: true }), DS.ms(320));
    $('[data-back]', room).addEventListener('click', back);
    $('[data-primary]', room).addEventListener('click', (e) => primary(e.currentTarget));
    room.addEventListener('keydown', (e) => { if (e.key === 'Escape') back(); });
    $('.tw-up .ds-btn', room)?.addEventListener('click', (e) => { DS.sound('claim'); DS.floatText(e.currentTarget, 'Lv up', { cls: 'is-good' }); });
  }
  function primary(btn) {
    const o = S.open; if (!o) return;
    if (btn.getAttribute('aria-disabled') === 'true') { DS.nope(btn); return; }
    const id = o.id;
    DS.sound('stamp'); DS.haptic('medium', btn);
    if (id === 'forge') {
      const bones = $('#bones', o.room); const od = new DS.Odometer(bones, 755); od.to(4);
      DS.floatText(btn, '+31 levels', { cls: 'is-good is-big', rise: 40, hold: 600 });
      const band = $('.bk-band-fac .bk-fac', o.room); band && band.classList.add('is-busy');
      sparkBurst($('.bk-band', o.room));
    } else if (id === 'tavern') { DS.floatText(btn, 'Hired x10', { cls: 'is-good is-big' }); shell.odo.gold.to(47900 - 1070); DS.bump(shell.coinEl('gold')); }
    else if (id === 'treasury') { DS.floatText(btn, '+4 items', { cls: 'is-good is-big' }); }
    else DS.floatText(btn, 'Done', { cls: 'is-good' });
    S.done.add(id);
    btn.setAttribute('aria-disabled', 'true'); btn.querySelector('.ds-btn-stack').innerHTML = '<span>Done for now</span><small style="color:inherit">Nothing waiting</small>';
  }
  function sparkBurst(el) {
    if (!el || DS.reduced()) return; const fx = DS.fxLayer(el); const r = DS.rel(el, fx);
    const s = document.createElement('div'); s.style.cssText = `position:absolute;left:${r.x + 30}px;top:${r.y + 4}px;width:120px;height:120px;background:url(../shared/fx/hit_spark.webp) 0 0/480px 120px;`;
    fx.appendChild(s); s.animate([{ backgroundPosition: '0 0' }, { backgroundPosition: '-480px 0' }], { duration: DS.ms(420), easing: 'steps(4)', iterations: 2 }).onfinish = () => s.remove();
  }
  function back() {
    const o = S.open; if (!o) return; S.open = null; DS.sound('flip');
    const id = o.id; const fac = $(`[data-b="${id}"]`, street);
    const anim = DS.reduced() ? o.room.animate([{ opacity: 1 }, { opacity: 0 }], { duration: DS.ms(150) })
      : o.room.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.18)', opacity: 0 }], { duration: DS.ms(220), easing: 'cubic-bezier(.4,0,1,1)' });
    anim.onfinish = () => { o.room.remove(); refresh(id); fac && fac.focus({ preventScroll: true }); };
  }
  function refresh(id) {
    const slot = $(`[data-slot="${id}"]`, street); const b = B().find((x) => x.id === id); if (!slot || !b) return;
    slot.innerHTML = BK.facade(b); if (id === 'tavern') candidates(); pips(); centred(true);
  }
  street.addEventListener('click', (e) => { const f = e.target.closest('[data-b]'); if (!f) return; DS.sound('tap'); enter(f.dataset.b); });

  /* ---------------------------------------------------------------- the town grows (doc 35 rollout beat) */
  function grow() {
    if (S.co !== 'fresh') company('fresh');
    ['forge', 'treasury'].forEach((id, i) => setTimeout(() => {
      S.done.add('d1-' + id); const slot = $(`[data-slot="${id}"]`, street); const b = B().find((x) => x.id === id);
      slot.innerHTML = BK.facade(b); const f = slot.firstElementChild; f.classList.add('tw-unfold');
      confetti(f); DS.sound('fanfare'); DS.haptic('success', f); pips(); centred(true);
    }, DS.ms(i * 450)));
    setTimeout(() => BK.toast(app, 'Dungeon 1 cleared: the Forge and the Treasury are open', { img: '../shared/ui/ui-blacksmith.webp', tone: 'var(--role-reward)', ms: 2800 }), DS.ms(700));
  }
  function confetti(el) {
    const fx = DS.fxLayer(el); const r = DS.rel(el, fx); const s = document.createElement('div');
    s.style.cssText = `position:absolute;left:${r.cx - 90}px;top:${r.y - 30}px;width:180px;height:180px;background:url(../shared/fx/confetti_burst.webp) 0 0/720px 180px;`;
    fx.appendChild(s);
    const a = DS.reduced() ? s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: DS.ms(700) }) : s.animate([{ backgroundPosition: '0 0' }, { backgroundPosition: '-720px 0' }], { duration: DS.ms(640), easing: 'steps(4)', fill: 'forwards' });
    a.onfinish = () => s.remove();
  }
  function company(co) {
    S.co = co; S.done = new Set(); if (S.open) { S.open.room.remove(); S.open = null; }
    $$('[data-co]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.co === co)));
    shell.odo.gold.set(co === 'fresh' ? 120 : 47900); shell.odo.souls.set(co === 'fresh' ? 0 : 2); shell.odo.gems.set(co === 'fresh' ? 0 : 22);
    layout(); X = 0; apply(); centred(true);
  }

  /* ---------------------------------------------------------------- panel controls and the demo API */
  document.addEventListener('click', (e) => {
    const c = e.target.closest('[data-co]'); if (c) { company(c.dataset.co); if (c.dataset.co === '8h') glideTo(centreOf('tavern'), 400); }
    const s = e.target.closest('[data-snap]'); if (s) { S.snap = s.dataset.snap === 'on'; $$('[data-snap]').forEach((b) => b.setAttribute('aria-pressed', String(b === s))); if (S.snap) snapTo(); }
    if (e.target.closest('#grow')) { if (S.co !== 'fresh') company('fresh'); glideTo(centreOf('forge')).then(grow); }
  });
  shell.bar.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab]'); if (!t) return; const id = t.dataset.tab;
    if (id === 'defend') { BK.toast(app, 'Defend opens the raid board (Package A)', { img: '../shared/ui/ui-roll.webp', tone: 'var(--role-action)' }); return; }
    if (id === 'town') return;
    BK.toast(app, id === 'crew' ? 'Crew: prototype 02 (link in the gallery)' : `${t.textContent.trim()}: another package's screen`, { img: t.querySelector('img').src });
    setTimeout(() => shell.setTab('town', true), DS.ms(900));
  });
  window.T = {
    reset() { DS.queue.clear(); $$('.ds-sheet, .ds-scrim:not(.ds-scrim--clear)', host).forEach((x) => x.remove()); company('8h'); X = 0; apply(); setTimeout(() => glideTo(centreOf('tavern'), 700), DS.ms(250)); },
    flick(v) { stop(); V = -v; momentum(); },
    openDir, pick(id) { const g = $(`[data-go="${id}"]`); if (g) DS.tap(g); }, enter(id) { DS.tap($(`[data-b="${id}"]`, street)); },
    primary() { const p = S.open && $('[data-primary]', S.open.room); p && DS.tap(p); }, back() { const p = S.open && $('[data-back]', S.open.room); p && DS.tap(p); },
    company, glideTo: (id) => glideTo(centreOf(id)), grow,
  };
  addEventListener('resize', () => { X = clamp(X); apply(); });
  layout();
})();
