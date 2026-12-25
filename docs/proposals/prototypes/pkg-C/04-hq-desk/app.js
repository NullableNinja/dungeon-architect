/* 04 The calm HQ desk: one in-tray, icon tiles, no Clock out (audit P4). Prototype state, no game code. */
(function () {
  'use strict';
  const $ = C.$;
  // @assets ../shared/icons/board-8.webp ../shared/company/page_special.webp ../shared/ui/emblem-goal_today.webp ../shared/ui/chest-supply_closed.webp ../shared/ui/chest-supply_open.webp
  // @assets ../shared/theme/seal_horn_ember.webp ../shared/theme/seal_broken_ember.webp ../shared/ui/stamp-claimed.webp ../shared/ui/stat-gems.webp ../shared/ui/ui-gold.webp
  // @assets ../shared/icons/board-3.webp ../shared/company/investor_05.webp ../shared/company/branch_rnd.webp ../shared/company/talent_hr_10.webp ../shared/ui/emblem-goal_long.webp ../shared/fx/vault_door_states-closed.webp ../shared/ui/ui-alert.webp ../shared/ui/stat-promotion.webp ../shared/company/briefing_streak.webp
  const ITEMS = [
    { id: 'board', img: 'icons/board-8', title: 'Board Meeting', meta: '1 envelope from the Board', btn: 'Open', gives: 'directive', coin: 'gems', n: 0 },
    { id: 'case', img: 'company/page_special', title: 'Case Files, page 3', meta: 'every hero on it filed', btn: 'Claim', gives: '+30 gems', coin: 'gems', n: 30 },
    { id: 'brief', img: 'ui/emblem-goal_today', title: 'Daily Briefing 3/3', meta: 'today\u2019s three jobs done', btn: 'Claim', gives: 'Supply Crate', coin: 'gold', n: 4200 },
    { id: 'crate', img: 'ui/chest-supply_closed', title: 'Supply Crate', meta: 'from performance review 33', btn: 'Open', gives: '+2 gear', coin: 'gold', n: 1800 },
  ];
  const TILES = [
    { id: 'branches', img: 'icons/board-3', name: 'Branches', meta: '+320K/h' },
    { id: 'partners', img: 'company/investor_05', name: 'Partners', meta: '+38 waiting', crop: true },
    { id: 'strategy', img: 'company/branch_rnd', name: 'Strategy', meta: '2 ready' },
    { id: 'directors', img: 'company/talent_hr_10', name: 'Directors', meta: '5/6 seated' },
    { id: 'cases', img: 'ui/emblem-goal_long', name: 'Case Files', meta: '12/40' },
    { id: 'brief', img: 'company/briefing_streak', name: 'Briefing', meta: 'day 4' },
    { id: 'treasury', img: 'fx/vault_door_states-closed', name: 'Treasury', meta: '2 crates' },
    { id: 'nemesis', img: 'ui/ui-alert', name: 'Nemesis', meta: 'in 2 raids' },
    { id: 'review', img: 'ui/stat-promotion', name: 'Reviews', meta: '33 filed' },
  ];
  const S = { tray: [] };
  let shell;

  function reset(empty) {
    C.closeSheet(); S.tray = empty ? [] : ITEMS.map((x) => x.id); paint();
  }
  function paint() {
    $('#tray').innerHTML = S.tray.map((id) => { const it = ITEMS.find((x) => x.id === id);
      return `<div class="c-tray-item" data-item="${id}"><img class="ds-art" src="../shared/${it.img}.webp" alt=""><span><b class="ds-title">${it.title}</b><br><span class="c-cap">${it.meta}</span></span>
        <button type="button" class="ds-btn ds-btn--buy ds-press" data-claim="${id}" aria-label="${it.btn} ${it.title}: ${it.gives}">${it.btn}</button></div>`; }).join('');
    $('#tray-n').textContent = `(${S.tray.length})`;
    $('#stop').hidden = S.tray.length > 0;
    const ca = $('#claimall');
    if (S.tray.length) { ca.removeAttribute('aria-disabled'); $('#ca-sub').textContent = `${S.tray.length} item${S.tray.length > 1 ? 's' : ''} · one tap`; ca.setAttribute('aria-label', `Claim all ${S.tray.length} items in the in-tray`); }
    else { ca.setAttribute('aria-disabled', 'true'); $('#ca-sub').textContent = 'the in-tray is empty'; ca.setAttribute('aria-label', 'Claim all: the in-tray is empty'); }
    $('#tiles').innerHTML = TILES.map((t) => `<button type="button" class="ds-card ds-tile ds-press" role="listitem" data-tile="${t.id}" aria-label="${t.name}: ${t.meta}. Open">
      <img class="ds-art${t.crop ? ' hq-crop' : ''}" src="../shared/${t.img}.webp" alt=""><span class="ds-tile-name">${t.name}</span><span class="ds-tile-meta">${t.meta}</span></button>`).join('');
  }
  async function claim(id, quick) {
    const it = ITEMS.find((x) => x.id === id); const row = $(`[data-item="${id}"]`); if (!row) return;
    const btn = row.querySelector('button');
    if (id === 'board' && !quick) { await openEnvelope(); }
    DS.sound('claim'); DS.haptic('success', btn);
    C.stamp(row, { img: '../shared/ui/stamp-claimed.webp', w: 110, dx: 40, sound: null, haptic: null });
    if (it.n) DS.chits(row.querySelector('img'), shell.coinEl(it.coin), it.coin === 'gems' ? 6 : 5, { img: it.coin === 'gems' ? '../shared/ui/stat-gems.webp' : '../shared/ui/ui-gold.webp',
      onLand: (i, last) => { if (last) shell.odo[it.coin].to(shell.odo[it.coin].value + it.n); } });
    if (DS.reduced() && it.n) shell.odo[it.coin].to(shell.odo[it.coin].value + it.n);
    C.pop(btn, it.gives, { cls: 'is-good', dx: -40 });
    await DS.wait(quick ? 160 : 420);
    row.classList.add('is-done'); await DS.wait(380);
    S.tray = S.tray.filter((x) => x !== id); paint();
    if (!S.tray.length) { DS.sound('foil'); const n = $('#stop'); n.classList.remove('is-in'); void n.offsetWidth; n.classList.add('is-in'); }
  }
  // the Board Meeting envelope: the seal cracks in place (doc 50), then the directive is filed
  function openEnvelope() {
    return new Promise((res) => {
      const pop = document.createElement('div'); pop.className = 'ds-popup'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-modal', 'true'); pop.setAttribute('aria-labelledby', 'bm-t');
      pop.innerHTML = `<div class="hq-seal"><img class="ds-art" id="bm-seal" src="../shared/theme/seal_horn_ember.webp" alt=""></div><h2 class="ds-h1" id="bm-t" tabindex="-1">Board directive</h2>
        <p class="ds-body" style="margin:4px 0 0"><b>Next 3 raids pay +20% gold.</b><br><span class="c-dim">"Growth is mandatory. Joy is optional."</span></p>
        <div class="ds-popup-actions"><button type="button" class="ds-btn ds-btn--primary ds-press" id="bm-ok">File it</button></div>`;
      const scrim = document.createElement('div'); scrim.className = 'ds-scrim'; C.app().append(scrim, pop); void pop.offsetWidth; scrim.classList.add('is-open'); pop.classList.add('is-open');
      DS.sound('seal'); setTimeout(() => { $('#bm-seal').src = '../shared/theme/seal_broken_ember.webp'; DS.haptic('medium', $('#bm-seal')); DS.sound('page'); $('#bm-t').focus({ preventScroll: true }); }, DS.ms(380));
      const done = () => { pop.classList.remove('is-open'); scrim.classList.remove('is-open'); setTimeout(() => { pop.remove(); scrim.remove(); }, DS.ms(220)); res(); };
      $('#bm-ok').onclick = done; S.bmOk = () => DS.tap($('#bm-ok'));
    });
  }
  async function claimAll() {
    const b = $('#claimall'); if (b.getAttribute('aria-disabled') === 'true') { DS.nope(b); return; }
    DS.sound('stamp'); DS.haptic('medium', b);
    for (const id of S.tray.slice()) { claim(id, true); await DS.wait(DS.reduced() ? 120 : 240); }
  }
  function openInfo() {
    C.sheet({ title: 'Your office', html: `<div class="c-list">
      <div class="c-li"><img class="ds-art" src="../shared/company/page_special.webp" alt=""><span><b>In-tray</b><br><span class="c-cap">everything you can claim, one tap each</span></span><span></span></div>
      <div class="c-li"><img class="ds-art" src="../shared/icons/board-3.webp" alt=""><span><b>Tiles</b><br><span class="c-cap">every department, with its one number</span></span><span></span></div>
      <div class="c-li"><img class="ds-art" src="../shared/company/briefing_streak.webp" alt=""><span><b>No clocking out</b><br><span class="c-cap">leave any time: the report waits when you return</span></span><span></span></div>
      </div>` });
  }
  let toastT = 0;
  C.toast = (text) => {
    let t = $('#c-toast');
    if (!t) { t = document.createElement('div'); t.id = 'c-toast'; t.className = 'ds-toast'; t.setAttribute('role', 'status'); t.innerHTML = '<img class="ds-art" src="../shared/ui/ui-company.webp" alt=""><p></p>'; C.app().appendChild(t); }
    t.querySelector('p').textContent = text; t.classList.add('is-open'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-open'), DS.ms(2200));
  };

  /* ------------------------------------------------------------ wire up */
  shell = C.mountShell({ tab: 'hq', gold: 1.9e6, souls: 2140, gems: 31, rank: 7, ring: 0.44, reviewLabel: 'review 4 of 9' });
  // Clock out leaves the menu: nothing needs it (the welcome-back sheet reports by itself)
  shell.hud.parentElement.querySelectorAll('.ds-popover .ds-opt').forEach((o) => { if (/Clock out/.test(o.textContent)) o.remove(); });
  $('#tray').addEventListener('click', (e) => { const b = e.target.closest('[data-claim]'); if (b) claim(b.dataset.claim); });
  $('#claimall').addEventListener('click', claimAll);
  $('#tiles').addEventListener('click', (e) => { const t = e.target.closest('[data-tile]'); if (t) { DS.sound('tap'); C.toast(`${t.querySelector('.ds-tile-name').textContent}: opens as a room or a sheet`); } });
  $('#career').addEventListener('click', () => C.toast('Career: see prototype 03'));
  $('#info').addEventListener('click', openInfo);
  document.querySelectorAll('[data-tray]').forEach((b) => b.addEventListener('click', () => { document.querySelectorAll('[data-tray]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); DS.loop && DS.loop.stop(true); reset(b.dataset.tray === 'empty'); }));

  window.PROTO = {
    period: 14000, viewports: true, wordBudget: 80,
    reset: () => reset(false),
    steps: [
      [0, 'Your office: the Career card, the in-tray with four claims, nine department tiles. the tiles scroll under a full tray', () => reset(false)],
      [1400, 'Open the Board Meeting envelope: the seal cracks in place, the directive is one line', () => DS.tap($('[data-claim="board"]'))],
      [3200, 'File it: CLAIMED stamps, the item files away', () => S.bmOk && S.bmOk()],
      [4800, 'Claim the Case Files page: gems fly to the wallet', () => DS.tap($('[data-claim="case"]'))],
      [6600, 'Claim all: the rest in one tap', () => DS.tap($('#claimall'))],
      [8400, 'Empty tray: the stop cue says this is a good place to stop (replaces Clock out)', null],
      [10200, 'The menu has no Clock out any more', () => DS.tap(shell.hud.querySelector('.ds-menu'))],
      [12200, 'Close the menu', () => shell.closeMenu()],
    ],
  };
})();
