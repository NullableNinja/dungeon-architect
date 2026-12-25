/* Package B · 04 The Tavern: seats, the rate card (Lite + R6), the bulk control, the batch reveal, the destination chip. */
(function () {
  'use strict';
  const DS = window.DS, BK = window.BK, D = window.CREW, $ = BK.$, $$ = BK.$$;
  const app = $('#app'), room = $('#room');
  const shell = DS.mountShell(app, { tab: 'town', gold: D.gold, souls: D.souls, gems: D.gems, compact: true }); // compact Defend: this screen's own primary is the one tomato (doc 51 M-c)
  BK.patchRank(shell);
  const MULT = { common: 1, uncommon: 2, rare: 4, epic: 8 };
  const S = { eco: 'lite', owned: 33, need: 60, vouchers: 1, dest: 'any', bulk: null, hired: 0 };
  const gold = () => shell.odo.gold.value;
  // price of the i-th next common hire (i = 0 is the next one)
  const price = (i) => (S.eco === 'lite' ? D.hire.lite : Math.round(D.hire.todayNext * 1.07 ** (S.owned - 33 + i)));
  function bill(n) { let t = 0; for (let i = 0; i < n; i++) t += i < S.vouchers ? 0 : price(i); return t; }
  function maxN() { let n = 0, t = 0; while (n < S.need) { const p = n < S.vouchers ? 0 : price(n); if (t + p > gold()) break; t += p; n++; } return n; }
  const DEST = { any: 'Any open desk', d5: 'Infernal Foundry', d4: 'Sewer Services', d3: 'The Vault Level', bench: 'Break room' };

  /* ---------------------------------------------------------------- rate card */
  function renderRate() {
    const lite = S.eco === 'lite'; const r = $('#rate');
    r.innerHTML = lite
      ? `<div class="tv-rate-top"><b>${D.hire.lite}</b><span>gold a hire, flat <span class="bk-proposed">Proposed: Lite + R6</span><br>today <s>${BK.n(price.call(null, 0) === D.hire.lite ? Math.round(D.hire.todayNext * 1.07 ** (S.owned - 33)) : 0)}</s> and rising</span></div>
         <div class="tv-meter" style="--a:${Math.round(17 / S.owned * 100)}%"><i></i><em></em><span><b>Frontier 17</b><span>Back-office ${S.owned - 17} and up</span></span></div>
         <p>You own ${S.owned} monsters and the frontier has 17 desks, so every hire past them is back-office: one flat price. Supervisor staff bonus capped at +100% so it can't snowball.</p>`
      : `<div class="tv-rate-top"><b>${BK.n(price(0))}</b><span>gold for the next hire<br>then x1.07 for every monster you own</span></div>
         <div class="tv-meter" style="--a:100%"><i style="background:var(--role-danger-ink)"></i><span><b>Every head raises the price 7%</b><span></span></span></div>
         <p>60 more to fill your desks would cost ${BK.n(D.hire.today60)} gold: about six hours of every supervisor's pay.</p>`;
  }
  /* ---------------------------------------------------------------- seats */
  function renderSeats() {
    $('#seats').innerHTML = D.candidates.map((c, i) => {
      const p = (i === 0 && S.vouchers) ? 0 : price(0) * MULT[c.rarity];
      return `<button type="button" class="tv-seat ds-press" data-seat="${i}" aria-label="Hire ${c.name}, ${c.typeName}, ${c.role}, ${BK.rarityName(c.rarity)}, ${p ? p + ' gold' : 'free with a voucher'}">
        ${c.type === 'gargoyle_night_guard' ? '<span class="tv-new">New type</span>' : ''}
        <span class="bk-tile" data-r="${c.rarity}" style="padding:0;box-shadow:none;background:none;width:100%"><span class="bk-tile-art">${BK.face(c.look)}</span></span>
        <b>${c.name}</b><small>${c.typeName}<br>${c.role} · ${BK.rarityName(c.rarity)}</small><span class="tv-price">${p ? BK.n(p) : 'Free'}</span></button>`;
    }).join('');
  }
  function renderOpen() { $('#for-v').textContent = DEST[S.dest]; }
  /* ---------------------------------------------------------------- the bulk control */
  function mountBulk() {
    S.bulk = BK.bulk($('#bulk'), { key: 'tavern', modes: ['1', '10', 'max'], groupLabel: 'How many to hire',
      get(mode) {
        const n = mode === 'max' ? maxN() : Math.min(+mode, Math.max(1, S.need));
        const want = mode === 'max' ? S.need : +mode; const cost = bill(want); const short = cost > gold() && mode !== 'max';
        const free = Math.min(S.vouchers, n);
        const line = mode === 'max'
          ? `<b>Max: ${n} hires</b> · ${n >= S.need ? 'fills all ' + S.need + ' desks' : 'you can afford ' + n + ' of ' + S.need} · ${BK.n(bill(n))} gold`
          : `<b>${want} hire${want > 1 ? 's' : ''}</b> · ${BK.n(cost)} gold${free ? ` · ${free} free with a voucher` : ''} · ${Math.max(0, S.need - want)} desks still open after`;
        if (mode === 'max' && n === 0) return { line, label: 'Hire Max', reason: 'Need more gold', short: true, reasonText: 'Need more gold' };
        return { n: mode === 'max' ? n : want, cost: mode === 'max' ? bill(n) : cost, line, short,
          label: mode === 'max' ? `Hire ${n} · ${BK.n(bill(n))}` : want === 10 ? `Job Fair x10 · ${BK.n(cost)}` : `Hire 1 · ${cost ? BK.n(cost) : 'free'}`,
          sub: `+${mode === 'max' ? n : want} staff to ${DEST[S.dest]}`, subText: `adds ${mode === 'max' ? n : want} staff`,
          reason: `Need ${BK.k(cost - gold())} more gold`, reasonText: `Need ${Math.round(cost - gold())} more gold` };
      },
      onCommit(mode, q, btn) { hire(q.n, q.cost, btn); } });
  }
  /* ---------------------------------------------------------------- hiring and the reveal */
  const POOL = [['goblin_grunt_a_04', 'common', 'Goblin Grunt'], ['skeleton_clerk_b_03', 'common', 'Skeleton Clerk'], ['gargoyle_night_guard_02', 'uncommon', 'Gargoyle Night Guard'],
    ['slime_intern_a_02', 'common', 'Slime Intern'], ['mimic_accountant_a_03', 'common', 'Mimic Accountant'], ['kobold_trap_technician_03', 'uncommon', 'Kobold Trap Technician'],
    ['goblin_shaman_a_05', 'common', 'Goblin Shaman'], ['imp_marketing_b_02', 'uncommon', 'Marketing Imp'], ['skeleton_clerk_a_03', 'common', 'Skeleton Clerk'], ['wisp_consultant_03', 'rare', 'Wisp Consultant']];
  // literal paths so tools/sync.py copies them: ../shared/monsters/goblin_grunt_a_04.webp ../shared/monsters/skeleton_clerk_b_03.webp ../shared/monsters/gargoyle_night_guard_02.webp
  // ../shared/monsters/slime_intern_a_02.webp ../shared/monsters/mimic_accountant_a_03.webp ../shared/monsters/kobold_trap_technician_03.webp ../shared/monsters/goblin_shaman_a_05.webp
  // ../shared/monsters/imp_marketing_b_02.webp ../shared/monsters/skeleton_clerk_a_03.webp ../shared/monsters/wisp_consultant_03.webp
  const NAMES = ['Brick', 'Marrow', 'Gustav', 'Puddle', 'Ledger', 'Sprocket', 'Hex', 'Pitch', 'Femur', 'Whisper'];
  function hire(n, cost, btn) {
    if (!n) return;
    const used = Math.min(S.vouchers, n); S.vouchers -= used; S.owned += n; S.need = Math.max(0, S.need - n); S.hired += n;
    shell.odo.gold.to(gold() - cost); DS.bump(shell.coinEl('gold'));
    if (n === 1) { DS.sound('claim'); DS.haptic('light', btn); DS.floatText(btn, 'Hired', { cls: 'is-good' }); BK.toast(app, `Hired 1 · posted to ${S.dest === 'any' ? 'Infernal Foundry' : DEST[S.dest]}`, { img: '../shared/ui/stamp-hired.webp' }); refresh(); return; }
    reveal(n);
  }
  function reveal(n) {
    const k = Math.min(n, 10); const picks = Array.from({ length: k }, (_, i) => POOL[(i + S.hired) % POOL.length]);
    const counts = picks.reduce((t, p) => { t[p[1]] = (t[p[1]] || 0) + 1; return t; }, {});
    const el = document.createElement('section'); el.className = 'tv-reveal'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'rv-t');
    el.innerHTML = `<h2 id="rv-t" tabindex="-1">${n > 10 ? `Job Fair · ${n} hired` : 'Job Fair x10'}</h2>
      <p class="tv-sum">${Object.entries(counts).map(([r, c]) => `${c} ${r}`).join(' · ')}${n > 10 ? ` · and ${n - 10} more` : ''}</p>
      <div class="bk-reveal">${picks.map(([look, r, t], i) => `<div class="bk-card${r === 'rare' ? ' is-rare' : ''}" style="--rc:var(--r-${r})"><div class="bk-card-back"></div><div class="bk-card-front">${BK.face(`../shared/monsters/${look}.webp`)}<small>${NAMES[i]}</small><em>${r}</em></div></div>`).join('')}</div>
      <div class="tv-welcome"><span class="bk-tile" data-r="uncommon" style="padding:0;box-shadow:none;background:none"><span class="bk-tile-art">${BK.face('../shared/monsters/gargoyle_night_guard_02.webp')}</span></span>
        <span><b>Welcome aboard, Gustav</b><small>A new type for the company: Gargoyle Night Guard, a tank. One card per new type; the rest go straight to their desks.</small><img src="../shared/ui/stamp-hired.webp" alt=""></span></div>
      <p class="tv-pity">Rare or better is guaranteed in every Job Fair x10 <span class="bk-proposed" style="background:#fffaf0;color:var(--text)">Proposed</span></p>
      <div class="tv-reveal-act"><button type="button" class="ds-btn ds-btn--primary ds-btn--wide ds-press" data-postall><span class="ds-btn-stack"><span>Post all ${n}</span><small>Staffing order: frontier first, boss rooms first</small></span></button>
        <a class="ds-btn ds-btn--ghost ds-press" href="../02-crew/index.html">Review in Crew</a></div>`;
    app.appendChild(el); DS.hydrateIcons(el); void el.offsetWidth; el.classList.add('is-open'); DS.sound('whoosh');
    setTimeout(() => $('#rv-t', el).focus({ preventScroll: true }), DS.ms(100));
    setTimeout(() => $('.tv-welcome', el).classList.add('is-in'), DS.ms(400 + k * 170 + 200));
    $$('.bk-card', el).forEach((c, i) => setTimeout(() => { c.classList.add('is-flipped'); DS.sound(c.classList.contains('is-rare') ? 'foil' : 'flip'); if (c.classList.contains('is-rare')) DS.haptic('success', c); }, DS.ms(400 + i * 170)));
    DS.queue.push({ kind: 'takeover', open(done) { el._done = done; }, close: () => close() });
    const close = () => { el.classList.remove('is-open'); setTimeout(() => el.remove(), DS.ms(220)); el._done && el._done(); };
    $('[data-postall]', el).addEventListener('click', (e) => { DS.sound('stamp'); DS.haptic('medium', e.currentTarget); close(); BK.toast(app, `${n} posted · ${S.need} desks still open`, { img: '../shared/ui/stamp-hired.webp' }); refresh(); });
    el.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }
  /* ---------------------------------------------------------------- the destination chip */
  $('#for').addEventListener('click', (e) => BK.popover(app, e.currentTarget, `<div class="ds-popover-title"><span class="ds-cap-label">Hires go to</span></div>` + BK.opts([
    ['any', 'Any open desk', 'Staffing order: frontier, then boss rooms'], ['d5', 'Infernal Foundry', '9 open · supervised'], ['d4', 'Sewer Services', '16 open · supervised'],
    ['d3', 'The Vault Level', '15 open · supervised'], ['bench', 'Break room', 'Hire now, post later']], S.dest), { title: 'Hires go to', width: 280, onPick: (v) => { S.dest = v; refresh(); } }));
  $('#seats').addEventListener('click', (e) => { const s = e.target.closest('[data-seat]'); if (!s) return; const c = D.candidates[+s.dataset.seat]; const p = (+s.dataset.seat === 0 && S.vouchers) ? 0 : price(0) * MULT[c.rarity];
    if (p > gold()) { DS.nope(s); return; } if (!p) S.vouchers = 0; else shell.odo.gold.to(gold() - p); S.owned++; S.need = Math.max(0, S.need - 1);
    DS.sound('claim'); DS.haptic('light', s); BK.toast(app, `${c.name} hired · posted to ${S.dest === 'any' ? 'Infernal Foundry' : DEST[S.dest]}`, { img: '../shared/ui/stamp-hired.webp' }); refresh(); });
  $('#info').addEventListener('click', () => BK.sheet(app, `<div class="ds-ov-head"><h2 class="ds-h1" tabindex="-1">How hiring works</h2><button type="button" class="ds-close ds-press" data-close aria-label="Close"><span data-icon="close"></span></button></div>
    <div class="ds-ov-body"><p class="ds-body" style="margin-top:0">Hires join at half your top five's average level and go to the first open desk in staffing order. New faces arrive after every real raid.</p>
    <p class="ds-body">Vouchers are spent first. The price of a hire depends on how many monsters you own; with the proposed back-office rate it stops rising once you own more than the frontier's desks.</p></div>`, { title: 'How hiring works' }));
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-eco]'); if (b) setEco(b.dataset.eco); });
  function setEco(v) { S.eco = v; $$('[data-eco]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.eco === v))); refresh(); }
  function refresh() { $('#v-n').textContent = S.vouchers ? `${S.vouchers} free-hire voucher` : 'No vouchers'; renderRate(); renderSeats(); renderOpen(); S.bulk && S.bulk.render(); }
  shell.bar.addEventListener('click', (e) => { const t = e.target.closest('[data-tab]'); if (!t) return; if (t.dataset.tab === 'crew') location.href = '../02-crew/index.html'; if (t.dataset.tab === 'town') location.href = '../01-town/index.html'; });

  window.V = {
    reset() { DS.queue.clear(); $$('.tv-reveal, .ds-sheet, .ds-scrim:not(.ds-scrim--clear)', app).forEach((x) => x.remove()); Object.assign(S, { eco: 'lite', owned: 33, need: 60, vouchers: 1, dest: 'any', hired: 0 });
      $$('[data-eco]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.eco === 'lite'))); shell.odo.gold.set(D.gold); BK._bulkMemory.tavern = '1'; mountBulk(); refresh(); room.scrollTop = 0; },
    qty(m) { const b = $(`.bk-qty [data-m="${m}"]`); b && DS.tap(b); }, tap(sel) { const el = $(sel, app); el && DS.tap(el); },
    pick(v) { const o = $(`.ds-popover [data-v="${v}"]`, app); o && DS.tap(o); }, eco: setEco,
  };
  V.reset();
})();
