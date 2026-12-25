(function () {
  'use strict';
  const DS = window.DS; const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app');
  const shell = DS.mountShell(app, { tab: 'dungeons', defend: 'ready', gold: 501400, compact: true });
  const gold = shell.coinEl('gold');
  const ROWS = [
    { name: 'Arcane Tower', art: '../shared/boards/tower.webp', lv: 13, cycle: 2000, amt: 4100 },
    { name: 'Foundry Works', art: '../shared/boards/foundry.webp', lv: 9, cycle: 3500, amt: 9600 },
    { name: 'Sewer Services', art: '../shared/boards/sewer.webp', lv: 21, cycle: 250, amt: 300, running: true },
    { name: 'Crypt Annex', art: '../shared/boards/crypt.webp', lv: 6, cycle: 6000, amt: 21000 },
    { name: 'Vault Division', art: '../shared/boards/vault.webp', lv: 4, cycle: 9000, amt: 44000 },
  ];
  $('#rows').innerHTML = ROWS.map((r, i) => `<div class="co-row" data-i="${i}"><span class="co-thumb" style="background-image:url(${r.art})"></span><div>
    <div class="co-meta"><b>${r.name}</b><small>Supervisor Lv ${r.lv} · ${r.running ? 'running' : (r.cycle / 1000).toFixed(1) + ' s'}</small></div>
    <div class="ds-bar ds-bar--thick ds-bar--gold ds-bar--run${r.running ? ' ds-bar--running' : ''}" role="img" aria-label="${r.name}: ${DS.fmt(r.amt)} gold every ${(r.cycle / 1000).toFixed(1)} seconds"><i></i><b>+${r.running ? DS.fmt(r.amt * 4) + ' / s' : DS.fmt(r.amt)}</b></div></div></div>`).join('');
  const AWAY = [['Arcane Tower', '../shared/boards/tower.webp', 182300], ['Foundry Works', '../shared/boards/foundry.webp', 96400], ['Sewer Services', '../shared/boards/sewer.webp', 71200], ['Crypt Annex', '../shared/boards/crypt.webp', 38900]];
  $('#aw-rows').innerHTML = AWAY.map(([n, a, v]) => `<div class="co-aw-row"><span class="co-thumb" style="background-image:url(${a})"></span><span class="ds-row-title">${n}</span><b>+${DS.fmt(v)}</b></div>`).join('');
  const pend = new DS.Odometer($('#pend'), 0); let pending = 0; let t0 = performance.now(); const phase = ROWS.map(() => 0);
  const bars = $$('.co-row .ds-bar');
  let lastT = performance.now();
  function tick(t) {
    const dt = Math.min(60, t - lastT); lastT = t;
    ROWS.forEach((r, i) => {
      if (r.running) { pending += (r.amt * 4 * dt) / 1000 / DS.K(); return; }
      phase[i] += dt / DS.ms(r.cycle);
      if (phase[i] >= 1) { phase[i] -= 1; pending += r.amt; DS.floatText(bars[i], '+' + DS.fmt(r.amt), { rise: 16, hold: 120 }); DS.sound('tick', -6 + i * 3); bars[i].closest('.co-row').classList.remove('ds-hx-tick'); void bars[i].offsetWidth; }
      bars[i].style.setProperty('--v', DS.reduced() ? Math.floor(phase[i] * 4) / 4 : phase[i]);
    });
    if (!busy) pend.set(Math.floor(pending));
    requestAnimationFrame(tick);
  }
  let busy = false;
  requestAnimationFrame(tick);
  const cap = $('#cap'); let capT = 0;
  const showCap = (text) => { cap.textContent = text; cap.classList.add('is-on'); clearTimeout(capT); capT = setTimeout(() => cap.classList.remove('is-on'), DS.ms(1500)); };
  const k1 = (v) => (v / 1000).toFixed(1) + 'K';

  /** source -> travel -> landing -> settle */
  function payout(srcEl, amount, { n, base = 4100, label, after } = {}) {
    const count = n || DS.chitCount(amount, base);
    DS.floatText(srcEl, '+' + (label || k1(amount)), { cls: amount > 100000 ? 'is-big' : '', rise: 40, hold: 400 });
    let started = false; const odo = shell.odo.gold;
    return DS.chits(srcEl, gold, count, {
      onLand: (i, last) => {
        DS.sound('tick', Math.min(i, 8)); DS.bump(gold, last);
        if (!started) { started = true; DS.haptic('tick', gold); const d = odo.to(odo.value + amount); setTimeout(() => after && after(), DS.ms(d + 60)); }
      },
    });
  }
  $('#collect').addEventListener('click', () => {
    const b = $('#collect'); const amt = Math.floor(pending); if (amt < 1) { DS.nope(b); return; }
    busy = true; DS.sound('claim'); DS.haptic('light', b); b.classList.remove('is-burst'); void b.offsetWidth; b.classList.add('is-burst');
    pending = 0; pend.to(0);
    payout(b, amt, { n: 10, after: () => { showCap(`+${k1(amt)} · 1 h 12 m of work`); } }).then(() => { busy = false; });
  });
  $('#spend').addEventListener('click', () => {
    const b = $('#spend'); DS.sound('tap'); DS.haptic('light', b);
    [0, 1, 2].forEach((i) => setTimeout(() => DS.sound('tick', -8 - i * 2), DS.ms(i * 70)));
    gold.classList.remove('is-dip'); void gold.offsetWidth; gold.classList.add('is-dip'); setTimeout(() => gold.classList.remove('is-dip'), DS.ms(400));
    shell.odo.gold.to(shell.odo.gold.value - 37300); DS.floatText(b, '-37.3K', { cls: 'is-loss', rise: 24 });
    const row = $('.co-row'); row.querySelector('small').textContent = 'Supervisor Lv 14 · 1.8 s'; ROWS[0].cycle = 1800;
  });
  let closeAway = null;
  function away() { const s = $('#away'); closeAway = DS.openSheet(s, $('#aw-scrim')); s.querySelector('.ds-close').onclick = closeAway; $('#aw-scrim').onclick = closeAway; $$('.co-aw-row', s).forEach((r) => r.classList.remove('is-done', 'is-burst')); }
  DS.dragToClose($('#away'));
  $('#aw-collect').addEventListener('click', async () => {
    const rows = $$('.co-aw-row'); const total = AWAY.reduce((a, r) => a + r[2], 0); DS.sound('shower'); let first = true; const odo = shell.odo.gold;
    const all = rows.map((r, i) => new Promise((res) => setTimeout(() => {
      r.classList.add('is-burst'); DS.floatText(r.querySelector('b'), '+' + DS.fmt(AWAY[i][2]), { rise: 20, hold: 100 });
      DS.chits(r.querySelector('b'), gold, 4, { onLand: (j, last) => { DS.sound('tick', Math.min(i * 2 + j, 8)); DS.bump(gold, last && i === rows.length - 1);
        if (first) { first = false; DS.haptic('success', gold); DS.sound('burst'); odo.to(odo.value + total, { duration: 1200 }); } } }).then(() => { r.classList.add('is-done'); res(); });
    }, DS.ms(i * 80))));
    await Promise.all(all); setTimeout(() => { closeAway && closeAway(); showCap(`+${k1(total)} · 1 h 12 m of work`); }, DS.ms(200));
  });
  /* D: the first paycheck */
  const fp = $('#first'); const scrim = $('#aw-scrim');
  function firstPay() { scrim.hidden = false; void scrim.offsetWidth; scrim.classList.add('is-open'); fp.classList.add('is-open'); DS.sound('claim'); DS.haptic('medium', fp); setTimeout(() => $('#fp-t').focus({ preventScroll: true }), DS.ms(60)); }
  $('#fp-ok').addEventListener('click', () => { payout($('#fp-n'), 120, { n: 5, base: 40, label: '120' }); setTimeout(() => { fp.classList.remove('is-open'); scrim.classList.remove('is-open'); setTimeout(() => (scrim.hidden = true), DS.ms(200)); }, DS.ms(500)); });

  window.C = {
    reset() { pending = 398400; phase.fill(0); ROWS[0].cycle = 2000; $('.co-row small').textContent = 'Supervisor Lv 13 · 2.0 s'; shell.odo.gold.set(501400); busy = false;
      const s = $('#away'); if (s._close) s._close(); fp.classList.remove('is-open'); cap.classList.remove('is-on'); },
    away,
  };
  $('#v-a').onclick = () => { DS.loop.stop(); $('#collect').click(); };
  $('#v-c').onclick = () => { DS.loop.stop(); $('#spend').click(); };
  $('#v-b').onclick = () => { DS.loop.stop(); away(); };
  $('#v-d').onclick = () => { DS.loop.stop(); firstPay(); };
})();
