/* 01 Branch Offices: the AdVenture-Capitalist-style idle layer (C2 §3). Prototype state, no game code. */
(function () {
  'use strict';
  const E = C.econ; const $ = C.$;
  // @assets ../shared/ui/stamp-approved.webp ../shared/company/renewal_star.webp
  // @assets ../shared/boards/basement.webp ../shared/boards/crypt.webp ../shared/boards/vault.webp ../shared/boards/sewer.webp ../shared/boards/foundry.webp ../shared/boards/tower.webp
  const THEMES = [
    ['basement', 'The Basement', 'Pip Ledgerworth'], ['crypt', 'The Crypt Annex', 'Mortimer Filewright'], ['vault', 'The Vault Level', 'Chesterfield Lid'],
    ['sewer', 'Sewer Services', 'Ooze McAllister'], ['foundry', 'Infernal Foundry', 'Clank Ironfingers'], ['tower', 'Anomalous Tower', 'Professor Bindery'],
  ];
  const theme = (n) => THEMES[(n - 1) % 6];
  const nameOf = (n) => theme(n)[1] + (n > 6 ? ' II' : '');
  // the 12 h company (C2 §3.3 band): levels chosen to show every state of a row
  const START = [[1, 150, 2], [2, 142, 2], [3, 136, 2], [4, 128, 2], [5, 98, 1], [6, 124, 2], [7, 118, 2]];
  const S = { gold: 0, branches: [], clock: 1, open: 'ceremony', payback: 1, bulk: null, lastWallet: 0 };
  let shell, walletOdo, rateOdo, raf = 0, last = 0;

  function reset() {
    C.closeSheet();
    S.gold = 640e3; S.busy = false;
    S.branches = START.map(([n, L, g], i) => ({ n, L, g, sup: true, phase: ((i * 0.37) % 1), tap: false }));
    S.payback = 1; $('#pb-v').textContent = 'in 1 h'; S.bulk.value = '1'; S.bulk.set('1');
    render(); paintWallet(true); paintRate(true);
  }

  /* ------------------------------------------------------------ derived */
  const rate = (b) => E.rate(b.n, b.L, b.g);
  const totalRate = () => S.branches.reduce((t, b) => t + (b.sup ? rate(b) : 0), 0);
  // what one tap of the buy button does under the current bulk mode
  function plan(b, mode = S.bulk.value) {
    if (!b.sup) return { kind: 'hire', cost: E.hire(b.n), what: 'Hire supervisor' };
    if (E.gradeOpen(b.L, b.g)) return { kind: 'grade', cost: E.gradeCost(b.n, b.L, b.g), what: 'Promote to ' + E.GRADES[b.g] };
    let k = 1;
    const gate = E.GRADE_AT[b.g] ?? 1e9; // levelling never passes a promotion that is waiting
    const cap = (x) => Math.max(1, Math.min(x, (b.g < 3 && b.L < gate) ? gate - b.L : x));
    if (mode === '10') k = 10;
    if (mode === 'next') k = E.nextTarget(b.L) - b.L;
    if (mode === 'max') k = Math.max(1, E.affordable(b.n, b.L, S.gold));
    if (mode === 'max') k = cap(k);
    const cost = E.priceN(b.n, b.L, k);
    const to = b.L + k;
    const jolt = [...E.SPEED_AT, ...E.TAKE_AT].filter((m) => m > b.L && m <= to).length;
    return { kind: 'level', k, to, cost, what: `+${k} Lv` + (jolt ? ' · ×' + Math.pow(2, jolt) : '') };
  }
  // best-value plan for Level all: chunks to the next target, promotions, hires; only what pays back inside the window
  function levelAllPlan() {
    const sim = S.branches.map((b) => Object.assign({}, b)); let gold = S.gold; const buys = []; const limitH = S.payback;
    for (let guard = 0; guard < 400; guard++) {
      let best = null;
      for (const b of sim) {
        let p, dr;
        if (!b.sup) { p = { kind: 'hire', cost: E.hire(b.n) }; dr = E.rate(b.n, b.L, b.g) * 0.75; }
        else if (E.gradeOpen(b.L, b.g)) { p = { kind: 'grade', cost: E.gradeCost(b.n, b.L, b.g) }; dr = E.rate(b.n, b.L, b.g); }
        else {
          // two candidates per branch: the chunk to the next target, and a step of at least +10% (C2 §3.1's "tap")
          const gate = b.g < 3 ? E.GRADE_AT[b.g] : 1e9; const toT = E.nextTarget(b.L) - b.L; const step = Math.min(toT, Math.max(1, Math.ceil(b.L / 10)), gate > b.L ? gate - b.L : 1e9);
          for (const k of [toT, step]) {
            const q = { kind: 'level', k, cost: E.priceN(b.n, b.L, k) }; const d = E.rate(b.n, b.L + k, b.g) - E.rate(b.n, b.L, b.g);
            const pay = q.cost / Math.max(1e-9, d);
            if (pay <= limitH && q.cost <= gold && (!best || pay < best.pay)) best = { b, p: q, pay };
          }
          continue;
        }
        const pay = p.cost / Math.max(1e-9, dr);
        if (pay <= limitH && p.cost <= gold && (!best || pay < best.pay)) best = { b, p, pay };
      }
      if (!best) break;
      gold -= best.p.cost; buys.push({ n: best.b.n, p: best.p });
      if (best.p.kind === 'hire') best.b.sup = true; else if (best.p.kind === 'grade') best.b.g++; else best.b.L += best.p.k;
    }
    const levels = buys.reduce((t, x) => t + (x.p.k || 0), 0); const cost = S.gold - gold;
    const dRate = sim.reduce((t, b) => t + (b.sup ? E.rate(b.n, b.L, b.g) : 0), 0) - totalRate();
    return { buys, levels, cost, dRate, promos: buys.filter((x) => x.p.kind === 'grade').length, hires: buys.filter((x) => x.p.kind === 'hire').length };
  }

  /* ------------------------------------------------------------ render */
  const rowsEl = $('#rows');
  function rowHtml(b) {
    const cyc = E.cycle(b.n, b.L); const solid = b.sup && cyc < 1.2;
    const per = rate(b) * cyc / 3600;
    const ALL = [25, 50, 100, 200, 300, 400, 500]; const lastI = ALL.filter((m) => b.L >= m).length - 1;
    const shown = ALL.slice(Math.max(0, lastI), Math.max(0, lastI) + 3);
    const ticks = shown.map((m) => `<i class="${b.L >= m ? 'on' : (m === ALL.find((x) => x > b.L) ? 'next' : '')}" aria-hidden="true">${m}</i>`).join('');
    const nx = E.nextTarget(b.L);
    const meta = !b.sup ? `<span class="c-sup is-none"><img class="ds-art" src="../shared/ui/emblem-interim_supervisor.webp" alt="">No supervisor</span><span>tap the bar to run a shift</span>`
      : `<span class="c-sup" title=""><img class="ds-art" src="../shared/ui/emblem-interim_supervisor.webp" alt="">${['Supervisor', 'Shift Lead', 'Branch Mgr', 'Regional'][b.g]}</span><span class="c-ms" aria-label="Targets: next at ${nx}">${ticks}</span>`;
    const bar = b.sup ? `<div class="c-tbar${solid ? ' is-solid' : ''}" role="img" aria-label="Shift ${C.t(cyc)}, pays ${C.fmt(per)} gold"><i></i><b>+${C.fmt(per)}</b><span>${solid ? C.fmt(rate(b) / 3600) + '/s' : C.t(cyc * (1 - b.phase))}</span></div>`
      : `<button type="button" class="c-tbar is-tap ds-press" data-hit="44" data-run="${b.n}" aria-label="Run one shift by hand: ${C.t(cyc)}, pays ${C.fmt(per)} gold"><i></i><b>${b.tap ? '+' + C.fmt(per) : 'Tap: run a shift · +' + C.fmt(per)}</b><span>${C.t(cyc * (1 - b.phase))}</span></button>`;
    return `<button type="button" class="c-br-art ds-press" data-detail="${b.n}" aria-label="${nameOf(b.n)}: details"><img src="../shared/boards/${theme(b.n)[0]}.webp" alt=""><span class="c-dd" aria-hidden="true">D${b.n}</span><span class="c-dn c-br-lv" aria-hidden="true">Lv ${b.L}</span></button>
      <div class="c-br-head"><span class="c-br-name">${nameOf(b.n)}</span></div>
      ${bar}
      <div class="c-br-meta">${meta}</div>
      <div class="c-br-buy"></div>`;
  }
  function buyHtml(b) {
    const p = plan(b); const short = p.cost > S.gold;
    const label = p.kind === 'hire' ? `Hire a supervisor for ${nameOf(b.n)}` : p.kind === 'grade' ? `${p.what} at ${nameOf(b.n)}` : `Level ${nameOf(b.n)} ${p.k} times to ${p.to}`;
    return `<button type="button" class="ds-btn ds-btn--buy c-buy ds-press${short ? ' is-short' : ''}" data-buy="${b.n}" aria-label="${label} for ${C.fmt(p.cost)} gold${short ? ', you have ' + C.fmt(S.gold) : ''}">
      <span class="c-buy-what">${p.kind === 'level' ? p.what : p.kind === 'grade' ? 'Promote' : 'Hire'}</span>${C.gold(p.cost)}</button>`;
  }
  function render() {
    rowsEl.innerHTML = S.branches.slice().sort((a, b) => b.n - a.n).map((b) =>
      `<div class="c-br${b.fresh ? ' is-new' : ''}" role="listitem" data-row="${b.n}" aria-label="Dungeon ${b.n}, ${nameOf(b.n)}, level ${b.L}, ${C.fmt(rate(b))} gold an hour">${rowHtml(b)}</div>`).join('');
    S.branches.forEach((b) => paintBuy(b));
    paintLevelAll();
  }
  function paintRow(b) { const r = rowsEl.querySelector(`[data-row="${b.n}"]`); if (!r) return; r.innerHTML = rowHtml(b); paintBuy(b); r.setAttribute('aria-label', `Dungeon ${b.n}, ${nameOf(b.n)}, level ${b.L}, ${C.fmt(rate(b))} gold an hour`); }
  function paintBuy(b) { const r = rowsEl.querySelector(`[data-row="${b.n}"] .c-br-buy`); if (r) r.innerHTML = buyHtml(b); }
  function paintAllBuys() { S.branches.forEach(paintBuy); paintLevelAll(); }
  function paintLevelAll() {
    const p = levelAllPlan(); const btn = $('#levelall'); const sub = $('#la-sub');
    if (!p.buys.length) { btn.setAttribute('aria-disabled', 'true'); sub.textContent = 'nothing pays back in ' + pbLabel(); btn.setAttribute('aria-label', 'Level all: nothing pays back inside ' + pbLabel()); return; }
    btn.removeAttribute('aria-disabled');
    const bits = [p.levels ? `+${p.levels} Lv` : '', p.promos ? `${p.promos} promotion${p.promos > 1 ? 's' : ''}` : '', p.hires ? `${p.hires} hire` : ''].filter(Boolean).join(' · ');
    sub.innerHTML = `${bits.replace('promotion', 'promo')} · <img class="c-coin" src="../shared/ui/ui-gold.webp" alt="">${C.fmt(p.cost)}`;
    btn.setAttribute('aria-label', `Level all, best value first: ${bits}, ${C.fmt(p.cost)} gold, takings +${C.fmt(p.dRate)} an hour`);
  }
  const pbLabel = () => (S.payback >= 1e6 ? 'any time' : S.payback >= 1 ? S.payback + ' h' : Math.round(S.payback * 60) + ' min');
  function paintWallet(snap) { if (!walletOdo) return; if (snap) walletOdo.set(S.gold); else walletOdo.to(S.gold, { duration: 300 }); }
  function paintRate(snap) { if (snap) rateOdo.set(totalRate()); else rateOdo.to(totalRate()); }

  /* ------------------------------------------------------------ the running bars */
  let pending = 0, lastTick = 0;
  function frame(t) {
    const dt = last ? Math.min(0.25, (t - last) / 1000) : 0; last = t;
    const k = S.clock / DS.K();
    for (const b of S.branches) {
      const running = b.sup || b.tap; if (!running) continue;
      const cyc = E.cycle(b.n, b.L);
      b.phase += (dt * k) / cyc;
      const row = rowsEl.querySelector(`[data-row="${b.n}"]`);
      if (b.phase >= 1) {
        const cycles = Math.floor(b.phase); b.phase -= cycles;
        const pay = rate(b) * cyc / 3600 * cycles; S.gold += pay; pending += pay;
        if (!b.sup) { b.tap = false; b.phase = 0; paintRow(b); }
        if (row && cyc >= 1.2 && !DS.reduced() && !document.querySelector('.ds-sheet.is-open, .ds-popup.is-open')) {
          const bar = row.querySelector('.c-tbar');
          if (bar) { C.pop(bar, '+' + C.fmt(pay), { dx: 60, dy: -6, rise: 16 }); bar.classList.remove('is-pay'); void bar.offsetWidth; bar.classList.add('is-pay'); }
          if (cyc >= 8 && bar) DS.chits(bar, shell.coinEl('gold'), 3, { img: '../shared/ui/ui-gold.webp', dur: 520 });
          if (t - lastTick > 180) { DS.sound('tick', Math.min(12, b.n)); lastTick = t; }
        }
      }
      if (row) {
        const bar = row.querySelector('.c-tbar');
        if (bar && !bar.classList.contains('is-solid')) { bar.querySelector('i').style.setProperty('--v', b.phase.toFixed(4)); const s = bar.querySelector('span'); if (s) s.textContent = C.t(cyc * (1 - b.phase)); }
      }
    }
    raf = requestAnimationFrame(frame);
  }
  setInterval(() => { if (pending > 0) { pending = 0; paintWallet(); if (Math.abs(S.gold - S.lastWallet) > 1) { S.lastWallet = S.gold; paintAllBuysThrottled(); } } }, 400);
  let lastBuyPaint = 0;
  function paintAllBuysThrottled() { const n = performance.now(); if (n - lastBuyPaint > 1200) { lastBuyPaint = n; paintAllBuys(); } }

  /* ------------------------------------------------------------ actions */
  function buy(n, { quiet } = {}) {
    const b = S.branches.find((x) => x.n === n); const p = plan(b); const btn = rowsEl.querySelector(`[data-buy="${n}"]`);
    if (p.cost > S.gold) { DS.nope(btn); C.toast(`Short ${C.fmt(p.cost - S.gold)} gold · raids and branches pay it`); return false; }
    const before = rate(b); const L0 = b.L;
    S.gold -= p.cost;
    if (p.kind === 'hire') b.sup = true; else if (p.kind === 'grade') b.g++; else b.L = p.to;
    b.fresh = false; paintRow(b); paintWallet(); paintRate(); paintAllBuys();
    const row = rowsEl.querySelector(`[data-row="${n}"]`); const nb = row.querySelector('[data-buy]');
    DS.sound('tap'); DS.haptic('light', nb);
    const jolts = p.kind === 'level' ? [...E.SPEED_AT, ...E.TAKE_AT].filter((m) => m > L0 && m <= b.L) : [];
    if (p.kind === 'grade') { C.stamp(row, { img: '../shared/ui/stamp-promoted.webp', w: 150, dx: -20 }); C.pop(row.querySelector('.c-br-lv'), '×2', { cls: 'is-big is-good' }); }
    else if (p.kind === 'hire') { C.stamp(row, { img: '../shared/ui/stamp-hired.webp', w: 130, dx: -20 }); }
    else if (jolts.length) { C.stamp(row.querySelector('.c-tbar'), { word: E.SPEED_AT.includes(jolts[jolts.length - 1]) ? '×2 speed' : '×2 takings', dx: 0 }); }
    else if (!quiet) C.pop(row.querySelector('.c-br-lv'), `Lv ${b.L}`, { cls: 'is-good' });
    if (E.gradeOpen(b.L, b.g) && p.kind === 'level') setTimeout(() => C.toast(`${nameOf(b.n)}: promotion ready · takings ×2`), DS.ms(500));
    void before; return true;
  }
  async function levelAll() {
    const btn = $('#levelall');
    if (btn.getAttribute('aria-disabled') === 'true') { DS.nope(btn); return; }
    const p = levelAllPlan(); if (!p.buys.length) return;
    DS.sound('stamp'); DS.haptic('medium', btn);
    const r0 = totalRate();
    const touched = new Set();
    for (const x of p.buys) {
      const b = S.branches.find((y) => y.n === x.n); S.gold -= x.p.cost;
      if (x.p.kind === 'hire') b.sup = true; else if (x.p.kind === 'grade') b.g++; else b.L += x.p.k;
      touched.add(b.n);
    }
    let i = 0;
    for (const n of [...touched].sort((a, b) => b - a)) {
      const b = S.branches.find((y) => y.n === n); paintRow(b);
      const row = rowsEl.querySelector(`[data-row="${n}"]`); row.classList.remove('is-flash'); void row.offsetWidth; row.classList.add('is-flash');
      setTimeout(() => C.pop(row.querySelector('.c-br-lv'), `Lv ${b.L}`, { cls: 'is-good' }), DS.ms(i * 90));
      i++;
    }
    paintWallet(); paintRate(); paintAllBuys();
    setTimeout(() => { DS.sound('claim'); C.pop($('#rate'), '+' + C.fmt(totalRate() - r0) + '/h', { cls: 'is-big is-good', dy: 8 }); }, DS.ms(250));
  }
  /* the Grand Opening (C2 §3.5: the opening rush as a ceremony) */
  async function grandOpening() {
    if (S.branches.some((b) => b.n === 8)) return;
    const b = { n: 8, L: 1, g: 0, sup: false, phase: 0, tap: false, fresh: true };
    S.branches.push(b); render();
    const row = rowsEl.querySelector('[data-row="8"]'); rowsEl.scrollTo({ top: 0, behavior: DS.reduced() ? 'auto' : 'smooth' });
    C.stamp(row, { word: 'Now open', tone: 'is-teal', dx: -10 });
    if (S.open !== 'ceremony') { C.toast('Dungeon 8 cleared · a new branch opens at Lv 1'); return; }
    await DS.wait(900);
    // the popup: one decision, the whole rush priced up front
    const steps = [];
    { const s = { n: 8, L: 1, g: 0, sup: false }; let cost = 0;
      const add = (kind, c, label) => { cost += c; steps.push({ kind, c, label }); };
      add('hire', E.hire(8), 'Hire a supervisor'); s.sup = true;
      add('level', E.priceN(8, 1, 24), 'Lv 25 · ×2 speed'); s.L = 25;
      add('grade', E.gradeCost(8, 25, 0), 'Promote to Shift Lead'); s.g = 1;
      add('level', E.priceN(8, 25, 25), 'Lv 50 · ×2 speed'); s.L = 50;
      add('level', E.priceN(8, 50, 50), 'Lv 100 · ×2 speed'); s.L = 100;
      add('grade', E.gradeCost(8, 100, 1), 'Promote to Branch Manager'); s.g = 2;
      S.openCost = cost; S.openRate = E.rate(8, 100, 2);
    }
    await new Promise((res) => {
      const pop = document.createElement('div'); pop.className = 'ds-popup'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-modal', 'true'); pop.setAttribute('aria-labelledby', 'go-t');
      pop.innerHTML = `<img class="ds-art" src="../shared/boards/crypt.webp" alt="" style="width:84px;height:84px;object-fit:cover;border-radius:8px;margin:0 auto 6px;box-shadow:0 0 0 3px var(--die-cut)">
        <h2 class="ds-h1" id="go-t" tabindex="-1">Grand Opening</h2><p class="ds-body" style="margin:4px 0 0">Crypt Annex II is your 8th branch. Open it at <b>Lv 100</b> with a <b>Branch Manager</b>: six steps in one.</p>
        <div class="c-kv" style="margin-top:10px"><span>Cost</span><b>${C.fmt(S.openCost)} gold</b><span>Takings</span><b class="c-up">+${C.fmt(S.openRate)}/h</b><span>Pays back</span><b>${C.t(S.openCost / S.openRate * 3600)}</b></div>
        <div class="ds-popup-actions"><button type="button" class="ds-btn ds-btn--primary ds-press" id="go-yes">Cut the ribbon</button><button type="button" class="ds-btn ds-btn--ghost ds-press" id="go-no">Open at Lv 1 and do it myself</button></div>`;
      const scrim = document.createElement('div'); scrim.className = 'ds-scrim'; C.app().append(scrim, pop); void pop.offsetWidth; scrim.classList.add('is-open'); pop.classList.add('is-open'); DS.sound('page');
      setTimeout(() => $('#go-t').focus({ preventScroll: true }), 60);
      const done = (yes) => { pop.classList.remove('is-open'); scrim.classList.remove('is-open'); setTimeout(() => { pop.remove(); scrim.remove(); }, DS.ms(220)); res(); if (yes) rush(steps); };
      $('#go-yes').onclick = () => done(true); $('#go-no').onclick = () => done(false);
      S.goYes = () => DS.tap($('#go-yes'));
    });
  }
  async function rush(steps) {
    const b = S.branches.find((x) => x.n === 8);
    for (const s of steps) {
      await DS.wait(DS.reduced() ? 250 : 520);
      if (s.c > S.gold) { C.toast('Short of gold: the rest waits for you'); break; }
      S.gold -= s.c;
      if (s.kind === 'hire') b.sup = true; else if (s.kind === 'grade') b.g++; else b.L = [25, 50, 100][[1, 25, 50].indexOf(b.L)];
      paintRow(b); paintWallet(); paintRate();
      const row = rowsEl.querySelector('[data-row="8"]');
      if (s.kind === 'hire') C.stamp(row, { img: '../shared/ui/stamp-hired.webp', w: 120, dx: -30, haptic: 'light' });
      else if (s.kind === 'grade') C.stamp(row, { img: '../shared/ui/stamp-promoted.webp', w: 140, dx: -30 });
      else C.stamp(row.querySelector('.c-tbar'), { word: s.label.split(' · ')[1], haptic: 'light' });
      C.pop(row.querySelector('.c-br-name'), s.label.split(' · ')[0].replace('Promote to ', '').replace('Hire a supervisor', 'Hired'), { cls: 'is-good' });
    }
    b.fresh = false; paintRow(b); paintAllBuys(); DS.sound('fanfare'); DS.haptic('success', rowsEl.querySelector('[data-row="8"]'));
    C.toast(`Crypt Annex II open · +${C.fmt(E.rate(8, b.L, b.g))}/h`);
  }

  /* ------------------------------------------------------------ the branch sheet (tap a row) */
  function openBranch(n) {
    const b = S.branches.find((x) => x.n === n); const t = theme(n);
    const ms = [25, 50, 100, 200, 300, 400, 500].map((m) => `<div class="c-li${b.L >= m ? ' is-on' : ''}"><img class="ds-art" src="../shared/${b.L >= m ? 'ui/stamp-approved' : 'company/renewal_star'}.webp" alt="">
      <span><b>Lv ${m}</b> <span class="c-dim">· ${E.SPEED_AT.includes(m) ? 'shift time halves' : 'takings ×2'}${[25, 50, 100].includes(m) ? ' · a Supply Crate' : ''}</span></span><span class="c-cap">${b.L >= m ? 'done' : (m - b.L) + ' to go'}</span></div>`).join('');
    const grades = E.GRADES.map((g, i) => `<div class="c-li${b.g > i ? ' is-on' : ''}"><img class="ds-art" src="../shared/ui/emblem-interim_supervisor.webp" alt=""><span><b>${g}</b> <span class="c-dim">· opens at Lv ${E.GRADE_AT[i]} · takings ×2</span></span><span class="c-cap">${b.g > i ? 'done' : ''}</span></div>`).join('');
    const sh = C.sheet({ title: nameOf(n), size: 'tall', html: `
      <div class="c-sheet-hero"><img src="../shared/boards/${t[0]}.webp" alt="" style="object-fit:cover;border-radius:8px;box-shadow:0 0 0 3px var(--die-cut)">
        <div><div class="c-lab">Dungeon ${n} · ${b.sup ? (b.g ? E.GRADES[b.g - 1] : 'Supervisor') : 'no supervisor'}</div><div class="c-big c-gold">${C.fmt(rate(b))}<small class="c-dim">/h</small></div>
        <div class="c-cap">${t[2]}, ${b.g ? E.GRADES[b.g - 1] : 'Supervisor'}${b.sup ? '' : ' (not hired)'}</div></div></div>
      <div class="c-kv"><span>Shift</span><b>${C.t(E.cycle(n, b.L))} · pays ${C.fmt(rate(b) * E.cycle(n, b.L) / 3600)}</b><span>Level</span><b>${b.L} · next target ${E.nextTarget(b.L)}</b>
        <span>Souls</span><b>${C.fmt(3 * Math.pow(1.25, n - 1) * (1 + b.g))}/h</b><span>Staff needed</span><b>None</b><span>While you are away</span><b>fills the in-tray (30 min)</b></div>
      <div class="c-sec-h"><h3 class="ds-h2">Quarterly targets</h3><span class="c-cap">×2 each</span></div><div class="c-list">${ms}</div>
      <div class="c-sec-h"><h3 class="ds-h2">Supervisor promotions</h3></div><div class="c-list">${grades}</div>
      <p style="margin-top:12px"><button type="button" class="ds-btn ds-btn--secondary ds-btn--wide ds-press">Open the floor plan</button></p>` });
    return sh;
  }
  function openInfo() {
    C.sheet({ title: 'Branch Offices', html: `<p class="ds-body" style="margin:0 0 8px">Every dungeon you clear runs as a branch. Its bar is one shift: when it fills, the takings land in your gold.</p>
      <div class="c-list">
        <div class="c-li"><img class="ds-art" src="../shared/ui/emblem-interim_supervisor.webp" alt=""><span><b>Supervisors</b><br><span class="c-cap">keep the bar looping, also while you are away</span></span><span></span></div>
        <div class="c-li"><img class="ds-art" src="../shared/company/renewal_star.webp" alt=""><span><b>Targets at 25, 50, 100</b><br><span class="c-cap">the shift time halves; 200+ doubles takings</span></span><span></span></div>
        <div class="c-li"><img class="ds-art" src="../shared/ui/stamp-promoted.webp" alt=""><span><b>Promotions</b><br><span class="c-cap">at Lv 25, 100, 200: takings ×2, pays back in 45 min</span></span><span></span></div>
        <div class="c-li"><img class="ds-art" src="../shared/ui/ui-crew.webp" alt=""><span><b>No staff needed</b><br><span class="c-cap">your crew only staffs the dungeon being raided</span></span><span></span></div>
      </div>` });
  }

  /* ------------------------------------------------------------ toast */
  let toastT = 0;
  C.toast = (text) => {
    let t = $('#c-toast');
    if (!t) { t = document.createElement('div'); t.id = 'c-toast'; t.className = 'ds-toast'; t.setAttribute('role', 'status'); t.innerHTML = '<img class="ds-art" src="../shared/company/objective_collect.webp" alt=""><p></p>'; C.app().appendChild(t); }
    t.querySelector('p').textContent = text; t.classList.add('is-open'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-open'), DS.ms(2500));
  };

  /* ------------------------------------------------------------ wire up */
  shell = C.mountShell({ tab: 'town', gold: 640e3, souls: 2140, gems: 31, rank: 7, ring: 0.55, reviewLabel: 'review 4 of 9' });
  walletOdo = shell.odo.gold; rateOdo = new DS.Odometer($('#rate'), 0);
  S.bulk = C.bulk($('#bulk'), { value: '1', key: 'branches', onChange: () => { if (S.branches.length) paintAllBuys(); } });
  rowsEl.addEventListener('click', (e) => {
    const buyB = e.target.closest('[data-buy]'); if (buyB) { buy(+buyB.dataset.buy); return; }
    const run = e.target.closest('[data-run]');
    if (run) { const b = S.branches.find((x) => x.n === +run.dataset.run); if (!b.tap) { b.tap = true; DS.sound('tap'); DS.haptic('tick', run); paintRow(b); } return; }
    const row = e.target.closest('[data-row]'); if (row) { DS.sound('tap'); openBranch(+row.dataset.row); }
  });
  $('#levelall').addEventListener('click', levelAll);
  $('#info').addEventListener('click', openInfo);
  $('#partners').addEventListener('click', () => C.toast('Silent Partners: see prototype 02'));
  $('#payback').addEventListener('click', (e) => C.popover(e.currentTarget, { title: 'Level all: pays back in', value: String(S.payback), width: 290,
    items: [['0.25', '15 min', 'Only the sharpest buys; most gold stays for the crew'], ['1', '1 h', 'Recommended: the C2 model player'], ['8', '8 h', 'Branches first, crew later'], ['1000000', 'Any time', 'Spend it all on branches']]
      .map(([v, label, hint]) => ({ v, label, hint, k: label.split(' ')[0] })),
    onPick: (v) => { S.payback = +v; $('#pb-v').textContent = S.payback >= 1e6 ? 'any time' : 'in ' + pbLabel(); paintLevelAll(); } }));
  document.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => { S.open = b.dataset.open; document.querySelectorAll('[data-open]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }));
  document.querySelectorAll('[data-clock]').forEach((b) => b.addEventListener('click', () => { S.clock = +b.dataset.clock; document.querySelectorAll('[data-clock]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }));
  $('#clear8').addEventListener('click', () => { DS.loop && DS.loop.stop(true); grandOpening(); });
  raf = requestAnimationFrame(frame);

  window.PROTO = {
    period: 26000, viewports: true, wordBudget: 140,
    reset,
    steps: [
      [0, 'Seven branches run. Bars fill and pay; fast ones run solid and show gold a second; coins fly to the wallet', () => reset()],
      [1800, 'Tap the bulk chip: one pop-over, four amounts, one line each', () => DS.tap($('#bulk'))],
      [3000, 'Pick "Next target": every buy button now shows its count, its jolt and its total', () => DS.tap(document.querySelector('.ds-popover [data-v="next"]'))],
      [4600, 'Infernal Foundry, Lv 98: buy +2 to Lv 100. The bar halves: "×2 speed" stamps, the rate rolls', () => DS.tap(rowsEl.querySelector('[data-buy="5"]'))],
      [6400, 'Lv 100 opened a promotion: the same button now says Promote. Tap: Branch Manager, takings ×2', () => DS.tap(rowsEl.querySelector('[data-buy="5"]'))],
      [8600, 'Dungeon 8 is cleared in a raid: the new branch arrives at Lv 1 without a supervisor', () => grandOpening()],
      [10200, 'Grand Opening: the whole opening rush priced in one popup. Cut the ribbon', () => S.goYes && S.goYes()],
      [10400, 'The six steps play out: hired, Lv 25, Shift Lead, Lv 50, Lv 100, Branch Manager', null],
      [14200, 'Level all only buys what pays back inside the window. Open the chip: four windows, one line each', () => DS.tap($('#payback'))],
      [15400, 'Choose 8 h: the button re-prices before you press it (count, promotions, total)', () => DS.tap(document.querySelector('.ds-popover [data-v="8"]'))],
      [16600, 'Level all: best value first; every touched row flashes and the takings roll up', () => DS.tap($('#levelall'))],
      [18800, 'Tap a row: the branch sheet (shift, targets, promotions, souls, no staff needed)', () => DS.tap(rowsEl.querySelector('[data-row="4"] .c-br-name'))],
      [22600, 'Close the sheet; bars keep paying underneath', () => C.closeSheet()],
      [23800, 'Bulk back to ×1 for the next loop', () => S.bulk.set('1')],
    ],
  };
})();
