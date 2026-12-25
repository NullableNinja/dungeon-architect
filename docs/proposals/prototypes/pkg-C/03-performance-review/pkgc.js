/*
 * Dungeon Architect: Package C layer (draft 2026-12-25). Pairs with pkgc.css; needs the Package D feel.js (window.DS).
 *  C.econ   the C2 economy model's recommended numbers (docs/audits/2026-12-25-pkg-C2-economy-model.md §8), as pure
 *           functions. Prototype stand-ins only: the game must take them from a real-simulator pass, never from here.
 *  C.bulk   the shared bulk-buy chip (×1 / ×10 / Next target / Max) with its pop-over. Package B uses the same control.
 *  C.sheet  a bottom sheet on the Package D overlay (handle, title, ×, body), one at a time.
 *  C.stamp  a stamp or seal thump on an element (sound + haptic + reduced-motion fade).
 */
(function () {
  'use strict';
  const DS = window.DS;
  const C = (window.C = window.C || {});

  /* ---------------------------------------------------------------- economy (C2 §3.1, §4.1, §5.1) */
  const SPEED_AT = [25, 50, 100];          // the bar runs twice as fast
  const TAKE_AT = [200, 300, 400, 500];    // takings double
  const GRADE_AT = [25, 100, 200];         // supervisor promotions (grades) open
  const GRADES = ['Shift Lead', 'Branch Manager', 'Regional Manager'];
  const passed = (arr, L) => arr.filter((m) => L >= m).length;
  const E = (C.econ = {
    SPEED_AT, TAKE_AT, GRADE_AT, GRADES,
    base: (n) => 3 * Math.pow(1.42, n - 1),                                   // gold/h at level 1
    price: (n, L) => E.base(n) * 0.25 * Math.pow(1.06, L - 1),                // level L -> L+1
    priceN: (n, L, k) => E.base(n) * 0.25 * Math.pow(1.06, L - 1) * (Math.pow(1.06, k) - 1) / 0.06,
    affordable: (n, L, gold) => { const p = E.base(n) * 0.25 * Math.pow(1.06, L - 1); return Math.max(0, Math.floor(Math.log(gold * 0.06 / p + 1) / Math.log(1.06))); },
    mult: (L, g) => Math.pow(2, passed(SPEED_AT, L) + passed(TAKE_AT, L) + g),
    rate: (n, L, g, partners = 0) => E.base(n) * L * E.mult(L, g) * (1 + 0.02 * partners), // gold/h
    cycle: (n, L) => Math.min(3600, 20 * Math.pow(1.6, n - 1)) / Math.pow(2, passed(SPEED_AT, L)), // seconds
    hire: (n) => 5 * E.price(n, 15),
    gradeCost: (n, L, g, partners) => 0.75 * E.rate(n, L, g, partners),
    gradeOpen: (L, g) => g < 3 && L >= GRADE_AT[g],
    nextTarget: (L) => Math.min(...[...SPEED_AT, ...TAKE_AT, ...GRADE_AT, 1000].filter((m) => m > L)),
    targetLabel: (L) => { const t = E.nextTarget(L); return SPEED_AT.includes(t) ? '×2 speed' : TAKE_AT.includes(t) ? '×2 takings' : 'promotion'; },
    // Silent Partners (C2 §4.1)
    partnersEarned: (lifetime) => Math.floor(70 * Math.pow(Math.max(0, lifetime) / 1e6, 0.25)),
    partnerMult: (p) => 1 + 0.02 * p,
    // training and reviews (C2 §5.1)
    coreCost: (L) => 15 * Math.pow(1.03, L),                                   // level L -> L+1
    reviewsForRank: (R) => ((R - 1) * (R + 4)) / 2,
    rankOf: (reviews) => { let R = 1; while (E.reviewsForRank(R + 1) <= reviews) R++; return R; },
    TITLES: ['Dungeon Intern', 'Junior Associate', 'Associate', 'Shift Lead', 'Shift Supervisor', 'Assistant Floor Manager', 'Floor Manager',
      'Assistant Manager', 'Manager', 'Senior Manager', 'Department Head', 'Dungeon Director', 'Senior Director', 'Regional Director', 'Vice President',
      'Senior VP', 'Executive VP of Dread', 'Dark Division Chief', 'Chief Dungeon Officer', 'Chairman of the Bored', 'Dark Overlord', 'Arch-Executive',
      'Overlord Emeritus', 'Eternal Overlord', 'Chief Overlord Deluxe'],
  });

  /* ---------------------------------------------------------------- formatting */
  C.fmt = (v) => DS.fmt(v);
  C.t = (s) => {
    s = Math.max(0, s);
    if (s < 60) return Math.ceil(s) + 's';
    if (s < 600) { const m = Math.floor(s / 60); const r = Math.floor(s % 60); return m + ':' + String(r).padStart(2, '0'); }
    if (s < 3600) return Math.round(s / 60) + 'm';
    const h = Math.floor(s / 3600); const m = Math.round((s % 3600) / 60); return h + 'h' + (m ? ' ' + m + 'm' : '');
  };
  C.$ = (sel, root = document) => root.querySelector(sel);
  C.$$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  C.app = () => document.getElementById('app');
  C.screen = () => document.querySelector('[data-screen]');
  C.gold = (n) => `<span class="ds-price"><img class="ds-art" src="../shared/ui/ui-gold.webp" alt="">${C.fmt(n)}</span>`;

  /* ---------------------------------------------------------------- stamps and pops */
  C.stamp = (anchor, { img, word, tone = '', w = 120, dx = 0, dy = 0, sound = 'stamp', haptic = 'medium' } = {}) => {
    const fx = DS.fxLayer(anchor); if (!fx) return; const r = DS.rel(anchor, fx);
    const s = document.createElement('div');
    if (img) { s.className = 'c-stamp'; s.style.width = w + 'px'; s.innerHTML = `<img src="${img}" alt="">`; }
    else { s.className = 'c-wordstamp ' + tone; s.textContent = word; }
    s.style.left = r.cx + dx + 'px'; s.style.top = r.cy + dy + 'px'; fx.appendChild(s);
    const total = DS.ms(1300);
    if (DS.reduced()) s.animate([{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: total, fill: 'forwards' });
    else s.animate([
      { transform: 'translate(-50%,-50%) scale(2.4) rotate(-6deg)', opacity: 0 },
      { transform: 'translate(-50%,-50%) scale(.94) rotate(-6deg)', opacity: 1, offset: 0.14 },
      { transform: 'translate(-50%,-50%) scale(1.03) rotate(-6deg)', opacity: 1, offset: 0.22 },
      { transform: 'translate(-50%,-50%) scale(1) rotate(-6deg)', opacity: 1, offset: 0.8 },
      { transform: 'translate(-50%,-50%) scale(1) rotate(-6deg)', opacity: 0 }], { duration: total, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
    if (sound) setTimeout(() => DS.sound(sound), DS.ms(150));
    if (haptic) setTimeout(() => DS.haptic(haptic, anchor), DS.ms(150));
    setTimeout(() => s.remove(), total + 60);
  };
  C.pop = (anchor, text, opts = {}) => DS.floatText(anchor, text, Object.assign({ rise: 22, hold: 200 }, opts));

  /* ---------------------------------------------------------------- one sheet at a time */
  let openSheet = null;
  C.sheet = ({ title, html, size = '', onClose, label } = {}) => {
    if (openSheet) openSheet(true);
    const app = C.app(); const scrim = document.createElement('div'); scrim.className = 'ds-scrim'; scrim.hidden = true;
    const sh = document.createElement('section'); sh.className = 'ds-sheet ' + (size ? 'ds-sheet--' + size : ''); sh.hidden = true;
    const id = 'c-sh-' + Math.random().toString(36).slice(2, 7);
    sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-labelledby', id);
    sh.innerHTML = `<button type="button" class="ds-handle" data-hit="44" aria-label="Close ${label || title}"></button>
      <div class="ds-ov-head"><h2 class="ds-h1" id="${id}" tabindex="-1">${title}</h2><button type="button" class="ds-close ds-press" aria-label="Close">${DS.icon('close')}</button></div>
      <div class="ds-ov-body">${html}</div>`;
    if (!size) sh.style.height = 'auto';
    app.appendChild(scrim); app.appendChild(sh);
    const close = DS.openSheet(sh, scrim, { onClose: () => { openSheet = null; setTimeout(() => { scrim.remove(); sh.remove(); }, DS.ms(260)); onClose && onClose(); } });
    sh.querySelector('.ds-close').onclick = () => close(); scrim.onclick = () => close(); DS.dragToClose(sh);
    sh.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    openSheet = (silent) => close(silent);
    DS.hydrateIcons(sh);
    return { el: sh, body: sh.querySelector('.ds-ov-body'), close };
  };
  C.closeSheet = () => { if (openSheet) openSheet(); };

  /* ---------------------------------------------------------------- pop-over anchored to a chip */
  C.popover = (anchor, { title, items, value, onPick, width = 280 }) => {
    const app = C.app(); const scr = C.screen().getBoundingClientRect(); const a = anchor.getBoundingClientRect();
    const scrim = document.createElement('div'); scrim.className = 'ds-scrim ds-scrim--clear';
    const pop = document.createElement('div'); pop.className = 'ds-popover'; pop.setAttribute('role', 'menu'); pop.setAttribute('aria-label', title);
    pop.style.width = width + 'px';
    const right = scr.right - a.right; const left = Math.max(8, Math.min(scr.width - width - 8, a.left - scr.left + a.width - width));
    const below = a.bottom - scr.top + 6;
    const openUp = below + 60 * items.length > scr.height - 80;
    pop.style.left = left + 'px';
    if (openUp) { pop.style.bottom = (scr.bottom - a.top + 6) + 'px'; pop.style.setProperty('--oy', '100%'); }
    else { pop.style.top = below + 'px'; pop.style.setProperty('--oy', '0%'); }
    pop.style.setProperty('--ox', (right < 120 ? '100%' : '50%'));
    pop.innerHTML = `<div class="ds-popover-title"><span class="ds-cap-label">${title}</span></div>` + items.map((it) =>
      `<button type="button" class="ds-opt ds-press" role="menuitemradio" aria-checked="${it.v === value}" data-v="${it.v}">${it.img ? `<img class="ds-art" src="${it.img}" alt="">` : `<span class="c-optk">${it.k || ''}</span>`}
        <span><b>${it.label}</b><small>${it.hint}</small></span><span class="ds-check">${DS.icon('check')}</span></button>`).join('');
    app.appendChild(scrim); app.appendChild(pop); void pop.offsetWidth; pop.classList.add('is-open');
    DS.sound('flip'); DS.haptic('tick', anchor); anchor.setAttribute('aria-expanded', 'true');
    const close = () => { pop.classList.remove('is-open'); anchor.setAttribute('aria-expanded', 'false'); setTimeout(() => { pop.remove(); scrim.remove(); }, DS.ms(160)); anchor.focus({ preventScroll: true }); };
    scrim.onclick = close;
    pop.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    pop.addEventListener('click', (e) => { const b = e.target.closest('.ds-opt'); if (!b) return; DS.sound('tap'); onPick && onPick(b.dataset.v); close(); });
    setTimeout(() => { const cur = pop.querySelector('[aria-checked="true"]') || pop.querySelector('.ds-opt'); cur && cur.focus({ preventScroll: true }); }, DS.ms(40));
    return { el: pop, close };
  };
  const st = document.createElement('style');
  st.textContent = '.c-optk{display:grid;place-items:center;width:32px;height:32px;border-radius:8px;background:var(--v9-tab);font:900 var(--t-body)/1 var(--f-body);color:var(--text)}';
  document.head.appendChild(st);

  /* ---------------------------------------------------------------- the bulk-buy chip (P6) */
  // modes: '1' | '10' | 'next' | 'max'. The chip shows the current value; the pop-over explains each option once.
  C.BULK = {
    '1': { k: '×1', label: '×1', hint: 'One at a time' },
    '10': { k: '×10', label: '×10', hint: 'Ten at once; the button shows the total' },
    next: { k: 'Next', label: 'Next target', hint: 'Up to the next ×2 or promotion' },
    max: { k: 'Max', label: 'Max', hint: 'As many as you can afford now' },
  };
  C.bulk = (btn, { value = '1', key = 'bulk', labels = {}, onChange } = {}) => {
    const stored = (() => { try { return sessionStorage.getItem('c-bulk-' + key); } catch (e) { return null; } })();
    const state = { value: stored || value };
    const L = (v) => Object.assign({}, C.BULK[v], (state.labels || labels)[v] || {});
    const paint = () => {
      btn.classList.add('ds-mode', 'c-bulk', 'ds-press'); btn.setAttribute('aria-haspopup', 'menu'); btn.setAttribute('aria-expanded', 'false');
      btn.innerHTML = `<span class="ds-mode-val"><small>Buy</small><span>${L(state.value).label}</span></span>${DS.icon('down')}`;
      btn.setAttribute('aria-label', `Buy amount: ${L(state.value).label}. Change`);
    };
    paint();
    btn.addEventListener('click', () => C.popover(btn, { title: 'Buy amount', value: state.value, items: Object.keys(C.BULK).map((v) => Object.assign({ v }, L(v))),
      onPick: (v) => { state.value = v; try { sessionStorage.setItem('c-bulk-' + key, v); } catch (e) { /* private mode */ } paint(); onChange && onChange(v); } }));
    state.set = (v) => { state.value = v; paint(); onChange && onChange(v); };
    return state;
  };

  /* ---------------------------------------------------------------- the shell, Package C flavour */
  C.mountShell = (opts) => {
    const shell = DS.mountShell(C.app(), opts);
    const rank = shell.hud.querySelector('.ds-rank');
    if (opts.rank) {
      rank.querySelector('img').src = `../shared/ui/rank-rank_${Math.min(12, opts.rank)}.webp`;
      rank.querySelector('.ds-rank-n').textContent = opts.rank;
      rank.setAttribute('aria-label', `Career: ${E.TITLES[opts.rank - 1]}, rank ${opts.rank}${opts.reviewLabel ? ', ' + opts.reviewLabel : ''}`);
      rank.querySelector('.ds-ring').style.setProperty('--v', opts.ring ?? 0.5);
    }
    return shell;
  };
  // @assets ../shared/ui/rank-rank_*.webp
})();
