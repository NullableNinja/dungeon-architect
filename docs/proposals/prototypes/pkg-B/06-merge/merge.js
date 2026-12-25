/* Package B · 06 The merge preview: totals on top, one row per Merger, who stays, vouchers back, one confirmation. */
(function () {
  'use strict';
  const DS = window.DS, BK = window.BK, D = window.CREW, $ = BK.$, $$ = BK.$$;
  const app = $('#app'), room = $('#room');
  const shell = DS.mountShell(app, { tab: 'town', gold: D.gold, souls: D.souls, gems: D.gems, compact: true }); // compact Defend: this screen's own primary is the one tomato (doc 51 M-c)
  BK.patchRank(shell);
  const byUid = Object.fromEntries(D.monsters.map((m) => [m.uid, m]));
  const S = { keep: 'level', eco: 'lite', on: new Set(), done: false };
  const T = D.mergeTotals;

  // one Merger under the chosen rule. 'level' is the engine today (autoMergeMonsters); 'power' is the proposal (estimate: +15% on the keeper).
  function plan(mg) {
    const trio = [mg.keep, ...mg.donors].map((u) => byUid[u]);
    if (S.keep === 'level') return { id: mg.keep, keep: byUid[mg.keep], donors: mg.donors.map((u) => byUid[u]), before: trio.reduce((t, m) => t + m.power, 0), after: mg.keepPowerAfter, keepBefore: mg.keepPowerBefore, fee: mg.fee, from: mg.from, to: mg.to, est: false };
    const s = trio.slice().sort((a, b) => b.power - a.power);
    return { id: mg.keep, keep: s[0], donors: s.slice(1), before: trio.reduce((t, m) => t + m.power, 0), after: Math.round(s[0].power * 1.15), keepBefore: s[0].power, fee: mg.fee, from: mg.from, to: mg.to, est: true };
  }
  function totals() {
    const ps = D.merges.filter((mg) => S.on.has(mg.keep)).map(plan); const k = ps.length;
    const postedDonors = ps.reduce((t, p) => t + p.donors.filter((d) => d.post).length, 0); const idleKeepers = ps.filter((p) => !p.keep.post && p.donors.some((d) => d.post)).length + ps.filter((p) => !p.keep.post && !p.donors.some((d) => d.post)).length;
    const emptied = Math.max(0, postedDonors - idleKeepers);
    const power = T.powerBefore - ps.reduce((t, p) => t + p.before, 0) + ps.reduce((t, p) => t + p.after, 0);
    const heads = T.staffBefore - 2 * k;
    const nextToday = Math.round(D.hire.todayNext * 1.07 ** (heads - 33)); const next = S.eco === 'lite' ? Math.min(nextToday, D.hire.lite) : nextToday;
    return { ps, k, emptied, power, heads, next, fees: ps.reduce((t, p) => t + p.fee, 0), vouchers: S.eco === 'lite' ? k : 0, est: S.keep === 'power' };
  }
  function render() {
    const t = totals(); const pct = Math.round((t.power / T.powerBefore - 1) * 100);
    const refill = t.emptied - Math.min(t.vouchers, t.emptied);
    $('#sum').innerHTML = `<dl class="bk-ledger">
      <div class="is-loss"><dt>Payroll</dt><dd>${T.staffBefore} → ${t.heads} <small>${2 * t.k} leave</small></dd></div>
      <div class="${t.emptied ? 'is-loss' : ''}"><dt>Desks filled</dt><dd>${T.postedBefore} → ${T.postedBefore - t.emptied} <small>${t.emptied} left empty</small></dd></div>
      <div class="${pct < 0 ? 'is-loss' : 'is-gain'}"><dt>Crew power${t.est ? ' (estimate)' : ''}</dt><dd>${BK.k(T.powerBefore)} → ${BK.k(t.power)} <small>${pct > 0 ? '+' : ''}${pct}%</small></dd></div>
      <div class="${t.vouchers ? 'is-gain' : ''}"><dt>Free-hire vouchers back${S.eco === 'lite' ? ' <span class="bk-proposed">R2</span>' : ''}</dt><dd>${t.vouchers ? '+' + t.vouchers : 'none'} <small>${t.emptied ? (refill ? `refill: ${refill} to hire` : 'refills every empty desk') : ''}</small></dd></div>
      <div><dt>Next hire</dt><dd>${BK.n(D.hire.todayNext * (S.eco === 'lite' ? 0 : 1) || D.hire.lite)} → ${BK.n(t.next)}</dd></div>
      <div><dt>Fees</dt><dd>${BK.n(t.fees)} gold</dd></div></dl>`;
    $('#count').textContent = `${D.merges.length} Mergers ready · ${t.k} ticked`;
    $('#list').innerHTML = D.merges.map((mg) => { const p = plan(mg); const on = S.on.has(mg.keep); const stronger = p.donors.filter((d) => d.power > p.keepBefore);
      const empties = p.donors.filter((d) => d.post);
      return `<div class="mg-row${on ? '' : ' is-off'}" role="listitem" data-row="${mg.keep}">
        <button type="button" class="mg-tick ds-press" role="checkbox" aria-checked="${on}" data-tick="${mg.keep}" aria-label="Include ${p.keep.name}'s Merger"><span>${DS.icon('check')}</span></button>
        <span class="mg-trio" aria-hidden="true">${S.done && on ? '<img src="../shared/ui/stamp-merged.webp" alt="" style="width:92px;margin-top:12px;mix-blend-mode:multiply">' : [p.keep, ...p.donors].map((m, i) => `<span class="mg-f ${i ? 'is-leave' : 'is-keep'}" style="--rc:var(--r-${m.rarity})">${BK.face(m.look)}</span>`).join('')}</span>
        <span class="mg-txt"><b>${p.keep.name} stays</b><span class="mg-gain">+15% · ${BK.n(p.keepBefore)} → ${BK.n(p.after)}${p.est ? ' est.' : ''}</span>
          <span class="mg-loss">${p.donors.map((d) => d.name).join(', ')} leave · ${empties.length ? `${empties.length} desk${empties.length > 1 ? 's' : ''} empty` : 'both idle'}</span>
          ${stronger.length ? `<span class="mg-warn">${stronger.length === 2 ? 'Both are' : stronger[0].name + ' is'} stronger</span>` : ''}</span></div>`; }).join('');
    $('#keep-v').textContent = S.keep === 'level' ? 'Highest level' : 'Strongest';
    const go = $('#go');
    if (S.done) { $('#go-t').textContent = 'Merged'; $('#go-s').textContent = 'Vouchers are in the Tavern'; go.setAttribute('aria-disabled', 'true'); return; }
    $('#go-t').textContent = t.k ? `Merge ${t.k} · ${BK.n(t.fees)} gold` : 'Tick a Merger'; $('#go-s').textContent = t.k ? `${2 * t.k} leave · ${t.emptied} desks empty · +${t.vouchers} vouchers` : 'Nothing ticked';
    if (!t.k || t.fees > shell.odo.gold.value) go.setAttribute('aria-disabled', 'true'); else go.removeAttribute('aria-disabled');
    go.setAttribute('aria-label', `${$('#go-t').textContent}. ${$('#go-s').textContent}`);
  }
  $('#list').addEventListener('click', (e) => { const b = e.target.closest('[data-tick]'); if (!b || S.done) return; const u = b.dataset.tick; if (S.on.has(u)) S.on.delete(u); else S.on.add(u); DS.sound('tap'); DS.haptic('tick', b); render(); });
  $('#keep').addEventListener('click', (e) => BK.popover(app, e.currentTarget, `<div class="ds-popover-title"><span class="ds-cap-label">Who stays in each Merger</span></div>` + BK.opts([
    ['level', 'Highest level', 'Today\'s rule'], ['power', 'Strongest', 'Proposed: keeps the best monster, power is an estimate']], S.keep), { title: 'Who stays', width: 290, onPick: (v) => { S.keep = v; render(); } }));
  $('#info').addEventListener('click', () => BK.sheet(app, `<div class="ds-ov-head"><h2 class="ds-h1" tabindex="-1">How Mergers work</h2><button type="button" class="ds-close ds-press" data-close aria-label="Close"><span data-icon="close"></span></button></div>
    <div class="ds-ov-body"><p class="ds-body" style="margin-top:0">Three of the same type and rarity become one of the next rarity with +15% stats. Two leave the payroll; their gear goes to the stockroom.</p>
    <p class="ds-body">Worth it when you have more monsters than desks. Locked monsters and anyone defending a raid are left out.</p></div>`, { title: 'How Mergers work' }));
  $('#go').addEventListener('click', (e) => {
    const b = e.currentTarget; if (b.getAttribute('aria-disabled') === 'true') { DS.nope(b); return; }
    const t = totals(); const scrim = document.createElement('div'); scrim.className = 'ds-scrim'; const pop = document.createElement('section'); pop.className = 'ds-popup'; pop.setAttribute('role', 'alertdialog'); pop.setAttribute('aria-labelledby', 'cf-t');
    pop.innerHTML = `<h2 class="ds-h1" id="cf-t" tabindex="-1">Merge ${t.k}?</h2><p class="ds-body">${2 * t.k} monsters leave the payroll and ${t.emptied} desks go empty${t.vouchers ? `. You get ${t.vouchers} free-hire vouchers back` : ''}.</p>
      <div class="ds-popup-actions"><button type="button" class="ds-btn ds-btn--primary ds-press" data-yes>Merge ${t.k} · ${BK.n(t.fees)} gold</button><button type="button" class="ds-btn ds-btn--ghost ds-press" data-no>Not now</button></div>`;
    app.appendChild(scrim); app.appendChild(pop);
    DS.queue.push({ kind: 'popup', open(done) { void pop.offsetWidth; scrim.classList.add('is-open'); pop.classList.add('is-open'); DS.sound('seal'); setTimeout(() => $('#cf-t', pop).focus({ preventScroll: true }), DS.ms(60));
      const close = () => { pop.classList.remove('is-open'); scrim.classList.remove('is-open'); setTimeout(() => { pop.remove(); scrim.remove(); }, DS.ms(220)); done(); };
      $('[data-no]', pop).onclick = close; scrim.onclick = close; $('[data-yes]', pop).onclick = () => { close(); commit(t); }; }, close: () => {} });
  });
  function commit(t) {
    shell.odo.gold.to(shell.odo.gold.value - t.fees); DS.bump(shell.coinEl('gold'));
    t.ps.forEach((p, i) => setTimeout(() => {
      const row = $(`[data-row="${p.id}"]`); if (!row) return; const fx = DS.fxLayer(row); const r = DS.rel(row.querySelector('.mg-trio'), fx);
      if (!DS.reduced()) { const s = document.createElement('div'); s.className = 'mg-slam'; s.style.left = (r.cx - 80) + 'px'; s.style.top = (r.cy - 80) + 'px'; fx.appendChild(s);
        s.animate([{ backgroundPosition: '0 0' }, { backgroundPosition: '-640px 0' }], { duration: DS.ms(360), easing: 'steps(4)' }).onfinish = () => s.remove(); }
      DS.sound('stamp'); DS.haptic('medium', row); row.querySelector('.mg-trio').innerHTML = `<img src="../shared/ui/stamp-merged.webp" alt="" style="width:110px;margin-top:10px;mix-blend-mode:multiply">`;
    }, DS.ms(i * 220)));
    setTimeout(() => { if (t.vouchers) DS.chits($('#sum'), shell.bar.querySelector('[data-tab="town"]'), Math.min(8, t.vouchers + 2), { img: '../shared/ui/stamp-hired.webp', size: 30 });
      S.done = true; render(); DS.sound('fanfare'); BK.toast(app, `${t.k} merged${t.vouchers ? ` · ${t.vouchers} free-hire vouchers in the Tavern` : ''}`, { img: '../shared/ui/stamp-merged.webp', tone: 'var(--role-crew)', ms: 3000 }); }, DS.ms(t.ps.length * 220 + 200));
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-eco]'); if (!b) return; S.eco = b.dataset.eco; $$('[data-eco]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); render(); });
  shell.bar.addEventListener('click', (e) => { const t = e.target.closest('[data-tab]'); if (!t) return; if (t.dataset.tab === 'crew') location.href = '../02-crew/index.html'; if (t.dataset.tab === 'town') location.href = '../01-town/index.html'; });

  window.G = {
    reset() { DS.queue.clear(); $$('.ds-popup, .ds-sheet, .ds-scrim:not(.ds-scrim--clear)', app).forEach((x) => x.remove()); S.keep = 'level'; S.done = false; S.on = new Set(D.merges.map((m) => m.keep)); shell.odo.gold.set(D.gold); room.scrollTop = 0; render(); },
    tap(sel) { const el = $(sel, app); el && DS.tap(el); }, pick(v) { const o = $(`.ds-popover [data-v="${v}"]`, app); o && DS.tap(o); },
    flash(u) { const r = $(`[data-row="${u}"]`); if (!r) return; r.scrollIntoView({ block: 'nearest', behavior: DS.reduced() ? 'auto' : 'smooth' }); r.classList.remove('is-flash'); void r.offsetWidth; r.classList.add('is-flash'); },
  };
  G.reset();
})();
