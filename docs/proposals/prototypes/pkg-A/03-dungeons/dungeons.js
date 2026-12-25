/* Prototype 03: the Dungeons screen, board first, with the Office sheet and Edit layout. */
(function () {
  'use strict';
  const { h, $, img } = Kit;
  const screen = $('#screen'), phone = $('#phone');
  let floats = [];
  const shell = Kit.shell(screen, { onBoard: (board, d) => {
    floats.forEach((f) => f.remove()); floats = [];
    const W = document.querySelector('.d-board-wrap');
    const tl = h('div', { class: 'd-float tl' },
      h('button', { class: 'k-chip d-pill', type: 'button', id: 'breakroom', 'aria-label': 'Break room: 9 idle monsters. Open staffing' }, img('ui/ui-crew.webp'), 'Break room · 9', h('span', { class: 'dot', 'aria-hidden': 'true' })));
    const tr = h('div', { class: 'd-float tr' },
      h('button', { class: 'k-chip d-pill', type: 'button', id: 'projects', 'aria-label': 'Special Projects: 2 approvals ready' }, img('ui/emblem-haul.webp'), 'Projects', h('span', { class: 'dot', 'aria-hidden': 'true' })));
    const T = document.querySelector('.d-tools'); T.innerHTML = '';
    T.append(h('button', { class: 'd-fab', type: 'button', id: 'edit', disabled: d.locked || null, 'aria-label': `Edit layout of ${d.name}` }, img('ui/emblem-remodel.webp'), h('span', null, 'Edit')),
      h('button', { class: 'd-fab', type: 'button', id: 'office', 'aria-label': `Office: staff, supervisor and goals for ${d.name}` }, img('ui/ui-company.webp'), h('span', null, 'Office')));
    W.append(tl, tr); floats = [tl, tr];
    $('#edit').addEventListener('click', () => Kit.toast(screen, 'Opens the floor plan editor', { action: 'Open 02', onAction: () => { location.href = '../02-remodel/'; } }));
    $('#office').addEventListener('click', () => openOffice('Staff'));
    $('#breakroom').addEventListener('click', () => Kit.toast(screen, 'Staffing mode (prototype 04)', { action: 'Open 04', onAction: () => { location.href = '../04-staffing/'; } }));
    $('#projects').addEventListener('click', () => Kit.toast(screen, 'Special Projects hub (prototype 07)', { action: 'Open 07', onAction: () => { location.href = '../07-special-projects/'; } }));
  } });
  shell.onTile = (t) => Kit.toast(screen, `${Kit.tileName(t)} · tap opens its sheet (04)`);

  /* the Next chip: one suggestion, done in place */
  const NEXT = [
    ['ui/ui-crew.webp', 'Post 9 idle monsters', '69 open desks · +2.1K PWR on the frontier', 'Post', '9 monsters posted · +2.1K PWR'],
    ['directors/portrait_tower.webp', 'Seat Lady Sludgemire for raid 4', 'She counters paladins · free', 'Seat', 'Lady Sludgemire seated'],
    ['ui/emblem-get_stronger.webp', 'Upgrade 4 traps here', 'Lv 6 → 7 · 8.4K gold', 'Upgrade', '4 traps upgraded · −8.4K gold'],
    ['ui/emblem-goal_today.webp', 'Claim 2 Briefing goals', '+600 gold · +1 Red Tape', 'Claim', 'Claimed · +600 gold'],
  ];
  let ni = 0;
  function setNext() { const n = NEXT[ni % NEXT.length]; shell.setNext(n[0], n[1], n[2], n[3], () => { Kit.toast(screen, n[4], { bottom: 150 }); ni++; setNext(); }); }
  setNext();

  /* the Office sheet: Staff · Supervisor · Goals */
  const office = Kit.sheet(screen, { title: 'Office', label: 'Dungeon office', height: '62%' });
  let tab = 'Staff';
  function openOffice(t) { tab = t || tab; renderOffice(); office.open(); }
  function renderOffice() {
    const d = shell.dungeon; office.title.textContent = `Office · ${d.name}`;
    const b = office.body; b.innerHTML = '';
    const seg = h('div', { class: 'k-seg', role: 'tablist', 'aria-label': 'Office' });
    ['Staff', 'Supervisor', 'Goals'].forEach((t) => { const x = h('button', { type: 'button', role: 'tab', 'aria-selected': String(t === tab) }, t); x.addEventListener('click', () => { tab = t; renderOffice(); }); seg.append(x); });
    b.append(h('div', { class: 'o-tabs' }, seg));
    if (tab === 'Staff') {
      b.append(h('div', { class: 'o-card' }, h('h3', null, 'Staffing', h('small', null, '14 of 17 desks')),
        ...[['Minion rooms', 9, 10], ['Supervisor on Duty', 1, 2], ['Management Escalation', 2, 3], ['The Dungeon Heart', 2, 2]].map(([n, a, m]) =>
          h('div', { class: 'o-row' }, img('icons/board-1.webp'), h('div', null, h('b', null, n), h('small', null, `${a} of ${m} desks`), h('div', { class: 'k-bar teal' }, h('i', { style: { '--p': (a / m * 100) + '%' } }))), h('span', { class: 'k-label' }, a < m ? 'open' : 'full'))),
        h('div', { class: 'o-btns', style: { marginTop: '8px' } },
          h('button', { class: 'k-btn teal', type: 'button', onclick: () => Kit.toast(screen, '3 desks filled · +1.4K PWR') }, 'Best team', h('small', null, '+1.4K PWR')),
          h('button', { class: 'k-btn', type: 'button', onclick: () => Kit.toast(screen, '4 posts upgraded · +2.1K PWR') }, 'Upgrade posts', h('small', null, '4 swaps')))),
        h('div', { class: 'o-card' }, h('h3', null, 'Director chair'), h('div', { class: 'o-chair' }, img('directors/portrait_tower.webp'),
          h('div', null, h('b', null, 'Lady Sludgemire'), h('p', null, 'Counters paladins: +12% crew attack against them. Sits in for the next 3 raids.'),
          h('button', { class: 'k-btn primary', type: 'button', onclick: () => Kit.toast(screen, 'Lady Sludgemire seated') }, 'Seat her')))));
    } else if (tab === 'Supervisor') {
      const bar = h('div', { class: 'o-income' }, h('i'), h('span', null, h('span', null, '+1.2K gold'), h('span', null, 'every 40 s')));
      b.append(h('div', { class: 'o-card' }, h('h3', null, 'Interim Supervisor', h('small', null, 'Lv 3')),
        h('p', null, 'Runs this dungeon while you are away: collects pay on a bar, paid in full while you play.'), bar,
        h('div', { class: 'o-btns', style: { marginTop: '10px' } }, ...[['Train ×1', '1.1K'], ['Train ×10', '14K'], ['Max · ×6', '9.6K']].map(([t, c]) => h('button', { class: 'k-btn buy', type: 'button', onclick: () => Kit.toast(screen, `${t} · −${c} gold`) }, t, h('small', null, c + ' gold'))))),
        h('p', { class: 'k-hand', style: { margin: '0 2px', fontSize: '1rem', color: 'var(--v9-ink-2)' } }, 'The full AdVenture-style supervisor desk is Package B. This tab is its doorway on this screen.'));
      // the income bar fills across (docs/51 M11)
      let p = 0; const tick = () => { if (!office.isOpen || tab !== 'Supervisor') return; p = (p + 2.5) % 100; bar.querySelector('i').style.width = p + '%'; setTimeout(tick, 100); }; tick();
    } else {
      const g = (art, t, sub, a, m, verb) => h('div', { class: 'o-goal' }, img(art), h('div', null, h('b', null, t), h('small', null, sub), h('div', { class: 'k-bar gold' }, h('i', { style: { '--p': (a / m * 100) + '%' } }))),
        h('button', { class: a >= m ? 'k-btn primary' : 'k-btn', type: 'button', onclick: () => Kit.toast(screen, a >= m ? 'Claimed · +600 gold' : 'Taking you there') }, a >= m ? 'Claim' : verb));
      b.append(h('div', { class: 'o-card' }, h('h3', null, 'Today', h('small', null, 'files at midnight, never lost')),
        g('ui/emblem-goal_today.webp', 'Repel 3 parties', '3 of 3 · +400 gold', 3, 3, 'Go'), g('ui/emblem-goal_today.webp', 'Upgrade 5 traps', '5 of 5 · +200 gold', 5, 5, 'Go'), g('ui/emblem-goal_today.webp', 'Hire 2 monsters', '1 of 2 · +1 Red Tape', 1, 2, 'Hire')),
        h('div', { class: 'o-card' }, h('h3', null, 'Long term'), g('ui/emblem-goal_long.webp', 'Promote Arcane Tower', '7 of 10 stars · Regional Office', 7, 10, 'Raid'), g('ui/emblem-goal_long.webp', 'Clear Dungeon 6', 'Raid 4 of 10', 3, 10, 'Raid')));
    }
  }

  /* before / after with the live budget */
  const BEFORE = [['HUD (rank + wallet)', 0, 92], ['Room title row', 96, 148], ['Dungeon banner', 150, 220], ['NOW + More', 236, 302], ['Board', 310, 760], ['Nav', 768, 844]];
  const AFTER = [['HUD', '.d-hud'], ['Dungeon header', '.d-head'], ['Board', '.d-board-wrap'], ['Next row (chip, Edit, Office)', '.d-nextrow'], ['Nav', '.d-nav']];
  function measure() {
    const s = screen.getBoundingClientRect(); const tb = $('#measure tbody'); tb.innerHTML = '';
    const map = { HUD: ['HUD (rank + wallet)'], 'Dungeon header': ['Room title row', 'Dungeon banner'], Board: ['Board'], 'Next row (chip, Edit, Office)': ['NOW + More'], Nav: ['Nav'] };
    const out = AFTER.map(([n, sel]) => { const r = $(sel).getBoundingClientRect(); return { n, top: r.top - s.top, bot: r.bottom - s.top, pct: r.height / s.height * 100 }; });
    out.forEach((a) => { const b = map[a.n].reduce((acc, k) => { const x = BEFORE.find((q) => q[0] === k); return acc + (x[2] - x[1]) / 844 * 100; }, 0); tb.append(h('tr', null, h('td', null, a.n), h('td', { class: 'n' }, b.toFixed(1) + '%'), h('td', { class: 'n' }, a.pct.toFixed(1) + '%'))); });
    return out;
  }
  let view = 'after', showBands = false;
  function bands() { const el = $('#bands'); el.innerHTML = ''; el.hidden = !showBands; if (!showBands) return; const s = screen.getBoundingClientRect();
    const list = view === 'before' ? BEFORE.map(([n, a, b]) => ({ n, top: a / 844 * s.height, bot: b / 844 * s.height, pct: (b - a) / 844 * 100 })) : measure();
    list.forEach((x) => el.append(h('div', { class: 'k-band' + (x.n === 'Board' ? ' board' : ''), style: { top: x.top + 'px', height: (x.bot - x.top) + 'px' } }, h('span', null, `${x.n} ${x.pct.toFixed(0)}%`)))); }

  const finger = Kit.finger(screen);
  async function demoScript(wait) {
    $('#before').hidden = true; view = 'after'; shell.go(2); await wait(900);
    await finger.tap(shell.nextBtn); await wait(1300);
    await finger.tap($('#office')); await wait(1800);
    await finger.tap(Kit.$$('.o-tabs button')[1]); await wait(2200);
    await finger.tap(Kit.$$('.o-tabs button')[2]); await wait(1800);
    office.close(); await wait(600);
    const nm = shell.head.querySelector('.d-name');
    await finger.move(nm, 60); await finger.move(nm, -60); shell.go(1); await wait(1500);
    await finger.tap(shell.head.querySelector('button[aria-label^="Next dungeon"]')); await wait(1200);
    await finger.tap($('#edit')); await wait(1800);
    finger.hide();
  }
  const demo = Kit.demo(screen, demoScript, { onStop: () => finger.hide() });
  Kit.controls({ host: $('#ctl'), phone, demo, extra: [
    { label: 'Before (v0.11.0)', onClick: (on) => { view = on ? 'before' : 'after'; $('#before').hidden = !on; bands(); } },
    { label: 'Show space budget', onClick: (on) => { showBands = on; bands(); } },
  ] });
  window.addEventListener('k-resize', () => setTimeout(() => { measure(); bands(); }, 80));
  setTimeout(measure, 300);
})();
