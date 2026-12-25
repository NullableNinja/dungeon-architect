(function () {
  'use strict';
  const DS = window.DS; const $ = (s, r = document) => r.querySelector(s);
  const app = $('#app'); const stage = $('#stage'); const skip = $('#skip'); const label = $('#tier-label');
  const shell = DS.mountShell(app, { tab: 'dungeons', defend: 'resume', gold: 45000, souls: 122, gems: 18 });
  const gold = shell.coinEl('gold'); const gems = shell.coinEl('gems');
  let timers = []; const at = (ms, fn) => timers.push(setTimeout(fn, DS.ms(ms)));
  const A = (el, kf, ms, o = {}) => (DS.reduced() && !o.always ? el.animate([kf[kf.length - 1]], { duration: 1, fill: 'forwards' }) : el.animate(kf, Object.assign({ duration: DS.ms(ms), fill: 'forwards', easing: 'cubic-bezier(.2,.8,.2,1)' }, o, { delay: DS.ms(o.delay || 0) })));
  const POP = 'cubic-bezier(.34,1.56,.64,1)';
  const fadeIn = (el, ms = 150, delay = 0) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DS.ms(ms), delay: DS.ms(delay), fill: 'forwards' });
  function clear() { timers.forEach(clearTimeout); timers = []; stage.innerHTML = ''; skip.hidden = true; label.textContent = ''; }
  function countUp(el, to, ms, delay = 0, fmt = (v) => '+' + DS.fmt(v)) {
    if (DS.reduced()) { at(delay, () => (el.textContent = fmt(to))); return; }
    at(delay, () => { const t0 = performance.now(); const D = DS.ms(ms); const step = (t) => { const p = Math.min(1, (t - t0) / D); el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); });
  }
  function confetti(x, y, n) {
    if (DS.reduced()) return; const C = ['#cc3a17', '#eaaa25', '#23968b', '#7b4799', '#fffaf0', '#5fb8e8'];
    for (let i = 0; i < n; i++) {
      const c = document.createElement('i'); c.className = 'rl-confetti'; c.style.background = C[i % C.length]; stage.appendChild(c);
      const a = Math.random() * Math.PI * 2; const r = 120 + Math.random() * 220; const dx = Math.cos(a) * r; const dy = Math.sin(a) * r * 0.7 - 80;
      c.animate([{ transform: `translate(${x}px,${y}px) rotate(0)`, opacity: 1 }, { transform: `translate(${x + dx}px,${y + dy}px) rotate(${360 + Math.random() * 360}deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${x + dx * 1.1}px,${y + dy + 260}px) rotate(${720}deg)`, opacity: 0 }], { duration: DS.ms(1400 + Math.random() * 600), easing: 'cubic-bezier(.2,.8,.4,1)', fill: 'forwards' });
    }
  }
  const el = (html) => { const d = document.createElement('div'); d.innerHTML = html.trim(); const n = d.firstChild; stage.appendChild(n); return n; };
  const center = (n) => { const r = DS.rel(n, app); return [r.cx, r.cy]; };

  /* ---------------------------------------------------------------- S: small (700 ms, never blocks) */
  function S() {
    label.textContent = 'S · small · 700 ms';
    const tile = $('#src-tile'); DS.sound('tick', 2);
    tile.animate([{ transform: 'scale(1)' }, { transform: 'scale(.92)' }, { transform: 'scale(1)' }], { duration: DS.ms(200) });
    DS.floatText(tile, '+27', { rise: 28, hold: 300 });
    DS.chits(tile, gold, 4, { onLand: (i, last) => { DS.sound('tick', i + 2); DS.bump(gold, last); if (i === 0) shell.odo.gold.to(shell.odo.gold.value + 27); } });
  }
  /* ---------------------------------------------------------------- M: medium (1,200 ms; tap to skip; never blocks under Auto-continue) */
  function M() {
    label.textContent = 'M · medium · 1,200 ms';
    const card = el(`<div class="rl-card" role="status"><img class="ds-art" src="../shared/ui/stamp-approved.webp" alt="" style="width:150px;height:60px;margin:0 auto"><h3 class="ds-h1">Raid repelled</h3>
      <div class="rl-count"><img class="ds-art" src="../shared/ui/ui-gold.webp" alt=""><span>+0</span></div><div class="rl-cont">TAP TO CONTINUE</div><span class="rl-sweep"></span></div>`);
    if (DS.reduced()) fadeIn(card); else A(card, [{ transform: 'scale(.7)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 300, { easing: POP, always: false });
    DS.sound('claim'); DS.haptic('medium', card);
    if (!DS.reduced()) A(card.querySelector('.rl-sweep'), [{ transform: 'translateX(-120%)' }, { transform: 'translateX(120%)' }], 500, { delay: 150 });
    countUp(card.querySelector('.rl-count span'), 12400, 700, 200);
    at(200, () => DS.chits(card.querySelector('.rl-count img'), gold, 10, { onLand: (i, last) => { DS.sound('tick', Math.min(i, 8)); DS.bump(gold, last); if (i === 0) shell.odo.gold.to(shell.odo.gold.value + 12400); } }));
    at(300, () => fadeIn(card.querySelector('.rl-cont')));
    at(1200, () => card.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-10px)' }], { duration: DS.ms(140), fill: 'forwards' }));
    at(1360, () => card.remove());
  }
  /* ---------------------------------------------------------------- B: big (2,200 ms; skippable from 500 ms) and the chest rarities */
  const CHEST = { common: { img: 'supply', ms: 800, items: 1 }, rare: { img: 'rare', ms: 2200, items: 3 }, legendary: { img: 'legendary', ms: 3600, items: 3 } };
  const ITEMS = [['../shared/gear/weapon_axe_02.webp', 'Rusty Axe', 'var(--r-rare)'], ['../shared/gear/trinket_stamp_03.webp', 'Big Stamp', 'var(--r-epic)'], ['../shared/gear/armor_crown_02.webp', 'Paper Crown', 'var(--r-rare)']];
  function B(kind = 'rare') {
    const c = CHEST[kind]; const short = kind === 'common'; const k = c.ms / 2200;
    label.textContent = short ? 'Common crate · M-short · 800 ms' : kind === 'legendary' ? 'Legendary crate · H · 3,600 ms' : 'B · big · 2,200 ms';
    const dim = el('<div class="rl-dim"></div>'); requestAnimationFrame(() => dim.classList.add('on'));
    const rays = el('<div class="rl-rays"></div>');
    const chest = el(`<div class="rl-chest"><img class="ds-art" src="../shared/ui/chest-${c.img}_closed.webp" alt="${kind} crate"></div>`);
    const items = el('<div class="rl-items"></div>');
    const gains = el('<div class="rl-gains"></div>');
    fadeIn(chest, 150);
    if (!short) { skip.hidden = true; at(500, () => (skip.hidden = false)); DS.sound('rise'); }
    const shakeAt = short ? [] : [200 * k, 440 * k];
    shakeAt.forEach((t, i) => at(t, () => { A(chest, [{ transform: 'rotate(0)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(0)' }], 120);
      chest.querySelector('img').style.filter = `drop-shadow(0 0 ${10 + i * 14}px rgb(255 200 90 / .9))`; DS.sound('rattle'); }));
    const burst = short ? 150 : 800 * k;
    at(burst, () => {
      chest.querySelector('img').src = `../shared/ui/chest-${c.img}_open.webp`; DS.sound(short ? 'claim' : 'burst'); DS.haptic(short ? 'medium' : kind === 'legendary' ? 'fanfare' : 'success', chest);
      if (!short) { if (DS.reduced()) fadeIn(rays); else A(rays, [{ opacity: 0, transform: 'scale(.6) rotate(0)' }, { opacity: 1, transform: 'scale(1) rotate(25deg)' }], 1400 * k); const [x, y] = center(chest); confetti(x, y, kind === 'legendary' ? 80 : 40); if (kind === 'legendary') DS.sound('fanfare'); }
      A(chest, [{ transform: 'scale(1.15)' }, { transform: 'scale(1)' }], 300, { easing: POP });
    });
    const nItems = c.items; for (let i = 0; i < nItems; i++) at(burst + (short ? 100 : 100 * k) + i * 150, () => {
      const [src, name, rc] = ITEMS[i]; const it = document.createElement('div'); it.className = 'rl-item'; it.style.setProperty('--rc', rc); it.innerHTML = `<img class="ds-art" src="${src}" alt=""><b>${name}</b>`; items.appendChild(it);
      DS.sound(i === nItems - 1 && !short ? 'foil' : 'flip'); if (DS.reduced()) fadeIn(it); else A(it, [{ opacity: 0, transform: 'translateY(-60px) scale(.5)' }, { opacity: 1, transform: 'none' }], 280, { easing: POP });
    });
    const g0 = short ? 400 : 1300 * k;
    const G = short ? [['../shared/ui/stat-bones.webp', 'Bones', 120]] : [['../shared/ui/stat-bones.webp', 'Bones', 840], ['../shared/ui/stat-gems.webp', 'Gems', 5]];
    G.forEach(([img, n, v], i) => at(g0 + i * 120, () => { const g = document.createElement('div'); g.className = 'rl-gain'; g.innerHTML = `<img class="ds-art" src="${img}" alt="">${n}<b>+0</b>`; gains.appendChild(g); fadeIn(g, 150); countUp(g.querySelector('b'), v, short ? 300 : 700 * k, 0, (x) => '+' + x); }));
    at(c.ms, () => { skip.hidden = true; [dim, rays, chest, items, gains].forEach((n) => n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: DS.ms(200), fill: 'forwards' })); });
    at(c.ms + 220, () => [dim, rays, chest, items, gains].forEach((n) => n.remove()));
  }
  /* ---------------------------------------------------------------- H: huge (3,600 ms; the Grand Opening, extended) */
  function H() {
    label.textContent = 'H · huge · 3,600 ms';
    const bg = el('<div class="rl-h"></div>'); fadeIn(bg, 200);
    const letter = el(`<div class="rl-letter"><img class="ds-art rl-seal" src="../shared/theme/seal_horn_ember.webp" alt=""><img class="ds-art rl-stamp" src="../shared/ui/stamp-cleared.webp" alt="Cleared">
      <span class="rl-sub">Grand Opening</span><span class="rl-name">Basement III</span><span class="rl-sub">a subsidiary of the Infernal Board</span><div class="rl-print"></div></div>`);
    const gains = el('<div class="rl-gains" style="bottom:24px"></div>');
    at(800, () => (skip.hidden = false));
    if (DS.reduced()) { fadeIn(letter, 150); } else A(letter, [{ transform: 'scale(.86) translateY(30px)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 400, { easing: 'cubic-bezier(.05,.7,.1,1)' });
    const seal = letter.querySelector('.rl-seal'); seal.style.opacity = 0;
    at(520, () => { seal.style.opacity = 1; A(seal, [{ transform: 'scale(2.2)', opacity: 0 }, { transform: 'scale(.92)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)' }], 300, { easing: 'cubic-bezier(.3,1.6,.6,1)' }); DS.sound('stamp'); DS.sound('fanfare'); DS.haptic('fanfare', seal); const [x, y] = center(seal); confetti(x, y, 80); });
    at(640, () => { const st = letter.querySelector('.rl-stamp'); st.style.opacity = 1; A(st, [{ transform: 'rotate(-8deg) scale(1.6)', opacity: 0 }, { transform: 'rotate(-8deg) scale(1)', opacity: 1 }], 200, { easing: POP }); DS.sound('stamp'); });
    at(760, () => { const n = letter.querySelector('.rl-name'); if (DS.reduced()) n.style.clipPath = 'none'; else A(n, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], 700, { easing: 'linear' }); DS.sound('page'); });
    at(1300, () => { const p = letter.querySelector('.rl-print'); if (DS.reduced()) p.style.transform = 'none'; else A(p, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 600, { easing: 'cubic-bezier(.05,.7,.1,1)' }); DS.sound('whoosh'); });
    const G = [['../shared/company/renewal_star.webp', 'Dungeon star', 1], ['../shared/ui/stat-gems.webp', 'Gems', 25], ['../shared/ui/stat-promotion.webp', 'Review progress', 1]];
    G.forEach(([img, n, v], i) => at(1900 + i * 260, () => { const g = document.createElement('div'); g.className = 'rl-gain'; g.innerHTML = `<img class="ds-art" src="${img}" alt="">${n}<b>+0</b>`; gains.appendChild(g); fadeIn(g, 150); countUp(g.querySelector('b'), v, 400, 0, (x) => '+' + x); DS.sound('tick', 4 + i * 2); }));
    at(3000, () => { DS.chits(gains.children[1] || gains, gems, 6, { img: '../shared/ui/stat-gems.webp', onLand: (i, last) => { DS.sound('tick', i + 5); DS.bump(gems, last); if (i === 0) shell.odo.gems.to(shell.odo.gems.value + 25); } }); });
    at(3600, () => { skip.hidden = true; [bg, letter, gains].forEach((n) => n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: DS.ms(220), fill: 'forwards' })); });
    at(3840, () => [bg, letter, gains].forEach((n) => n.remove()));
  }
  skip.addEventListener('click', () => { // skip jumps to the end state, never loses it
    timers.forEach(clearTimeout); timers = []; stage.querySelectorAll('*').forEach((n) => n.getAnimations().forEach((a) => a.finish()));
    DS.sound('tap'); skip.hidden = true; shell.odo.gold.set(shell.odo.gold.value); setTimeout(() => (stage.innerHTML = ''), DS.ms(600));
  });
  let only = 0;
  window.R = { S, M, B, H, reset() { clear(); clearInterval(only); shell.odo.gold.set(45000); shell.odo.gems.set(18); } };
  document.querySelectorAll('#only [data-t]').forEach((b) => b.addEventListener('click', () => {
    DS.loop.stop(); clear(); clearInterval(only); const t = b.dataset.t; const per = { S: 1600, M: 2200, B: 3200, H: 4800 }[t];
    const run = () => { clear(); window.R[t](); }; run(); only = setInterval(run, DS.ms(per));
  }));
  document.querySelectorAll('[data-chest]').forEach((b) => b.addEventListener('click', () => { DS.loop.stop(); clearInterval(only); clear(); B(b.dataset.chest); }));
})();
