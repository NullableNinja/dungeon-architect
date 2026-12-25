(function () {
  'use strict';
  const DS = window.DS; const $ = (s, r = document) => r.querySelector(s);
  const ORDER = ['town', 'dungeons', 'crew', 'hq'];
  const app = $('#app');
  const shell = DS.mountShell(app, { tab: 'town', defend: 'ready', onTab: (to, from) => S.go(to, false, from), onDefend: (st, b) => { if (st !== 'blocked') DS.floatText(b, 'Raid 4', { cls: 'is-loss', dy: -40 }); } });

  /* crew grid: monster polaroids (idle half of each strip) */
  const MON = [['goblin_grunt_a_03', 32, 'rare', 1], ['slime_intern_a_02', 25, 'uncommon'], ['imp_marketing_a_04', 28, 'epic'], ['spider_hr_a_01', 19, 'common', 1], ['skeleton_clerk_a_05', 22, 'rare'],
    ['ogre_bouncer_a_02', 30, 'epic'], ['mimic_accountant_a_03', 17, 'uncommon'], ['archdemon_vp_01', 40, 'legendary'], ['succubus_sales_rep_02', 27, 'rare'], ['minotaur_middle_manager_01', 33, 'epic'],
    ['kobold_trap_technician_03', 14, 'common'], ['lich_accountant_02', 36, 'legendary']];
  const RC = { common: 'var(--r-common)', uncommon: 'var(--r-uncommon)', rare: 'var(--r-rare)', epic: 'var(--r-epic)', legendary: 'var(--r-legendary)' };
  $('#crew-grid').innerHTML = MON.map(([f, lv, r, idle], i) => `<button type="button" class="sh-mon ds-press" style="--i:${Math.min(i, 8)};--rc:${RC[r]}" aria-label="${f.split('_')[0]} Lv ${lv}, ${r}${idle ? ', idle' : ''}">
    <span class="sh-face" style="background-image:url(../shared/monsters/${f}.webp)"></span><b>Lv ${lv}</b><small>${(lv * 41).toLocaleString()} PWR</small>
    <i class="ds-badge ds-badge--rarity" style="--rc:${RC[r]}" aria-hidden="true">${r[0].toUpperCase()}</i>${idle ? '<i class="ds-badge ds-badge--dot"></i>' : ''}</button>`).join('');
  DS.segment($('#seg-crew'));

  let busy = []; const timer = (fn, ms) => busy.push(setTimeout(fn, DS.ms(ms)));
  const room = (id) => $('#r-' + id);
  const S = (window.S = {
    shell, cur: 'town',
    reset() {
      busy.forEach(clearTimeout); busy = []; ['town', 'dungeons', 'crew', 'hq', 'strategy'].forEach((id) => { const r = room(id); r.hidden = id !== 'town'; r.className = r.className.replace(/\bis-(enter|leave|push|pop)-\S+/g, '').trim(); });
      S.cur = 'town'; shell.setTab('town', true); S.setDefend('ready'); shell.closeMenu(); const sh = app.querySelector('.ds-sheet'); sh && sh._close && sh._close();
    },
    setDefend(st) { shell.setDefend(st); document.querySelectorAll('#dstates button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ds === st))); },
    tapTab(id) { return DS.tap(shell.bar.querySelector(`[data-tab="${id}"]`)); },
    go(to, instant, from = S.cur) {
      if (to === S.cur && !instant) return; const a = room(from === 'strategy' ? 'hq' : from); const b = room(to);
      if (S.cur === 'strategy') { room('strategy').hidden = true; }
      const dir = ORDER.indexOf(to) > ORDER.indexOf(from) ? 'r' : 'l';
      S.cur = to; shell.bar.querySelector('.ds-defend').classList.toggle('ds-defend--compact', false);
      if (instant) { ORDER.forEach((id) => (room(id).hidden = id !== to)); return; }
      a.className = a.className.replace(/\bis-\S+-[lr]\b/g, '').trim(); a.classList.add(dir === 'r' ? 'is-leave-l' : 'is-leave-r');
      b.hidden = false; b.className = b.className.replace(/\bis-\S+-[lr]\b/g, '').trim(); b.scrollTop = 0;
      const st = b.querySelector('.ds-stagger'); if (st) { st.classList.remove('ds-stagger'); void st.offsetWidth; st.classList.add('ds-stagger'); }
      b.classList.add(dir === 'r' ? 'is-enter-r' : 'is-enter-l');
      timer(() => { a.hidden = true; a.classList.remove('is-leave-l', 'is-leave-r'); }, 150);
      timer(() => b.classList.remove('is-enter-l', 'is-enter-r'), 320);
    },
    push(id) {
      const parent = room(S.cur); const r = room(id); r.hidden = false; r.classList.remove('is-pop-out'); r.classList.add('is-push-in'); parent.classList.add('is-push-under');
      DS.sound('page'); S.parent = S.cur; S.cur = id; shell.bar.querySelector('.ds-defend').classList.add('ds-defend--compact');
      timer(() => { r.classList.remove('is-push-in'); parent.hidden = true; parent.classList.remove('is-push-under'); }, 320);
      setTimeout(() => r.querySelector('h2').setAttribute('tabindex', '-1'), 0);
    },
    pop() {
      const r = room(S.cur); const parent = room(S.parent); parent.hidden = false; parent.classList.add('is-pop-under'); r.classList.add('is-pop-out'); DS.sound('page');
      S.cur = S.parent; shell.bar.querySelector('.ds-defend').classList.remove('ds-defend--compact');
      timer(() => { r.hidden = true; r.classList.remove('is-pop-out'); parent.classList.remove('is-pop-under'); }, 240);
    },
  });
  app.addEventListener('click', (e) => {
    const p = e.target.closest('[data-push]'); if (p) { DS.haptic('light', p); S.push(p.dataset.push === 'strategy' ? 'strategy' : 'strategy'); return; }
    if (e.target.closest('[data-pop]')) { S.pop(); return; }
    const r = e.target.closest('.ds-railbtn, .sh-mon, .ds-tile, .ds-row'); if (r && !r.classList.contains('is-locked')) { DS.sound('tap'); DS.haptic('light', r); }
    if (r && r.classList.contains('is-locked')) DS.nope(r);
    if (r && r.id === 'rail-collect') { const n = DS.chitCount(7600, 300); DS.floatText(r, '+7.6K', {}); DS.chits(r, shell.coinEl('gold'), n, { onLand: (i, lastOne) => { DS.sound('tick', i); DS.bump(shell.coinEl('gold'), lastOne); if (i === 0) { DS.haptic('tick', shell.coinEl('gold')); shell.odo.gold.to(shell.odo.gold.value + 7600); } } }); }
  });
  document.querySelectorAll('#dstates button').forEach((b) => b.addEventListener('click', () => S.setDefend(b.dataset.ds)));
  $('#t-big').addEventListener('click', (e) => { const on = document.documentElement.dataset.big !== 'on'; document.documentElement.dataset.big = on ? 'on' : ''; e.target.textContent = 'Large text: ' + (on ? 'on (125%)' : 'off'); setTimeout(DS.measure, 300); });
})();
