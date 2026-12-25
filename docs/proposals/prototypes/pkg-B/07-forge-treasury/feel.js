/*
 * Dungeon Architect: Package D feel library (draft v1). Pairs with system.css. No dependencies, no build step.
 * In the game this becomes src/v04/ui/motion/feel.ts (D2 §7): press(), haptic(), sound(), Odometer, chits(), floatText(),
 * and the one overlay queue. Everything reads the motion mode (Full / Reduced) and the prototype slow factor (K).
 */
(function () {
  'use strict';
  const DS = (window.DS = window.DS || {});
  const root = document.documentElement;

  /* ---------------------------------------------------------------- modes */
  DS.K = () => (root.dataset.speed === 'slow' ? 4 : 1);
  DS.ms = (n) => n * DS.K();
  DS.reduced = () => root.dataset.motion === 'reduced';
  if (!root.dataset.motion) root.dataset.motion = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduced' : 'full';
  DS.wait = (n) => new Promise((r) => setTimeout(r, DS.ms(n)));

  /* ---------------------------------------------------------------- icons (inline SVG; no emoji, no icon font) */
  const ICONS = {
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    arrow: '<path d="M5 12h13M13 6l6 6-6 6"/>',
    star: '<path d="M12 3.5l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.8l6-.7z"/>',
    sound: '<path d="M5 9.5h3.5L13 5.5v13l-4.5-4H5z"/><path d="M16.5 9a4.5 4.5 0 0 1 0 6"/>',
    door: '<path d="M6 20V5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v15M4 20h16"/><circle cx="14.5" cy="12.5" r="1"/>',
  };
  DS.icon = (name, cls = '') => `<svg class="ds-i ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
  DS.hydrateIcons = (scope = document) => scope.querySelectorAll('[data-icon]').forEach((el) => { el.innerHTML = DS.icon(el.dataset.icon) + el.innerHTML; el.removeAttribute('data-icon'); });

  /* ---------------------------------------------------------------- sound: procedural paper cues, grouped in families (D2 §7.6) */
  let ac = null;
  DS.soundOn = () => root.dataset.sound !== 'off';
  function ctx() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function env(g, t, a, d, peak) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function tone(freq, dur, type = 'sine', peak = 0.16, when = 0, slideTo) {
    const c = ctx(); if (!c) return; const t = c.currentTime + when;
    const o = c.createOscillator(); const g = c.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    env(g, t, 0.004, dur, peak); o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, freq = 2000, q = 1, peak = 0.2, when = 0, type = 'bandpass', sweepTo) {
    const c = ctx(); if (!c) return; const t = c.currentTime + when;
    const len = Math.max(1, Math.floor(c.sampleRate * dur)); const b = c.createBuffer(1, len, c.sampleRate); const d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    const g = c.createGain(); env(g, t, 0.003, dur, peak); s.connect(f).connect(g).connect(c.destination); s.start(t); s.stop(t + dur + 0.05);
  }
  const last = {};
  const CUES = {
    tap: () => noise(0.035, 3200, 1.4, 0.14),                                   // UI press: soft paper click
    tick: (p = 0) => tone(1320 * Math.pow(2, p / 12), 0.07, 'triangle', 0.12),  // coin_tick, rising pitch per chit
    shower: () => { for (let i = 0; i < 8; i++) tone(1400 + Math.random() * 900, 0.06, 'triangle', 0.06, i * 0.035); },
    stamp: () => { tone(110, 0.12, 'sine', 0.35, 0, 60); noise(0.08, 900, 0.8, 0.25); },
    thunk: () => { tone(95, 0.16, 'sine', 0.42, 0, 55); noise(0.05, 1500, 1, 0.2); },  // dice_land
    rattle: () => { for (let i = 0; i < 4; i++) noise(0.025, 2600 + Math.random() * 1200, 2, 0.08, i * 0.06); },
    hop: (p = 0) => tone(240 * Math.pow(2, p / 12), 0.07, 'triangle', 0.18, 0, 150 * Math.pow(2, p / 12)), // board hop "thup"
    whoosh: () => noise(0.4, 400, 0.7, 0.12, 0, 'bandpass', 2400),
    flip: () => noise(0.05, 4200, 1, 0.12, 0, 'highpass'),
    foil: () => { [0, 4, 7, 12].forEach((s, i) => tone(1046 * Math.pow(2, s / 12), 0.22, 'sine', 0.06, i * 0.05)); },
    claim: () => { [0, 7].forEach((s, i) => tone(660 * Math.pow(2, s / 12), 0.14, 'triangle', 0.13, i * 0.08)); },
    burst: () => { noise(0.3, 1800, 0.5, 0.18); [0, 4, 7, 12].forEach((s, i) => tone(523 * Math.pow(2, s / 12), 0.3, 'triangle', 0.09, 0.04 + i * 0.06)); },
    fanfare: () => { [0, 4, 7, 12, 16].forEach((s, i) => tone(392 * Math.pow(2, s / 12), 0.42, 'triangle', 0.1, i * 0.11)); tone(98, 0.6, 'sine', 0.3, 0.55); },
    nope: () => { tone(150, 0.07, 'square', 0.06); tone(120, 0.09, 'square', 0.06, 0.09); },
    seal: () => { noise(0.12, 700, 0.6, 0.25); tone(180, 0.1, 'sine', 0.2, 0.02, 90); },
    page: () => noise(0.18, 1800, 0.6, 0.1, 0, 'bandpass', 900),
    rise: () => tone(300, 0.5, 'sine', 0.06, 0, 900),
  };
  DS.sound = (name, arg) => {
    if (!DS.soundOn() || !CUES[name]) return;
    const now = performance.now(); if (name !== 'tick' && name !== 'hop' && last[name] && now - last[name] < 40) return; // same-cue gap
    last[name] = now; try { CUES[name](arg); } catch (e) { /* audio is best effort */ }
    DS.log && DS.log('sound', name + (arg !== undefined ? ' ' + arg : ''));
  };

  /* ---------------------------------------------------------------- haptics (D2 §7.6) and the iPhone stand-ins */
  const HAPTICS = {
    tick: { pattern: 6, look: 'tick', ios: 'flash' },
    light: { pattern: 10, look: 'light', ios: 'thump' },
    medium: { pattern: 18, look: 'medium', ios: 'thump + 2 px screen jolt' },
    heavy: { pattern: 30, look: 'heavy', ios: '4 px screen jolt + ring' },
    success: { pattern: [12, 40, 24], look: 'success', ios: 'gold ring burst' },
    fanfare: { pattern: [20, 60, 30, 60, 40], look: 'fanfare', ios: 'two ring bursts + jolt' },
    nope: { pattern: 0, look: 'nope', ios: 'wobble' },
  };
  DS.HAPTICS = HAPTICS;
  DS.canVibrate = () => typeof navigator.vibrate === 'function';
  let lastGesture = -1e9; // the 1 s gesture window: only the player's own taps buzz (D2 §2)
  document.addEventListener('pointerdown', (e) => { if (e.isTrusted) lastGesture = performance.now(); }, true);
  function restart(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), DS.ms(500)); }
  function ring(el, color) {
    const fx = DS.fxLayer(el); if (!fx || !el) return; const r = DS.rel(el, fx);
    const d = document.createElement('i'); d.className = 'ds-hx-ring'; d.style.left = r.cx + 'px'; d.style.top = r.cy + 'px'; if (color) d.style.borderColor = color;
    fx.appendChild(d); setTimeout(() => d.remove(), DS.ms(600));
  }
  /** One haptic per gesture, on commit. `el` is where the iPhone stand-in shows. */
  DS.haptic = (name, el) => {
    const h = HAPTICS[name]; if (!h) return;
    if (DS.canVibrate() && h.pattern && performance.now() - lastGesture < 1000) { try { navigator.vibrate(h.pattern); } catch (e) { /* gesture window */ } }
    const screen = el && el.closest ? el.closest('[data-screen]') : null;
    switch (h.look) {
      case 'tick': restart(el, 'ds-hx-tick'); break;
      case 'light': restart(el, 'ds-hx-light'); break;
      case 'medium': restart(el, 'ds-hx-light'); restart(screen, 'ds-hx-jolt-2'); break;
      case 'heavy': restart(screen, 'ds-hx-jolt-4'); ring(el, 'var(--role-action)'); break;
      case 'success': ring(el); break;
      case 'fanfare': ring(el); setTimeout(() => ring(el), DS.ms(160)); restart(screen, 'ds-hx-jolt-2'); break;
      case 'nope': restart(el, 'ds-hx-nope'); break;
    }
    DS.log && DS.log('haptic', `${name} · Android vibrate(${JSON.stringify(h.pattern)}) · iPhone: ${h.ios}`);
  };

  /* ---------------------------------------------------------------- press: paint on pointerdown, commit on release */
  let pressed = null;
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.ds-press'); if (!el) return;
    pressed = el; el.classList.add('is-pressed');
    ctx(); // unlock audio on the first gesture
  }, { capture: true, passive: true });
  const release = (cancel) => (e) => {
    if (!pressed) return; const el = pressed; pressed = null; el.classList.remove('is-pressed');
    if (cancel || (e.type === 'pointerup' && !el.contains(document.elementFromPoint(e.clientX, e.clientY)))) return;
  };
  document.addEventListener('pointerup', release(false), true);
  document.addEventListener('pointercancel', release(true), true);
  /** Programmatic tap for the demo loops: a visible finger dot, the press, then click(). */
  DS.tap = async (el, { hold = 120 } = {}) => {
    if (!el) return; const fx = DS.fxLayer(el); let dot;
    if (fx) { const r = DS.rel(el, fx); dot = document.createElement('i'); dot.className = 'pf-finger'; dot.style.left = r.cx + 'px'; dot.style.top = r.cy + 'px'; fx.appendChild(dot); }
    el.classList.add('is-pressed'); await DS.wait(hold); el.classList.remove('is-pressed');
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    if (dot) { dot.classList.add('is-up'); setTimeout(() => dot.remove(), DS.ms(300)); }
  };
  /** The "nope" on a blocked action: wobble, thud, flash the reason. */
  DS.nope = (el, reasonEl) => { DS.sound('nope'); DS.haptic('nope', el); if (reasonEl) restart(reasonEl, 'is-flash'); };

  /* ---------------------------------------------------------------- geometry helpers */
  DS.fxLayer = (el) => { const s = el && el.closest ? el.closest('[data-screen]') : document.querySelector('[data-screen]'); return s ? s.querySelector(':scope > .ds-fx') : null; };
  DS.rel = (el, host) => { const a = el.getBoundingClientRect(); const b = host.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height, cx: a.left - b.left + a.width / 2, cy: a.top - b.top + a.height / 2 }; };

  /* ---------------------------------------------------------------- numbers */
  const UNITS = ['', 'K', 'M', 'B', 'T'];
  DS.abbr = (v) => {
    const neg = v < 0; v = Math.abs(v); let u = 0;
    if (v < 100000) return { text: (neg ? '-' : '') + Math.floor(v).toLocaleString('en-US'), unit: '', div: 1 }; // full digits below 100K so small rewards visibly roll (D2-22)
    while (v >= 1000 && u < UNITS.length - 1) { v /= 1000; u++; }
    const s = u === 0 ? Math.floor(v).toLocaleString('en-US') : (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)); // 3 significant digits
    return { text: (neg ? '-' : '') + s, unit: UNITS[u], div: Math.pow(1000, u) };
  };
  DS.fmt = (v) => { const a = DS.abbr(v); const t = a.unit && a.text.includes('.') ? a.text.replace(/\.?0+$/, '') : a.text; return t + a.unit; }; // labels drop trailing zeros

  /* ---------------------------------------------------------------- Odometer (D2 §7.5): rolls the visible digits */
  class Odometer {
    constructor(el, value) { this.el = el; this.value = value; this.el.classList.add('ds-odo'); this.render(value, true); }
    layout(text, unit) {
      // rebuild columns when the shape changes (digit count, decimal point, unit)
      const key = text.replace(/\d/g, '0') + '|' + unit;
      if (key === this.key) return; this.key = key;
      this.el.innerHTML = '';
      this.cols = [];
      for (const ch of text) {
        if (/\d/.test(ch)) {
          const c = document.createElement('span'); c.className = 'ds-odo-col'; c.innerHTML = '<span>' + '01234567890'.split('').map((d) => `<i>${d}</i>`).join('') + '</span>';
          this.el.appendChild(c); this.cols.push(c.firstChild);
        } else { const s = document.createElement('span'); s.className = 'ds-odo-sep'; s.textContent = ch; this.el.appendChild(s); }
      }
      const u = document.createElement('span'); u.className = 'ds-odo-unit'; u.textContent = unit; this.el.appendChild(u); this.unitEl = u;
    }
    render(v, snap) {
      const a = DS.abbr(v); const unitBefore = this.unit; this.layout(a.text, a.unit);
      if (unitBefore !== undefined && unitBefore !== a.unit && !DS.reduced()) { this.unitEl.classList.remove('is-flip'); void this.unitEl.offsetWidth; this.unitEl.classList.add('is-flip'); }
      this.unit = a.unit;
      // continuous value in the last visible digit's units, then carry upward (a real odometer)
      const decimals = (a.text.split('.')[1] || '').length; const scaled = (Math.abs(v) / a.div) * Math.pow(10, decimals);
      let lower = scaled % 10; const n = this.cols.length;
      for (let i = n - 1, place = 0; i >= 0; i--, place++) {
        let pos;
        if (place === 0) pos = snap ? Math.floor(lower) : lower;
        else { const digit = Math.floor(scaled / Math.pow(10, place)) % 10; pos = digit + (snap ? 0 : Math.max(0, lower - 9)); lower = pos; }
        this.cols[i].style.transform = `translateY(${-pos * 100 / 11}%)`;
      }
      this.el.setAttribute('aria-label', DS.fmt(v));
    }
    /** to(value): duration 400 + 160·log10|Δ| ms, cap 1200; decreases tick down in 250 ms. */
    to(target, { onDone, duration } = {}) {
      const from = this.value; const delta = target - from; this.value = target; cancelAnimationFrame(this.raf);
      if (!delta) { onDone && onDone(); return 0; }
      const dur = duration || (delta < 0 ? 250 : Math.min(1200, 400 + 160 * Math.log10(Math.abs(delta))));
      if (DS.reduced()) { this.render(target, true); this.el.classList.remove('is-hl'); void this.el.offsetWidth; this.el.classList.add('is-hl'); onDone && onDone(); return 0; }
      const t0 = performance.now(); const D = DS.ms(dur);
      const step = (t) => {
        const p = Math.min(1, (t - t0) / D); const e = 1 - Math.pow(1 - p, 3);
        this.render(from + delta * e, p >= 1);
        if (p < 1) this.raf = requestAnimationFrame(step); else onDone && onDone();
      };
      this.raf = requestAnimationFrame(step); return dur;
    }
    set(v) { cancelAnimationFrame(this.raf); this.value = v; this.key = null; this.unit = undefined; this.render(v, true); }
  }
  DS.Odometer = Odometer;
  const odoCss = document.createElement('style');
  odoCss.textContent = `.ds-odo{display:inline-flex;align-items:baseline;height:1.15em;line-height:1.15em;overflow:hidden;vertical-align:bottom}
.ds-odo-col{display:inline-block;flex:none;height:1.15em;overflow:hidden;width:.58em;text-align:center}.ds-odo-sep{flex:none}
.ds-odo-col>span{display:block;will-change:transform}.ds-odo-col i{display:block;height:1.15em;font-style:normal}
.ds-odo-unit{display:inline-block;flex:none;transform-origin:50% 50%;margin-left:1px}.ds-odo-unit.is-flip{animation:ds-unit-flip calc(180ms*var(--k)) var(--e-out)}
.ds-odo.is-hl{animation:ds-glow calc(300ms*var(--k)) linear}
@keyframes ds-unit-flip{from{transform:rotateX(90deg)}to{transform:none}}
.pf-finger{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:rgb(255 255 255/.55);box-shadow:0 0 0 2px rgb(35 48 75/.45);z-index:99;transition:opacity calc(250ms*var(--k)),transform calc(250ms*var(--k))}
.pf-finger.is-up{opacity:0;transform:scale(1.4)}`;
  document.head.appendChild(odoCss);

  /* ---------------------------------------------------------------- floats and chits (source -> travel -> landing -> settle) */
  DS.floatText = (anchor, text, { cls = '', dx = 0, dy = 0, rise = 28, hold = 300 } = {}) => {
    const fx = DS.fxLayer(anchor); if (!fx) return; const r = DS.rel(anchor, fx);
    const f = document.createElement('div'); f.className = 'ds-float ' + cls; f.textContent = text; f.style.left = r.cx + dx + 'px'; f.style.top = r.cy + dy + 'px'; fx.appendChild(f);
    const total = DS.ms(700 + hold);
    if (DS.reduced()) f.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: total, fill: 'forwards' });
    else f.animate([{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-80%) scale(1.08)', opacity: 1, offset: 0.2 },
      { transform: `translate(-50%,calc(-50% - ${rise}px)) scale(1)`, opacity: 1, offset: 0.7 }, { transform: `translate(-50%,calc(-50% - ${rise + 8}px))`, opacity: 0 }],
    { duration: total, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
    setTimeout(() => f.remove(), total + 50); return f;
  };
  /** chits(from, to, n): 450 ms quadratic arcs, 30 ms apart, ±40 px control point. Resolves when the last lands. */
  DS.chits = (from, to, n, { img = '../shared/ui/ui-gold.webp', onLand, dur = 450, gap = 30, size = 26 } = {}) => new Promise((resolve) => {
    const fx = DS.fxLayer(from); if (!fx || DS.reduced()) { onLand && onLand(0, true); return resolve(); }
    const a = DS.rel(from, fx); const b = DS.rel(to, fx); let landed = 0;
    for (let i = 0; i < n; i++) {
      const c = document.createElement('div'); c.className = 'ds-chit'; c.style.width = c.style.height = size + 'px'; c.style.margin = `-${size / 2}px 0 0 -${size / 2}px`;
      c.innerHTML = `<img src="${img}" alt="">`; fx.appendChild(c);
      const sx = a.cx + (Math.random() - 0.5) * Math.min(40, a.w * 0.6); const sy = a.cy + (Math.random() - 0.5) * Math.min(20, a.h * 0.6);
      const cx = (sx + b.cx) / 2 + (Math.random() - 0.5) * 80; const cy = Math.min(sy, b.cy) - 60 - Math.random() * 60;
      const frames = []; for (let k = 0; k <= 12; k++) { const t = k / 12; const x = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * cx + t * t * b.cx; const y = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * cy + t * t * b.cy;
        frames.push({ transform: `translate(${x}px,${y}px) scale(${1 + 0.25 * Math.sin(Math.PI * t) - 0.35 * t * t})`, opacity: t > 0.96 ? 0 : 1 }); }
      const anim = c.animate(frames, { duration: DS.ms(dur), delay: DS.ms(i * gap), easing: 'cubic-bezier(.45,0,.75,1)', fill: 'both' });
      anim.onfinish = () => { c.remove(); landed++; onLand && onLand(landed - 1, landed === n); if (landed === n) resolve(); };
    }
  });
  DS.chitCount = (n, base) => Math.max(3, Math.min(12, Math.round(3 + 3 * Math.log10(Math.max(1, n / base)))));
  DS.bump = (el, big) => restart(el, big ? 'is-bump-big' : 'is-bump');

  /* ---------------------------------------------------------------- the one overlay queue (D1 rule 2, D2 §7.9 rule 2) */
  // Never two overlays at once. Higher tiers jump the queue; repeats of the same key collapse into a count.
  const TIER = { toast: 0, sheet: 1, popover: 1, popup: 2, S: 0, M: 2, B: 3, H: 4, takeover: 3 };
  const Q = (DS.queue = { current: null, waiting: [], listeners: [] });
  Q.emit = () => Q.listeners.forEach((f) => f(Q));
  Q.push = (item) => { // item: { key, kind, label, open(done), close(), tier }
    item.tier = item.tier ?? TIER[item.kind] ?? 1; item.count = 1;
    const same = Q.waiting.find((w) => w.key && w.key === item.key);
    if (same) { same.count++; same.onCount && same.onCount(same.count); Q.emit(); return; }
    if (!Q.current) { Q.show(item); return; }
    Q.waiting.push(item); Q.waiting.sort((a, b) => b.tier - a.tier); Q.emit();
  };
  /** Several things arrive in the same frame (a cold start): sort them first, then show the top one. */
  Q.pushAll = (items) => { items.forEach((it) => { it.tier = it.tier ?? TIER[it.kind] ?? 1; it.count = 1; const same = Q.waiting.find((w) => w.key && w.key === it.key);
    if (same) { same.count++; same.onCount && same.onCount(same.count); } else Q.waiting.push(it); });
    Q.waiting.sort((a, b) => b.tier - a.tier); if (!Q.current) Q.show(Q.waiting.shift()); else Q.emit(); };
  Q.show = (item) => { Q.current = item; Q.emit(); item.open(() => Q.done(item)); };
  Q.done = (item) => { if (Q.current !== item) return; Q.current = null; Q.emit(); setTimeout(() => { const n = Q.waiting.shift(); if (n) Q.show(n); else Q.emit(); }, DS.ms(160)); };
  Q.clear = () => { Q.waiting = []; if (Q.current && Q.current.close) Q.current.close(true); Q.current = null; Q.emit(); };

  /* ---------------------------------------------------------------- overlay primitives */
  DS.openSheet = (sheet, scrim, { onClose } = {}) => {
    scrim.hidden = false; sheet.hidden = false; void sheet.offsetWidth; scrim.classList.add('is-open'); sheet.classList.add('is-open');
    DS.sound('page'); const prev = document.activeElement; const title = sheet.querySelector('h1,h2,[data-focus]');
    setTimeout(() => title && title.focus({ preventScroll: true }), DS.ms(60));
    const close = () => { sheet.classList.remove('is-open'); scrim.classList.remove('is-open'); setTimeout(() => { sheet.hidden = true; scrim.hidden = true; }, DS.ms(220));
      prev && prev.focus && prev.focus({ preventScroll: true }); onClose && onClose(); sheet._close = null; };
    sheet._close = close; return close;
  };
  /** drag-down dismiss with velocity */
  DS.dragToClose = (sheet) => {
    const handle = sheet.querySelector('.ds-handle'); if (!handle) return; let y0 = 0, dy = 0, t0 = 0;
    handle.addEventListener('pointerdown', (e) => { y0 = e.clientY; t0 = performance.now(); dy = 0; handle.setPointerCapture(e.pointerId); sheet.classList.add('is-dragging'); });
    handle.addEventListener('pointermove', (e) => { if (!sheet.classList.contains('is-dragging')) return; dy = Math.max(0, e.clientY - y0); sheet.style.transform = `translateY(${dy}px)`; });
    const end = () => { if (!sheet.classList.contains('is-dragging')) return; sheet.classList.remove('is-dragging'); sheet.style.transform = '';
      const v = dy / Math.max(1, performance.now() - t0); if (dy > 120 || v > 0.6) sheet._close && sheet._close(); };
    handle.addEventListener('pointerup', end); handle.addEventListener('pointercancel', end);
    handle.addEventListener('click', () => { if (dy < 4) sheet._close && sheet._close(); });
  };
  /** segmented control: slide the pill to the pressed option */
  DS.segment = (seg, onChange) => {
    const btns = [...seg.querySelectorAll('button')]; let pill = seg.querySelector('.ds-seg-pill');
    if (!pill) { pill = document.createElement('i'); pill.className = 'ds-seg-pill'; seg.prepend(pill); }
    const place = () => { const on = btns.findIndex((b) => b.getAttribute('aria-pressed') === 'true'); const w = (seg.clientWidth - 4) / btns.length; pill.style.width = w + 'px'; pill.style.transform = `translateX(${on * w}px)`; };
    btns.forEach((b, i) => b.addEventListener('click', () => { btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); place(); DS.sound('tap'); DS.haptic('tick', b); onChange && onChange(i, b); }));
    requestAnimationFrame(place); new ResizeObserver(place).observe(seg); return place;
  };

  document.addEventListener('DOMContentLoaded', () => DS.hydrateIcons());
})();
