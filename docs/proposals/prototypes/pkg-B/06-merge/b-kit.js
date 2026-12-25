/*
 * Package B kit (draft, 2026-12-25). Needs Package D's feel.js (window.DS) loaded first. Exposes window.BK:
 *   BK.face / BK.tile        monster portrait and Org Chart tile (crew-data.js shape)
 *   BK.bulk                  the shared x1 / x10 / Max / All control with its total and one commit
 *   BK.sheet / BK.popover    a bottom sheet or a pop-over through Package D's one overlay queue
 *   BK.toast                 one-line toast under the HUD
 *   BK.facade / BK.BUILDINGS the paper buildings of the Town (placeholder cut-outs) and their data
 *   BK.patchRank             the HUD rank for the 8 h save (Package D's shell shows rank 7)
 * In the game: src/v04/ui/crew/OrgChart.tsx, src/v04/ui/kit/BulkControl.tsx, src/v04/ui/town/* (PROPOSAL.md §10).
 */
(function () {
  'use strict';
  const DS = window.DS; const BK = (window.BK = window.BK || {});
  BK.$ = (s, r = document) => r.querySelector(s); BK.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  BK.n = (v) => Math.round(v).toLocaleString('en-US');
  BK.k = (v) => (Math.abs(v) < 10000 ? BK.n(v) : DS.fmt(v));
  BK.gold = (v, art = '../shared/ui/ui-gold.webp') => `<span class="bk-price"><img src="${art}" alt="">${BK.k(v)}</span>`;
  BK.RARITY = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];
  BK.rarityName = (r) => r[0].toUpperCase() + r.slice(1);
  BK.short = (name) => name.replace(/^The /, '');
  BK.where = (m) => (m.post ? `D${m.post.n} · ${m.post.where}` : 'Break room');

  /* ---------------------------------------------------------------- monster face and tile */
  BK.face = (look, cls = '', style = '') => `<span class="bk-face ${cls}" style="--look:url(${look});${style}" aria-hidden="true"></span>`;
  /** copies of the same type and rarity you own, toward the next Merger (3) */
  BK.copies = (crew, m) => crew.filter((x) => x.type === m.type && x.rarity === m.rarity).length;
  /** something to do: the keeper of each ready Merger (highest level of 3 same type and rarity), or a career to choose */
  BK.todo = (m, crew) => {
    if (BK.RARITY.indexOf(m.rarity) < 3) {
      const g = crew.filter((x) => x.type === m.type && x.rarity === m.rarity).sort((a, b) => b.level - a.level || (a.uid < b.uid ? -1 : 1));
      if (g.slice(0, Math.floor(g.length / 3)).includes(m)) return 'merge';
    }
    if (!m.career && m.level >= 7) return 'career';
    return null;
  };
  BK.xp = (m) => ((m.level * 37 + m.uid.length * 13) % 100) / 100; // stand-in XP to next level (the save's xp is per-level points)
  BK.tile = (m, crew, { selected = false, locked = false } = {}) => {
    const c = BK.copies(crew, m); const todo = BK.todo(m, crew);
    const label = `${m.name}, ${m.typeName}, ${BK.rarityName(m.rarity)}, level ${m.level}, power ${BK.k(m.power)}, ${m.post ? 'posted at ' + BK.where(m) : 'in the break room'}` +
      (todo === 'merge' ? ', a Merger is ready' : todo === 'career' ? ', can choose a career' : '') + (locked ? ', locked' : '');
    return `<button type="button" class="bk-tile ds-press" data-uid="${m.uid}" data-r="${m.rarity}" aria-pressed="${selected}" aria-label="${label}">
      <span class="bk-tile-art">${BK.face(m.look)}<span class="bk-lv">Lv ${m.level}</span><span class="bk-post${m.post ? '' : ' is-idle'}">${m.post ? 'D' + m.post.n : 'Idle'}</span>${locked ? `<span class="bk-lock">${DS.icon('lock')}</span>` : ''}</span>
      <span class="bk-xp" aria-hidden="true"><i style="--v:${BK.xp(m)}"></i></span>
      <span class="bk-tile-foot" aria-hidden="true"><span class="bk-pwr">${BK.k(m.power)}</span><span class="bk-frac${c >= 3 ? ' is-full' : ''}">${Math.min(c, 3)}/3</span></span>
      ${todo === 'merge' || todo === 'career' ? `<span class="bk-todo" aria-hidden="true">${todo === 'merge' ? '3' : '!'}</span>` : ''}
      <span class="bk-check" aria-hidden="true"></span></button>`;
  };

  /** Forge price of one level, the engine's formulas (forge.ts bonesLevelCost, economy.ts gearLevelCost / 2) */
  const RC = { common: 1, uncommon: 1.3, rare: 1.7, epic: 2.2, legendary: 2.9, mythic: 3.8 };
  BK.forgeCost = (it) => ({ bones: Math.round(3 * 1.06 ** (it.level - 1) * RC[it.rarity]), gold: Math.round(6 * 1.07 ** (Math.min(it.level, 100) - 1) * RC[it.rarity] / 2) });
  BK.SLOTS = { weapon: 'Weapon', armor: 'Armour', trinket: 'Trinket' };

  /* ---------------------------------------------------------------- HUD rank for the 8 h save */
  BK.patchRank = (shell, rank = 4, title = 'Regional Manager') => {
    const r = shell.hud.querySelector('.ds-rank'); if (!r) return;
    // the 8 h save is rank 4: ../shared/ui/rank-rank_4.webp (named here so tools/sync.py copies it)
    r.querySelector('img').src = `../shared/ui/rank-rank_${rank}.webp`; r.querySelector('.ds-rank-n').textContent = rank;
    r.setAttribute('aria-label', `Career: ${title}, rank ${rank}`);
  };

  /* ---------------------------------------------------------------- toast */
  BK.toast = (app, text, { img = '../shared/ui/ui-tavern.webp', tone = '', ms = 2200 } = {}) => {
    let t = app.querySelector(':scope > .bk-toast');
    if (!t) { t = document.createElement('div'); t.className = 'ds-toast bk-toast'; t.setAttribute('role', 'status'); t.innerHTML = '<img class="ds-art" alt=""><p></p>'; app.appendChild(t); }
    t.querySelector('img').src = img; t.querySelector('p').textContent = text; t.style.setProperty('--tone', tone || 'var(--role-crew)');
    t.classList.remove('is-open'); void t.offsetWidth; t.classList.add('is-open'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('is-open'), DS.ms(ms));
  };

  /* ---------------------------------------------------------------- bottom sheet and pop-over, through the one queue */
  BK.sheet = (host, html, { cls = '', title = 'Sheet', onClose, onOpen } = {}) => {
    const scrim = document.createElement('div'); scrim.className = 'ds-scrim'; scrim.hidden = true;
    const sheet = document.createElement('section'); sheet.className = 'ds-sheet ' + cls; sheet.hidden = true; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', title);
    sheet.innerHTML = `<button type="button" class="ds-handle" data-hit="44" aria-label="Close ${title}"></button>${html}`;
    host.appendChild(scrim); host.appendChild(sheet); DS.hydrateIcons(sheet);
    let close = () => {};
    DS.queue.push({ kind: 'sheet', open(done) {
      const c = DS.openSheet(sheet, scrim, { onClose: () => { done(); onClose && onClose(); setTimeout(() => { scrim.remove(); sheet.remove(); }, DS.ms(260)); } });
      close = c; scrim.onclick = c; sheet.querySelectorAll('[data-close]').forEach((b) => (b.onclick = c)); DS.dragToClose(sheet);
      sheet.addEventListener('keydown', (e) => { if (e.key === 'Escape') c(); });
      onOpen && onOpen(sheet, c);
    }, close: () => close() });
    return { sheet, close: () => close() };
  };
  BK.popover = (host, anchor, html, { title = 'Options', onPick, width = 264 } = {}) => {
    const pop = document.createElement('div'); pop.className = 'ds-popover'; pop.setAttribute('role', 'menu'); pop.setAttribute('aria-label', title); pop.style.width = width + 'px';
    pop.innerHTML = html; host.appendChild(pop); DS.hydrateIcons(pop);
    const a = DS.rel(anchor, host); const hostW = host.clientWidth; const hostH = host.clientHeight;
    const left = Math.max(8, Math.min(hostW - width - 8, a.x)); pop.style.left = left + 'px';
    const below = a.y + a.h + 6; const ph = pop.offsetHeight;
    if (below + ph < hostH - 8) { pop.style.top = below + 'px'; pop.style.setProperty('--oy', '0%'); } else { pop.style.top = Math.max(8, a.y - ph - 6) + 'px'; pop.style.setProperty('--oy', '100%'); }
    pop.style.setProperty('--ox', (a.cx - left) + 'px');
    let fin = null;
    const close = () => { pop.classList.remove('is-open'); anchor.setAttribute('aria-expanded', 'false'); host.removeEventListener('pointerdown', off, true); setTimeout(() => pop.remove(), DS.ms(200)); fin && fin(); };
    const off = (e) => { if (!pop.contains(e.target) && !anchor.contains(e.target)) close(); };
    DS.queue.push({ kind: 'popover', open(done) { fin = done; void pop.offsetWidth; pop.classList.add('is-open'); anchor.setAttribute('aria-expanded', 'true'); DS.sound('flip'); DS.haptic('tick', anchor);
      setTimeout(() => host.addEventListener('pointerdown', off, true), 30); const f = pop.querySelector('[aria-checked="true"]') || pop.querySelector('button'); f && f.focus({ preventScroll: true }); }, close });
    pop.addEventListener('click', (e) => { const o = e.target.closest('.ds-opt'); if (!o) return; BK.$$('.ds-opt', pop).forEach((x) => x.setAttribute('aria-checked', String(x === o))); DS.sound('tap'); DS.haptic('tick', o); onPick && onPick(o.dataset.v, o); close(); });
    pop.addEventListener('keydown', (e) => { if (e.key === 'Escape') { close(); anchor.focus(); } });
    return { pop, close };
  };
  BK.opts = (list, cur) => list.map(([v, b, s, img]) => `<button type="button" class="ds-opt ds-press" role="menuitemradio" data-v="${v}" aria-checked="${v === cur}">${img ? `<img class="ds-art" src="${img}" alt="">` : '<span></span>'}<span><b>${b}</b>${s ? `<small>${s}</small>` : ''}</span><span class="ds-check" data-icon="check"></span></button>`).join('');

  /* ---------------------------------------------------------------- the bulk control (M10) */
  /**
   * BK.bulk(el, { key, modes, verb, get(mode) -> { n, cost, unit, art, line, short, reason, label }, onCommit(mode, q, btn) })
   * Renders: [x1 | x10 | Max | All] + a total line + one tomato commit button that states the total before it is pressed.
   * The chosen size is remembered per building (key), as AdVenture Capitalist remembers its buy toggle.
   */
  const MEMORY = (BK._bulkMemory = BK._bulkMemory || {});
  BK.bulk = (el, cfg) => {
    const modes = cfg.modes || ['1', '10', 'max', 'all'];
    const label = { 1: 'x1', 10: 'x10', max: 'Max', all: 'All' };
    const aria = { 1: 'One at a time', 10: 'Ten at a time', max: 'As many as you can afford', all: 'All of them' };
    let mode = MEMORY[cfg.key] || cfg.initial || modes[0];
    el.classList.add('bk-bulk');
    el.innerHTML = `<div class="ds-seg bk-qty" role="group" aria-label="${cfg.groupLabel || 'Order size'}">${modes.map((m) => `<button type="button" data-m="${m}" aria-pressed="${m === mode}" aria-label="${aria[m]}">${label[m]}</button>`).join('')}</div>
      <p class="bk-total" aria-live="polite"></p>
      <button type="button" class="ds-btn ds-btn--primary bk-commit ds-press"><span class="ds-btn-stack"><span class="bk-commit-t"></span><small class="bk-commit-s"></small></span></button>`;
    const seg = el.querySelector('.bk-qty'); const total = el.querySelector('.bk-total'); const btn = el.querySelector('.bk-commit');
    const render = () => {
      const q = cfg.get(mode);
      total.innerHTML = q.line;
      el.querySelector('.bk-commit-t').textContent = q.label;
      el.querySelector('.bk-commit-s').innerHTML = q.short ? q.reason : q.sub || '';
      if (q.short) btn.setAttribute('aria-disabled', 'true'); else btn.removeAttribute('aria-disabled');
      btn.setAttribute('aria-label', q.short ? `${q.label}. ${q.reasonText || q.reason}` : `${q.label}${q.subText ? '. ' + q.subText : ''}`);
      return q;
    };
    DS.segment(seg, (i, b) => { mode = b.dataset.m; MEMORY[cfg.key] = mode; render(); cfg.onMode && cfg.onMode(mode); });
    btn.addEventListener('click', () => { const q = cfg.get(mode); if (q.short) { DS.nope(btn, total); return; } cfg.onCommit && cfg.onCommit(mode, q, btn); });
    const api = { render, get mode() { return mode; }, set(m) { const b = seg.querySelector(`[data-m="${m}"]`); if (b) b.click(); }, btn, seg };
    render(); return api;
  };

  /* ---------------------------------------------------------------- long press (multi-select entry) */
  BK.longPress = (root, sel, fn, ms = 420) => {
    let t = 0, x0 = 0, y0 = 0, fired = false;
    root.addEventListener('pointerdown', (e) => { const el = e.target.closest(sel); if (!el) return; fired = false; x0 = e.clientX; y0 = e.clientY; clearTimeout(t);
      t = setTimeout(() => { fired = true; DS.haptic('medium', el); fn(el); }, ms); });
    root.addEventListener('pointermove', (e) => { if (Math.hypot(e.clientX - x0, e.clientY - y0) > 8) clearTimeout(t); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => root.addEventListener(ev, () => clearTimeout(t)));
    root.addEventListener('click', (e) => { if (fired) { e.stopPropagation(); e.preventDefault(); fired = false; } }, true);
  };

  /* ---------------------------------------------------------------- the Town: buildings, left to right (B2 audit §7.2) */
  // Numbers are the 8 h golden save (crew-data.js) where they exist; facade timers and counts are the prototype's.
  BK.BUILDINGS = [
    { id: 'main', sign: true, name: 'Main Street', w: 70 },
    { id: 'elevator', name: 'Elevator', sub: 'Down to the dungeons', w: 132, h: 293, roof: 'flat', roofH: 12, wall: '#4a3d39', roofC: '#2e2523', trim: '#c9a463', emblem: '../shared/ui/ui-dungeons.webp',
      status: 'Dungeon 6 · raid 4 of 8 next', meter: ['Raid 4 of 8 · Anomalous Tower', 0.5], enter: 'Open the Dungeons tab', opens: 'always', tag: null },
    { id: 'tavern', name: 'Tavern', sub: 'Recruiting Office', w: 176, h: 276, roof: 'gable', roofH: 30, wall: '#a5683e', roofC: '#6b2433', trim: '#e9cf8f', cols: 3, emblem: '../shared/ui/ui-tavern.webp',
      status: '1 free hire · Job Fair x10 for 1,070', dot: 1, tag: 'Free hire', meter: ['New faces in 1 raid', 0.66], enter: 'Hire monsters', opens: 'always' },
    { id: 'hr', name: 'HR', sub: 'Mergers & Acquisitions', w: 148, h: 249, roof: 'flat', roofH: 16, wall: '#eadcc2', roofC: '#6b2433', trim: '#23968b', cols: 2, rows: 2, sq: true, emblem: '../shared/ui/ui-crew.webp',
      status: '6 mergers ready · each leaves a free-hire voucher', count: 6, tag: '6 ready', enter: 'Merge duplicates', opens: 'merging' },
    { id: 'head', name: 'Head Office', sub: 'Rank and reviews', w: 180, h: 385, roof: 'spire', roofH: 24, wall: '#8e3b2e', roofC: '#5e2433', trim: '#e9cf8f', cols: 3, rows: 3, emblem: '../shared/theme/crest.webp',
      status: 'Performance review 3 of 5 · Clock out at the door', meter: ['Review 3 of 5', 0.6], enter: 'Rank, reviews and Clock out', opens: 'always' },
    { id: 'notice', name: 'Notice Board', sub: 'Daily Briefing', w: 108, h: 199, roof: 'none', roofH: 0, wall: 'transparent', trim: '#8c5f34', emblem: '../shared/ui/emblem-goal_today.webp',
      status: '1 briefing to claim · 2 of 3 done', dot: 1, tag: '1 to claim', enter: 'Claim the Daily Briefing', opens: 'daily_briefing' },
    { id: 'industrial', sign: true, name: 'Industrial Park', w: 80 },
    { id: 'forge', name: 'Forge', sub: 'Facilities & Maintenance', w: 182, h: 282, roof: 'gable', roofH: 26, wall: '#6e4a3c', roofC: '#3a2f2c', trim: '#d2ab7c', emblem: '../shared/ui/ui-blacksmith.webp',
      status: 'Upgrade all: +31 levels for 751 bones', count: '+31', tag: '+31 levels', meter: ['Bones 755', 0.78], enter: 'Upgrade gear', opens: 'forge' },
    { id: 'treasury', name: 'Treasury', sub: 'Procurement and chests', w: 168, h: 253, roof: 'awning', roofH: 22, wall: '#c89b6a', roofC: '#eaaa25', trim: '#8c5f34', emblem: '../shared/ui/chest-supply_closed.webp',
      status: '2 free crates · Supply Crate 2,309', dot: 2, tag: '2 free', meter: ['New stock in 3 h', 0.4], enter: 'Open chests', opens: 'treasury' },
    { id: 'temps', name: 'Temp Agency', sub: 'Temps for empty desks', w: 116, h: 213, roof: 'flat', roofH: 18, wall: '#ecd29c', roofC: '#8c5f34', trim: '#a98446', emblem: '../shared/company/objective_hire.webp',
      status: '60 desks empty · temps fight at 70%', tag: null, enter: 'Hire temps', opens: 'temp_agency' },
    { id: 'health', name: 'Occupational Health', sub: 'Wellness Leave', w: 156, h: 249, roof: 'flat', roofH: 16, wall: '#f4efe6', roofC: '#16695f', trim: '#23968b', cols: 2, rows: 1, sq: true, emblem: '../shared/ui/stat-hp.webp',
      status: '2 resting · back for the next raid', meter: ['2 resting · 1 raid', 0.5], enter: 'See who is resting', opens: 'new', proposed: true },
    { id: 'uptown', sign: true, name: 'Uptown', w: 70 },
    { id: 'board', name: 'Boardroom', sub: 'Souls and Directors', w: 164, h: 354, roof: 'flat', roofH: 10, wall: '#22548e', roofC: '#173d6b', trim: '#e9cf8f', cols: 3, rows: 4, sq: true, emblem: '../shared/ui/ui-souls.webp',
      status: '1 sealed envelope · Board Meeting', dot: 1, tag: '1 sealed', enter: 'Spend souls', opens: 'strategy_board' },
    { id: 'training', name: 'Training Centre', sub: 'Careers and Benchmark', w: 160, h: 260, roof: 'gable', roofH: 26, wall: '#d2ab7c', roofC: '#6b2433', trim: '#fffaf0', cols: 2, emblem: '../shared/ui/stat-promotion.webp',
      status: '3 monsters can choose a career', count: 3, tag: '3 ready', enter: 'Choose careers', opens: 'careers' },
    { id: 'archive', name: 'Archive', sub: 'Case Files and Handbook', w: 140, h: 253, roof: 'flat', roofH: 14, wall: '#5a4a44', roofC: '#3a2f2c', trim: '#c9a463', emblem: '../shared/ui/ui-handbook.webp',
      status: '1 case file page to claim', dot: 1, tag: '1 page', enter: 'Case Files and Handbook', opens: 'case_files' },
    { id: 'bank', name: 'Shareholder Relations', sub: 'Buyout and Silent Partners', w: 184, h: 316, roof: 'pediment', roofH: 22, wall: '#efe2c6', roofC: '#eaaa25', trim: '#eaaa25', emblem: '../shared/ui/ui-gold.webp',
      status: 'Buyout pays +6% today · Silent Partners 0', meter: ['Share price 1.06', 0.3], enter: 'Sell the company', opens: 'buyout' },
    { id: 'branch', name: 'Branch Offices', sub: 'Divisions', w: 140, h: 200, locked: 'Opens after Dungeon 10', opens: 'divisions' },
  ];

  /** One paper facade. state: { badge: true|false, locked: string|null } */
  BK.facade = (b, st = {}) => {
    if (b.sign) return `<div class="tw-sign" style="width:${b.w}px" aria-hidden="true"><span class="tw-sign-post"></span><span class="tw-sign-board">${b.name}</span></div>`;
    const locked = st.locked !== undefined ? st.locked : b.locked;
    if (locked) {
      return `<button type="button" class="bk-fac is-locked tw-lot ds-press" data-b="${b.id}" style="--w:${b.w}px;--h:200px" aria-label="${b.name}: ${locked}">
        <span class="tw-fence" aria-hidden="true"></span><span class="tw-soon"><b>Coming soon</b><small>${locked}</small></span></button>`;
    }
    const wins = []; const cols = b.cols || 0; const rows = b.rows || 1;
    for (let i = 0; i < cols * rows; i++) wins.push(`<span class="bk-win${b.sq ? ' is-sq' : ''}${(i * 7 + b.w) % 3 ? ' is-lit' : ''}" data-i="${i}"></span>`);
    const badge = st.badge === false ? '' : b.dot ? `<span class="ds-badge ds-badge--count is-free">${b.dot}</span>` : b.count ? `<span class="ds-badge ds-badge--count">${b.count}</span>` : '';
    const tag = (st.badge === false || !b.tag ? '' : `<span class="tw-tag${b.dot ? ' is-free' : ''}">${b.tag}</span>`) + (b.proposed ? '<span class="bk-proposed">New building</span>' : '');
    const meter = b.meter ? `<span class="bk-fac-meter" aria-hidden="true"><span>${b.meter[0]}</span><span class="ds-bar"><i style="--v:${b.meter[1]}"></i></span></span>` : '';
    const label = `${b.name}, ${b.sub}. ${st.badge === false ? '' : b.status}${b.proposed ? '. Proposed building' : ''}`;
    return `<button type="button" class="bk-fac tw-b ds-press" data-b="${b.id}" data-roof="${b.roof}" aria-label="${label}"
      style="--w:${b.w}px;--h:${b.h}px;--roof-h:${b.roofH}%;--wall:${b.wall};--roof:${b.roofC};--trim:${b.trim};--cols:${cols}">
      <span class="bk-fac-roof" aria-hidden="true"></span><span class="bk-fac-body" aria-hidden="true"></span>
      <span class="bk-fac-wins" aria-hidden="true">${wins.join('')}</span>
      <span class="tw-extra" aria-hidden="true">${(BK.EXTRA[b.id] || (() => ''))(b)}</span>
      <span class="bk-fac-sign" aria-hidden="true">${b.name}<small>${b.sub}</small></span>
      ${b.emblem ? `<span class="bk-fac-emblem" aria-hidden="true"><img src="${b.emblem}" alt=""></span>` : ''}
      ${meter}<span class="bk-fac-badges" aria-hidden="true">${badge}${tag}</span></button>`;
  };
  /** the one animated or characteristic part of each facade (B2 §7.2 "Facade shows") */
  BK.EXTRA = {
    elevator: () => `<span class="tw-cage"><i></i><i></i><i></i><i></i><i></i></span><span class="tw-dial"><i class="tw-needle"></i><b>D6</b></span>`,
    tavern: () => `<span class="bk-chimney" style="left:72%;top:4%"></span><span class="tw-smokes" style="left:72%;top:-6%"><i class="bk-smoke"></i><i class="bk-smoke"></i><i class="bk-smoke"></i></span>
      <span class="tw-ledge"><i class="tw-mug"></i></span><span class="tw-door"></span>`,
    hr: () => `<span class="tw-tray"><i></i><i></i><i></i></span><img class="tw-stamp" src="../shared/ui/stamp-merged.webp" alt=""><span class="tw-door"></span>`,
    head: () => `<span class="tw-flagpole"><i class="tw-flag"></i></span><span class="tw-clockface"><i></i></span><span class="tw-timeclock"><i></i></span><span class="tw-door tw-door--tall"></span>`,
    notice: () => `<span class="tw-cork"><i class="tw-note n1"></i><i class="tw-note n2"></i><i class="tw-note n3"></i><i class="tw-pin"></i></span><span class="tw-posts"></span>`,
    forge: () => `<span class="bk-chimney" style="left:16%;top:2%"></span><span class="tw-smokes" style="left:16%;top:-8%"><i class="bk-smoke"></i><i class="bk-smoke"></i><i class="bk-smoke"></i></span>
      <span class="tw-hearth"><i class="tw-spark s1"></i><i class="tw-spark s2"></i><i class="tw-spark s3"></i><i class="tw-spark s4"></i></span>`,
    treasury: () => `<img class="tw-crate c1" src="../shared/ui/chest-supply_closed.webp" alt=""><img class="tw-crate c2" src="../shared/ui/chest-rare_closed.webp" alt=""><img class="tw-vault" src="../shared/fx/vault_door_states-closed.webp" alt="">`,
    temps: () => `<span class="tw-queue">${BK.face('../shared/monsters/office_staff_a_01.webp', 'tw-temp t1')}${BK.face('../shared/monsters/office_staff_b_01.webp', 'tw-temp t2')}${BK.face('../shared/monsters/office_staff_a_02.webp', 'tw-temp t3')}</span><span class="tw-booth"></span>`,
    health: () => `<span class="tw-kettle"><i class="bk-smoke"></i><i class="bk-smoke"></i></span><span class="tw-cross"></span><span class="tw-door"></span>`,
    board: () => `<img class="tw-envelope" src="../shared/theme/seal_horn_ember.webp" alt=""><span class="tw-door"></span>`,
    training: () => `<span class="tw-whiteboard"><b>3</b><i></i></span><span class="tw-door"></span>`,
    archive: () => `<span class="tw-drawers"><i></i><i class="is-open"></i><i></i></span>`,
    bank: () => `<span class="tw-cols"><i></i><i></i><i></i><i></i></span><span class="tw-ticker"><b>Share 1.06 · Buyout +6% · Partners 0 · Share 1.06 · Buyout +6% · Partners 0 ·</b></span><span class="tw-door tw-door--tall"></span>`,
  };
})();
