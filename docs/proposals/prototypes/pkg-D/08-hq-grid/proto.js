(function () {
  'use strict';
  const DS = window.DS; const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app');
  const shell = DS.mountShell(app, { tab: 'hq', defend: 'ready' });
  const D = [ // id, name, meta, art, badge
    ['board', 'Board Mtg', '1 sealed', '../shared/theme/seal_horn_ember.webp', 'dot', 'Board Meeting, 1 sealed envelope, free'],
    ['brief', 'Briefing', '2 to do', '../shared/ui/emblem-goal_today.webp', 'count:2', 'Daily Briefing, 2 tasks'],
    ['strategy', 'Strategy', '2 ready', '../shared/company/branch_operations.webp', 'count:2', 'Strategy Board, 2 plans ready'],
    ['directors', 'Directors', '5/6 seated', '../shared/company/branch_finance.webp', '', 'Directors, 5 of 6 seated'],
    ['cases', 'Case Files', '3 open', '../shared/company/objective_win.webp', '', 'Case Files, 3 open'],
    ['buyout', 'Buyout', '+6% if sold', '../shared/company/talent_finance_03.webp', '', 'Buyout: sell the company for a 6% bonus'],
    ['records', 'Records', 'Raid log', '../shared/company/talent_finance_06.webp', '', 'Records: the raid log'],
    ['divisions', 'Divisions', 'D10', '../shared/company/branch_rnd.webp', 'lock:D10', 'Divisions, opens at dungeon 10'],
    ['partners', 'Partners', 'First buyout', '../shared/company/investor_03.webp', 'lock:Buyout', 'Silent Partners, open after your first buyout'],
  ];
  const grid = $('#grid');
  grid.innerHTML = D.map(([id, n, m, art, b, aria], i) => {
    const locked = b.startsWith('lock'); const badge = b === 'dot' ? '<i class="ds-badge ds-badge--dot"></i>' : b.startsWith('count') ? `<i class="ds-badge ds-badge--count">${b.split(':')[1]}</i>` : '';
    const img = id === 'partners' ? `<span class="ds-art" style="width:56px;height:56px;background:url(${art}) 0 0 / 200% 100%;display:block"></span>` : `<img class="ds-art" src="${art}" alt="">`;
    return `<button type="button" class="ds-card ds-tile ds-press${locked ? ' is-locked' : ''}${b === 'dot' ? ' is-claimable' : ''}" style="--i:${Math.min(i, 8)}" data-d="${id}" aria-label="${aria}">${img}<span class="ds-tile-name">${n}</span>
      ${locked ? `<span class="ds-badge ds-badge--lock">${DS.icon('lock')}${b.split(':')[1]}</span>` : `<span class="ds-tile-meta">${m}</span>`}${badge}</button>`;
  }).join('');

  /* ---------------------------------------------------------------- the Board Meeting sheet: acknowledge, crack, flap, letter */
  const sheet = $('#sheet'); const scrim = $('#scrim'); const body = $('#sh-body'); let close = () => {};
  DS.dragToClose(sheet);
  function openBoard(tile) {
    $('#sh-t').textContent = 'Board Meeting';
    body.innerHTML = `<div class="hq-env"><div class="hq-env-back"></div><div class="hq-letter" id="letter"><span class="ds-cap-label">Directive from the Board</span><p class="ds-h2" style="margin-top:8px">Overtime in the Basement</p><p>+20% raid gold, but heroes arrive 10% tougher for 3 raids.</p></div>
      <div class="hq-env-front"></div><div class="hq-flap" id="flap"></div><img class="ds-art hq-seal" id="seal" src="../shared/theme/seal_horn_ember.webp" alt=""></div>
      <div class="hq-actions"><button type="button" class="ds-btn ds-btn--primary ds-btn--wide ds-press" id="sign">Sign it</button><button type="button" class="ds-btn ds-btn--ghost ds-press" id="file">File it for later (it never expires)</button></div>`;
    close = DS.openSheet(sheet, scrim, { onClose: () => {} }); sheet.querySelector('.ds-close').onclick = () => close(); scrim.onclick = () => close();
    const seal = $('#seal'); const flap = $('#flap'); const letter = $('#letter');
    seal.classList.add('is-glint'); DS.haptic('light', tile); DS.sound('tap');
    setTimeout(() => { seal.src = '../shared/theme/seal_broken_ember.webp'; DS.sound('seal'); DS.haptic('medium', seal); }, DS.ms(500));
    setTimeout(() => { if (DS.reduced()) { flap.style.opacity = 0; seal.style.opacity = 0; } else { flap.animate([{ transform: 'rotateX(0)' }, { transform: 'rotateX(180deg) translateY(-6px)', opacity: 0.35 }], { duration: DS.ms(300), easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
      seal.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-40px) rotate(-20deg)', opacity: 0 }], { duration: DS.ms(300), fill: 'forwards' }); } DS.sound('page'); }, DS.ms(700));
    setTimeout(() => { if (DS.reduced()) letter.style.transform = 'translateY(-150px)'; else letter.animate([{ transform: 'none' }, { transform: 'translateY(-150px)' }], { duration: DS.ms(300), easing: 'cubic-bezier(.05,.7,.1,1)', fill: 'forwards' }); letter.style.zIndex = 4; }, DS.ms(1000));
    $('#sign').onclick = (e) => { DS.sound('stamp'); DS.haptic('light', e.currentTarget); DS.floatText(e.currentTarget, 'Signed', { cls: 'is-good' }); setTimeout(() => { close(); const t = $('[data-d="board"]'); t.classList.remove('is-claimable'); t.querySelector('.ds-badge--dot')?.remove(); t.querySelector('.ds-tile-meta').textContent = 'Next in 2 raids'; t.setAttribute('aria-label', 'Board Meeting, next envelope in 2 raids'); }, DS.ms(400)); };
    $('#file').onclick = () => { DS.sound('page'); close(); };
  }
  function openGeneric(tile, id) { $('#sh-t').textContent = tile.querySelector('.ds-tile-name').textContent;
    body.innerHTML = `<div class="ds-banner"><img class="ds-art" src="../shared/ui/emblem-permit.webp" alt="" style="width:32px;height:32px"><p>Placeholder: Package C designs this department. Explainers appear here, inside it.</p></div>`;
    close = DS.openSheet(sheet, scrim); sheet.querySelector('.ds-close').onclick = () => close(); scrim.onclick = () => close(); DS.haptic('light', tile); }
  grid.addEventListener('click', (e) => {
    const t = e.target.closest('.ds-tile'); if (!t) return;
    if (t.classList.contains('is-locked')) { DS.nope(t); DS.floatText(t, t.dataset.d === 'divisions' ? 'Opens at D10' : 'After a buyout', { cls: 'is-loss', dy: -20 }); return; }
    if (t.dataset.d === 'board') openBoard(t); else openGeneric(t, t.dataset.d);
  });
  $('#career').addEventListener('click', (e) => { DS.sound('tap'); DS.haptic('light', e.currentTarget); DS.floatText(e.currentTarget, 'Career: Package C', { cls: 'is-good' }); });

  /* ---------------------------------------------------------------- search replaces Everything A to Z */
  const INDEX = [['Blacksmith', 'Town · gear and forge', '../shared/ui/ui-blacksmith.webp'], ['Forge upgrades', 'Town · Blacksmith', '../shared/ui/ui-blacksmith.webp'], ['Board Meeting', 'HQ', '../shared/theme/seal_horn_ember.webp'],
    ['Company training', 'Town · Training Hall', '../shared/ui/stat-might.webp'], ['Clock out', 'Menu · end the shift', '../shared/company/briefing_claimed.webp'], ['Directors', 'HQ', '../shared/company/branch_finance.webp'], ['Settings', 'Menu', '../shared/ui/ui-settings.webp']];
  const q = $('#q'); const res = $('#results');
  function search() {
    const v = q.value.trim().toLowerCase(); if (!v) { res.hidden = true; grid.hidden = false; return; }
    const hits = INDEX.filter(([n, w]) => (n + ' ' + w).toLowerCase().includes(v)); grid.hidden = true; res.hidden = false;
    res.innerHTML = hits.length ? hits.map(([n, w, a]) => `<button type="button" class="ds-card ds-row ds-press"><img class="ds-art" src="${a}" alt=""><span><span class="ds-row-title" style="display:block">${n}</span><span class="ds-row-meta" style="display:block">${w}</span></span>${DS.icon('next')}</button>`).join('')
      : '<div class="ds-card ds-empty"><p class="ds-body" style="margin:0">Nothing by that name. Try the Handbook in the menu.</p></div>';
  }
  q.addEventListener('input', search);
  res.addEventListener('click', (e) => { const r = e.target.closest('.ds-row'); if (!r) return; DS.sound('page'); DS.haptic('light', r); DS.floatText(r, 'Opens ' + r.querySelector('.ds-row-meta').textContent.split(' · ')[0], { cls: 'is-good' }); setTimeout(() => { q.value = ''; search(); }, DS.ms(700)); });

  /* ---------------------------------------------------------------- before / after */
  $$('[data-ba]').forEach((b) => b.addEventListener('click', () => { $$('[data-ba]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); const before = b.dataset.ba === 'before';
    $('#before').hidden = !before; $('#hq').hidden = before; shell.hud.hidden = before; shell.bar.hidden = before; if (!before) setTimeout(fill, 300); }));
  function fill() { const m = DS.measure(); $('#m-w').textContent = m.words; $('#m-c').textContent = (m.cover * 100).toFixed(1) + '%'; }

  window.H = {
    reset() { if (sheet._close) sheet._close(); q.value = ''; search(); const st = grid; st.classList.remove('ds-stagger'); void st.offsetWidth; st.classList.add('ds-stagger');
      const t = $('[data-d="board"]'); if (!t.querySelector('.ds-badge--dot')) { t.insertAdjacentHTML('beforeend', '<i class="ds-badge ds-badge--dot"></i>'); t.classList.add('is-claimable'); t.querySelector('.ds-tile-meta').textContent = '1 sealed'; }
      setTimeout(fill, DS.ms(900)); },
    popBadges() { $$('#grid .ds-badge').forEach((b, i) => setTimeout(() => { b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop'); }, DS.ms(i * 60))); DS.sound('tick', 3); },
    type(word) { q.focus({ preventScroll: true }); q.value = ''; [...word].forEach((c, i) => setTimeout(() => { q.value += c; search(); DS.sound('tap'); }, DS.ms(150 * (i + 1)))); },
  };
})();
