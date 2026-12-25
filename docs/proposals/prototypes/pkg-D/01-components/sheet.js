/* Wiring for the component sheet page. */
(function () {
  'use strict';
  const DS = window.DS; const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* colour roles with live contrast */
  const ROLES = [
    ['--role-action', 'Action, Defend, danger', 'The one primary button and Defend; danger numbers use --role-danger-ink'],
    ['--role-danger-ink', 'Danger text', 'Loss numbers, a disabled reason'],
    ['--role-free', 'Free, tap now', 'The red dot only. Never decoration, never "Ready"'],
    ['--role-reward', 'Reward, currency, buy', 'Buy buttons, gold, loot (text on it is ink)'],
    ['--role-reward-ink', 'Reward text', 'Gold numbers on paper'],
    ['--role-crew', 'Crew, help, positive', 'Info "i", your crew, positive deltas (text uses -ink)'],
    ['--role-crew-ink', 'Positive text', 'Gains, the ghost button'],
    ['--role-premium', 'Bosses, gems, epic', 'Boss rooms, gems'],
    ['--role-select', 'Selection, focus', 'Selected outline and the focus ring'],
    ['--surface-room', 'Room page', 'A room (lined paper)'],
    ['--surface-card', 'Card', 'A component'],
    ['--surface-folder', 'Folder (manila)', 'Case files, Incident Report folder'],
    ['--surface-note', 'Sticky note', 'Coach marks and the one banner'],
    ['--frame', 'Frame (basalt)', 'HUD, bar, raid frame only'],
    ['--text', 'Text', 'Body and titles'],
    ['--text-2', 'Secondary text', 'Meta lines (passes 4.5:1 on page)'],
    ['--text-3', 'Tertiary', 'Disabled glyphs only, never text (3:1)'],
  ];
  const cs = getComputedStyle(document.documentElement);
  const hex = (v) => { const c = document.createElement('i'); c.style.color = v; document.body.appendChild(c); const m = getComputedStyle(c).color.match(/\d+/g).map(Number); c.remove(); return m; };
  const lum = ([r, g, b]) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const [h, l] = [lum(a), lum(b)].sort((x, y) => y - x); return (h + 0.05) / (l + 0.05); };
  const page = hex(cs.getPropertyValue('--surface-room').trim());
  $('#roles tbody').innerHTML = ROLES.map(([t, m, r]) => {
    const v = cs.getPropertyValue(t).trim(); const rgb = hex(v); const cr = ratio(rgb, page);
    const isSurface = t.startsWith('--surface') || t === '--frame';
    const ok = isSurface ? '' : cr >= 4.5 ? `<span class="cs-ok">${cr.toFixed(1)}:1 text</span>` : cr >= 3 ? `<span class="cs-ok">${cr.toFixed(1)}:1 icons, large</span>` : `<span class="cs-warn">${cr.toFixed(1)}:1 fill only</span>`;
    return `<tr><td><span class="cs-sw" style="display:block;background:var(${t})"></span></td><td><code>${t}</code></td><td>${m}</td><td>${r}</td><td>${ok || '<span class="ds-caption">surface</span>'}</td></tr>`;
  }).join('');

  /* easing demos */
  const EASES = [['--e-out', 'entrances', 220], ['--e-in', 'exits', 140], ['--e-inout', 'camera, cross-room', 320], ['--e-emph', 'sheets, push', 300], ['--e-pop', 'chips, stamps', 380], ['--e-snap', 'button release', 220], ['--e-spring', 'wallet bump', 380]];
  $('#eases').innerHTML = EASES.map(([t, u, d]) => `<div class="cs-ease-row"><code>${t}</code><div class="cs-ease-track" data-e="${t}" data-d="${d}"><b></b></div><span>${d} ms · ${u}</span></div>`).join('');
  $('#play-eases').addEventListener('click', () => {
    DS.sound('whoosh');
    $$('.cs-ease-track').forEach((tr) => { tr.classList.remove('go'); tr.querySelector('b').style.transition = 'none'; void tr.offsetWidth;
      const d = DS.reduced() ? 0 : DS.ms(+tr.dataset.d * 2); tr.querySelector('b').style.transition = `left ${d}ms var(${tr.dataset.e})`; tr.classList.add('go'); });
  });

  /* generic cues on buttons */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cue]'); if (!b) return;
    const c = b.dataset.cue;
    if (c === 'nope' || b.getAttribute('aria-disabled') === 'true') { DS.nope(b, b.parentElement.querySelector('.ds-reason')); return; }
    if (c === 'primary') { DS.sound('stamp'); DS.haptic('medium', b); }
    else if (c === 'buy') { DS.sound('claim'); DS.haptic('light', b); DS.floatText(b, '-9.7K', { cls: 'is-loss' }); }
    else if (c === 'short') { DS.sound('tap'); DS.haptic('light', b); DS.floatText(b, 'Earn more', { cls: 'is-loss' }); }
    else { DS.sound('tap'); DS.haptic('light', b); }
  });
  $$('[data-toggle]').forEach((b) => b.addEventListener('click', () => { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); DS.sound('tap'); DS.haptic('tick', b); }));
  $$('[data-switch]').forEach((b) => b.addEventListener('click', () => { b.setAttribute('aria-checked', String(b.getAttribute('aria-checked') !== 'true')); DS.sound('flip'); DS.haptic('tick', b); }));
  DS.segment($('#seg1')); DS.segment($('#seg2'));
  $$('[data-today]').forEach((b) => { b.addEventListener('pointerdown', () => b.classList.add('is-pressed')); ['pointerup', 'pointerleave'].forEach((ev) => b.addEventListener(ev, () => b.classList.remove('is-pressed'))); });

  /* timer bar */
  const rb = $('#runbar'); let t0 = performance.now();
  const run = (t) => { const cyc = DS.ms(2000); const p = ((t - t0) % cyc) / cyc; rb.style.setProperty('--v', DS.reduced() ? Math.round(p * 4) / 4 : p);
    if (rb._p > p) { DS.floatText(rb, '+4.1K', { rise: 18, hold: 100 }); } rb._p = p; requestAnimationFrame(run); };
  requestAnimationFrame(run);

  /* haptics table */
  const WHEN = { tick: 'Tab change, picker step, first chit landing', light: 'Button commit, hop onto a good tile', medium: 'M-tier pop, door thud, die settle',
    heavy: 'KO, boss arrives, Defend into a raid', success: 'B-tier reward', fanfare: 'H-tier reward', nope: 'Blocked action' };
  const SND = { tick: 'tick', light: 'tap', medium: 'thunk', heavy: 'stamp', success: 'burst', fanfare: 'fanfare', nope: 'nope' };
  $('#haps tbody').innerHTML = Object.entries(DS.HAPTICS).map(([k, h]) => `<tr><td><button type="button" class="ds-btn ds-btn--secondary ds-press" data-hap="${k}" style="min-height:44px">Fire</button></td>
    <td><b>${k}</b></td><td>${JSON.stringify(h.pattern)}</td><td>${h.ios} · <i>${SND[k]}</i></td><td>${WHEN[k]}</td></tr>`).join('');
  $$('[data-hap]').forEach((b) => b.addEventListener('click', () => { DS.sound(SND[b.dataset.hap]); DS.haptic(b.dataset.hap, b); }));
  const FAM = [['UI press', 'tap'], ['Board hop', 'hop'], ['Money S', 'tick'], ['Money M+', 'shower'], ['Reveal', 'flip'], ['Rarity foil', 'foil'], ['Authority', 'stamp'], ['Seal', 'seal'], ['Danger nope', 'nope'], ['Burst B', 'burst'], ['Fanfare H', 'fanfare'], ['Dice land', 'thunk'], ['Dice shake', 'rattle']];
  $('#snds').innerHTML = FAM.map(([l, s]) => `<button type="button" class="ds-btn ds-btn--secondary ds-press" data-snd="${s}">${l}</button>`).join('');
  $$('[data-snd]').forEach((b) => b.addEventListener('click', () => DS.sound(b.dataset.snd, 3)));

  /* the mini phone: overlays through the one queue */
  const mini = $('#mini');
  DS.mountShell(mini, { tab: 'hq', defend: 'ready' });
  const toast = $('#m-toast');
  const showToast = () => DS.queue.push({ kind: 'toast', key: 'hire', open(done) { toast.classList.add('is-open'); DS.sound('claim'); setTimeout(() => { toast.classList.remove('is-open'); done(); }, DS.ms(2500)); } });
  $('#o-toast').addEventListener('click', showToast);
  $('#o-sheet').addEventListener('click', () => DS.queue.push({ kind: 'sheet', open(done) { const s = $('#m-sheet'); const close = DS.openSheet(s, $('#m-scrim'), { onClose: done }); s.querySelector('.ds-close').onclick = close; $('#m-scrim').onclick = close; } }));
  DS.dragToClose($('#m-sheet'));
  const pop = $('#m-pop');
  $('#o-pop').addEventListener('click', () => DS.queue.push({ kind: 'popover', open(done) { pop.classList.add('is-open'); DS.sound('flip');
    const off = (e) => { if (!pop.contains(e.target) || e.target.closest('.ds-opt')) { if (e.target.closest('.ds-opt')) { $$('.ds-opt', pop).forEach((o) => o.setAttribute('aria-checked', String(o === e.target.closest('.ds-opt')))); DS.sound('tap'); DS.haptic('tick', e.target.closest('.ds-opt')); }
      pop.classList.remove('is-open'); mini.removeEventListener('click', off, true); done(); } };
    setTimeout(() => mini.addEventListener('click', off, true), 50); } }));
  const popup = $('#m-popup'); const scrim = $('#m-scrim');
  $('#o-popup').addEventListener('click', () => DS.queue.push({ kind: 'popup', open(done) { scrim.hidden = false; void scrim.offsetWidth; scrim.classList.add('is-open'); popup.classList.add('is-open'); DS.sound('seal'); DS.haptic('medium', popup);
    $$('[data-close]', popup).forEach((b) => (b.onclick = () => { popup.classList.remove('is-open'); scrim.classList.remove('is-open'); setTimeout(() => (scrim.hidden = true), DS.ms(200)); DS.sound('stamp'); done(); })); } }));
  const take = $('#m-take');
  $('#o-take').addEventListener('click', () => DS.queue.push({ kind: 'takeover', open(done) { take.classList.add('is-open'); DS.sound('fanfare'); DS.haptic('fanfare', take.querySelector('img'));
    take.querySelector('[data-close]').onclick = () => { take.classList.remove('is-open'); done(); }; } }));
})();
