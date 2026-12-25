/* 06 The bulk-buy control: one mode chip, every buy button priced for that mode, one "…all" primary (audit P6). */
(function () {
  'use strict';
  const E = C.econ; const $ = C.$;
  // @assets ../shared/boards/foundry.webp ../shared/boards/sewer.webp ../shared/boards/vault.webp ../shared/ui/stat-might.webp ../shared/ui/stat-grit.webp ../shared/ui/stat-hustle.webp ../shared/ui/stat-luck.webp ../shared/ui/stat-sorcery.webp
  // @assets ../shared/gear/trinket_clipboard_01.webp ../shared/gear/armor_helm_02.webp ../shared/gear/trinket_hourglass_01.webp ../shared/gear/armor_apron_03.webp ../shared/ui/stat-bones.webp ../shared/ui/stamp-approved.webp
  const S = { tab: 'branches', gold: 640e3, bones: 755, vals: { branches: '1', training: '1', forge: '1' } };
  const START = () => ({
    branches: [{ n: 5, L: 98, g: 1, name: 'Infernal Foundry', art: 'foundry' }, { n: 4, L: 128, g: 2, name: 'Sewer Services', art: 'sewer' }, { n: 3, L: 61, g: 1, name: 'The Vault Level', art: 'vault' }],
    training: [['might', 'Might', 128], ['grit', 'Grit', 127], ['hustle', 'Hustle', 126], ['luck', 'Luck', 126], ['sorcery', 'Sorcery', 125]].map(([id, name, L]) => ({ id, name, L })),
    forge: [{ id: 'clip', name: 'Pointy Clipboard', img: 'trinket_clipboard_01', L: 11, r: 1.7, worn: 'Front line · Ogre' }, { id: 'helm', name: 'Hard Hat', img: 'armor_helm_02', L: 6, r: 1, worn: 'Front line · Goblin' },
      { id: 'glass', name: 'Egg Timer', img: 'trinket_hourglass_01', L: 3, r: 1.3, worn: 'Back row · Imp' }, { id: 'apron', name: 'Welding Apron', img: 'armor_apron_03', L: 18, r: 2.2, worn: 'not worn' }],
  });
  let D, shell, bulk;
  const trainTarget = 130;
  const forgeCost = (it, k) => { let g = 0; for (let i = 0; i < k; i++) g += 6 * Math.pow(1.07, it.L + i - 1) * it.r; return { gold: g, bones: 25 * k }; };

  function count(kind, it) {
    const v = S.vals[S.tab];
    if (kind === 'branch') {
      if (E.gradeOpen(it.L, it.g)) return { promo: true };
      const gate = it.g < 3 ? E.GRADE_AT[it.g] : 1e9; const cap = (x) => (it.L < gate ? Math.min(x, gate - it.L) : x);
      if (v === '1') return { k: 1 }; if (v === '10') return { k: 10 }; if (v === 'next') return { k: E.nextTarget(it.L) - it.L };
      return { k: cap(Math.max(1, E.affordable(it.n, it.L, S.gold))) };
    }
    if (kind === 'core') {
      if (v === '1') return { k: 1 }; if (v === '10') return { k: 10 }; if (v === 'next') return { k: Math.max(1, trainTarget - it.L) };
      let k = 0, c = 0; while (k < 300 && c + E.coreCost(it.L + k) <= S.gold) { c += E.coreCost(it.L + k); k++; } return { k: Math.max(1, k) };
    }
    if (kind === 'gear') {
      if (v === '1') return { k: 1 }; if (v === '10') return { k: 10 }; if (v === 'next') return { k: 5 - (it.L % 5) };
      let k = 0; while (k < 100) { const c = forgeCost(it, k + 1); if (c.gold > S.gold || c.bones > S.bones) break; k++; } return { k: Math.max(1, k) };
    }
  }
  function btn(kind, it, i) {
    const q = count(kind, it); let what, price, short, label;
    if (kind === 'branch') {
      if (q.promo) { price = E.gradeCost(it.n, it.L, it.g); what = 'Promote'; label = `Promote the supervisor at ${it.name}`; }
      else { price = E.priceN(it.n, it.L, q.k); const j = [...E.SPEED_AT, ...E.TAKE_AT].filter((m) => m > it.L && m <= it.L + q.k).length; what = `+${q.k} Lv${j ? ' · ×' + Math.pow(2, j) : ''}`; label = `Level ${it.name} ${q.k} times`; }
      short = price > S.gold; return `<button type="button" class="ds-btn ds-btn--buy c-buy ds-press${short ? ' is-short' : ''}" data-i="${i}" aria-label="${label} for ${C.fmt(price)} gold"><span class="c-buy-what">${what}</span>${C.gold(price)}</button>`;
    }
    if (kind === 'core') {
      price = 0; for (let l = it.L; l < it.L + q.k; l++) price += E.coreCost(l); short = price > S.gold;
      return `<button type="button" class="ds-btn ds-btn--buy c-buy ds-press${short ? ' is-short' : ''}" data-i="${i}" aria-label="Train ${it.name} ${q.k} levels for ${C.fmt(price)} gold"><span class="c-buy-what">+${q.k} Lv${it.L + q.k >= trainTarget && it.L < trainTarget ? ' · review' : ''}</span>${C.gold(price)}</button>`;
    }
    const c = forgeCost(it, q.k); short = c.gold > S.gold || c.bones > S.bones;
    return `<button type="button" class="ds-btn ds-btn--buy c-buy ds-press${short ? ' is-short' : ''}" data-i="${i}" aria-label="Upgrade ${it.name} ${q.k} levels for ${c.bones} bones and ${C.fmt(c.gold)} gold"><span class="c-buy-what">+${q.k} · <img class="c-coin" src="../shared/ui/stat-bones.webp" alt="">${c.bones}</span>${C.gold(c.gold)}</button>`;
  }
  function paint() {
    const L = $('#list');
    if (S.tab === 'branches') L.innerHTML = D.branches.map((b, i) => `<div class="c-li bb-row" role="listitem"><img class="ds-art bb-art" src="../shared/boards/${b.art}.webp" alt=""><span><b>${b.name}</b><br><span class="c-cap">Lv ${b.L} · ${C.fmt(E.rate(b.n, b.L, b.g))}/h · next ×2 at ${E.nextTarget(b.L)}</span></span>${btn('branch', b, i)}</div>`).join('');
    if (S.tab === 'training') L.innerHTML = D.training.map((t, i) => `<div class="c-li bb-row" role="listitem"><img class="ds-art" src="../shared/ui/stat-${t.id}.webp" alt=""><span><b>${t.name}</b><br><span class="c-cap">Lv ${t.L} · review at ${trainTarget}</span></span>${btn('core', t, i)}</div>`).join('');
    if (S.tab === 'forge') L.innerHTML = D.forge.map((g, i) => `<div class="c-li bb-row" role="listitem"><img class="ds-art" src="../shared/gear/${g.img}.webp" alt=""><span><b>${g.name}</b><br><span class="c-cap">Lv ${g.L} · ${g.worn}</span></span>${btn('gear', g, i)}</div>`).join('');
    const all = $('#all');
    if (S.tab === 'branches') { $('#all-t').textContent = 'Level all'; $('#all-s').textContent = 'best value first · pays back in 1 h'; }
    if (S.tab === 'training') { let c = 0; D.training.forEach((t) => { for (let l = t.L; l < trainTarget; l++) c += E.coreCost(l); }); $('#all-t').textContent = 'Train to next review'; $('#all-s').innerHTML = `${D.training.reduce((s, t) => s + Math.max(0, trainTarget - t.L), 0)} levels · <img class="c-coin" src="../shared/ui/ui-gold.webp" alt="">${C.fmt(c)}`; }
    if (S.tab === 'forge') { $('#all-t').textContent = 'Upgrade all worn gear'; $('#all-s').innerHTML = `front line first · <img class="c-coin" src="../shared/ui/stat-bones.webp" alt="">${S.bones} bones to spend`; }
    all.setAttribute('aria-label', $('#all-t').textContent + ': ' + $('#all-s').textContent);
  }
  function buy(i) {
    const b = $(`#list [data-i="${i}"]`); if (b.classList.contains('is-short')) { DS.nope(b); C.toast('Short: the price stays shown; tap opens where to earn'); return; }
    if (S.tab === 'branches') { const it = D.branches[i]; const q = count('branch', it); if (q.promo) { S.gold -= E.gradeCost(it.n, it.L, it.g); it.g++; } else { S.gold -= E.priceN(it.n, it.L, q.k); it.L += q.k; } }
    if (S.tab === 'training') { const it = D.training[i]; const q = count('core', it); for (let l = it.L; l < it.L + q.k; l++) S.gold -= E.coreCost(l); it.L += q.k; }
    if (S.tab === 'forge') { const it = D.forge[i]; const q = count('gear', it); const c = forgeCost(it, q.k); S.gold -= c.gold; S.bones -= c.bones; it.L += q.k; }
    shell.odo.gold.to(S.gold, { duration: 300 }); DS.sound('tap'); DS.haptic('light', b); paint();
    const row = $(`#list [data-i="${i}"]`).closest('.c-li'); C.pop(row.querySelector('b'), 'Done', { cls: 'is-good', dx: 40 });
  }
  function all() {
    const b = $('#all'); DS.sound('stamp'); DS.haptic('medium', b);
    if (S.tab === 'training') { D.training.forEach((t) => { for (let l = t.L; l < trainTarget; l++) S.gold -= E.coreCost(l); t.L = Math.max(t.L, trainTarget); }); }
    if (S.tab === 'forge') { for (const it of D.forge.filter((g) => g.worn !== 'not worn')) { let k = 0; while (forgeCost(it, k + 1).bones <= S.bones && forgeCost(it, k + 1).gold <= S.gold && k < 10) k++; const c = forgeCost(it, k); S.bones -= c.bones; S.gold -= c.gold; it.L += k; } }
    if (S.tab === 'branches') { const it = D.branches[0]; if (!E.gradeOpen(it.L, it.g)) { S.gold -= E.priceN(it.n, it.L, 100 - it.L); it.L = 100; } }
    shell.odo.gold.to(S.gold, { duration: 300 }); paint();
    document.querySelectorAll('#list .c-li').forEach((r, i) => setTimeout(() => { r.classList.add('is-flash'); C.pop(r.querySelector('b'), 'Done', { cls: 'is-good', dx: 40 }); }, DS.ms(i * 90)));
  }
  function setTab(v) { S.tab = v; document.querySelectorAll('#seg button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v))); place && place(); bulk.labels = v === 'training' ? { next: { label: 'Next review', hint: 'Up to the next review level' } } : v === 'forge' ? { next: { label: 'Next tier', hint: 'Up to the next 5-level tier' } } : {}; bulk.set(S.vals[v]); }
  function reset() { D = START(); S.gold = 640e3; S.bones = 755; S.vals = { branches: '1', training: '1', forge: '1' }; shell.odo.gold.set(S.gold); setTab('branches'); paint(); }
  let toastT = 0;
  C.toast = (text) => {
    let t = $('#c-toast');
    if (!t) { t = document.createElement('div'); t.id = 'c-toast'; t.className = 'ds-toast'; t.setAttribute('role', 'status'); t.innerHTML = '<img class="ds-art" src="../shared/ui/ui-gold.webp" alt=""><p></p>'; C.app().appendChild(t); }
    t.querySelector('p').textContent = text; t.classList.add('is-open'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-open'), DS.ms(2200));
  };

  shell = C.mountShell({ tab: 'town', gold: 640e3, souls: 2140, gems: 31, rank: 7, ring: 0.44 });
  bulk = C.bulk($('#bulk'), { value: '1', key: 'bb', onChange: (v) => { S.vals[S.tab] = v; if (D) paint(); } });
  const place = DS.segment($('#seg'), (i, b) => setTab(b.dataset.v));
  $('#list').addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) buy(+b.dataset.i); });
  $('#all').addEventListener('click', all);
  const pickMode = (v) => () => { DS.tap($('#bulk')); setTimeout(() => { const o = document.querySelector(`.ds-popover [data-v="${v}"]`); o && DS.tap(o); }, DS.ms(700)); };

  window.PROTO = {
    period: 22000, viewports: true, wordBudget: 110,
    reset,
    steps: [
      [0, 'Branches at ×1: every button is one level and its price', () => reset()],
      [1300, 'Open the chip and pick ×10: the same buttons re-price to ten levels and their totals', pickMode('10')],
      [3600, 'Pick Next target: each button shows its count and its ×2 jolt. Sewer Services needs 72 levels (3.83M), more than you have: the price turns red but stays tappable', pickMode('next')],
      [6000, 'Buy the Foundry to Lv 100: the button turns into Promote', () => DS.tap($('#list [data-i="0"]'))],
      [7600, 'Training tab: the chip remembers ×1 here; "Next target" is called "Next review"', () => DS.tap($('#seg button[data-v="training"]'))],
      [9000, 'Pick Max: as many as the whole wallet buys, row by row; the primary below is the one that splits it fairly', pickMode('max')],
      [11200, 'The primary does all five to the next review, total shown first', () => DS.tap($('#all'))],
      [13200, 'Forge tab (Package B): bones and gold on the same button', () => DS.tap($('#seg button[data-v="forge"]'))],
      [14600, 'Pick ×10', pickMode('10')],
      [16800, 'Upgrade all worn gear: front line first, one tap instead of 30', () => DS.tap($('#all'))],
      [19200, 'Back to Branches: its chip still says Next target', () => DS.tap($('#seg button[data-v="branches"]'))],
    ],
  };
})();
