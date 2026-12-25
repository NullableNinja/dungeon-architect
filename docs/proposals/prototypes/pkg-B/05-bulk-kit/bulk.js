/* Package B · 05 The bulk kit: the same order-size control and commit in the Tavern, the Forge and Staffing, plus auto-maintain. */
(function () {
  'use strict';
  const DS = window.DS, BK = window.BK, D = window.CREW, $ = BK.$, $$ = BK.$$;
  const app = $('#app');
  const shell = DS.mountShell(app, { tab: 'town', gold: D.gold, souls: D.souls, gems: D.gems, compact: true }); // compact Defend: this screen's own primary is the one tomato (doc 51 M-c)
  BK.patchRank(shell);
  const S = { ctx: 'hire', bones: D.bones, gold: D.gold, need: 60, idle: 9, auto: false, budget: 1, worn: [], bulk: null };

  // the Forge's plan: front-line staff first (frontier dungeon, then power), one level at a time round the worn items (engine prices)
  function wornList() {
    const ms = D.monsters.slice().sort((a, b) => (b.post ? b.post.n : 0) - (a.post ? a.post.n : 0) || b.power - a.power);
    return ms.flatMap((m) => Object.values(m.gear).map((it) => Object.assign({}, it)));
  }
  function forgePlan(mode) {
    const items = S.worn.map((it) => Object.assign({}, it)); let bones = 0, gold = 0, levels = 0; const touched = new Set();
    if (mode === 'all') { items.forEach((it) => { const c = BK.forgeCost(it); bones += c.bones; gold += c.gold; levels++; }); return { levels, bones, gold, items: items.length }; }
    const cap = mode === '1' ? 1 : mode === '10' ? 10 : Infinity; let progress = true;
    while (progress && levels < cap) { progress = false; for (let i = 0; i < items.length && levels < cap; i++) { const c = BK.forgeCost(items[i]); if (bones + c.bones <= S.bones || mode !== 'max' && mode !== 'all' && bones + c.bones > S.bones && false) { bones += c.bones; gold += c.gold; items[i].level++; levels++; touched.add(i); progress = true; } } }
    return { levels, bones, gold, items: touched.size };
  }
  const CTX = {
    hire: { modes: ['1', '10', 'max'], key: 'tavern',
      head: () => `<div class="bu-head"><img class="ds-art" src="../shared/ui/ui-tavern.webp" alt=""><span><b>Tavern: hire</b><small>${S.need} desks to fill · back-office rate 107 (proposed)</small></span></div>
        <div class="bu-stock"><span class="ds-stat"><img class="ds-art" src="../shared/ui/ui-gold.webp" alt=""><span><small>Gold</small><b>${BK.k(S.gold)}</b></span></span><span class="ds-stat"><img class="ds-art" src="../shared/ui/ui-crew.webp" alt=""><span><small>Open desks</small><b>${S.need}</b></span></span></div>`,
      get(m) { const n = m === 'max' ? Math.min(S.need, Math.floor(S.gold / 107)) : +m; const cost = n * 107;
        return { n, cost, line: m === 'max' ? `<b>Max: ${n}</b> · fills ${n >= S.need ? 'every' : n + ' of ' + S.need} empty desk${n === 1 ? '' : 's'} · ${BK.n(cost)} gold` : `<b>${n} hire${n > 1 ? 's' : ''}</b> · ${BK.n(cost)} gold · ${Math.max(0, S.need - n)} desks still open`,
          label: `Hire ${n} · ${BK.n(cost)}`, sub: `+${n} staff`, short: !n || cost > S.gold, reason: !n ? 'Every desk is full' : `Need ${BK.k(cost - S.gold)} more gold` }; },
      commit(q) { S.gold -= q.cost; S.need -= q.n; shell.odo.gold.to(S.gold); DS.bump(shell.coinEl('gold')); return `${q.n} hired · ${S.need} desks open`; } },
    forge: { modes: ['1', '10', 'max', 'all'], key: 'forge',
      head: () => { const all = forgePlan('all'); return `<div class="bu-head"><img class="ds-art" src="../shared/ui/ui-blacksmith.webp" alt=""><span><b>Forge: upgrade worn gear</b><small>${S.worn.length} worn items · front-line staff first · +1 for all: ${BK.n(all.bones)} bones</small></span></div>
        <div class="bu-stock"><span class="ds-stat"><img class="ds-art" src="../shared/ui/stat-bones.webp" alt=""><span><small>Bones</small><b id="bn">${BK.n(S.bones)}</b></span></span><span class="ds-stat"><img class="ds-art" src="../shared/ui/ui-gold.webp" alt=""><span><small>Gold</small><b>${BK.k(S.gold)}</b></span></span></div>`; },
      get(m) { const p = forgePlan(m); const short = p.bones > S.bones || p.levels === 0;
        const line = m === 'all' ? `<b>All: +1 on every worn item</b> · ${p.items} items · ${BK.n(p.bones)} bones` : m === 'max' ? `<b>Max: +${p.levels} levels</b> on ${p.items} items · ${BK.n(p.bones)} bones · ${BK.n(p.gold)} gold` : `<b>+${p.levels} level${p.levels > 1 ? 's' : ''}</b> · ${BK.n(p.bones)} bones · ${BK.n(p.gold)} gold`;
        return { p, line, short, label: m === 'all' ? `Upgrade all ${p.items} · ${BK.n(p.bones)} bones` : `Upgrade +${p.levels} · ${BK.n(p.bones)} bones`, sub: `${BK.n(p.gold)} gold too · power up front-line first`,
          reason: p.levels === 0 ? 'Need more bones for even one level' : `Need ${BK.n(p.bones - S.bones)} more bones · try Max`, reasonText: `Need ${p.bones - S.bones} more bones. Try Max` }; },
      commit(q) { const before = S.bones; S.bones -= q.p.bones; S.gold -= q.p.gold; shell.odo.gold.to(S.gold); shell.odo.bones && shell.odo.bones.to(S.bones);
        const bn = $('#bn'); if (bn) new DS.Odometer(bn, before).to(S.bones); return `+${q.p.levels} levels on ${q.p.items} items`; } },
    post: { modes: ['1', 'all'], key: 'post',
      head: () => `<div class="bu-head"><img class="ds-art" src="../shared/ui/emblem-relocate.webp" alt=""><span><b>Staffing: post the break room</b><small>${S.idle} idle · ${S.need + S.idle} desks open · strongest to boss rooms first</small></span></div>
        <div class="bu-plan"><dl class="bk-ledger"><div><dt>Next up</dt><dd>${S.idle ? 'Cragwell → D5 Minion room' : 'Nobody idle'}</dd></div><div><dt>Swaps a stronger idle in</dt><dd>${S.idle ? 'yes, where it helps by 5%' : '-'}</dd></div></dl></div>`,
      get(m) { const n = m === 'all' ? S.idle : Math.min(1, S.idle); const left = S.need + S.idle - n;
        return { n, line: `<b>${m === 'all' ? 'All' : 'One'}: post ${n}</b> · ${left} desks still empty after`, label: n ? `Post ${n} from the break room` : 'Break room is empty', sub: `then ${left} empty · hire them on the next line`, short: !n, reason: 'Nobody idle · hire instead' }; },
      commit(q) { S.idle -= q.n; return `${q.n} posted · ${S.need + S.idle} desks open`; } },
  };
  function renderCard() {
    const c = CTX[S.ctx]; $('#card').innerHTML = c.head() + (S.ctx === 'post' && S.need ? `<button type="button" class="ds-btn ds-btn--secondary bu-next ds-press" id="hire-rest">Hire the other ${S.need} · ${BK.n(S.need * 107)} gold</button>` : '');
    $('#hire-rest')?.addEventListener('click', () => { DS.tap($('#ctx [data-c="hire"]')); });
    $('#auto').innerHTML = S.ctx === 'forge' ? `<div class="bu-auto"><button type="button" class="ds-switch ds-press" id="auto-sw" role="switch" aria-checked="${S.auto}"><span>Auto-upgrade after each raid<small>Spends a share of the bones each raid brings in; never touches locked loadouts</small></span><span class="ds-switch-track"></span></button>
        <div class="ds-seg bu-budget" id="budget" role="group" aria-label="Budget">${['25%', '50%', '75%', '100%'].map((t, i) => `<button type="button" aria-pressed="${i === S.budget}">${t}</button>`).join('')}</div>
        <p class="bu-last">${S.auto ? `Last raid: 340 new bones · ${['85', '170', '255', '340'][S.budget]} spent · +${[4, 7, 11, 14][S.budget]} levels` : 'Off. The Forge level raises the cap (Lv 3: up to 50%).'}</p></div>`
      : `<span class="ds-cap-label">Same parts, same rules</span><p class="bu-last" style="margin-top:4px">Order size: Package D Segment. Commit: Package D primary Button with disabled-with-reason. ${S.ctx === 'hire' ? 'Max never over-hires: it stops at your empty desks.' : 'All in Staffing posts everyone idle, then offers hires for the rest.'}</p>`;
    if (S.ctx === 'forge') { DS.segment($('#budget'), (i) => { S.budget = i; renderCard(); }); $('#auto-sw').addEventListener('click', () => { S.auto = !S.auto; DS.sound('flip'); DS.haptic('tick', $('#auto-sw')); renderCard(); }); }
  }
  function mount() {
    const c = CTX[S.ctx];
    S.bulk = BK.bulk($('#bulk'), { key: c.key, modes: c.modes, groupLabel: 'Order size', get: c.get,
      onCommit(mode, q, btn) { const msg = c.commit(q); DS.sound(S.ctx === 'forge' ? 'stamp' : 'claim'); DS.haptic('success', btn); DS.floatText(btn, msg.split(' · ')[0], { cls: 'is-good is-big' }); BK.toast(app, msg, { img: S.ctx === 'forge' ? '../shared/ui/ui-blacksmith.webp' : '../shared/ui/stamp-hired.webp' }); renderCard(); S.bulk.render(); } });
  }
  const placeCtx = DS.segment($('#ctx'), (i, b) => { S.ctx = b.dataset.c; $$('#ctx button').forEach((x) => x.setAttribute('aria-selected', String(x === b))); renderCard(); mount(); });

  window.K = {
    reset() { DS.queue.clear(); Object.assign(S, { ctx: 'hire', bones: D.bones, gold: D.gold, need: 60, idle: 9, auto: false, budget: 1 }); S.worn = wornList();
      Object.assign(BK._bulkMemory, { tavern: '1', forge: 'max', post: '1' }); shell.odo.gold.set(D.gold); shell.odo.bones && shell.odo.bones.set(D.bones);
      $$('#ctx button').forEach((x) => { x.setAttribute('aria-pressed', String(x.dataset.c === 'hire')); x.setAttribute('aria-selected', String(x.dataset.c === 'hire')); });
      placeCtx(); renderCard(); mount(); },
    qty(m) { const b = $(`.bk-qty [data-m="${m}"]`); b && DS.tap(b); }, ctx(c) { DS.tap($(`#ctx [data-c="${c}"]`)); }, tap(sel) { const el = $(sel, app); el && DS.tap(el); },
  };
  K.reset();
})();
