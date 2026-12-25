/* 02 Silent Partners: the live offer, the advice, the sale ceremony and the Bylaws shop (C2 §4; audit §5.2). */
(function () {
  'use strict';
  const E = C.econ; const $ = C.$;
  // @assets ../shared/company/investor_01.webp ../shared/company/investor_02.webp ../shared/company/investor_03.webp ../shared/company/investor_04.webp ../shared/company/investor_05.webp ../shared/company/investor_06.webp
  // @assets ../shared/company/boardroom.webp ../shared/theme/seal_horn_ember.webp ../shared/theme/seal_horn_plum.webp
  const S = { mode: 'run2', held: 55, offer: 38, dividends: 2, bylaws: {}, signed: false };
  const PLANS = {
    run2: { held: 55, offer: 38, div: 2, depth: 9 },
    first: { held: 0, offer: 55, div: 0, depth: 5 },
  };
  let offerOdo, shell;

  /* ------------------------------------------------------------ the sale page */
  const mult = (p) => E.partnerMult(p);
  function paint(bump) {
    const P = PLANS[S.mode]; const total = S.held + S.offer; const doubles = S.held > 0 ? S.offer >= S.held : S.offer >= 50;
    $('#held').textContent = S.held; $('#mult').textContent = mult(S.held).toFixed(2);
    if (bump) offerOdo.to(S.offer); else offerOdo.set(S.offer);
    $('#after-p').textContent = total; $('#after-m').textContent = mult(total).toFixed(2);
    const scale = S.mode === 'first' ? 110 : 110; const goal = S.mode === 'first' ? 50 : S.held;
    const meter = $('#meter'); meter.querySelector('i').style.setProperty('--v', Math.min(1, S.offer / scale));
    meter.classList.toggle('is-gold', doubles);
    $('#meter-b').textContent = S.mode === 'first' ? `${S.offer} partners waiting` : `${S.offer} / ${goal}`;
    meter.setAttribute('aria-label', S.mode === 'first' ? `Offer ${S.offer} partners` : `Offer ${S.offer} of the ${goal} that doubles your partners`);
    const marks = meter.querySelectorAll('.c-mark');
    if (S.mode === 'first') { marks[0].style.left = (50 / scale * 100) + '%'; marks[0].firstChild.textContent = 'worth selling at +50'; marks[1].style.left = (94 / scale * 100) + '%'; marks[1].firstChild.textContent = 'D9'; }
    else { marks[0].style.left = '50%'; marks[0].firstChild.textContent = 'doubles at +55 · D11'; marks[1].style.left = (95 / scale * 100) + '%'; marks[1].firstChild.textContent = 'D15'; }
    const adv = $('#advice');
    if (S.mode === 'first') adv.innerHTML = `<img class="ds-art" src="../shared/ui/stamp-approved.webp" alt=""><p><b>Sell now:</b> ×${mult(total).toFixed(2)} on all gold, back in profit in about 20 min. Waiting to D9 (about 6 h) makes it ×2.88.</p>`;
    else if (doubles) adv.innerHTML = `<img class="ds-art" src="../shared/ui/stamp-approved.webp" alt=""><p><b>Good time to sell:</b> +${S.offer} doubles your partners. Income is back in about 1 h.</p>`;
    else adv.innerHTML = `<img class="ds-art" src="../shared/company/talent_finance_05.webp" alt=""><p><b>Worth waiting:</b> at D11 the offer reaches +55 and doubles your partners (×3.20), about 2.5 h away.</p>`;
    adv.dataset.tone = doubles ? 'go' : 'wait';
    const sell = $('#sell');
    if (S.offer < 1) { sell.setAttribute('aria-disabled', 'true'); $('#sell-sub').textContent = 'no new partners yet · win raids'; }
    else { sell.removeAttribute('aria-disabled'); $('#sell-sub').textContent = `+${S.offer} partners · ×${mult(total).toFixed(2)}`; }
    $('#sell').setAttribute('aria-label', `Sell the company for ${S.offer} Silent Partners: income times ${mult(S.held).toFixed(2)} becomes times ${mult(total).toFixed(2)}`);
    $('#fc-now').textContent = '×' + mult(total).toFixed(2);
    const fc = document.querySelectorAll('.sp-fc');
    if (S.mode === 'first') {
      fc[0].querySelector('.c-cap').textContent = `D5 · +${S.offer}`; fc[0].classList.add('is-rec');
      fc[1].classList.remove('is-rec'); fc[1].innerHTML = '<span class="c-lab">At D6</span><b class="c-num">×2.36</b><span class="c-cap">+68 · about 2 h</span>';
      fc[2].innerHTML = '<span class="c-lab">At D9</span><b class="c-num">×2.88</b><span class="c-cap">+94 · about 6 h</span>';
    } else {
      fc[0].querySelector('.c-cap').textContent = `D${P.depth} · +${S.offer}`; fc[0].classList.toggle('is-rec', doubles);
      fc[1].classList.toggle('is-rec', !doubles); fc[1].innerHTML = '<span class="c-lab">At D11</span><b class="c-num">×3.20</b><span class="c-cap">+55 · about 2.5 h</span>';
      fc[2].innerHTML = '<span class="c-lab">At D15</span><b class="c-num">×4.00</b><span class="c-cap">+95 · about 5.5 h</span>';
    }
    $('#div-n').textContent = S.dividends;
  }
  function boardHtml() {
    return [1, 2, 3, 4, 5, 6].map((i) => `<span class="sp-inv" style="--i:${i};background-image:url(../shared/company/investor_0${i}.webp)"></span>`).join('');
  }
  function reset() {
    C.closeSheet(); const P = PLANS[S.mode];
    S.held = P.held; S.offer = P.offer; S.dividends = P.div; S.bylaws = { parachute: S.mode === 'run2' ? 1 : 0 }; S.signed = false; S.wins = 0;
    $('#board').innerHTML = boardHtml(); show('sale'); closeCeremony(true); paint(false); renderBylaws();
    document.querySelectorAll('#seg button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === 0))); segPlace && segPlace();
  }
  function win() {
    S.wins = (S.wins || 0) + 1; const add = S.mode === 'first' ? 2 : [4, 4, 5, 5, 3, 4][(S.wins - 1) % 6];
    const before = S.held > 0 ? S.offer >= S.held : true;
    S.offer += add; paint(true);
    const n = $('#offer'); C.pop(n, `+${add}`, { cls: 'is-good', dx: 40 }); DS.sound('tick', 4); DS.haptic('tick', n);
    C.toast(`Party repelled at D${PLANS[S.mode].depth} · +${add} partners waiting`);
    const after = S.held > 0 ? S.offer >= S.held : true;
    if (!before && after) setTimeout(() => { C.stamp($('#meter'), { word: 'Doubles', tone: '' }); DS.sound('foil'); }, DS.ms(300));
  }

  /* ------------------------------------------------------------ the ceremony (takeover) */
  const cer = document.createElement('div'); cer.className = 'ds-takeover c-cer sp-cer'; cer.setAttribute('role', 'dialog'); cer.setAttribute('aria-modal', 'true'); cer.setAttribute('aria-labelledby', 'cer-t');
  cer.hidden = true;
  function openCeremony() {
    if (S.signed) return; S.signed = true;
    const before = S.held; const add = S.offer; const after = before + add; const div = Math.max(S.mode === 'first' ? 5 : 0, Math.floor(add / 10));
    cer.innerHTML = `<div class="sp-room" aria-hidden="true"><div class="sp-table">${boardHtml()}</div></div>
      <div class="c-cer-card sp-cert">
        <span class="c-cer-kicker" style="color:var(--role-premium)">Term sheet · signed</span>
        <h2 class="c-cer-title" id="cer-t" tabindex="-1">Company sold</h2>
        <div class="sp-cert-n"><span class="c-big c-num" id="cer-p">${before}</span><span class="c-dim"> Silent Partners</span></div>
        <div class="c-got" id="cer-got">
          <div style="--i:0"><img class="ds-art" src="../shared/ui/ui-gold.webp" alt=""><span>All gold, for good</span><b>×${mult(before).toFixed(2)} → ×${mult(after).toFixed(2)}</b></div>
          <div style="--i:1"><img class="ds-art" src="../shared/theme/seal_horn_plum.webp" alt=""><span>Dividends for Bylaws</span><b>+${div}</b></div>
          <div style="--i:2"><img class="ds-art" src="../shared/ui/ui-dungeons.webp" alt=""><span>Back to D${PLANS[S.mode].depth}</span><b>about ${S.mode === 'first' ? '20' : '40'} min</b></div>
        </div>
        <svg class="sp-sig" viewBox="0 0 220 40" aria-hidden="true"><path d="M6 30 C 20 4, 30 36, 44 18 S 66 8, 74 26 S 96 34, 108 14 C 116 4, 124 34, 138 24 S 170 10, 182 22 L 214 18" /></svg>
        <span class="sp-sigline c-cap">The Infernal Board, on behalf of you<img class="sp-seal" src="../shared/theme/seal_horn_ember.webp" alt=""></span>
      </div>
      <p class="sp-quote">“We look forward to never visiting.”<small>the Silent Partners</small></p>
      <button type="button" class="ds-btn ds-btn--primary ds-press sp-go" id="cer-go">Start the new run</button>`;
    cer.hidden = false; void cer.offsetWidth; cer.classList.add('is-open'); DS.sound('whoosh');
    setTimeout(() => $('#cer-t').focus({ preventScroll: true }), 80);
    const sig = cer.querySelector('.sp-sig path'); const len = 420; sig.style.strokeDasharray = len; sig.style.strokeDashoffset = len;
    const t = (ms) => DS.ms(DS.reduced() ? Math.min(ms, 200) : ms);
    setTimeout(() => { cer.querySelectorAll('.sp-inv').forEach((x) => x.classList.add('is-in')); DS.sound('page'); }, t(150));
    setTimeout(() => { sig.style.transition = `stroke-dashoffset ${t(900)}ms cubic-bezier(.6,0,.35,1)`; sig.style.strokeDashoffset = 0; DS.sound('flip'); }, t(700));
    setTimeout(() => { C.stamp(cer.querySelector('.sp-sigline'), { img: '../shared/theme/seal_horn_ember.webp', w: 84, dx: 96, dy: -18, sound: 'seal', haptic: 'heavy' }); setTimeout(() => cer.querySelector('.sp-seal').classList.add('is-on'), DS.ms(DS.reduced() ? 200 : 1150)); }, t(1650));
    setTimeout(() => {
      const odo = new DS.Odometer($('#cer-p'), before); odo.to(after, { duration: 1100 });
      cer.querySelectorAll('.sp-inv').forEach((x) => x.classList.add('is-act')); DS.sound('shower');
      DS.chits(cer.querySelector('.sp-table'), $('#cer-p'), 10, { img: '../shared/ui/ui-gold.webp' });
    }, t(2100));
    setTimeout(() => { cer.querySelectorAll('#cer-got > div').forEach((d) => d.classList.add('is-in')); DS.sound('fanfare'); DS.haptic('fanfare', $('#cer-got')); }, t(2900));
    $('#cer-go').onclick = () => { closeCeremony(); S.held = after; S.offer = 0; S.dividends += div; S.mode === 'first'; paint(false); renderBylaws(); show('bylaws'); C.toast(`New run · ${after} partners · ×${mult(after).toFixed(2)} on all gold`); };
  }
  function closeCeremony(silent) { cer.classList.remove('is-open'); setTimeout(() => { cer.hidden = true; }, silent ? 0 : DS.ms(220)); }

  /* ------------------------------------------------------------ Bylaws (bought with Dividends, permanent) */
  // @assets ../shared/company/talent_finance_09.webp ../shared/company/talent_hr_09.webp ../shared/company/talent_operations_05.webp ../shared/company/talent_hr_10.webp ../shared/ui/stat-gem_cluster.webp ../shared/company/talent_rnd_04.webp ../shared/company/talent_finance_05.webp
  const BYLAWS = [
    { id: 'parachute', name: 'Golden parachute', img: 'talent_finance_09', tiers: [3, 6, 10], v: (l) => `${l * 10}%`, d: 'Keep {v} of training at a sale' },
    { id: 'franchise', name: 'Franchise agreement', img: 'talent_hr_09', tiers: [5], v: () => '¼', d: 'Supervisors re-hire themselves at {v} level' },
    { id: 'pressure', name: 'Shareholder pressure', img: 'talent_operations_05', tiers: [4, 8], v: (l) => `${10 - 2 * l}`, d: 'Fast-track: only the last {v} re-clear' },
    { id: 'seat', name: 'Board seat', img: 'talent_hr_10', tiers: [3, 6], v: (l) => `${2 + l}`, d: 'Board Meeting envelopes stack to {v}' },
    { id: 'ir', name: 'Investor relations', img: 'stat-gem_cluster', dir: 'ui', tiers: [4, 8, 12], v: (l) => `+${l * 10}%`, d: '{v} gems from every source' },
    { id: 'souls', name: 'Soul exchange', img: 'talent_rnd_04', tiers: [3], v: () => '5 gems', d: 'Trade 1,000 spare souls for {v}' },
    { id: 'tray', name: 'Longer in-tray', img: 'talent_finance_05', tiers: [], pending: true, v: () => '45 min', d: 'In-tray 30 → {v} · waits on the idle guard' },
  ];
  function renderBylaws() {
    const el = $('#bylaws');
    el.innerHTML = `<div class="sp-divs"><img class="ds-art" src="../shared/theme/seal_horn_plum.webp" alt=""><div><span class="c-lab">Dividends</span><span class="c-big c-num">${S.dividends}</span></div>
      <p class="c-cap">Paid at every sale: 1 for each 10 new partners. Bylaws survive every sale.</p></div>` +
      BYLAWS.map((b) => {
        const l = S.bylaws[b.id] || 0; const max = b.tiers.length; const cost = b.tiers[l]; const done = !b.pending && l >= max;
        const pips = b.pending ? '' : `<span class="ds-pips" aria-hidden="true">${b.tiers.map((_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</span>`;
        const btn = b.pending ? `<span class="ds-badge ds-badge--lock">${DS.icon('lock')}Pending</span>`
          : done ? '<span class="c-cap c-up">Adopted</span>'
            : `<button type="button" class="ds-btn sp-buy ds-press${cost > S.dividends ? ' is-short' : ''}" data-law="${b.id}" aria-label="Adopt ${b.name}${max > 1 ? ' tier ' + (l + 1) : ''}: ${b.d.replace('{v}', b.v(l + 1))}, ${cost} dividends">
                <img class="ds-art" src="../shared/theme/seal_horn_plum.webp" alt="">${cost}</button>`;
        return `<div class="sp-law${b.pending ? ' is-pending' : ''}"><img class="ds-art" src="../shared/${b.dir || 'company'}/${b.img}.webp" alt="">
          <div><b>${b.name}</b>${pips}<span class="c-cap">${b.d.replace('{v}', done || b.pending ? b.v(Math.max(1, l)) : l ? `<b>${b.v(l)} → ${b.v(l + 1)}</b>` : `<b>${b.v(1)}</b>`)}</span></div>${btn}</div>`;
      }).join('');
  }
  function adopt(id) {
    const b = BYLAWS.find((x) => x.id === id); const l = S.bylaws[id] || 0; const cost = b.tiers[l]; const btn = $(`[data-law="${id}"]`);
    if (cost > S.dividends) { DS.nope(btn); C.toast(`Needs ${cost} dividends · sell again to earn more`); return; }
    S.dividends -= cost; S.bylaws[id] = l + 1; renderBylaws(); $('#div-n').textContent = S.dividends;
    const row = $(`[data-law="${id}"]`)?.closest('.sp-law') || [...document.querySelectorAll('.sp-law')].find((r) => r.textContent.includes(b.name));
    C.stamp(row, { img: '../shared/ui/stamp-approved.webp', w: 120, dx: 40 }); DS.haptic('success', row);
  }

  /* ------------------------------------------------------------ views, info */
  function show(v) {
    $('#sale').hidden = v !== 'sale'; $('#bylaws').hidden = v !== 'bylaws'; $('#dock').hidden = v !== 'sale';
    document.querySelectorAll('#seg button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v))); segPlace && segPlace();
  }
  function openInfo() {
    C.sheet({ title: 'Silent Partners', html: `<p class="ds-body" style="margin:0 0 8px">Sell the company and investors buy in. Each Silent Partner adds <b>+2% to all gold</b>, raids and branches, for good.</p>
      <div class="c-list">
        <div class="c-li"><img class="ds-art" src="../shared/ui/ui-gold.webp" alt=""><span><b>The offer</b><br><span class="c-cap">grows with all the gold you have ever earned</span></span><span></span></div>
        <div class="c-li"><img class="ds-art" src="../shared/ui/stamp-approved.webp" alt=""><span><b>When to sell</b><br><span class="c-cap">when the offer at least doubles your partners</span></span><span></span></div>
        <div class="c-li"><img class="ds-art" src="../shared/ui/ui-dungeons.webp" alt=""><span><b>Fast-track</b><br><span class="c-cap">all but your last 10 dungeons reopen cleared</span></span><span></span></div>
        <div class="c-li"><img class="ds-art" src="../shared/theme/seal_horn_plum.webp" alt=""><span><b>Dividends</b><br><span class="c-cap">1 per 10 new partners; they buy Bylaws</span></span><span></span></div>
      </div>` });
  }
  let toastT = 0;
  C.toast = (text) => {
    let t = $('#c-toast');
    if (!t) { t = document.createElement('div'); t.id = 'c-toast'; t.className = 'ds-toast'; t.setAttribute('role', 'status'); t.innerHTML = '<img class="ds-art" src="../shared/company/investor_05.webp" alt="" style="object-fit:cover;object-position:0 50%">'; t.innerHTML += '<p></p>'; C.app().appendChild(t); }
    t.querySelector('p').textContent = text; t.classList.add('is-open'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-open'), DS.ms(2400));
  };

  /* ------------------------------------------------------------ wire up */
  shell = C.mountShell({ tab: 'hq', gold: 1.9e6, souls: 2140, gems: 31, rank: 7, ring: 0.55, reviewLabel: 'review 4 of 9' });
  C.app().appendChild(cer);
  offerOdo = new DS.Odometer($('#offer'), 38);
  let segPlace = DS.segment($('#seg'), (i, b) => show(b.dataset.v));
  $('#sell').addEventListener('click', () => { if ($('#sell').getAttribute('aria-disabled') === 'true') { DS.nope($('#sell')); return; } DS.sound('stamp'); DS.haptic('heavy', $('#sell')); openCeremony(); });
  $('#info').addEventListener('click', openInfo);
  $('#bylaws').addEventListener('click', (e) => { const b = e.target.closest('[data-law]'); if (b) adopt(b.dataset.law); });
  $('#win').addEventListener('click', () => { DS.loop && DS.loop.stop(true); show('sale'); win(); });
  document.querySelectorAll('[data-st]').forEach((b) => b.addEventListener('click', () => { S.mode = b.dataset.st; document.querySelectorAll('[data-st]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); DS.loop && DS.loop.stop(true); reset(); }));

  window.PROTO = {
    period: 24000, viewports: true, wordBudget: 140,
    reset,
    steps: [
      [0, 'Run 2 at D9: 55 partners held (×2.10). The offer, +38, sits below the doubling mark; the advice says wait and what for', () => { S.mode = 'run2'; reset(); }],
      [1600, 'A raid is won: +3 partners waiting. The meter grows with every win, not only at a clear', () => win()],
      [3000, 'Another win: +4', () => win()],
      [4400, 'And another', () => win()],
      [5800, 'And another: the meter crosses +55, turns gold, "Doubles" stamps; the advice flips to "Good time to sell"', () => win()],
      [7800, 'Sell the company: one primary, the numbers already on it', () => DS.tap($('#sell'))],
      [8000, 'Ceremony: the boardroom, six partners take their seats, you sign, the seal thumps, the partner count rolls 55 → 111', null],
      [13800, 'Start the new run: the Bylaws tab opens with the Dividends just paid', () => DS.tap($('#cer-go'))],
      [15600, 'Adopt Golden parachute tier 2: keep 20% of training at every sale', () => DS.tap($('[data-law="parachute"]'))],
      [17400, 'Not enough dividends for Investor relations: the button says so, no dead end', () => DS.tap($('[data-law="ir"]'))],
      [19400, 'Back to the sale tab: the offer starts again at +0, the multiplier is the new one', () => DS.tap($('#seg button[data-v="sale"]'))],
    ],
  };
})();
