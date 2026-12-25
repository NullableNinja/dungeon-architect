/* 05 Welcome back: the 30-minute in-tray (C2 §3.6), headlines and one Collect moment. Prototype state, no game code. */
(function () {
  'use strict';
  const $ = C.$;
  // @assets ../shared/theme/embers.webp ../shared/ui/stamp-collected.webp ../shared/company/objective_collect.webp ../shared/ui/ui-souls.webp ../shared/ui/stat-chest.webp ../shared/icons/board-8.webp ../shared/company/investor_05.webp ../shared/directors/portrait_foundry.webp
  const RATE = 320e3; // gold/h, the 12 h company's branches (prototype 01)
  const CASES = {
    night: { away: 7 * 60 + 12, label: '7 h 12 min' },
    short: { away: 12, label: '12 min' },
    first: { away: 3 * 60 + 5, label: '3 h 5 min', first: true },
  };
  const S = { c: 'night', tray: 30 };
  let shell, sheet;

  const fmtMin = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}` : `${m} min`);
  function haul() {
    const c = CASES[S.c]; const paid = Math.min(c.away, S.tray);
    return { paid, gold: RATE * paid / 60, souls: Math.round(104 * paid / 60), gear: paid >= 20 ? 2 : 1, full: c.away >= S.tray, fullFor: Math.max(0, c.away - S.tray) };
  }
  function open() {
    if (sheet) { sheet.close(); sheet = null; }
    const c = CASES[S.c]; const h = haul(); const pct = Math.min(1, c.away / Math.max(c.away, S.tray));
    const fillW = Math.min(1, c.away / S.tray);
    const scaleLabel = h.full ? `full ${fmtMin(h.fullFor)} ago` : `${fmtMin(S.tray - c.away)} of room left`;
    const heads = [
      `<li><img class="ds-art" src="../shared/directors/portrait_foundry.webp" alt=""><span><b>+${C.fmt(h.gold * 0.26)}</b> from Infernal Foundry, the busiest branch</span></li>`,
      `<li><img class="ds-art" src="../shared/company/investor_05.webp" alt="" style="object-fit:cover;object-position:0 50%"><span><b>+4</b> Silent Partners waiting (now +42)</span></li>`,
      h.full ? `<li><img class="ds-art" src="../shared/icons/board-8.webp" alt=""><span><b>1</b> Board Meeting envelope on your desk</span></li>` : '',
    ].join('');
    sheet = C.sheet({ title: 'Welcome back', label: 'Welcome back', html: `
      <p class="c-cap wb-away">Away ${c.label}</p>
      ${c.first ? `<div class="wb-first"><b>New: the in-tray.</b> Your branches keep working for ${fmtMin(S.tray)} after you leave and file it here. Then they wait for you.</div>` : ''}
      <div class="wb-haul"><span class="c-big c-gold wb-gold" id="wb-gold">+${C.fmt(h.gold)}</span>
        <span class="wb-mini"><span><img class="ds-art" src="../shared/ui/ui-souls.webp" alt="">+${h.souls}</span><span><img class="ds-art" src="../shared/ui/stat-chest.webp" alt="">+${h.gear} gear</span></span></div>
      <div class="wb-tray" role="img" aria-label="${h.full ? `In-tray full: ${fmtMin(S.tray)} of takings filed, then waiting for you for ${fmtMin(h.fullFor)}` : `In-tray ${Math.round(c.away / S.tray * 100)}% full: ${c.label} of takings`}">
        <div class="wb-tray-bar${h.full ? ' is-full' : ''}"><i></i><b>${h.full ? 'Full · waiting for you' : Math.round(fillW * 100) + '% full'}</b></div>
        <div class="wb-tray-l"><span>In-tray: <b>${fmtMin(h.paid)}</b> of takings${h.full ? ' · full' : ` · ${Math.round(c.away / S.tray * 100)}% full`}</span><span class="c-dim">${scaleLabel}</span></div>
      </div>
      <ul class="wb-heads">${heads}</ul>
      <div class="wb-actions"><button type="button" class="ds-btn ds-btn--primary ds-btn--wide ds-press" id="wb-collect"><span class="ds-btn-stack">Collect<small>+${C.fmt(h.gold)} gold · ${h.souls} souls · ${h.gear} gear</small></span></button>
        <button type="button" class="ds-btn ds-btn--ghost ds-press" id="wb-branches">Open Branch Offices</button></div>
      <p class="c-cap wb-honest">Branches fill the in-tray for ${fmtMin(S.tray)} after you leave, then wait. Nothing is lost.</p>` });
    const bar = sheet.body.querySelector('.wb-tray-bar i'); bar.style.transform = 'scaleX(0)';
    setTimeout(() => { bar.style.transition = `transform ${DS.ms(DS.reduced() ? 1 : 900)}ms cubic-bezier(.2,.8,.2,1)`; bar.style.transform = `scaleX(${fillW})`; }, DS.ms(350));
    sheet.body.querySelector('#wb-collect').onclick = collect;
    sheet.body.querySelector('#wb-branches').onclick = () => C.toast('Branch Offices: see prototype 01');
  }
  async function collect() {
    const h = haul(); const btn = $('#wb-collect'); if (!btn || btn.dataset.done) return; btn.dataset.done = '1';
    DS.sound('stamp'); DS.haptic('medium', btn);
    const src = $('#wb-gold');
    C.stamp(src, { img: '../shared/ui/stamp-collected.webp', w: 150, dx: 90, sound: null, haptic: null });
    const n = DS.chitCount(h.gold, 5000);
    if (DS.reduced()) shell.odo.gold.to(shell.odo.gold.value + h.gold);
    await DS.chits(src, shell.coinEl('gold'), n, { img: '../shared/ui/ui-gold.webp', onLand: (i, last) => { DS.sound('tick', i); if (i === 0) shell.odo.gold.to(shell.odo.gold.value + h.gold); if (last) DS.bump(shell.coinEl('gold'), true); } });
    DS.chits(src, shell.coinEl('souls'), 4, { img: '../shared/ui/ui-souls.webp', onLand: (i, last) => { if (last) shell.odo.souls.to(shell.odo.souls.value + h.souls); } });
    if (DS.reduced()) shell.odo.souls.to(shell.odo.souls.value + h.souls);
    DS.haptic('success', shell.coinEl('gold')); DS.sound('claim');
    await DS.wait(500); sheet && sheet.close(); sheet = null;
    C.toast(`Collected +${C.fmt(h.gold)} gold`);
  }
  function reset() {
    C.closeSheet(); sheet = null; shell.odo.gold.set(912e3); shell.odo.souls.set(2140);
    setTimeout(open, DS.ms(300));
  }
  let toastT = 0;
  C.toast = (text) => {
    let t = $('#c-toast');
    if (!t) { t = document.createElement('div'); t.id = 'c-toast'; t.className = 'ds-toast'; t.setAttribute('role', 'status'); t.innerHTML = '<img class="ds-art" src="../shared/company/objective_collect.webp" alt=""><p></p>'; C.app().appendChild(t); }
    t.querySelector('p').textContent = text; t.classList.add('is-open'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-open'), DS.ms(2200));
  };

  shell = C.mountShell({ tab: 'town', gold: 912e3, souls: 2140, gems: 31, rank: 7, ring: 0.44, reviewLabel: 'review 4 of 9' });
  const pick = (attr, key, cb) => document.querySelectorAll(`[data-${attr}]`).forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll(`[data-${attr}]`).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); S[key] = attr === 'tray' ? +b.dataset[attr] : b.dataset[attr]; DS.loop && DS.loop.stop(true); cb(); }));
  pick('away', 'c', () => { C.closeSheet(); sheet = null; setTimeout(open, DS.ms(250)); });
  pick('tray', 'tray', () => { C.closeSheet(); sheet = null; setTimeout(open, DS.ms(250)); });

  window.PROTO = {
    period: 16000, viewports: true, wordBudget: 80,
    reset: () => { S.c = 'night'; reset(); },
    steps: [
      [0, 'Back after a night: one half-height sheet over the Town, the number first', () => { S.c = 'night'; reset(); }],
      [700, 'The in-tray bar fills to 30 min, then reads "waiting for you" (no taper paragraph)', null],
      [3400, 'Collect: COLLECTED stamps, coins arc to the wallet with a rising tick, the odometer rolls, the sheet drops', () => DS.tap($('#wb-collect'))],
      [7000, 'A short break (12 min): the tray is 40% full and says so', () => { S.c = 'short'; reset(); }],
      [10000, 'Collect', () => DS.tap($('#wb-collect'))],
      [12600, 'First time: the in-tray is explained once, in one line', () => { S.c = 'first'; reset(); }],
    ],
  };
})();
