/* Prototype 06: the one-screen Quarterly Statement (win and loss), with the Auto-continue fill bar. */
(function () {
  'use strict';
  const { h, $, img } = Kit;
  const screen = $('#screen'), phone = $('#phone'), app = $('#app');
  const S = { result: 'loss', auto: false };
  let timer = null;
  const DATA = {
    win: { stamp: 'ui/stamp-approved.webp', kicker: 'Raid 4 · Repelled', title: 'Four paladins, repelled', line: 'The Inspection Bureau files its own report: "inconclusive".',
      stars: [['Repelled', 1], ['Nothing stolen', 1], ['Under par', 0]], gold: 1240, souls: 12, gear: 2, raid: 4, starsTotal: 9, why: null },
    loss: { stamp: 'ui/stamp-filed.webp', kicker: 'Raid 4 · Party escaped', title: 'The paladins escaped with 9% HP', line: null,
      stars: [['Repelled', 0], ['Nothing stolen', 0], ['Damage report', 1]], gold: 380, souls: 4, gear: 1, raid: 3, starsTotal: 7,
      why: ['The Dungeon Heart was outmatched', 'Party 9% HP left. Lady Sludgemire counters paladins: +12% crew attack.', 'Seat her', 'for raid 4'] },
  };
  function countUp(el, to, ms = 700) { if (Kit.reduced()) { el.textContent = Kit.fmt(to); return; } const t0 = performance.now(); const f = (t) => { const k = Math.min(1, (t - t0) / ms); el.textContent = Kit.fmt(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
  function render() {
    clearInterval(timer); app.innerHTML = '';
    const d = DATA[S.result]; const got = d.stars.filter((x) => x[1]).length;
    app.append(h('header', { class: 'q-top' }, h('button', { class: 'k-btn k-icon-btn', type: 'button', 'aria-label': 'Back to Dungeons', onclick: () => Kit.toast(screen, 'Back to Dungeons') }, '‹'),
      h('h1', null, h('small', null, 'Arcane Tower · D6'), 'Quarterly Statement')));
    const stars = h('div', { class: 'q-stars', role: 'list', 'aria-label': `${got} of 3 stars` }, ...d.stars.map(([t, on]) => h('div', { class: on ? '' : 'miss', role: 'listitem', 'aria-label': `${t}: ${on ? 'earned' : 'missed'}` }, h('span', { class: 'k-star' }), h('b', null, t))));
    const nums = h('div', { class: 'q-nums' },
      h('div', { class: 'q-num', 'aria-label': `Gold plus ${d.gold}` }, img('ui/ui-gold.webp'), h('b', { 'data-n': d.gold }, '0'), h('small', null, 'gold')),
      h('div', { class: 'q-num', 'aria-label': `Souls plus ${d.souls}` }, img('ui/ui-souls.webp'), h('b', { 'data-n': d.souls }, '0'), h('small', null, 'souls')),
      h('div', { class: 'q-num', 'aria-label': `${d.gear} gear items` }, img('ui/stat-chest.webp'), h('b', { 'data-n': d.gear }, '0'), h('small', null, 'gear, equipped')));
    const pips = h('div', { class: 'q-pips', 'aria-hidden': 'true' }); for (let i = 0; i < 10; i++) pips.append(h('i', { class: i < d.raid - (S.result === 'win' ? 1 : 0) ? 'on' : i === d.raid - 1 && S.result === 'win' ? 'now' : '' }));
    const prog = h('div', { class: 'q-prog', 'aria-label': `${S.result === 'win' ? d.raid : d.raid} of 10 parties repelled. ${d.starsTotal} of 30 stars; Regional Office at 6.` },
      h('div', { class: 'row' }, h('span', null, `${d.raid} of 10 parties repelled · clear opens D7`), h('b', null, `${d.raid}/10`)), pips,
      h('div', { class: 'row' }, h('span', null, d.starsTotal >= 6 ? 'Regional Office · next review at 15★' : `Regional Office at 6★`), h('b', null, `★ ${d.starsTotal}/30`)),
      h('div', { class: 'k-bar gold' }, h('i', { style: { '--p': (d.starsTotal / 30 * 100) + '%' } })));
    const sheet = h('section', { class: 'q-sheet', 'aria-label': 'Quarterly Statement' },
      h('div', { class: 'q-head' }, h('div', null, h('span', { class: 'k-label' }, d.kicker), h('h2', null, d.title), d.line ? h('p', null, d.line) : null), img(d.stamp, S.result === 'win' ? 'Approved' : 'Filed', 'k-stamp thunk')),
      stars, nums, prog,
      h('div', { class: 'q-up', 'aria-label': S.result === 'win' ? 'Next up: The Night Auditors, two rogues and a mage. Forecast: likely win' : 'Next up: the same paladins again. Forecast: even odds' },
        h('span', { class: 'faces', 'aria-hidden': 'true' }, ...(S.result === 'win' ? ['rogue', 'rogue', 'mage'] : ['paladin', 'knight', 'cleric', 'paladin']).map((c) => Kit.hero(c, 34))),
        h('span', null, h('b', null, S.result === 'win' ? 'Next: The Night Auditors' : 'Next: the paladins, again'), h('small', null, S.result === 'win' ? '2 rogues and a mage · raid 5' : 'Same party, still at 9% pride')),
        h('span', { class: 'v' }, S.result === 'win' ? 'Likely win' : 'Even odds')),
      d.why ? h('div', { class: 'q-why' }, h('div', null, h('b', null, 'Why: ' + d.why[0]), h('small', null, d.why[1])), h('button', { class: 'k-btn teal', type: 'button', onclick: () => Kit.toast(screen, 'Lady Sludgemire seated for raid 4') }, d.why[2], h('small', null, d.why[3]))) : null,
      h('div', { class: 'q-links' }, h('button', { class: 'k-btn', type: 'button', onclick: openDetails }, 'Details'), d.why ? h('button', { class: 'k-btn', type: 'button', onclick: openStronger }, 'Get stronger · 5') : h('button', { class: 'k-btn', type: 'button', onclick: () => Kit.toast(screen, 'Case files: stars per party') }, 'Case files')));
    const fill = h('span', { class: 'fill' });
    const next = h('button', { class: 'q-next', type: 'button', id: 'next', 'aria-label': S.auto ? 'Next raid starts when the bar fills. Tap to start now' : 'Next raid' }, fill, h('span', null, h('b', null, 'Next raid'), h('small', null, S.auto ? 'Auto-continue · when full' : S.result === 'win' ? 'Raid 5 · likely win' : 'Retry raid 4 · even odds')));
    next.addEventListener('click', () => { clearInterval(timer); Kit.toast(screen, 'Doors open · raid 5'); });
    const dock = h('nav', { class: 'q-dock', 'aria-label': 'Statement actions' }, h('button', { class: 'k-btn', type: 'button', onclick: () => Kit.toast(screen, 'Back to Dungeons') }, 'Dungeons'), h('div', { style: { position: 'relative' } }, next));
    if (S.auto) { const stop = h('button', { class: 'q-stop', type: 'button', 'aria-label': 'Stop Auto-continue' }, 'Stop'); stop.addEventListener('click', (e) => { e.stopPropagation(); S.auto = false; render(); Kit.toast(screen, 'Auto-continue stopped'); }); next.parentNode.append(stop);
      let p = 0; timer = setInterval(() => { p += 2; fill.style.width = Math.min(100, p) + '%'; if (p >= 100) { clearInterval(timer); Kit.toast(screen, 'Doors open · raid 5'); setTimeout(() => { if (S.auto) render(); }, 1400); } }, 80); }
    app.append(sheet, dock);
    Kit.$$('.q-stars > div', sheet).forEach((el, i) => { if (!d.stars[i][1]) return; setTimeout(() => el.querySelector('.k-star').classList.add('on', 'pop'), 250 + i * 300); });
    Kit.$$('.q-num b', sheet).forEach((b, i) => setTimeout(() => countUp(b, +b.dataset.n), 400 + i * 150));
    Kit.announce(`${d.title}. ${got} star${got === 1 ? '' : 's'}. Plus ${d.gold} gold.`);
  }
  const details = Kit.sheet(screen, { title: 'Details', label: 'Statement details', height: '70%' });
  function openDetails() {
    const d = DATA[S.result]; details.body.innerHTML = '';
    details.body.append(h('dl', { class: 'q-ledger' }, ...[['Theft', S.result === 'win' ? 'none' : '1.2K gold'], ['Treasure stolen', S.result === 'win' ? 'none' : '1 item'], ['Bones', '+38'], ['Crew XP', '+1,920'], ['Assets', '+' + d.gold + ' gold'], ['Gear issued to crew', `${d.gear} new, 3 swaps (auto-equip)`], ['Facilities Security', 'Cameras: "mostly fine"'], ['Red Tape used', '1 of 2']].flatMap(([a, b]) => [h('dt', null, a), h('dd', null, b)])));
    details.open();
  }
  const stronger = Kit.sheet(screen, { title: 'Get stronger', label: 'Get stronger', height: '66%' });
  function openStronger() {
    stronger.body.innerHTML = ''; const ul = h('ul', { class: 'k-menu' });
    [['directors/portrait_tower.webp', 'Seat Lady Sludgemire', 'Counters paladins · free'], ['ui/emblem-get_stronger.webp', 'Upgrade the Heart ×10', 'Lv 8 → 18 · 21K gold'], ['ui/ui-crew.webp', 'Best team', '+2.1K PWR · 4 moves'],
      ['ui/emblem-remodel.webp', 'Edit layout', 'Two traps in a row on the left run'], ['ui/ui-blacksmith.webp', 'Forge: raise 3 gear items', '120 bones']].forEach(([a, t, s]) => ul.append(h('li', null, h('button', { type: 'button', onclick: () => { stronger.close(); Kit.toast(screen, t); } }, img(a), h('span', null, t, h('small', null, s))))));
    stronger.body.append(ul); stronger.open();
  }
  const finger = Kit.finger(screen);
  async function demoScript(wait) {
    S.result = 'win'; S.auto = false; $('#before').hidden = true; render(); await wait(2600);
    S.result = 'loss'; render(); await wait(2400);
    await finger.tap(Kit.$('.q-why .k-btn')); await wait(1200);
    await finger.tap(Kit.$$('.q-links .k-btn')[1]); await wait(1800); stronger.close(); await wait(500);
    S.auto = true; S.result = 'win'; render(); await wait(4200);
    await finger.tap(Kit.$('.q-stop')); await wait(1200); finger.hide();
  }
  const demo = Kit.demo(screen, demoScript, { onStop: () => finger.hide() });
  Kit.controls({ host: $('#ctl'), phone, demo, extra: [
    { label: 'Show a win', onClick: (on) => { S.result = on ? 'win' : 'loss'; render(); } },
    { label: 'Auto-continue', onClick: (on) => { S.auto = on; render(); } },
    { label: 'Before (v0.11.0)', onClick: (on) => { $('#before').hidden = !on; } },
  ] });
  render();
})();
