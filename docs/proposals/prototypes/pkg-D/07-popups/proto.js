(function () {
  'use strict';
  const DS = window.DS; const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app'); const Qd = DS.queue;
  const shell = DS.mountShell(app, { tab: 'dungeons', defend: 'ready', gold: 912200 });
  const scrim = $('#scrim'); const clearScrim = $('#scrim-clear'); const sheet = $('#sheet'); const body = $('#sh-body');
  DS.dragToClose(sheet);

  /* ---------------------------------------------------------------- sheet content: staffing (banner inside, replace on drill) and the away sheet */
  const row = (art, t, m, right) => `<button type="button" class="ds-card ds-row ds-press"><img class="ds-art" src="${art}" alt=""><span><span class="ds-row-title" style="display:block">${t}</span><span class="ds-row-meta" style="display:block">${m}</span></span>${right}</button>`;
  function staffing() {
    $('#sh-t').textContent = 'Staffing plan'; $('#sh-crumb').hidden = true;
    body.innerHTML = `<div class="pp-sheet-list"><div class="ds-banner"><img class="ds-art" src="../shared/ui/emblem-permit.webp" alt="" style="width:32px;height:32px"><p>New: fill every post in one tap.</p><button type="button" class="ds-close ds-press" aria-label="Dismiss" data-icon="close" style="background:transparent"></button></div>
      ${row('../shared/boards/tower.webp', 'Arcane Tower', '9 of 10 posts staffed', '<span class="ds-chip ds-chip--status">9/10</span>')}
      ${row('../shared/boards/foundry.webp', 'Foundry Works', '6 of 10 posts staffed', '<span class="ds-chip ds-chip--status">6/10</span>')}
      ${row('../shared/boards/sewer.webp', 'Sewer Services', 'Fully staffed', '<span class="ds-chip ds-chip--status" data-tone="good">10/10</span>')}</div>`;
    DS.hydrateIcons(body);
    body.querySelector('.ds-banner .ds-close').onclick = (e) => { e.stopPropagation(); e.currentTarget.closest('.ds-banner').remove(); DS.sound('flip'); };
    body.querySelectorAll('.ds-row')[0].onclick = () => drill();
  }
  function drill() { // the third level replaces the second (breadcrumb), never stacks
    DS.sound('page'); DS.haptic('light', body);
    const swap = () => { $('#sh-t').textContent = 'Arcane Tower'; $('#sh-crumb').hidden = false;
      body.innerHTML = `<div class="pp-sheet-list">${row('../shared/ui/ui-crew.webp', 'Boss room', 'The Dungeon Heart · 5 on duty', '<span class="ds-chip ds-chip--status" data-tone="good">5/5</span>')}
        ${row('../shared/ui/ui-crew.webp', 'Minion room', 'Management Escalation · 3 on duty', '<span class="ds-chip ds-chip--status">3/4</span>')}
        <button type="button" class="ds-btn ds-btn--primary ds-btn--wide ds-press">Fill the empty post</button></div>`; };
    if (DS.reduced()) { swap(); return; }
    body.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-24px)' }], { duration: DS.ms(140), easing: 'cubic-bezier(.4,0,1,1)' }).onfinish = () => {
      swap(); body.animate([{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], { duration: DS.ms(220), easing: 'cubic-bezier(.2,.8,.2,1)' }); };
  }
  $('#sh-crumb').onclick = () => { DS.sound('page'); staffing(); };
  function away(done) {
    $('#sh-t').textContent = 'While you were away'; $('#sh-crumb').hidden = true;
    body.innerHTML = `<div class="pp-sheet-list">${row('../shared/boards/tower.webp', 'Arcane Tower', '1 h 12 m of work', '<b class="ds-h2" style="color:var(--role-reward-ink)">+182K</b>')}
      ${row('../shared/boards/foundry.webp', 'Foundry Works', '1 h 12 m of work', '<b class="ds-h2" style="color:var(--role-reward-ink)">+96.4K</b>')}
      <button type="button" class="ds-btn ds-btn--primary ds-btn--wide ds-press">Collect all</button></div>`;
    body.querySelector('.ds-btn--primary').onclick = (e) => { DS.sound('shower'); DS.haptic('success', e.currentTarget);
      DS.chits(e.currentTarget, shell.coinEl('gold'), 8, { onLand: (i, last) => { DS.sound('tick', i); DS.bump(shell.coinEl('gold'), last); if (i === 0) shell.odo.gold.to(shell.odo.gold.value + 278400); } }).then(() => closeSheet()); };
  }
  let closeSheet = () => {};
  const sheetItem = (label, fill, tier = 1, key) => ({ kind: 'sheet', label, tier, key, open(done) { fill(); closeSheet = DS.openSheet(sheet, scrim, { onClose: done }); sheet.querySelector('.ds-close').onclick = closeSheet; scrim.onclick = closeSheet; } });

  /* ---------------------------------------------------------------- pop-overs (a mode chip, a bulk amount) */
  function popItem(btn, pop, onPick) {
    return { kind: 'popover', label: pop.getAttribute('aria-label') + ' pop-over', open(done) {
      clearScrim.hidden = false; pop.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); DS.sound('flip'); DS.haptic('tick', btn); setTimeout(() => pop.querySelector('[aria-checked="true"]').focus({ preventScroll: true }), DS.ms(40));
      const close = () => { pop.classList.remove('is-open'); clearScrim.hidden = true; btn.setAttribute('aria-expanded', 'false'); clearScrim.onclick = null; pop.onclick = null; pop.onkeydown = null; done(); };
      clearScrim.onclick = close; pop.onkeydown = (e) => { if (e.key === 'Escape') { close(); btn.focus(); } };
      pop.onclick = (e) => { const o = e.target.closest('.ds-opt'); if (!o) return; $$('.ds-opt', pop).forEach((x) => x.setAttribute('aria-checked', String(x === o))); DS.sound('tap'); DS.haptic('tick', o); onPick(o.dataset.v); setTimeout(close, DS.ms(120)); };
    } };
  }
  $('#auto').onclick = () => Qd.push(popItem($('#auto'), $('#pop-auto'), (v) => { $('#auto-v').textContent = v; $('#auto').setAttribute('aria-label', `Autopilot: ${v}. Change`); }));
  $('#bulk').onclick = () => Qd.push(popItem($('#bulk'), $('#pop-bulk'), (v) => { $('#bulk-v').textContent = v; }));

  /* ---------------------------------------------------------------- popup and takeover */
  const popup = $('#popup');
  const memoItem = (text) => ({ kind: 'popup', label: 'Board memo (popup)', open(done) {
    $('#pu-b').textContent = text; scrim.hidden = false; void scrim.offsetWidth; scrim.classList.add('is-open'); popup.classList.add('is-open'); DS.sound('seal'); DS.haptic('medium', popup);
    setTimeout(() => $('#pu-t').focus({ preventScroll: true }), DS.ms(60));
    const close = (signed) => { if (signed) { DS.sound('stamp'); DS.haptic('light', $('#pu-yes')); } else DS.sound('page'); popup.classList.remove('is-open'); scrim.classList.remove('is-open'); setTimeout(() => (scrim.hidden = true), DS.ms(200)); done(); };
    $('#pu-yes').onclick = () => close(true); $('#pu-no').onclick = () => close(false);
  } });
  const take = $('#take');
  const reportItem = { kind: 'takeover', label: 'Incident Report (takeover)', tier: 3, open(done) {
    take.classList.add('is-open'); DS.sound('whoosh'); setTimeout(() => { DS.sound('stamp'); DS.haptic('medium', take.querySelector('.pp-stamp')); }, DS.ms(420));
    setTimeout(() => $('#tk-t').focus({ preventScroll: true }), DS.ms(60));
    $('#tk-ok').onclick = () => { DS.sound('page'); take.classList.remove('is-open'); done(); };
  } };
  const toast = $('#toast');
  const toastItem = (text) => { const it = { kind: 'toast', key: 'levelup', label: 'Level-up (toast)', open(done) {
    $('#toast-t').textContent = it.count > 1 ? `${it.count} level-ups · Goblin, Imp, Slime` : text; toast.classList.add('is-open'); DS.sound('claim');
    setTimeout(() => { toast.classList.remove('is-open'); setTimeout(done, DS.ms(140)); }, DS.ms(2500)); } }; return it; };

  $('#r-staff').onclick = () => Qd.push(sheetItem('Staffing plan (sheet)', staffing));
  $('#r-memo').onclick = () => Qd.push(memoItem('+20% raid gold, but heroes arrive 10% tougher for 3 raids.'));
  $('#r-four').onclick = () => { DS.sound('tap'); Qd.pushAll([toastItem('Level up · Goblin Lv 13'), sheetItem('While you were away (sheet)', away, 2.5), toastItem('Level up'), memoItem('The Board asks: overtime for the Basement? +10% gold, -5% crew HP for 2 raids.'), toastItem('Level up'), reportItem]); };

  /* ---------------------------------------------------------------- the queue, shown live in the panel */
  const qv = $('#qv');
  const render = () => { qv.innerHTML = `<span>Showing now</span><b>${Qd.current ? Qd.current.label : '-'}</b>` + (Qd.waiting.length ? Qd.waiting.map((w, i) => `<span>${i ? '' : 'Waiting'}</span><b>${w.label}${w.count > 1 ? ' x' + w.count : ''}</b>`).join('') : '<span>Waiting</span><b>-</b>'); };
  Qd.listeners.push(render); render();
  app.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheet._close) sheet._close(); });

  window.Q = { reset() {
    Qd.waiting = []; if (sheet._close) sheet._close(); [popup, take, toast, $('#pop-auto'), $('#pop-bulk')].forEach((n) => n.classList.remove('is-open')); scrim.classList.remove('is-open'); scrim.hidden = true; clearScrim.hidden = true;
    Qd.current = null; Qd.emit(); $('#auto-v').textContent = 'Off'; $$('#pop-auto .ds-opt').forEach((o) => o.setAttribute('aria-checked', String(o.dataset.v === 'Off'))); shell.odo.gold.set(912200);
  } };
})();
