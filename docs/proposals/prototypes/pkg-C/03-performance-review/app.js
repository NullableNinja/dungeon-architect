/* 03 Performance review and title (C2 §5; audit §5.1 and P3). Prototype state, no game code. */
(function () {
  'use strict';
  const E = C.econ; const $ = C.$;
  // @assets ../shared/ui/stat-might.webp ../shared/ui/stat-grit.webp ../shared/ui/stat-hustle.webp ../shared/ui/stat-luck.webp ../shared/ui/stat-sorcery.webp
  // @assets ../shared/company/talent_finance_03.webp ../shared/company/talent_hr_02.webp ../shared/ui/stat-gems.webp ../shared/company/objective_hire.webp ../shared/ui/emblem-red_tape.webp ../shared/ui/ui-souls.webp
  // @assets ../shared/ui/chest-supply_closed.webp ../shared/ui/stamp-approved.webp ../shared/ui/stamp-promoted.webp ../shared/fx/confetti_burst.webp
  const CORES = [['might', 'Might', 'attack'], ['grit', 'Grit', 'HP and defence'], ['hustle', 'Hustle', 'speed and dodge'], ['luck', 'Luck', 'crits and gold find'], ['sorcery', 'Sorcery', 'magic and resistance']];
  const DECK = [
    { id: 'merit', name: 'Merit raise', img: 'company/talent_finance_03', n: '+5%', line: 'branch takings', scope: 'this run' },
    { id: 'budget', name: 'Training budget', img: 'company/talent_hr_02', n: '−20%', line: 'next 25 levels', scope: 'this run' },
    { id: 'hazard', name: 'Hazard pay', img: 'ui/stat-might', n: '+2%', line: 'crew attack', scope: 'this run' },
    { id: 'expense', name: 'Expense account', img: 'ui/stat-gems', n: '+15', line: 'gems now', scope: 'yours to keep' },
    { id: 'headcount', name: 'Headcount', img: 'company/objective_hire', n: '+1', line: 'Tavern face a visit', scope: 'this run' },
    { id: 'paperwork', name: 'Paperwork', img: 'ui/emblem-red_tape', n: '+1', line: 'Red Tape in raids', scope: 'this run' },
    { id: 'souls', name: 'Soul bonus', img: 'ui/ui-souls', n: '+10%', line: 'souls from raids', scope: 'this run' },
  ];
  const S = {};
  let shell, bulk, goldOdo;

  const target = () => 5 * (S.reviews + 1);
  const progress = () => S.lv.reduce((t, l) => t + Math.min(l, target()), 0) - 5 * (target() - 5);
  const ready = () => S.lv.every((l) => l >= target());
  const rank = () => E.rankOf(S.reviews);
  const inRank = () => { const r = rank(); return { done: S.reviews - E.reviewsForRank(r), need: E.reviewsForRank(r + 1) - E.reviewsForRank(r) }; };
  const crewX = () => Math.pow(1.03, S.reviews) * Math.pow(1.05, rank() - 1);
  const costTo = (L, to) => { let c = 0; for (let l = L; l < to; l++) c += E.coreCost(l) * (S.budget > 0 ? 0.8 : 1); return c; };

  function reset() {
    C.closeSheet(); closeCer(true);
    Object.assign(S, { lv: [28, 27, 26, 26, 26], reviews: 5, gold: 2400, perks: ['merit', 'hazard', 'expense', 'souls', 'budget'], budget: 0, deal: null });
    goldOdo.set(S.gold); paint();
  }
  function paint() {
    const r = rank(); const ir = inRank();
    $('#t-emblem').src = `../shared/ui/rank-rank_${Math.min(12, r)}.webp`; $('#t-rank').textContent = `Rank ${r}`; $('#t-name').textContent = E.TITLES[r - 1];
    $('#t-pips').innerHTML = Array.from({ length: ir.need }, (_, i) => `<i class="${i < ir.done ? 'on' : ''}"></i>`).join('');
    $('#t-next').textContent = `${ir.done} of ${ir.need} reviews to ${E.TITLES[r]}`;
    const p = progress(); const m = $('#meter'); m.querySelector('i').style.setProperty('--v', Math.min(1, p / 25)); $('#meter-b').textContent = `${Math.min(25, p)} / 25 levels`;
    m.setAttribute('aria-label', `Next review: ${Math.min(25, p)} of 25 levels`);
    $('#next-what').textContent = `all five at Lv ${target()}`;
    const n = S.reviews + 1; const promo = inRank().done + 1 === inRank().need; const crate = n % 3 === 0;
    $('#next-reward').innerHTML = `Review ${n}: <b>+3% crew stats</b>, pick 1 of 3${crate ? ' and a <b>Supply Crate</b>' : ''}${promo ? ` · <b>promotion to ${E.TITLES[r]}</b>` : ''}`;
    $('#cores').innerHTML = CORES.map(([id, name], i) => {
      const L = S.lv[i]; const k = howMany(i); const c = costTo(L, L + k); const short = c > S.gold;
      return `<button type="button" class="pr-core ds-press${short ? ' is-short' : ''}${L >= target() ? ' is-done' : ''}" data-core="${i}" aria-label="${name} level ${L}: train ${k} level${k > 1 ? 's' : ''} for ${C.fmt(c)} gold">
        <img class="ds-art" src="../shared/ui/stat-${id}.webp" alt=""><span class="pr-core-n">${name}</span><span class="pr-core-l c-num">${L}</span>
        <span class="pr-core-c">${k > 1 ? '+' + k + ' · ' : ''}<img class="c-coin" src="../shared/ui/ui-gold.webp" alt="">${C.fmt(c)}</span></button>`;
    }).join('');
    $('#crew-x').textContent = '×' + crewX().toFixed(2); $('#rev-n').textContent = S.reviews; $('#perk-n').textContent = S.perks.length;
    $('#perks').innerHTML = S.perks.map((id) => { const d = DECK.find((x) => x.id === id); return `<span class="pr-perk-chip"><img class="ds-art" src="../shared/${d.img}.webp" alt="">${d.name} <b>${d.n}</b></span>`; }).join('');
    $('#ladder').innerHTML = [r + 1, r + 2].map((R, i) => `<div class="c-li"><img class="ds-art" src="../shared/ui/rank-rank_${Math.min(12, R)}.webp" alt=""><span><b>Rank ${R} · ${E.TITLES[R - 1]}</b><br><span class="c-cap">review ${E.reviewsForRank(R)} · +5% crew stats, 20 gems${R === 4 ? ' · the Blacksmith opens' : ''}</span></span><span class="c-cap">${E.reviewsForRank(R) - S.reviews} to go</span></div>`).join('');
    paintMain();
  }
  function howMany(i) {
    const L = S.lv[i]; const v = bulk.value;
    if (v === '10') return 10; if (v === 'next') return Math.max(1, target() - L);
    if (v === 'max') { let k = 0, c = 0; while (k < 200 && c + E.coreCost(L + k) * (S.budget > 0 ? 0.8 : 1) <= S.gold) { c += E.coreCost(L + k) * (S.budget > 0 ? 0.8 : 1); k++; } return Math.max(1, k); }
    return 1;
  }
  function paintMain() {
    const b = $('#main'); b.classList.toggle('pr-file-it', ready()); b.querySelector('.ds-badge')?.remove(); if (ready()) b.insertAdjacentHTML('beforeend', '<i class="ds-badge ds-badge--dot" aria-hidden="true"></i>');
    if (ready()) { $('#main-t').textContent = `File performance review ${S.reviews + 1}`; $('#main-s').textContent = inRank().done + 1 === inRank().need ? `earns the promotion to ${E.TITLES[rank()]}` : '+3% crew stats · pick 1 of 3'; b.removeAttribute('aria-disabled'); return; }
    const need = S.lv.reduce((t, l) => t + Math.max(0, target() - l), 0); const cost = S.lv.reduce((t, l) => t + costTo(l, Math.max(l, target())), 0);
    $('#main-t').textContent = 'Train to next review'; $('#main-s').innerHTML = `${need} levels · <img class="c-coin" src="../shared/ui/ui-gold.webp" alt="">${C.fmt(cost)}`;
    if (cost > S.gold) { b.setAttribute('aria-disabled', 'true'); $('#main-s').textContent = `short ${C.fmt(cost - S.gold)} gold`; } else b.removeAttribute('aria-disabled');
  }
  function spend(c) { S.gold -= c; goldOdo.to(S.gold, { duration: 300 }); if (S.budget > 0) S.budget = Math.max(0, S.budget - 1); }
  function trainOne(i) {
    const L = S.lv[i]; const k = howMany(i); const c = costTo(L, L + k); const btn = $(`[data-core="${i}"]`);
    if (c > S.gold) { DS.nope(btn); return; }
    spend(c); S.lv[i] += k; DS.sound('tap'); DS.haptic('light', btn); paint();
    C.pop($(`[data-core="${i}"] .pr-core-l`), `+${k}`, { cls: 'is-good' });
    if (ready()) { DS.sound('foil'); C.stamp($('#meter'), { word: 'Review ready', tone: 'is-teal', haptic: 'success' }); }
  }
  function trainAll() {
    const b = $('#main');
    if (b.getAttribute('aria-disabled') === 'true') { DS.nope(b); return; }
    if (ready()) { fileReview(); return; }
    const cost = S.lv.reduce((t, l) => t + costTo(l, Math.max(l, target())), 0); spend(cost);
    S.lv = S.lv.map((l) => Math.max(l, target())); DS.sound('stamp'); DS.haptic('medium', b); paint();
    document.querySelectorAll('.pr-core').forEach((el, i) => setTimeout(() => C.pop(el.querySelector('.pr-core-l'), `Lv ${S.lv[i]}`, { cls: 'is-good' }), DS.ms(i * 70)));
    setTimeout(() => { DS.sound('foil'); C.stamp($('#meter'), { word: 'Review ready', tone: 'is-teal', haptic: 'success' }); }, DS.ms(450));
  }

  /* ------------------------------------------------------------ the review: stamp, +3%, pick 1 of 3 */
  function fileReview() {
    const n = S.reviews + 1; const promo = inRank().done + 1 === inRank().need; const crate = n % 3 === 0;
    let pool = DECK.filter((d) => !S.perks.includes(d.id)); if (pool.length < 3) pool = DECK.slice(); const deal = [pool[(n * 2) % pool.length], pool[(n * 2 + 3) % pool.length], pool[(n * 2 + 5) % pool.length]];
    S.deal = deal;
    const sh = C.sheet({ title: `Performance review ${n}`, size: 'tall', html: `
      <div class="pr-rv-h"><div class="pr-rv-stamp" id="rv-stamp" aria-hidden="true">Exceeds expectations</div>
        <div class="pr-rv-gain"><span class="c-big c-up">+3%</span><span class="c-cap">crew stats, for good this run · now ×${(crewX() * 1.03).toFixed(2)}</span></div></div>
      ${crate ? '<div class="pr-crate"><img class="ds-art" src="../shared/ui/chest-supply_closed.webp" alt=""><span><b>Supply Crate</b><br><span class="c-cap">every third review · it waits in your in-tray</span></span></div>' : ''}
      <div class="c-sec-h"><h3 class="ds-h2">Pick one</h3><span class="c-cap">free, no rerolls needed</span></div>
      <div class="c-perks" id="deal">${deal.map((d, i) => `<button type="button" class="c-perk is-deal ds-press" style="--i:${i}" data-perk="${d.id}" aria-pressed="false" aria-label="${d.name}: ${d.n} ${d.line}, ${d.scope}">
        <img class="ds-art" src="../shared/${d.img}.webp" alt=""><b>${d.name}</b><span class="c-perk-n">${d.n}</span><small>${d.line}</small><span class="c-perk-scope">${d.scope}</span></button>`).join('')}</div>
      ${promo ? `<p class="pr-promo-note"><img class="c-coin" src="../shared/ui/stat-promotion.webp" alt=""> This review earns your promotion to <b>${E.TITLES[rank()]}</b>.</p>` : ''}
      <p style="margin-top:12px"><button type="button" class="ds-btn ds-btn--secondary ds-btn--wide ds-press" id="rv-done" aria-disabled="true">Pick a perk first</button></p>` });
    S.sheet = sh;
    setTimeout(() => { const st = $('#rv-stamp'); st && st.classList.add('is-in'); DS.sound('stamp'); DS.haptic('medium', st); }, DS.ms(320));
    sh.body.addEventListener('click', (e) => {
      const c = e.target.closest('[data-perk]');
      if (c && !S.picked) { pick(c.dataset.perk); return; }
      if (e.target.closest('#rv-done')) { const d = $('#rv-done'); if (d.getAttribute('aria-disabled') === 'true') { DS.nope(d); return; } finish(promo); }
    });
    S.picked = null;
  }
  function pick(id) {
    S.picked = id; const cards = document.querySelectorAll('#deal [data-perk]');
    cards.forEach((c) => c.classList.remove('is-deal')); void document.body.offsetWidth;
    cards.forEach((c) => { if (c.dataset.perk === id) { c.setAttribute('aria-pressed', 'true'); c.classList.add('is-chosen'); } else c.classList.add('is-gone'); });
    const chosen = document.querySelector(`#deal [data-perk="${id}"]`); DS.sound('claim'); C.stamp(chosen, { img: '../shared/ui/stamp-approved.webp', w: 100, haptic: 'success' });
    const d = $('#rv-done'); d.removeAttribute('aria-disabled'); d.className = 'ds-btn ds-btn--primary ds-btn--wide ds-press'; d.textContent = 'Back to work';
  }
  function finish(promo) {
    S.reviews += 1; S.perks.push(S.picked); if (S.picked === 'budget') S.budget = 25; if (S.picked === 'expense') { /* +15 gems */ shell.odo.gems.to(shell.odo.gems.value + 15); }
    C.closeSheet(); paint();
    if (promo) setTimeout(promotion, DS.ms(300)); else C.toast(`Review ${S.reviews} filed · crew ×${crewX().toFixed(2)}`);
  }

  /* ------------------------------------------------------------ the title ceremony (takeover) */
  const cer = document.createElement('div'); cer.className = 'ds-takeover c-cer'; cer.hidden = true; cer.setAttribute('role', 'dialog'); cer.setAttribute('aria-modal', 'true'); cer.setAttribute('aria-labelledby', 'pc-t');
  function promotion() {
    const r = rank();
    cer.innerHTML = `<div class="c-rays" aria-hidden="true"></div>
      <span class="c-cer-kicker">Promotion · rank ${r}</span>
      <img class="c-emblem is-grow" src="../shared/ui/rank-rank_${Math.min(12, r)}.webp" alt="">
      <div class="c-cer-card">
        <h2 class="c-cer-title" id="pc-t" tabindex="-1">${E.TITLES[r - 1]}</h2>
        <span class="c-cer-sub">was ${E.TITLES[r - 2]} · ${S.reviews} reviews on file</span>
        <div class="c-got">
          <div class="is-in" style="--i:1"><img class="ds-art" src="../shared/ui/stat-attack.webp" alt=""><span>All crew stats</span><b>+5%</b></div>
          <div class="is-in" style="--i:2"><img class="ds-art" src="../shared/ui/stat-gems.webp" alt=""><span>Promotion bonus</span><b>+20 gems</b></div>
          <div class="is-in" style="--i:3"><img class="ds-art" src="../shared/ui/ui-blacksmith.webp" alt=""><span>Rank 4 opens the Blacksmith</span><b>${E.reviewsForRank(4) - S.reviews > 0 ? E.reviewsForRank(4) - S.reviews + ' to go' : 'open'}</b></div>
          <div class="is-in" style="--i:4"><img class="ds-art" src="../shared/ui/rank-rank_${Math.min(12, r + 1)}.webp" alt=""><span>Next: ${E.TITLES[r]}</span><b>${E.reviewsForRank(r + 1) - S.reviews} reviews</b></div>
        </div>
        <p class="c-cap" style="margin:4px 0 0">“Congratulations. Your desk is now slightly larger.” · HR</p>
      </div>
      <button type="button" class="ds-btn ds-btn--primary ds-press" id="pc-go" style="width:100%;max-width:340px">Back to work</button>`;
    cer.hidden = false; void cer.offsetWidth; cer.classList.add('is-open');
    DS.sound('fanfare'); DS.haptic('fanfare', cer.querySelector('.c-emblem'));
    setTimeout(() => { $('#pc-t').focus({ preventScroll: true }); C.stamp(cer.querySelector('.c-cer-title'), { img: '../shared/ui/stamp-promoted.webp', w: 170, dy: -54, haptic: 'heavy' }); shell.odo.gems.to(shell.odo.gems.value + 20); }, DS.ms(650));
    $('#pc-go').onclick = () => { closeCer(); paint(); C.toast(`${E.TITLES[r - 1]} · rank ${r}`); };
    const rk = shell.hud.querySelector('.ds-rank'); rk.querySelector('img').src = `../shared/ui/rank-rank_${Math.min(12, r)}.webp`; rk.querySelector('.ds-rank-n').textContent = r;
  }
  function closeCer(silent) { cer.classList.remove('is-open'); setTimeout(() => { cer.hidden = true; }, silent ? 0 : DS.ms(220)); }

  function openInfo() {
    C.sheet({ title: 'Reviews and promotions', html: `<div class="c-list">
      <div class="c-li"><img class="ds-art" src="../shared/ui/stat-might.webp" alt=""><span><b>Training</b><br><span class="c-cap">each level: +0.5% to that attribute's stats</span></span><span></span></div>
      <div class="c-li"><img class="ds-art" src="../shared/ui/stat-promotion.webp" alt=""><span><b>Review every 5 levels of all five</b><br><span class="c-cap">+3% all crew stats, pick 1 of 3 perks</span></span><span></span></div>
      <div class="c-li"><img class="ds-art" src="../shared/ui/chest-supply_closed.webp" alt=""><span><b>Every third review</b><br><span class="c-cap">a Supply Crate as well</span></span><span></span></div>
      <div class="c-li"><img class="ds-art" src="../shared/ui/rank-rank_3.webp" alt=""><span><b>Promotions</b><br><span class="c-cap">3 reviews for rank 2, then one more each rank</span></span><span></span></div>
      </div>` });
  }
  let toastT = 0;
  C.toast = (text) => {
    let t = $('#c-toast');
    if (!t) { t = document.createElement('div'); t.id = 'c-toast'; t.className = 'ds-toast'; t.setAttribute('role', 'status'); t.innerHTML = '<img class="ds-art" src="../shared/ui/stat-promotion.webp" alt=""><p></p>'; C.app().appendChild(t); }
    t.querySelector('p').textContent = text; t.classList.add('is-open'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-open'), DS.ms(2400));
  };

  /* ------------------------------------------------------------ wire up */
  shell = C.mountShell({ tab: 'town', gold: 2400, souls: 96, gems: 12, rank: 2, ring: 0.5, reviewLabel: 'review 2 of 4' });
  goldOdo = shell.odo.gold; C.app().appendChild(cer);
  bulk = C.bulk($('#bulk'), { value: '1', key: 'career', labels: { next: { label: 'Next review', hint: 'Up to the next review level' } }, onChange: () => S.lv && paint() });
  $('#cores').addEventListener('click', (e) => { const b = e.target.closest('[data-core]'); if (b) trainOne(+b.dataset.core); });
  $('#main').addEventListener('click', trainAll);
  $('#info').addEventListener('click', openInfo);
  $('#gold').addEventListener('click', () => { S.gold += 5000; goldOdo.to(S.gold); paint(); });

  const tapPerk = (i) => () => { const c = document.querySelectorAll('#deal [data-perk]')[i]; c && DS.tap(c); };
  window.PROTO = {
    period: 23000, viewports: true, wordBudget: 140,
    reset,
    steps: [
      [0, 'Rank 2, five reviews on file. The next review is 8 of 25 levels away; the title track shows 2 of 4 reviews to Associate', () => reset()],
      [1500, 'Tap Might: +1 level (the bulk chip sets how many)', () => DS.tap($('[data-core="0"]'))],
      [2700, 'One primary trains all five to the next review, with its total shown first', () => DS.tap($('#main'))],
      [4100, '"Review ready": the same button now files the review', () => DS.tap($('#main'))],
      [4400, 'The review sheet: "Exceeds expectations" stamps, +3% crew stats, a Supply Crate (every third), three perk cards dealt', null],
      [6800, 'Pick the middle card: the others fall away, APPROVED stamps', tapPerk(1)],
      [8200, 'Back to work: the review is on file, the track moves to 3 of 4', () => DS.tap($('#rv-done'))],
      [9600, 'Train to the next review again', () => DS.tap($('#main'))],
      [11000, 'Review 7 earns the promotion: the button says so before you tap', () => DS.tap($('#main'))],
      [13200, 'Pick a perk', tapPerk(0)],
      [14600, 'Back to work: the title ceremony takes the screen', () => DS.tap($('#rv-done'))],
      [15000, 'Rays, the new emblem grows, PROMOTED stamps, and the list says exactly what changed and what is next', null],
      [20500, 'Back to work: the HUD emblem and the room show Associate, rank 3', () => DS.tap($('#pc-go'))],
    ],
  };
})();
