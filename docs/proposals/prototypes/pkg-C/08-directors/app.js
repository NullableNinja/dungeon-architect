/* 08 Board of Directors as a roster (audit P8). Names, auras, abilities and counters from directors.ts / content05.ts (v0.11.0). */
(function () {
  'use strict';
  const $ = C.$;
  // @assets ../shared/directors/portrait_basement.webp ../shared/directors/portrait_crypt.webp ../shared/directors/portrait_vault.webp ../shared/directors/portrait_sewer.webp ../shared/directors/portrait_foundry.webp ../shared/directors/portrait_tower.webp
  // @assets ../shared/ui/stamp-approved.webp ../shared/ui/ui-souls.webp ../shared/boards/basement.webp ../shared/boards/crypt.webp ../shared/boards/vault.webp ../shared/boards/sewer.webp ../shared/boards/foundry.webp ../shared/boards/tower.webp
  const DIR = [
    { id: 'basement', name: 'Grumbles the Goblin King', short: 'Grumbles', aura: 'Goblins {x} attack', base: 20, ability: 'Mob Rule', abilityText: 'all crew +30% speed for 2 actions', counters: ['knight', 'paladin'] },
    { id: 'crypt', name: 'Countess Overdue', short: 'Countess Overdue', aura: 'Burn, poison and bleed {x}', base: 50, ability: 'Late Fees', abilityText: 'drains 8% max HP from every hero', counters: ['cleric', 'bard'] },
    { id: 'vault', name: 'Baron Compound Interest', short: 'Baron Interest', aura: 'Raid pot {x}', base: 25, ability: 'Compound Interest', abilityText: 'hits for 1.2×, +20% per use', counters: ['rogue', 'ranger'] },
    { id: 'sewer', name: 'The Grand Clog', short: 'The Grand Clog', aura: 'Heroes start poisoned', base: 0, ability: 'Backflow', abilityText: 'poisons every hero, ×2 if already', counters: ['barbarian', 'paladin'] },
    { id: 'foundry', name: 'Forgemaster Overtime', short: 'Forgemaster', aura: 'Traps {x} damage', base: 40, ability: 'Overtime', abilityText: 'crew ×1.5 damage for the rest of the fight', counters: ['mage', 'rogue'] },
    { id: 'tower', name: 'Archmage Red Tape', short: 'Red Tape', aura: 'Freeze chance {x}', base: 15, ability: 'Bureaucracy', abilityText: 'freezes every hero once per fight', counters: ['ranger', 'mage'] },
  ];
  const DUN = [[1, 'The Basement', 'basement'], [2, 'The Crypt Annex', 'crypt'], [3, 'The Vault Level', 'vault'], [4, 'Sewer Services', 'sewer'], [5, 'Infernal Foundry', 'foundry'], [6, 'Anomalous Tower', 'tower'], [7, 'The Basement II', 'basement']];
  const PARTY = { d: 7, name: 'The Treasure Accountants', classes: ['mage', 'ranger', 'knight'] };
  const S = {};
  let shell, bulk;
  const cost = (L) => Math.round(20 * Math.pow(1.18, L - 1));
  const power = (d) => (1 + 0.02 * (S.lv[d.id] - 1));
  const counters = (d) => d.counters.filter((c) => PARTY.classes.includes(c)).length >= 2;
  const auraText = (d, vs) => d.base ? d.aura.replace('{x}', '+' + Math.round(d.base * power(d) * (vs ? 2 : 1)) + '%') : d.aura + (vs ? ' (×2)' : '');
  const seatOf = (id) => Object.keys(S.seat).find((n) => S.seat[n] === id);
  const best = () => DIR.filter(counters).sort((a, b) => S.lv[b.id] - S.lv[a.id])[0];

  function reset() {
    C.closeSheet();
    Object.assign(S, { lv: { basement: 14, crypt: 11, vault: 12, sewer: 9, foundry: 8, tower: 3 }, seat: { 1: 'basement', 2: 'crypt', 3: 'vault', 4: 'sewer', 5: 'foundry' }, souls: 2140 });
    shell.odo.souls.set(S.souls); paint();
  }
  function paint() {
    const b = best(); const bSeat = seatOf(b.id);
    $('#next').innerHTML = `<img class="ds-art" src="../shared/directors/portrait_${b.id}.webp" alt=""><div><span class="c-lab">Next raid · D${PARTY.d}</span>
      <span class="dr-party">${PARTY.name}: ${PARTY.classes.join(', ')}</span><span class="c-cap"><b>${b.short}</b> counters two of them: aura ×2</span></div>`;
    $('#grid').innerHTML = DIR.map((d) => {
      const n = seatOf(d.id); const isBest = d === b; const vs = counters(d);
      return `<button type="button" class="c-pola ds-press${isBest ? ' is-best' : ''}" role="listitem" data-d="${d.id}" aria-label="${d.name}, level ${S.lv[d.id]}, ${n ? 'seated in dungeon ' + n : 'no chair'}${isBest ? ', best for the next raid' : ''}. Open">
        <span class="c-pola-art"><img class="ds-art" src="../shared/directors/portrait_${d.id}.webp" alt=""><span class="c-lv">Lv ${S.lv[d.id]}</span>${vs ? '<span class="dr-vs">×2 next raid</span>' : ''}</span>
        <b>${d.short}</b><span class="c-seat${n ? '' : ' is-empty'}">${n ? 'D' + n + ' · ' + DUN[n - 1][1] : 'No chair yet'}</span></button>`;
    }).join('');
    const empty = DUN.filter(([n]) => !S.seat[n]).length;
    const sb = $('#seatbest');
    if (+bSeat === PARTY.d) { sb.setAttribute('aria-disabled', 'true'); $('#sb-t').textContent = `${b.short} is in D${PARTY.d}`; $('#sb-s').textContent = empty ? `${empty} empty chair${empty > 1 ? 's' : ''} left` : 'every chair filled'; }
    else { sb.removeAttribute('aria-disabled'); $('#sb-t').textContent = `Seat ${b.short} in D${PARTY.d}`; $('#sb-s').textContent = `aura ${auraText(b, true)} for the next raid`; }
    sb.setAttribute('aria-label', $('#sb-t').textContent + ': ' + $('#sb-s').textContent);
  }
  function seat(id, n) {
    const from = seatOf(id); const other = S.seat[n];
    if (from) delete S.seat[from]; S.seat[n] = id; if (other && from) S.seat[from] = other;
    paint(); const p = $(`[data-d="${id}"]`); DS.sound('stamp'); C.stamp(p, { img: '../shared/ui/stamp-approved.webp', w: 110, haptic: 'success' });
    C.toast(`${DIR.find((d) => d.id === id).short} seated in D${n}${other && from ? ' · swapped with ' + DIR.find((d) => d.id === other).short : ''}`);
  }
  function openDir(id) {
    const d = DIR.find((x) => x.id === id); const L = S.lv[id]; const vs = counters(d); const n = seatOf(id);
    const k = bulk.value === '10' ? 10 : bulk.value === 'max' ? (() => { let k = 0, c = 0; while (k < 75 && c + cost(L + k) <= S.souls) { c += cost(L + k); k++; } return Math.max(1, k); })() : bulk.value === 'next' ? 5 - (L % 5) : 1;
    let price = 0; for (let i = 0; i < k; i++) price += cost(L + i);
    const seats = DUN.map(([dn, dname, th]) => { const who = S.seat[dn]; const isBestSeat = dn === PARTY.d && vs;
      return `<div class="c-li${who === id ? ' is-on' : ''}${isBestSeat ? ' is-best' : ''}"><img class="ds-art" src="../shared/boards/${th}.webp" alt="" style="object-fit:cover;border-radius:4px"><span><b>D${dn} · ${dname}</b><br><span class="c-cap">${who ? DIR.find((x) => x.id === who).short : 'empty chair'}${isBestSeat ? ' · best for the next party' : ''}</span></span>
        ${who === id ? '<span class="c-cap c-up">here</span>' : `<button type="button" class="ds-btn ds-btn--secondary ds-press" data-seat="${dn}" aria-label="Seat ${d.short} in dungeon ${dn}${who ? ', swaps with ' + DIR.find((x) => x.id === who).short : ''}">${who ? 'Swap' : 'Seat'}</button>`}</div>`; }).join('');
    const sh = C.sheet({ title: d.name, size: 'tall', html: `
      <div class="c-sheet-hero"><img src="../shared/directors/portrait_${id}.webp" alt=""><div><div class="c-lab">Level ${L} of 175 · ${n ? 'D' + n : 'no chair'}</div>
        <div class="c-kv" style="margin-top:4px"><span>Aura</span><b class="c-up">${auraText(d, false)}</b><span>Ability</span><b>${d.ability}</b></div></div></div>
      <p class="c-cap" style="margin:0 0 6px">${d.ability}: ${d.abilityText}. Strongest against ${d.counters.map((c) => c + 's').join(' and ')}: aura ×2${vs ? ' (the next party has two)' : ''}.</p>
      <div class="dr-lv"><button type="button" class="ds-btn ds-btn--buy ds-press${price > S.souls ? ' is-short' : ''}" id="dlv" aria-label="Level ${d.short} up ${k} levels for ${price} souls">Level up <span class="ds-bulk">+${k}</span><span class="ds-price"><img class="ds-art" src="../shared/ui/ui-souls.webp" alt="">${C.fmt(price)}</span></button><button type="button" id="dbulk"></button></div>
      <div class="c-sec-h"><h3 class="ds-h2">Seat in a dungeon</h3><span class="c-cap">fights its final boss, lends its aura</span></div>
      <div class="c-list">${seats}</div>` });
    const chip = sh.body.querySelector('#dbulk'); const b2 = C.bulk(chip, { value: bulk.value, key: 'dirs', onChange: (v) => { bulk.value = v; sh.close(); setTimeout(() => openDir(id), DS.ms(240)); } }); void b2;
    sh.body.addEventListener('click', (e) => {
      const s = e.target.closest('[data-seat]'); if (s) { sh.close(); setTimeout(() => seat(id, +s.dataset.seat), DS.ms(240)); return; }
      if (e.target.closest('#dlv')) { const x = $('#dlv'); if (price > S.souls) { DS.nope(x); return; } S.souls -= price; S.lv[id] += k; shell.odo.souls.to(S.souls); DS.sound('claim'); C.pop(x, `Lv ${S.lv[id]}`, { cls: 'is-good' }); setTimeout(() => { sh.close(); setTimeout(() => openDir(id), DS.ms(240)); }, DS.ms(500)); paint(); }
    });
  }
  let toastT = 0;
  C.toast = (text) => {
    let t = $('#c-toast');
    if (!t) { t = document.createElement('div'); t.id = 'c-toast'; t.className = 'ds-toast'; t.setAttribute('role', 'status'); t.innerHTML = '<img class="ds-art" src="../shared/company/talent_hr_10.webp" alt=""><p></p>'; C.app().appendChild(t); }
    t.querySelector('p').textContent = text; t.classList.add('is-open'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-open'), DS.ms(2400));
  };
  // @assets ../shared/company/talent_hr_10.webp

  shell = C.mountShell({ tab: 'hq', gold: 1.9e6, souls: 2140, gems: 31, rank: 7, ring: 0.44 });
  bulk = { value: '1' };
  $('#grid').addEventListener('click', (e) => { const p = e.target.closest('[data-d]'); if (p) { DS.sound('tap'); openDir(p.dataset.d); } });
  $('#seatbest').addEventListener('click', () => { const x = $('#seatbest'); if (x.getAttribute('aria-disabled') === 'true') { DS.nope(x); return; } seat(best().id, PARTY.d); });
  $('#info').addEventListener('click', () => C.sheet({ title: 'Board of Directors', html: `<p class="ds-body" style="margin:0">Each Lord joins when you first clear a dungeon of its theme. Seated in a dungeon, it fights that dungeon's final boss and lends its aura to every battle there. Against two or more of its counter classes, the aura doubles.</p>` }));

  window.PROTO = {
    period: 16000, viewports: true, wordBudget: 90,
    reset,
    steps: [
      [0, 'Six polaroids, one screen: level, chair, and a red line on the one with no chair', () => reset()],
      [1400, 'The strip names the next party and who counters it; that polaroid is ringed and says ×2', null],
      [2600, 'Seat Red Tape in D7: one tap from the roster, APPROVED stamps', () => DS.tap($('#seatbest'))],
      [4600, 'Tap Forgemaster: the sheet has the aura in numbers, the ability, the counters', () => DS.tap($('[data-d="foundry"]'))],
      [6600, 'Level up with the bulk chip (×1 here); souls roll down', () => DS.tap($('#dlv'))],
      [8400, 'The seat picker: every dungeon, who sits there, Swap or Seat', null],
      [10200, 'Swap Forgemaster into D2: the Countess moves to D5', () => DS.tap(document.querySelector('.ds-sheet [data-seat="2"]'))],
      [13000, 'Back to the roster', null],
    ],
  };
})();
