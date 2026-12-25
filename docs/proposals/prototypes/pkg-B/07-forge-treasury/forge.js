/* Package B · 07 The Forge (optimise and upgrade all, auto-upgrade, auto-judge) and the Treasury (free crates, x10, the chest moment). */
(function () {
  'use strict';
  const DS = window.DS, BK = window.BK, D = window.CREW, $ = BK.$, $$ = BK.$$;
  const app = $('#app');
  const shell = DS.mountShell(app, { tab: 'town', gold: D.gold, souls: D.souls, gems: D.gems, compact: true }); // compact Defend: this screen's own primary is the one tomato (doc 51 M-c)
  BK.patchRank(shell);
  const S = { room: 'forge', bones: D.bones, levels: 0, worn: [], mons: [], free: 2, qty: '1', auto: false, bulk: null };
  // opened chests: ../shared/ui/chest-supply_open.webp (named here so tools/sync.py copies it)
  const GEAR = ['../shared/gear/weapon_mace_02.webp', '../shared/gear/armor_vest_01.webp', '../shared/gear/trinket_mug_01.webp', '../shared/gear/weapon_dagger_01.webp', '../shared/gear/armor_boots_02.webp',
    '../shared/gear/trinket_coin_01.webp', '../shared/gear/weapon_bow_01.webp', '../shared/gear/armor_helm_01.webp', '../shared/gear/trinket_stamp_01.webp', '../shared/gear/weapon_staff_02.webp'];

  /* ---------------------------------------------------------------- the Forge plan (engine prices, front-line staff first) */
  function setup() {
    S.mons = D.monsters.slice().sort((a, b) => (b.post ? b.post.n : 0) - (a.post ? a.post.n : 0) || b.power - a.power).map((m) => Object.assign({}, m, { gear: JSON.parse(JSON.stringify(m.gear)) }));
    S.worn = S.mons.flatMap((m) => Object.values(m.gear));
  }
  function plan(mode) {
    const items = S.worn.map((it) => ({ it, level: it.level })); let bones = 0, gold = 0, levels = 0; const touched = new Set();
    if (mode === 'all') { items.forEach((x) => { const c = BK.forgeCost(x); bones += c.bones; gold += c.gold; levels++; touched.add(x.it); }); return { levels, bones, gold, items: touched.size, touched }; }
    const cap = mode === '1' ? 1 : mode === '10' ? 10 : Infinity; let progress = true;
    while (progress && levels < cap) { progress = false; for (const x of items) { if (levels >= cap) break; const c = BK.forgeCost({ level: x.level, rarity: x.it.rarity }); if (bones + c.bones <= S.bones) { bones += c.bones; gold += c.gold; x.level++; levels++; touched.add(x.it); progress = true; } } }
    return { levels, bones, gold, items: touched.size, touched, items2: items };
  }
  function renderRows() {
    $('#rows').innerHTML = S.mons.slice(0, 8).map((m) => { const cost = Object.values(m.gear).reduce((t, it) => t + BK.forgeCost(it).bones, 0);
      return `<div class="ds-card fg-row">${BK.face(m.look)}<span><span class="ds-row-title" style="font-size:var(--t-body)">${m.name}</span><span class="fg-items">${Object.values(m.gear).map((it) => `<span class="fg-it" data-r="${it.rarity}"><img src="${it.art}" alt=""><b>${it.level}</b></span>`).join('')}</span></span>
        <button type="button" class="ds-btn ds-btn--buy ds-press" data-one="${m.uid}" aria-label="Upgrade ${m.name}'s three items by one level for ${cost} bones">+1 all · ${cost}</button></div>`; }).join('') + `<p class="ds-caption" style="color:var(--text-2)">and 25 more monsters</p>`;
  }
  function mountForge() {
    BK._bulkMemory.forge = BK._bulkMemory.forge || 'max';
    S.bulk = BK.bulk($('#bulk'), { key: 'forge', modes: ['1', '10', 'max', 'all'], groupLabel: 'How much to upgrade',
      get(m) { const p = plan(m); const short = p.bones > S.bones || p.levels === 0;
        return { p, short, line: m === 'all' ? `<b>All: +1 on all ${p.items} worn items</b> · ${BK.n(p.bones)} bones` : `<b>${m === 'max' ? 'Max: ' : ''}+${p.levels} level${p.levels === 1 ? '' : 's'}</b> on ${p.items} item${p.items === 1 ? '' : 's'} · ${BK.n(p.bones)} bones · ${BK.n(p.gold)} gold${S.levels ? '' : ' · 4 better spares equipped first'}`,
          label: p.levels ? (m === 'max' ? `Optimise and upgrade · +${p.levels}` : m === 'all' ? `Upgrade all ${p.items} · ${BK.n(p.bones)} bones` : `Upgrade +${p.levels} · ${BK.n(p.bones)} bones`) : 'Optimise and upgrade',
          sub: `${BK.n(p.bones)} bones · ${BK.n(p.gold)} gold · front-line staff first`, reason: p.levels === 0 ? 'Out of bones · salvage spares or raid' : `Need ${BK.n(p.bones - S.bones)} more bones · try Max`, reasonText: 'Not enough bones' }; },
      onCommit(m, q, btn) {
        const before = S.bones; S.bones -= q.p.bones; S.levels += q.p.levels; shell.odo.gold.to(shell.odo.gold.value - q.p.gold);
        q.p.items2 && q.p.items2.forEach((x) => { x.it.level = x.level; });
        new DS.Odometer($('#bones'), before).to(S.bones); new DS.Odometer($('#lv'), S.levels - q.p.levels).to(S.levels);
        DS.sound('stamp'); DS.haptic('success', btn); DS.floatText(btn, `+${q.p.levels} levels`, { cls: 'is-good is-big', rise: 44, hold: 600 }); sparks();
        renderRows(); $$('.fg-it', $('#rows')).forEach((el, i) => setTimeout(() => el.classList.add('is-tick'), DS.ms(i * 40)));
        BK.toast(app, `+${q.p.levels} levels on ${q.p.items} items · ${BK.n(q.p.bones)} bones`, { img: '../shared/ui/ui-blacksmith.webp' }); S.bulk.render();
      } });
  }
  function sparks() {
    const a = $('.fg-anvil'); if (!a || DS.reduced()) return; const fx = DS.fxLayer(a); const r = DS.rel(a, fx);
    for (let k = 0; k < 2; k++) { const s = document.createElement('div'); s.style.cssText = `position:absolute;left:${r.cx - 70 + k * 30}px;top:${r.y - 50}px;width:140px;height:140px;background:url(../shared/fx/hit_spark.webp) 0 0/560px 140px;`;
      fx.appendChild(s); s.animate([{ backgroundPosition: '0 0' }, { backgroundPosition: '-560px 0' }], { duration: DS.ms(380), delay: DS.ms(k * 160), easing: 'steps(4)', fill: 'both' }).onfinish = () => s.remove(); }
  }
  /* ---------------------------------------------------------------- the Treasury */
  function renderTreasury() {
    $('#free').className = 'ts-shelf' + (S.free ? '' : ' is-empty');
    $('#free').innerHTML = `<div class="ts-crate"><img src="../shared/ui/chest-supply_closed.webp" alt="">${S.free ? '<span class="ds-badge ds-badge--count is-free">1</span>' : ''}<b>Milestone crate</b><small>Every 8th raid</small></div>
      <div class="ts-crate"><img src="../shared/ui/chest-supply_closed.webp" alt="">${S.free > 1 ? '<span class="ds-badge ds-badge--count is-free">1</span>' : ''}<b>Daily crate</b><small>${S.free > 1 ? 'Waiting · never expires' : 'Next in 21 h'}</small></div>`;
    const sup = D.chests.supply * +S.qty;
    $('#buy').innerHTML = `<div class="ts-chest"><img src="../shared/ui/chest-supply_closed.webp" alt=""><span><b>Supply Crate · 2 items</b><small>Item level 11 at Dungeon 6 · ${BK.n(D.chests.supply)} gold each</small>
        <span class="ts-act"><span class="ds-seg" role="group" aria-label="How many crates" id="cq"><button type="button" data-qty="1" aria-pressed="${S.qty === '1'}">x1</button><button type="button" data-qty="10" aria-pressed="${S.qty === '10'}">x10</button></span>
        <button type="button" class="ds-btn ds-btn--buy ds-press" data-open="supply" aria-label="Open ${S.qty} Supply Crate${S.qty === '1' ? '' : 's'} for ${sup} gold">Open x${S.qty} · <span class="ds-price"><img class="ds-art" src="../shared/ui/ui-gold.webp" alt="">${BK.k(sup)}</span></button></span></span></div>
      <div class="ts-chest"><img src="../shared/ui/chest-rare_closed.webp" alt=""><span><b>Rare Chest · 3 items, one Rare or better</b><small>40 gems · you have 22</small><span class="ds-bar"><i style="--v:.55"></i></span>
        <span class="ts-act" style="grid-template-columns:1fr"><button type="button" class="ds-btn ds-btn--buy ds-press" aria-disabled="true" data-nope="Need 18 more gems: gems come from dungeon stars and Case Files">Open · 40 gems</button></span><span class="ds-reason">Need 18 more gems</span></span></div>
      <div class="ts-chest"><img src="../shared/ui/chest-legendary_closed.webp" alt=""><span><b>Legendary Chest · 4 items, one Epic or better</b><small>120 gems · a Legendary within 10 opens (0 of 10 so far)</small><span class="ds-bar"><i style="--v:.18"></i></span></span></div>`;
    DS.segment($('#cq'), (i, b) => { S.qty = b.dataset.qty; renderTreasury(); });
    treasuryDock();
  }
  function treasuryDock() {
    $('#bulk').classList.remove('bk-bulk');
    $('#bulk').innerHTML = S.free ? `<button type="button" class="ds-btn ds-btn--primary ds-btn--wide ds-press" data-free><span class="ds-btn-stack"><span>Open ${S.free} free crate${S.free > 1 ? 's' : ''}</span><small>${S.free * 2} items · auto-judged</small></span></button>`
      : `<button type="button" class="ds-btn ds-btn--primary ds-btn--wide ds-press" data-open="supply"><span class="ds-btn-stack"><span>Open x${S.qty} Supply Crate${S.qty === '1' ? '' : 's'} · ${BK.k(D.chests.supply * +S.qty)}</span><small>${+S.qty * 2} items · auto-judged</small></span></button>`;
  }
  const MIX = { 2: ['common', 'uncommon'], 4: ['common', 'uncommon', 'common', 'rare'], 20: ['common', 'common', 'uncommon', 'common', 'rare', 'common', 'common', 'uncommon', 'common', 'common', 'uncommon', 'common', 'common', 'rare', 'common', 'uncommon', 'common', 'common', 'uncommon', 'common'] };
  function openChest(n, art, title) {
    const items = MIX[n] || MIX[4]; const el = document.createElement('section'); el.className = 'ts-open'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'op-t');
    const worn = items.map((r, i) => r === 'rare' && i < 6); const salv = items.filter((r) => r === 'common').length; const kept = items.length - salv - worn.filter(Boolean).length;
    const rare = items.filter((r) => r === 'rare').length;
    el.innerHTML = `<h2 id="op-t" tabindex="-1">${title}</h2><div class="ts-box"><img src="${art}" alt=""></div><div class="ts-items">${items.map((r, i) => `<span class="ts-item${worn[i] ? ' is-worn' : ''}" style="--rc:var(--r-${r})"><img src="${GEAR[i % GEAR.length]}" alt=""><em>Lv 11</em></span>`).join('')}</div>
      <p class="ts-sum" hidden>${items.length} items · ${rare} rare · ${worn.filter(Boolean).length} worn at once, ${salv} salvaged for ${salv * 6} bones, ${kept} to the stockroom</p>
      <p class="ts-pity" hidden>Supply Crates have no pity; the Legendary Chest shows its counter on the shelf.</p>
      <button type="button" class="ds-btn ds-btn--primary ds-press" data-collect hidden>Collect</button>`;
    app.appendChild(el); void el.offsetWidth; el.classList.add('is-open'); DS.sound('whoosh'); setTimeout(() => $('#op-t', el).focus({ preventScroll: true }), DS.ms(80));
    DS.queue.push({ kind: 'takeover', open(done) { el._done = done; }, close: () => {} });
    const box = $('.ts-box', el); box.classList.add('is-shake'); DS.haptic('medium', box);
    setTimeout(() => { $('img', box).src = art.replace('_closed', '_open'); DS.sound('fanfare'); DS.haptic('fanfare', box);
      if (!DS.reduced()) { const s = document.createElement('div'); s.className = 'ts-shower'; box.appendChild(s); s.animate([{ backgroundPosition: '0 0' }, { backgroundPosition: '-880px 0' }], { duration: DS.ms(500), easing: 'steps(4)', fill: 'forwards' }).onfinish = () => s.remove(); }
      $$('.ts-item', el).forEach((it, i) => setTimeout(() => { it.classList.add('is-in'); if (i % 3 === 0) DS.sound(it.style.cssText.includes('rare') ? 'foil' : 'tick'); }, DS.ms(120 + i * (n > 4 ? 60 : 160))));
      setTimeout(() => { $$('[hidden]', el).forEach((x) => { x.hidden = false; }); S.bones += salv * 6; }, DS.ms(300 + items.length * (n > 4 ? 60 : 160)));
    }, DS.ms(DS.reduced() ? 100 : 1000));
    $('[data-collect]', el).addEventListener('click', () => { DS.sound('claim'); el.classList.remove('is-open'); setTimeout(() => el.remove(), DS.ms(220)); el._done && el._done();
      BK.toast(app, `${items.length} items collected · +${salv * 6} bones from salvage`, { img: '../shared/ui/stat-chest.webp' }); renderTreasury(); });
  }
  /* ---------------------------------------------------------------- rooms and wiring */
  function room(r) {
    S.room = r; const a = $('#forge'), b = $('#treasury'); const show = r === 'forge' ? a : b, hide = r === 'forge' ? b : a;
    hide.hidden = true; show.hidden = false; show.scrollTop = 0; show.classList.remove('is-enter-r'); void show.offsetWidth; show.classList.add('is-enter-r'); DS.sound('page');
    if (r === 'forge') { $('#bulk').innerHTML = ''; mountForge(); } else renderTreasury();
    setTimeout(() => $(r === 'forge' ? '#fg-title' : '#ts-title').focus({ preventScroll: true }), DS.ms(80));
  }
  app.addEventListener('click', (e) => {
    const go = e.target.closest('[data-go]'); if (go) { e.preventDefault(); room(go.dataset.go); return; }
    if (e.target.closest('[data-free]')) { const n = S.free; S.free = 0; openChest(n * 2 === 4 ? 4 : 2, '../shared/ui/chest-supply_closed.webp', `${n} free crate${n > 1 ? 's' : ''}`); return; }
    const o = e.target.closest('[data-open]'); if (o) { const cost = D.chests.supply * +S.qty; if (cost > shell.odo.gold.value) { DS.nope(o); return; } shell.odo.gold.to(shell.odo.gold.value - cost); DS.bump(shell.coinEl('gold'));
      openChest(+S.qty * 2, '../shared/ui/chest-supply_closed.webp', `Supply Crate x${S.qty}`); return; }
    const np = e.target.closest('[data-nope]'); if (np) { DS.nope(np, np.parentElement.nextElementSibling); BK.toast(app, np.dataset.nope, { img: '../shared/ui/stat-gems.webp', tone: 'var(--role-premium)' }); return; }
    const one = e.target.closest('[data-one]'); if (one) { const m = S.mons.find((x) => x.uid === one.dataset.one); const cost = Object.values(m.gear).reduce((t, it) => t + BK.forgeCost(it).bones, 0);
      if (cost > S.bones) { DS.nope(one); return; } const before = S.bones; S.bones -= cost; Object.values(m.gear).forEach((it) => it.level++); S.levels += 3; new DS.Odometer($('#bones'), before).to(S.bones); $('#lv').textContent = '+' + S.levels; DS.sound('claim'); renderRows(); S.bulk && S.bulk.render(); return; }
    const inf = e.target.closest('[data-info]'); if (inf) BK.sheet(app, inf.dataset.info === 'forge'
      ? `<div class="ds-ov-head"><h2 class="ds-h1" tabindex="-1">The Forge</h2><button type="button" class="ds-close ds-press" data-close aria-label="Close"><span data-icon="close"></span></button></div><div class="ds-ov-body"><p class="ds-body" style="margin-top:0">Spend bones (and a little gold) to raise worn gear a level. Bones come from salvaging spare gear and from raids.</p><p class="ds-body">Optimise first swaps in better spares, then spends bones on the front line: the frontier's boss rooms first.</p></div>`
      : `<div class="ds-ov-head"><h2 class="ds-h1" tabindex="-1">Chests</h2><button type="button" class="ds-close ds-press" data-close aria-label="Close"><span data-icon="close"></span></button></div><div class="ds-ov-body"><p class="ds-body" style="margin-top:0">Free crates wait for you and never expire. Supply Crates cost gold; Rare and Legendary Chests cost gems, and the Legendary Chest's pity counter is always shown.</p></div>`, { title: 'How it works' });
  });
  $('#auto').addEventListener('click', (e) => { const b = e.currentTarget; const on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(on)); DS.sound('flip'); DS.haptic('tick', b);
    BK.toast(app, on ? 'Auto-upgrade on · up to 50% of new bones' : 'Auto-upgrade off', { img: '../shared/ui/ui-blacksmith.webp' }); });
  $('#judge').addEventListener('click', (e) => { const b = e.currentTarget; b.setAttribute('aria-checked', String(b.getAttribute('aria-checked') !== 'true')); DS.sound('flip'); });
  shell.bar.addEventListener('click', (e) => { const t = e.target.closest('[data-tab]'); if (!t) return; if (t.dataset.tab === 'crew') location.href = '../02-crew/index.html'; if (t.dataset.tab === 'town') location.href = '../01-town/index.html'; });

  window.R = {
    reset() { DS.queue.clear(); $$('.ts-open, .ds-sheet, .ds-scrim:not(.ds-scrim--clear)', app).forEach((x) => x.remove()); Object.assign(S, { bones: D.bones, levels: 0, free: 2, qty: '1' }); setup();
      BK._bulkMemory.forge = 'max'; $('#bones').textContent = BK.n(D.bones); $('#lv').textContent = '+0'; $('#auto').setAttribute('aria-checked', 'false'); $('#one').open = false; shell.odo.gold.set(D.gold); renderRows(); room('forge'); },
    tap(sel) { const el = $(sel, app); el && DS.tap(el); }, room, open() { const d = $('#one'); d.open = true; d.scrollIntoView({ block: 'start', behavior: DS.reduced() ? 'auto' : 'smooth' }); },
  };
  R.reset();
})();
