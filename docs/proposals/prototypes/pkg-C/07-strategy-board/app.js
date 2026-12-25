/* 07 Strategy Board as a grid (audit P7). Node titles, effects and prices from src/v04/engine/talents.ts (v0.11.0). */
(function () {
  'use strict';
  const $ = C.$;
  // @assets ../shared/company/talent_operations_*.webp ../shared/company/talent_hr_*.webp ../shared/company/talent_finance_*.webp ../shared/company/talent_rnd_*.webp
  // @assets ../shared/company/strategy_bg.webp ../shared/company/branch_operations.webp ../shared/company/branch_hr.webp ../shared/company/branch_finance.webp ../shared/company/branch_rnd.webp ../shared/ui/stamp-approved.webp ../shared/ui/ui-souls.webp
  // @assets ../shared/ui/stat-attack.webp ../shared/ui/stat-hp.webp ../shared/ui/stat-defence.webp ../shared/ui/stat-magic.webp ../shared/ui/stat-resistance.webp ../shared/ui/stat-speed.webp ../shared/ui/stat-crit.webp ../shared/ui/stat-dodge.webp ../shared/ui/stat-luck.webp
  const STEP = { trap: 8, room: 1, build: 4, hire: 5, xp: 6, gold: 5, sup: 8, theft: 5, skill: 6 };
  const B = [
    { id: 'operations', name: 'Operations', short: 'Ops', titles: ['Safety Waiver', 'Sharper Spikes', 'Load-Bearing Walls', 'Bulk Concrete', 'Fourth Quote', 'Hazard Pay', 'Spec Sheet', 'Value Engineering', 'Site Survey', 'Double Dose'],
      eff: (k) => `Traps +${STEP.trap * k}% damage · rooms +${STEP.room * k}% a level · building −${STEP.build * k}%`, ms: { 5: 'build tiles offer a 4th option', 10: 'trap statuses hit twice as hard' } },
    { id: 'hr', name: 'Human Resources', short: 'HR', titles: ['Referral Bonus', 'Onboarding Deck', 'Mentorship', 'Team Building', 'Open Plan', 'Career Ladder', 'Lunch and Learn', 'Talent Pipeline', 'Succession Plan', 'Executive Suite'],
      eff: (k) => `Hiring −${STEP.hire * k}% · monster XP +${STEP.xp * k}%`, ms: { 5: '+1 slot in every minion room', 10: '+1 slot in every boss room' } },
    { id: 'finance', name: 'Finance', short: 'Finance', titles: ['Petty Cash', 'Cost Centre', 'Accruals', 'Overhead Audit', 'Quarterly Close', 'Compound Ledger', 'Shrinkage Report', 'Hedge Fund', 'Offshore Account', 'Iron Vault'],
      eff: (k) => `Raid gold +${STEP.gold * k}% · supervisor pay +${STEP.sup * k}% · theft −${STEP.theft * k}%`, ms: { 10: 'thieves never take items' } },
    { id: 'rnd', name: 'R&D', short: 'R&D', titles: ['Whiteboard', 'Prototype', 'Card Index', 'Lab Budget', 'Peer Review', 'Field Kit', 'Patent Office', 'Skunkworks', 'Moonshot', 'Early Adopter'],
      eff: (k) => `Skill damage +${STEP.skill * k}%`, ms: { 3: 'card shrines offer 4 cards', 6: 'raids start with a level-1 skill', 10: 'skills evolve at level 4' } },
  ];
  const cost = (owned) => Math.round(15 * Math.pow(1.35, owned));
  const S = {};
  let shell;
  const owned = () => B.reduce((t, b) => t + S.t[b.id], 0);
  const pad = (n) => String(n).padStart(2, '0');

  function reset() { C.closeSheet(); Object.assign(S, { t: { operations: 3, hr: 4, finance: 4, rnd: 1 }, souls: 3400, tune: { atk: 6, hp: 6, def: 4, mag: 2, res: 2, spd: 3, goldfind: 5, crit: 8, critdmg: 3, dodge: 4 } }); shell.odo.souls.set(S.souls); show('board'); paint(); }
  function rec() { // the one recommended node: the next milestone that is closest, else the cheapest branch behind
    let best = null;
    for (const b of B) { const k = S.t[b.id] + 1; if (k > 10) continue; const mi = Object.keys(b.ms).map(Number).find((m) => m >= k); const d = mi ? mi - k : 99; if (!best || d < best.d) best = { b, k, d }; }
    return best;
  }
  function paint() {
    const g = $('#grid'); const o = owned();
    let h = '<span aria-hidden="true"></span>' + B.map((b) => `<span class="c-colh" role="columnheader"><img class="ds-art" src="../shared/company/branch_${b.id}.webp" alt=""><span>${b.short} <b class="c-num">${S.t[b.id]}</b></span></span>`).join('');
    for (let r = 1; r <= 10; r++) {
      h += `<span class="c-rown" aria-hidden="true">${r}</span>`;
      h += B.map((b) => {
        const have = S.t[b.id]; const st = r <= have ? 'is-own' : r === have + 1 ? 'is-next' : ''; const ms = b.ms[r] ? ' is-ms' : '';
        const lbl = `${b.name} ${r}, ${b.titles[r - 1]}: ${r <= have ? 'approved' : r === have + 1 ? 'next, ' + cost(o) + ' souls' : 'needs node ' + (r - 1)}${b.ms[r] ? ', milestone: ' + b.ms[r] : ''}`;
        return `<button type="button" class="c-node ds-press ${st}${ms}" role="gridcell" data-b="${b.id}" data-r="${r}" aria-label="${lbl}"><img src="../shared/company/talent_${b.id}_${pad(r)}.webp" alt="">${b.ms[r] ? '<span class="c-star" aria-hidden="true"></span>' : ''}</button>`;
      }).join('');
    }
    g.innerHTML = h;
    $('#own-n').textContent = `${o}/40`; $('#next-c').textContent = C.fmt(cost(o));
    const r = rec(); const rb = $('#rec');
    if (r) { $('#rec-t').textContent = `Approve ${r.b.short} ${r.k}`; $('#rec-s').innerHTML = `${r.b.ms[r.k] ? 'milestone' : 'next milestone in ' + r.d} · <img class="c-coin" src="../shared/ui/ui-souls.webp" alt="">${C.fmt(cost(o))}`;
      rb.dataset.b = r.b.id; rb.setAttribute('aria-label', `Recommended: approve ${r.b.name} ${r.k}, ${r.b.titles[r.k - 1]}, for ${cost(o)} souls`);
      if (cost(o) > S.souls) rb.setAttribute('aria-disabled', 'true'); else rb.removeAttribute('aria-disabled'); }
  }
  function buyIn(bid, n) {
    const b = B.find((x) => x.id === bid); let spent = 0, k = 0;
    while (k < n && S.t[bid] < 10 && cost(owned()) <= S.souls) { const c = cost(owned()); S.souls -= c; spent += c; S.t[bid]++; k++; }
    if (!k) return 0;
    shell.odo.souls.to(S.souls); paint(); DS.sound('stamp');
    const cell = $(`.c-node[data-b="${bid}"][data-r="${S.t[bid]}"]`); cell.classList.add('is-pop');
    C.stamp(cell, { img: '../shared/ui/stamp-approved.webp', w: 92, haptic: 'success' });
    if (b.ms[S.t[bid]]) setTimeout(() => C.toast(`Milestone: ${b.ms[S.t[bid]]}`), DS.ms(500));
    return k;
  }
  function openNode(bid, r) {
    const b = B.find((x) => x.id === bid); const have = S.t[bid]; const o = owned();
    const isNext = r === have + 1; const own = r <= have;
    // price of the next N in this branch, honouring the global price rule
    const chain = []; let tot = 0; for (let i = 0; i < 3 && have + i < 10; i++) { tot += cost(o + i); chain.push(tot); }
    const canN = chain.filter((c) => c <= S.souls).length;
    const html = `<div class="c-sheet-hero"><img src="../shared/company/talent_${bid}_${pad(r)}.webp" alt=""><div><div class="c-lab">${b.name} · node ${r} of 10</div>
        <div class="ds-h2">${b.titles[r - 1]}</div>${b.ms[r] ? `<div class="c-cap c-gold"><b>Milestone:</b> ${b.ms[r]}</div>` : ''}</div></div>
      <div class="c-kv"><span>Now</span><b>${have ? b.eff(have) : 'nothing yet'}</b><span>${own ? 'Includes' : 'After'}</span><b class="c-up">${b.eff(Math.max(r, have + 1))}</b></div>
      <div style="display:grid;gap:8px;margin-top:14px">
        ${own ? '<p class="c-cap c-up" style="margin:0">Approved.</p>' : isNext ? `<button type="button" class="ds-btn ds-btn--primary ds-btn--wide ds-press" data-buy="1"${cost(o) > S.souls ? ' aria-disabled="true"' : ''}><span class="ds-btn-stack">Approve<small>${C.fmt(cost(o))} souls</small></span></button>
          ${chain.length > 1 ? `<button type="button" class="ds-btn ds-btn--buy ds-btn--wide ds-press${canN < 2 ? ' is-short' : ''}" data-buy="${Math.max(2, canN)}">Approve the next ${Math.max(2, canN)} in ${b.short} <span class="ds-price"><img class="ds-art" src="../shared/ui/ui-souls.webp" alt="">${C.fmt(chain[Math.max(2, canN) - 1])}</span></button>` : ''}`
        : `<button type="button" class="ds-btn ds-btn--wide ds-press" aria-disabled="true" aria-describedby="why">Approve</button><span class="ds-reason" id="why">Needs ${b.titles[r - 2]} (node ${r - 1}) first</span>`}
      </div>
      <p class="c-cap" style="margin:12px 0 0">Every node bought anywhere raises the price of all the others: ${C.fmt(cost(o))} → ${C.fmt(cost(o + 1))}.</p>`;
    const sh = C.sheet({ title: b.titles[r - 1], html });
    sh.body.addEventListener('click', (e) => { const x = e.target.closest('[data-buy]'); if (!x) return; if (x.getAttribute('aria-disabled') === 'true' || x.classList.contains('is-short')) { DS.nope(x); return; } sh.close(); setTimeout(() => buyIn(bid, +x.dataset.buy), DS.ms(220)); });
  }
  /* Fine-Tuning (the flat souls track: soulCost = ceil(3 × 1.15^(level-1))) */
  const TUNE = [['atk', 'Attack', 'stat-attack', 2, '%'], ['hp', 'HP', 'stat-hp', 2, '%'], ['def', 'Defence', 'stat-defence', 2, '%'], ['mag', 'Magic', 'stat-magic', 2, '%'], ['res', 'Resistance', 'stat-resistance', 2, '%'],
    ['spd', 'Speed', 'stat-speed', 1, '%'], ['goldfind', 'Gold find', 'stat-luck', 2, '%'], ['crit', 'Crit chance', 'stat-crit', 0.5, ' pts', 100], ['critdmg', 'Crit damage', 'stat-crit', 1, ' pts'], ['dodge', 'Dodge', 'stat-dodge', 0.3, ' pts', 60]];
  const soulCost = (l) => Math.ceil(3 * Math.pow(1.15, l - 1));
  function paintTune() {
    $('#tune-v').innerHTML = '<p class="c-cap" style="margin:4px 2px 8px">Every crew member, every raid. Crit is capped at 100, dodge at 60.</p>' + TUNE.map(([id, name, img, per, u, cap]) => {
      const l = S.tune[id]; const c = soulCost(l + 1);
      return `<div class="c-li sb-tune"><img class="ds-art" src="../shared/ui/${img}.webp" alt=""><span><b>${name}</b> <span class="c-cap">Lv ${l} · +${+(per * l).toFixed(1)}${u}${cap ? ' of ' + cap : ''}</span></span>
        <button type="button" class="ds-btn ds-btn--buy c-buy ds-press${c > S.souls ? ' is-short' : ''}" data-tune="${id}" aria-label="Fine-tune ${name} for ${c} souls"><span class="c-buy-what">+${per}${u}</span><span class="ds-price"><img class="ds-art" src="../shared/ui/ui-souls.webp" alt="">${c}</span></button></div>`;
    }).join('');
  }
  function show(v) { $('#board-v').hidden = v !== 'board'; $('#tune-v').hidden = v !== 'tune'; document.querySelector('.sb-dock').hidden = v !== 'board'; document.querySelectorAll('#seg button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v))); place && place(); if (v === 'tune') paintTune(); }
  let toastT = 0;
  C.toast = (text) => {
    let t = $('#c-toast');
    if (!t) { t = document.createElement('div'); t.id = 'c-toast'; t.className = 'ds-toast'; t.setAttribute('role', 'status'); t.innerHTML = '<img class="ds-art" src="../shared/company/branch_hr.webp" alt=""><p></p>'; C.app().appendChild(t); }
    t.querySelector('p').textContent = text; t.classList.add('is-open'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-open'), DS.ms(2400));
  };
  function openInfo() {
    C.sheet({ title: 'Strategy Board', html: `<p class="ds-body" style="margin:0 0 8px">Spend souls on four branches of ten. Each node needs the one above it.</p><div class="c-list">
      <div class="c-li"><img class="ds-art" src="../shared/ui/ui-souls.webp" alt=""><span><b>One price for the whole board</b><br><span class="c-cap">it grows ×1.35 with every node you own</span></span><span></span></div>
      <div class="c-li"><img class="ds-art" src="../shared/company/branch_hr.webp" alt=""><span><b>Stars are milestones</b><br><span class="c-cap">a new rule, not just a bigger number</span></span><span></span></div></div>` });
  }

  shell = C.mountShell({ tab: 'hq', gold: 1.9e6, souls: 3400, gems: 31, rank: 7, ring: 0.44 });
  // the HUD souls chip uses ui-souls; the board prices use the same glyph family
  const place = DS.segment($('#seg'), (i, b) => show(b.dataset.v));
  $('#grid').addEventListener('click', (e) => { const n = e.target.closest('.c-node'); if (n) { DS.sound('tap'); openNode(n.dataset.b, +n.dataset.r); } });
  $('#rec').addEventListener('click', () => { const b = $('#rec'); if (b.getAttribute('aria-disabled') === 'true') { DS.nope(b); return; } buyIn(b.dataset.b, 1); });
  $('#tune-v').addEventListener('click', (e) => { const x = e.target.closest('[data-tune]'); if (!x) return; const c = soulCost(S.tune[x.dataset.tune] + 1); if (c > S.souls) { DS.nope(x); return; } S.souls -= c; S.tune[x.dataset.tune]++; shell.odo.souls.to(S.souls); DS.sound('tap'); DS.haptic('light', x); paintTune(); });
  $('#info').addEventListener('click', openInfo);

  window.PROTO = {
    period: 17000, viewports: true, wordBudget: 80,
    reset,
    steps: [
      [0, 'All forty nodes on one screen: owned filled, the next in each branch breathing, milestones starred', () => reset()],
      [1500, 'The dock: the price rule in one line, and the one recommended node (HR 5 is a milestone: +1 minion slot)', null],
      [2600, 'Approve HR 5: APPROVED stamps, every remaining price rises', () => DS.tap($('#rec'))],
      [4600, 'Tap Finance 5: its sheet shows now → after in numbers', () => DS.tap($('.c-node[data-b="finance"][data-r="5"]'))],
      [7000, '"Approve the next 2 in Finance": the total honours the price rule', () => DS.tap(document.querySelector('.ds-sheet [data-buy="2"]'))],
      [9000, 'Tap a locked node: the sheet says what it needs first', () => DS.tap($('.c-node[data-b="rnd"][data-r="4"]'))],
      [11400, 'Close', () => C.closeSheet()],
      [12400, 'Fine-Tuning is the second tab: ten flat tracks, caps shown', () => DS.tap($('#seg button[data-v="tune"]'))],
      [14600, 'Back to the board', () => DS.tap($('#seg button[data-v="board"]'))],
    ],
  };
})();
