/*
 * Prototype chrome: the control panel (Motion, Speed, Sound, Loop, Viewport), the demo-loop runner with its timeline
 * readout, the cue log (sound and haptic), and live measures of the screen (words, text cover, smallest text, small
 * targets, scene share). NOT part of the component system.
 * A prototype sets window.PROTO = { period, steps: [[ms, label, fn]], reset(), viewports: true } before this loads.
 */
(function () {
  'use strict';
  const DS = window.DS; const root = document.documentElement;
  const P = window.PROTO || { steps: [], period: 0 };
  const panel = document.querySelector('.pf-panel');
  const phone = document.querySelector('.pf-phone');
  const screen = document.querySelector('[data-screen]');
  if (!screen.querySelector(':scope > .ds-fx')) { const fx = document.createElement('div'); fx.className = 'ds-fx'; fx.setAttribute('aria-hidden', 'true'); screen.appendChild(fx); }

  /* ---------------------------------------------------------------- controls */
  const ctrl = document.createElement('section'); ctrl.className = 'pf-card'; ctrl.setAttribute('aria-label', 'Prototype controls');
  const opt = (label, key, values, cur) => `<div class="pf-ctrl"><span id="pf-l-${key}">${label}</span><div class="pf-opts" role="group" aria-labelledby="pf-l-${key}">` +
    values.map(([v, t]) => `<button type="button" data-k="${key}" data-v="${v}" aria-pressed="${v === cur}">${t}</button>`).join('') + '</div></div>';
  const motion = root.dataset.motion || 'full';
  ctrl.innerHTML = '<h2>Controls</h2><div class="pf-ctrls">' +
    opt('Motion', 'motion', [['full', 'Full'], ['reduced', 'Reduced']], motion) +
    opt('Speed', 'speed', [['normal', 'x1'], ['slow', 'Slow x0.25']], 'normal') +
    opt('Sound', 'sound', [['on', 'On'], ['off', 'Off']], 'on') +
    (P.steps.length ? opt('Demo loop', 'loop', [['on', 'Playing'], ['off', 'Paused']], 'on') : '') +
    (P.viewports ? opt('Viewport', 'vp', [['390', '390 x 844'], ['360', '360 x 640']], '390') : '') +
    '</div>' + (P.steps.length ? '<p class="pf-paused" role="status">You took over, so the loop paused. Press Playing to resume.</p>' : '');
  panel.insertBefore(ctrl, panel.children[1] || null);
  const paused = ctrl.querySelector('.pf-paused');
  ctrl.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-k]'); if (!b) return; const { k, v } = b.dataset;
    b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    if (k === 'motion') root.dataset.motion = v;
    if (k === 'speed') root.dataset.speed = v === 'slow' ? 'slow' : '';
    if (k === 'sound') root.dataset.sound = v;
    if (k === 'vp') { phone.dataset.vp = v; setTimeout(measure, 400); }
    if (k === 'loop') { if (v === 'on') start(); else stop(); return; }
    if (k === 'motion' || k === 'speed' || k === 'vp') restart();
  });
  const setLoopBtn = (on) => ctrl.querySelectorAll('button[data-k="loop"]').forEach((x) => x.setAttribute('aria-pressed', String((x.dataset.v === 'on') === on)));

  /* ---------------------------------------------------------------- timeline + loop runner */
  let timers = [], running = false, t0 = 0, raf = 0;
  const tl = document.createElement('section'); tl.className = 'pf-card';
  if (P.steps.length) {
    tl.innerHTML = `<h2>Demo loop (${(P.period / 1000).toFixed(1)} s, times in ms at x1)</h2><div class="pf-loopbar"><i></i></div><ol class="pf-steps">` +
      P.steps.map(([t, label]) => `<li><b>${t}</b><span>${label}</span></li>`).join('') + '</ol>';
    panel.appendChild(tl);
  }
  const items = [...tl.querySelectorAll('li')]; const bar = tl.querySelector('.pf-loopbar i');
  function clear() { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); }
  function cycle() {
    clear(); items.forEach((li) => li.classList.remove('on'));
    try { P.reset && P.reset(); } catch (e) { console.error(e); }
    t0 = performance.now();
    P.steps.forEach(([t, , fn], i) => timers.push(setTimeout(() => {
      items.forEach((li) => li.classList.remove('on')); items[i] && items[i].classList.add('on');
      try { fn && fn(); } catch (e) { console.error(e); }
    }, DS.ms(t))));
    timers.push(setTimeout(cycle, DS.ms(P.period)));
    const tick = () => { if (!running) return; bar.style.width = Math.min(100, ((performance.now() - t0) / DS.ms(P.period)) * 100) + '%'; raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  }
  function start() { if (!P.steps.length) return; running = true; setLoopBtn(true); paused && paused.classList.remove('on'); cycle(); }
  function stop(byUser) { running = false; clear(); setLoopBtn(false); if (byUser && paused) paused.classList.add('on'); }
  function restart() { if (running) cycle(); else { try { P.reset && P.reset(); } catch (e) { console.error(e); } } setTimeout(measure, DS.ms(600)); }
  // a real touch inside the phone hands control to the person
  screen.addEventListener('pointerdown', (e) => { if (e.isTrusted && running) stop(true); }, true);
  screen.addEventListener('keydown', (e) => { if (e.isTrusted && running) stop(true); }, true);
  DS.loop = { start, stop, restart, get running() { return running; } };

  /* ---------------------------------------------------------------- cue log */
  const lg = document.createElement('section'); lg.className = 'pf-card';
  lg.innerHTML = '<h2>Cues fired (sound and haptic)</h2><ul class="pf-log" aria-live="off"></ul>' +
    `<p>This browser ${DS.canVibrate() ? 'supports navigator.vibrate (as Android Chrome does), so the patterns are sent too.' : 'has no Web Vibration (iPhone Safari, desktop): the visual stand-ins and sounds play instead.'} The iPhone stand-ins always play.</p>`;
  panel.appendChild(lg);
  const logUl = lg.querySelector('ul');
  DS.log = (kind, text) => { const li = document.createElement('li'); li.innerHTML = `<b>${kind}</b> ${text}`; logUl.prepend(li); while (logUl.children.length > 7) logUl.lastChild.remove(); };

  /* ---------------------------------------------------------------- live measures */
  const ms = document.createElement('section'); ms.className = 'pf-card';
  ms.innerHTML = '<h2>Measured on this screen now</h2><div class="pf-measure"></div><p><button type="button" class="pf-btn" data-remeasure>Measure again</button></p>';
  if (!P.noMeasure) panel.appendChild(ms);
  ms.querySelector('[data-remeasure]').addEventListener('click', measure);
  function visible(el) {
    for (let e = el; e && e !== screen; e = e.parentElement) {
      const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05 || e.hidden) return false;
    }
    return true;
  }
  function measure() {
    const S = screen.getBoundingClientRect(); const area = S.width * S.height;
    let words = 0, cover = 0, minFont = 99; const w = document.createTreeWalker(screen, NodeFilter.SHOW_TEXT);
    const fx = screen.querySelector(':scope > .ds-fx');
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const t = n.textContent.trim(); if (!t) continue; const el = n.parentElement; if (!el || fx.contains(el) || el.closest('.ds-sr,[aria-hidden="true"] .ds-odo-col')) continue;
      if (el.closest('.ds-odo-col')) continue;
      if (!visible(el)) continue;
      const r = document.createRange(); r.selectNodeContents(n); let any = false;
      for (const b of r.getClientRects()) {
        const x1 = Math.max(b.left, S.left), y1 = Math.max(b.top, S.top), x2 = Math.min(b.right, S.right), y2 = Math.min(b.bottom, S.bottom);
        if (x2 > x1 && y2 > y1) { cover += (x2 - x1) * (y2 - y1); any = true; }
      }
      if (!any) continue;
      words += t.split(/\s+/).filter((x) => /[A-Za-z0-9]/.test(x)).length;
      const fs = parseFloat(getComputedStyle(el).fontSize); if (fs < minFont) { minFont = fs; DS._minEl = el; }
    }
    let small = 0, total = 0; const smallList = [];
    screen.querySelectorAll('button, a[href], [role="button"], input, [tabindex="0"]').forEach((el) => {
      if (!visible(el)) return; const b = el.getBoundingClientRect(); if (b.width < 1 || b.bottom < S.top || b.top > S.bottom || b.right < S.left || b.left > S.right) return;
      if (el.closest('[inert]')) return; total++;
      const hit = +(el.dataset.hit || 0); if (Math.max(b.width, hit) < 43.5 || Math.max(b.height, hit) < 43.5) { small++; smallList.push((el.getAttribute('aria-label') || el.textContent).trim().slice(0, 24)); }
    });
    const scene = screen.querySelector('[data-scene]:not([hidden])'); let sceneShare = null;
    if (scene && visible(scene)) { const b = scene.getBoundingClientRect(); sceneShare = (Math.min(b.bottom, S.bottom) - Math.max(b.top, S.top)) / S.height; }
    const hud = screen.querySelector('.ds-hud'); const hudH = hud && visible(hud) ? hud.getBoundingClientRect().height : null;
    const rows = [
      ['Words on screen', words, words <= (P.wordBudget || 999)],
      ['Text cover', (cover / area * 100).toFixed(1) + '%', true],
      ['Smallest text', (minFont === 99 ? '-' : minFont.toFixed(1) + ' px'), minFont >= 12],
      ['Targets under 44 px', `${small} of ${total}`, small === 0],
    ];
    if (hudH !== null) rows.push(['Top HUD height', hudH.toFixed(0) + ' px', hudH <= 56]);
    if (sceneShare !== null) rows.push(['Scene share (M-a)', (sceneShare * 100).toFixed(0) + '%', sceneShare >= 0.65]);
    ms.querySelector('.pf-measure').innerHTML = rows.map(([k, v, ok]) => `<span>${k}</span><b class="${ok ? 'pass' : 'fail'}">${v}</b>`).join('') +
      (smallList.length ? `<span style="grid-column:1/-1;color:#a8300f">Small: ${smallList.join(', ')}</span>` : '');
    DS.lastMeasure = { words, cover: cover / area, minFont, small, total, sceneShare, hudH, smallList };
    return DS.lastMeasure;
  }
  DS.measure = measure;

  window.addEventListener('load', () => {
    if (P.init) try { P.init(); } catch (e) { console.error(e); }
    const auto = new URLSearchParams(location.search).get('loop') !== 'off';
    if (P.steps.length && auto) start(); else { try { P.reset && P.reset(); } catch (e) { console.error(e); } setLoopBtn(false); }
    setTimeout(measure, 900);
  });
})();
