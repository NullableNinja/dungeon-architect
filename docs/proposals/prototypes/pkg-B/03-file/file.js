/* Package B · 03 The monster file: tabs, paper doll, stockroom, Post, upgrade, merge, swipe between monsters. */
(function () {
  'use strict';
  const DS = window.DS, BK = window.BK, D = window.CREW, $ = BK.$, $$ = BK.$$;
  const app = $('#app'), room = $('#room'), head = $('#head'), panel = $('#panel'), dockIn = $('#dock-inner');
  const shell = DS.mountShell(app, { tab: 'crew', gold: D.gold, souls: D.souls, gems: D.gems, compact: true }); // compact Defend: this screen's own primary is the one tomato (doc 51 M-c)
  BK.patchRank(shell);
  const ORDER = () => S.crew.slice().sort((a, b) => b.power - a.power);
  const S = { crew: [], uid: 'm:2', tab: 'gear', slot: null, bones: 0, locked: new Set(), merged: false };
  const clone = () => D.monsters.map((m) => JSON.parse(JSON.stringify(m)));
  const M = () => S.crew.find((m) => m.uid === S.uid);
  const dname = (n) => D.dungeons.find((d) => d.n === n).name;

  // Stockroom spares (illustrative names and art from the gear library; deltas are the prototype's)
  const SPARE = {
    weapon: [['Fiscal Axe', '../shared/gear/weapon_axe_01.webp', 'rare', 29, 64], ['Hammer of Approval', '../shared/gear/weapon_hammer_02.webp', 'rare', 27, -18], ['Staple Gun Crossbow', '../shared/gear/weapon_crossbow_03.webp', 'uncommon', 31, -40], ['Letter Opener', '../shared/gear/weapon_stationery_02.webp', 'common', 34, -95], ['Reply-All Wand', '../shared/gear/weapon_wand_01.webp', 'common', 30, -120]],
    armor: [['Shield of Denial', '../shared/gear/armor_shield_02.webp', 'epic', 25, 142], ['Executive Power Suit', '../shared/gear/armor_suit_02.webp', 'rare', 31, 38], ['Raincoat of Omen', '../shared/gear/armor_coat_03.webp', 'rare', 26, -22], ['Cardigan of Compliance', '../shared/gear/armor_cardigan_01.webp', 'uncommon', 30, -61], ['Helm of Mild Concern', '../shared/gear/armor_helm_01.webp', 'common', 34, -90]],
    trinket: [['Charm of Side-Eye', '../shared/gear/trinket_amulet_03.webp', 'epic', 24, 51], ['Pension Piggy', '../shared/gear/trinket_piggy_bank_03.webp', 'uncommon', 32, -12], ['Rubber Stamp', '../shared/gear/trinket_stamp_01.webp', 'rare', 28, -30], ['Lucky Copper', '../shared/gear/trinket_coin_01.webp', 'rare', 27, -44], ['Tiny Desk Fan', '../shared/gear/trinket_fan_02.webp', 'common', 30, -80]],
  };
  const spares = {};
  const resetSpares = () => Object.keys(SPARE).forEach((k) => { spares[k] = SPARE[k].map(([name, art, rarity, level, d], i) => ({ id: k + i, name, art, rarity, level, d })); });

  /* ---------------------------------------------------------------- header */
  function renderHead() {
    const m = M(); const list = ORDER(); const i = list.findIndex((x) => x.uid === m.uid);
    $('#pos').textContent = `${i + 1} / ${list.length}`;
    $('#lock').setAttribute('aria-pressed', String(S.locked.has(m.uid)));
    const xp = BK.xp(m);
    head.innerHTML = `<div class="fl-polaroid bk-tile" data-r="${m.rarity}" style="padding:5px 5px 18px;background:var(--v9-page-hi)"><span class="bk-tile-art">${BK.face(m.look)}</span><span class="bk-lv">Lv ${m.level}</span></div>
      <div class="fl-id"><h2 id="fl-name" tabindex="-1">${m.name}</h2><span class="fl-meta">${m.typeName} · ${m.role} · <span class="ds-badge ds-badge--rarity" style="--rc:var(--r-${m.rarity});width:14px;height:14px;vertical-align:-2px"></span> ${BK.rarityName(m.rarity)}${m.career ? ' · ' + m.career : ''}</span>
        <span class="fl-xp"><span>Lv ${m.level}</span><span class="ds-bar"><i style="--v:${xp}"></i></span><span>${Math.round(xp * 100)}%</span></span>
        <span class="fl-postrow"><span class="ds-chip--status ds-chip" ${m.post ? '' : 'data-tone="risky"'}>${m.post ? `D${m.post.n} · ${m.post.where}` : 'Break room · no desk'}</span>
          <button type="button" class="ds-btn ds-btn--secondary ds-press" id="post" aria-haspopup="dialog" aria-label="Post ${m.name} to a desk"><img class="ds-art" src="../shared/ui/emblem-relocate.webp" alt="" style="width:26px;height:26px">Post</button></span></div>`;
    $('#post').addEventListener('click', postSheet);
  }
  /* ---------------------------------------------------------------- tabs */
  const place = DS.segment($('#tabs'), (i, b) => { S.tab = b.dataset.tab; $$('#tabs button').forEach((x) => x.setAttribute('aria-selected', String(x === b))); renderPanel(); });
  function power(m) { return m.power; }
  function renderPanel() {
    const m = M(); panel.classList.remove('ds-stagger'); void panel.offsetWidth; panel.classList.add('ds-stagger');
    panel.setAttribute('aria-label', S.tab);
    if (S.tab === 'gear') return renderGear(m);
    if (S.tab === 'overview') return renderOverview(m);
    if (S.tab === 'career') return renderCareer(m);
    return renderMerge(m);
  }
  function slotHtml(m, k) {
    const it = m.gear[k]; if (!it) return `<button type="button" class="fl-slot ds-press" data-slot="${k}" aria-label="${BK.SLOTS[k]}: empty. Choose">${BK.SLOTS[k]}</button>`;
    const c = BK.forgeCost(it);
    return `<button type="button" class="fl-slot ds-press" data-slot="${k}" data-r="${it.rarity}" aria-pressed="${S.slot === k}" aria-label="${BK.SLOTS[k]}: ${it.name}, ${BK.rarityName(it.rarity)}, level ${it.level}. Upgrade costs ${c.bones} bones. Tap to swap">
      <img src="${it.art}" alt=""><span class="bk-lv">Lv ${it.level}</span>${S.bones >= c.bones ? '<span class="fl-up" aria-hidden="true">+1</span>' : ''}</button>`;
  }
  const ghost = (t) => `<span class="fl-slot is-ghost" aria-label="${t} slot, opens later"><span data-icon="lock"></span>${t}<br>later</span>`;
  function renderGear(m) {
    const st = m.stats;
    panel.innerHTML = `<div class="fl-doll"><div class="fl-col">${slotHtml(m, 'weapon')}${slotHtml(m, 'trinket')}${ghost('Badge')}</div>
        <div class="fl-fig">${BK.face(m.look)}<span class="fl-plaque"><img src="../shared/ui/stat-might.webp" alt=""><span><small>Power</small><br><b id="pw">${BK.n(power(m))}</b></span></span>
          <span class="fl-totals"><span><img class="ds-art" src="../shared/ui/stat-hp.webp" alt="">${BK.k(st.hp)}</span><span><img class="ds-art" src="../shared/ui/stat-attack.webp" alt="">${BK.k(Math.max(st.atk, st.mag))}</span><span><img class="ds-art" src="../shared/ui/stat-defence.webp" alt="">${BK.k(st.def)}</span></span></div>
        <div class="fl-col">${slotHtml(m, 'armor')}${ghost('Shoes')}${ghost('Mug')}</div></div>
      <div class="fl-invhead"><span class="ds-cap-label">${S.slot ? 'Stockroom · ' + BK.SLOTS[S.slot] : 'Stockroom · tap a slot'}</span><span class="ds-caption" style="color:var(--text-2)">${S.slot ? spares[S.slot].length + ' spare' : '138 items'}</span></div>
      <div class="fl-inv">${(S.slot ? spares[S.slot] : [].concat(spares.weapon.slice(0, 2), spares.armor.slice(0, 2), spares.trinket.slice(0, 1))).map((it) =>
        `<button type="button" class="fl-item ds-press ${it.d > 0 ? 'is-up' : 'is-down'}" data-item="${it.id}" data-r="${it.rarity}" aria-label="${it.name}, ${BK.rarityName(it.rarity)}, level ${it.level}, power ${it.d > 0 ? 'plus' : 'minus'} ${Math.abs(it.d)}${S.slot ? '. Equip' : ''}">
          <img src="${it.art}" alt=""><span class="bk-lv">${it.level}</span><span class="fl-d">${it.d > 0 ? '+' : ''}${it.d}</span></button>`).join('')}</div>`;
    DS.hydrateIcons(panel);
    const up = gearPlan(m);
    dock('Optimise and upgrade', `${up.swaps ? up.swaps + ' swaps, ' : ''}+${up.levels} levels · ${up.bones} bones · power +${up.gain}`, 'gear', up.levels + up.swaps === 0 ? 'Nothing to improve' : null);
  }
  function gearPlan(m) {
    let swaps = 0, gain = 0; Object.keys(SPARE).forEach((k) => { const best = spares[k].filter((x) => x.d > 0).sort((a, b) => b.d - a.d)[0]; if (best) { swaps++; gain += best.d; } });
    let bones = 0, gold = 0, levels = 0; Object.values(m.gear).forEach((it) => { const c = BK.forgeCost(it); if (bones + c.bones <= S.bones) { bones += c.bones; gold += c.gold; levels++; gain += 9; } });
    return { swaps, gain, bones, gold, levels };
  }
  function renderOverview(m) {
    const s = m.stats; const st = (img, l, v) => `<span class="ds-stat"><img class="ds-art" src="${img}" alt=""><span><small>${l}</small><b>${v}</b></span></span>`;
    panel.innerHTML = `<div class="ds-stats fl-key">${st('../shared/ui/stat-hp.webp', 'HP', BK.k(s.hp))}${st('../shared/ui/stat-attack.webp', s.mag > s.atk ? 'Magic' : 'Attack', BK.k(Math.max(s.atk, s.mag)))}${st('../shared/ui/stat-defence.webp', 'Defence', BK.k(s.def))}${st('../shared/ui/stat-speed.webp', 'Speed', BK.k(s.spd))}</div>
      <details class="fl-all"><summary><span data-icon="down"></span>All ten stats</summary><div class="ds-stats">${st('../shared/ui/stat-resistance.webp', 'Resist', BK.k(s.res))}${st('../shared/ui/stat-crit.webp', 'Crit', s.crit + '%')}${st('../shared/ui/stat-dodge.webp', 'Dodge', s.dodge + '%')}${st('../shared/ui/ui-gold.webp', 'Gold find', s.goldfind + '%')}${st('../shared/ui/stat-magic.webp', 'Magic', BK.k(s.mag))}${st('../shared/ui/stat-attack.webp', 'Attack', BK.k(s.atk))}</div></details>
      <p class="bk-note" style="margin-top:8px">${m.role}: ${m.role === 'Tank' ? 'heroes hit tanks first, so the Dungeon Heart wants your toughest.' : m.role === 'Support' ? 'heals the room between hits.' : m.role === 'Caster' ? 'hits the whole party with magic.' : 'hits one hero hard, twice on a good day.'}</p>`;
    DS.hydrateIcons(panel); dock('Post to a desk', m.post ? `Now: D${m.post.n} · ${m.post.where}` : 'Now: the break room', 'post');
  }
  function renderCareer(m) {
    const titles = ['Junior', 'Associate', 'Senior', 'Chief']; const at = [1, 25, 50, 100]; const now = at.filter((l) => m.level >= l).length - 1;
    panel.innerHTML = m.career ? `<p class="ds-body" style="margin:4px 0 0"><b>${m.career}</b> path. Next title at level ${at[now + 1]}.</p>
      <div class="fl-path">${titles.map((t, i) => `<span class="${i === now ? 'is-now' : ''}">${t} ${m.career}<br>Lv ${at[i]}</span>`).join('')}</div>
      <div class="fl-xp"><span>Lv ${m.level}</span><span class="ds-bar"><i style="--v:${(m.level - at[now]) / (at[now + 1] - at[now])}"></i></span><span>Lv ${at[now + 1]}</span></div>
      <p class="ds-caption" style="color:var(--text-2)">Draft titles; the narrative owner writes the real ones (doc 10).</p>`
      : `<p class="ds-body">${m.name} has no career yet. A career is a free path of four titles with a bonus each.</p>`;
    dock(m.career ? 'Change career · 30 gems' : 'Choose a career · free', m.career ? '22 of 30 gems' : 'Pick one of three paths', 'career', m.career && D.gems < 30 ? `Need 8 more gems` : null);
  }
  function mergeOf(m) { return D.merges.find((x) => x.keep === m.uid || x.donors.includes(m.uid)); }
  function renderMerge(m) {
    const mg = mergeOf(m);
    if (!mg || S.merged) { panel.innerHTML = `<div class="ds-empty"><img class="ds-art" src="../shared/company/objective_merge.webp" alt=""><p class="ds-body">${S.merged ? 'Merged. The referral voucher is in the Tavern.' : `A Merger needs 3 ${m.typeName}s of the same rarity. You have ${BK.copies(S.crew, m)}.`}</p></div>`; dock('Merge', 'Not ready', 'merge', S.merged ? 'Done' : 'Needs 3 of a kind'); return; }
    const keep = S.crew.find((x) => x.uid === mg.keep); const donors = mg.donors.map((u) => S.crew.find((x) => x.uid === u));
    const lost = donors.reduce((t, x) => t + x.power, 0); const postedLost = donors.filter((x) => x.post);
    panel.innerHTML = `<div class="fl-trio">${BK.tile(keep, S.crew)}<span class="fl-plus">+</span>${donors.map((d) => `<span class="is-donor">${BK.tile(d, S.crew)}</span>`).join('<span class="fl-plus">+</span>')}</div>
      <dl class="bk-ledger"><div class="is-gain"><dt>${keep.name} becomes ${BK.rarityName(mg.to)}</dt><dd>+15% stats · ${BK.n(mg.keepPowerBefore)} → ${BK.n(mg.keepPowerAfter)}</dd></div>
        <div class="is-loss"><dt>Leave the payroll</dt><dd>${donors.map((d) => d.name).join(', ')} · ${BK.n(lost)} power</dd></div>
        <div class="is-loss"><dt>Desks left empty</dt><dd>${postedLost.length ? [...new Set(postedLost.map((d) => `D${d.post.n} ${d.post.where}`))].map((w) => `${postedLost.filter((d) => `D${d.post.n} ${d.post.where}` === w).length} in ${w}`).join(', ') : 'none (both idle)'}</dd></div>
        <div><dt>Their gear</dt><dd>to the stockroom</dd></div>
        <div class="is-gain"><dt>Free-hire voucher <span class="bk-proposed">R2</span></dt><dd>+1 · refills one desk</dd></div>
        <div><dt>Crew power, these three</dt><dd>${BK.n(mg.keepPowerBefore + lost)} → ${BK.n(mg.keepPowerAfter)}</dd></div></dl>
      <p class="ds-caption" style="color:var(--text-2)">${donors.some((d) => d.power > mg.keepPowerBefore) ? `Today the keeper is the highest level, not the strongest: ${donors.filter((d) => d.power > mg.keepPowerBefore).map((d) => d.name).join(' and ')} would leave stronger than ${keep.name}. Prototype 06 offers "Keep the strongest".` : `The highest level stays. A Merger is worth it when you have more bodies than desks.`}</p>`;
    dock(`Merge · ${mg.fee} gold`, `${donors.length} leave · +1 voucher`, 'merge');
  }
  /* ---------------------------------------------------------------- the dock: one primary per tab */
  function dock(label, sub, kind, blocked) {
    dockIn.innerHTML = `<button type="button" class="ds-btn ds-btn--primary ds-btn--wide ds-press" id="primary" data-kind="${kind}" ${blocked ? 'aria-disabled="true"' : ''} aria-label="${label}. ${blocked || sub}">
      <span class="ds-btn-stack"><span>${label}</span><small style="color:${blocked ? 'inherit' : '#fff4e6'}">${blocked || sub}</small></span></button>`;
    $('#primary').addEventListener('click', primary);
  }
  function primary(e) {
    const b = e.currentTarget; if (b.getAttribute('aria-disabled') === 'true') { DS.nope(b); return; }
    const m = M(); const k = b.dataset.kind;
    if (k === 'post') return postSheet();
    if (k === 'gear') {
      const plan = gearPlan(m);
      Object.keys(SPARE).forEach((slot) => { const best = spares[slot].filter((x) => x.d > 0).sort((a, c) => c.d - a.d)[0]; if (best) equip(m, slot, best, true); });
      Object.values(m.gear).forEach((it) => { const c = BK.forgeCost(it); if (S.bones >= c.bones) { S.bones -= c.bones; it.level++; } });
      m.power += 9 * plan.levels; DS.sound('stamp'); DS.haptic('success', b); DS.floatText(b, `+${plan.gain} power`, { cls: 'is-good is-big' });
      renderGear(m); $$('.fl-slot:not(.is-ghost)', panel).forEach((s, i) => setTimeout(() => s.classList.add('is-flash'), DS.ms(i * 90))); return;
    }
    if (k === 'merge') {
      const mg = mergeOf(m); const s = BK.sheet(app, `<div class="ds-ov-head"><h2 class="ds-h1" tabindex="-1">Merge ${S.crew.find((x) => x.uid === mg.keep).name}?</h2><button type="button" class="ds-close ds-press" data-close aria-label="Close"><span data-icon="close"></span></button></div>
        <div class="ds-ov-body"><p class="ds-body" style="margin-top:0">Two monsters leave the payroll for +15% on one. You get a free-hire voucher back.</p></div>
        <div style="padding:8px 16px 16px;display:grid;gap:8px"><button type="button" class="ds-btn ds-btn--primary ds-btn--wide ds-press" data-yes>Merge · ${mg.fee} gold</button><button type="button" class="ds-btn ds-btn--ghost ds-press" data-close>Keep all three</button></div>`, { title: 'Confirm Merger' });
      s.sheet.querySelector('[data-yes]').addEventListener('click', () => { s.close(); S.merged = true; shell.odo.gold.to(shell.odo.gold.value - mg.fee); stamp(); renderMerge(m); });
    }
    if (k === 'career') BK.toast(app, 'Career sheet: three paths, one pick', { img: '../shared/ui/stat-promotion.webp' });
  }
  function stamp() {
    const fx = DS.fxLayer(head); const r = DS.rel(head, fx); const s = document.createElement('img'); s.src = '../shared/ui/stamp-merged.webp'; s.alt = '';
    s.style.cssText = `position:absolute;left:${r.x + 120}px;top:${r.y + 20}px;width:180px;mix-blend-mode:multiply`;
    fx.appendChild(s); DS.sound('stamp'); DS.haptic('heavy', head);
    s.animate(DS.reduced() ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: 'scale(1.8) rotate(-14deg)', opacity: 0 }, { transform: 'scale(1) rotate(-8deg)', opacity: 1 }], { duration: DS.ms(260), easing: 'cubic-bezier(.3,1.6,.5,1)', fill: 'forwards' });
    setTimeout(() => s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: DS.ms(400), fill: 'forwards' }).onfinish = () => s.remove(), DS.ms(1400));
  }
  /* ---------------------------------------------------------------- equip: the item flies to its slot */
  function equip(m, slot, it, quiet) {
    const old = m.gear[slot]; const from = $(`[data-item="${it.id}"]`, panel); const to = $(`[data-slot="${slot}"]`, panel);
    if (from && to && !DS.reduced()) { const fx = DS.fxLayer(from); const a = DS.rel(from, fx), b = DS.rel(to, fx); const g = document.createElement('img'); g.src = it.art; g.alt = '';
      g.style.cssText = `position:absolute;left:${a.x}px;top:${a.y}px;width:${a.w}px;height:${a.h}px`; fx.appendChild(g);
      g.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${b.x - a.x}px,${b.y - a.y}px) scale(${b.w / a.w})` }], { duration: DS.ms(380), easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => g.remove(); }
    m.gear[slot] = { name: it.name, art: it.art, rarity: it.rarity, level: it.level };
    spares[slot] = spares[slot].filter((x) => x !== it).map((x) => Object.assign(x, { d: x.d - it.d }));
    if (old) spares[slot].push({ id: slot + 'o' + Date.now(), name: old.name, art: old.art, rarity: old.rarity, level: old.level, d: -it.d });
    const before = m.power; m.power += it.d;
    if (!quiet) { DS.sound('claim'); DS.haptic('light', to); setTimeout(() => { renderGear(m); const pw = $('#pw', panel); const od = new DS.Odometer(pw, before); od.to(m.power); $(`[data-slot="${slot}"]`, panel).classList.add('is-flash'); }, DS.ms(360)); }
  }
  panel.addEventListener('click', (e) => {
    const s = e.target.closest('.fl-slot:not(.is-ghost)'); if (s) { DS.sound('tap'); S.slot = S.slot === s.dataset.slot ? null : s.dataset.slot; renderGear(M()); return; }
    const i = e.target.closest('.fl-item'); if (i && S.slot) { const it = spares[S.slot].find((x) => x.id === i.dataset.item); if (it) equip(M(), S.slot, it); }
    else if (i) { DS.nope(i); BK.toast(app, 'Tap a slot first to pick what it wears', { img: '../shared/ui/ui-help.webp', tone: 'var(--text-2)' }); }
  });
  /* ---------------------------------------------------------------- Post sheet */
  function postSheet() {
    const m = M(); DS.sound('tap');
    const rows = D.dungeons.slice().reverse().map((d) => {
      const here = S.crew.filter((x) => x.post && x.post.n === d.n).length; const mine = m.post && m.post.n === d.n;
      return `<button type="button" class="ds-card ds-row ds-press" data-to="${d.n}" style="grid-template-columns:1fr auto;margin-bottom:6px" ${!mine && here >= d.desks ? 'aria-describedby="swapnote"' : ''}>
        <span><span class="ds-row-title">D${d.n} ${d.name}</span><span class="ds-row-meta" style="display:block">${here} of ${d.desks} desks${!mine && here >= d.desks ? ' · swaps with the weakest' : ''}</span></span>
        <span class="ds-chip--status ds-chip" ${mine ? 'data-tone="good"' : ''}>${mine ? 'Here' : here >= d.desks ? 'Swap' : 'Post'}</span></button>`;
    }).join('');
    const s = BK.sheet(app, `<div class="ds-ov-head"><h2 class="ds-h1" tabindex="-1">Post ${m.name}</h2><button type="button" class="ds-close ds-press" data-close aria-label="Close"><span data-icon="close"></span></button></div>
      <div class="ds-ov-body">${rows}<button type="button" class="ds-card ds-row ds-press" data-to="0" style="grid-template-columns:1fr auto"><span><span class="ds-row-title">Break room</span><span class="ds-row-meta" style="display:block">Off duty, keeps gear</span></span><span class="ds-chip ds-chip--status">Send</span></button>
      <p id="swapnote" class="ds-caption" style="color:var(--text-2)">A full dungeon swaps ${m.name} with its weakest monster, who goes to the break room.</p></div>`, { cls: 'ds-sheet--tall', title: `Post ${m.name}` });
    s.sheet.addEventListener('click', (e) => { const r = e.target.closest('[data-to]'); if (!r) return; const n = +r.dataset.to; m.post = n ? { n, where: n === (m.post && m.post.n) ? m.post.where : 'Minion room' } : null;
      DS.sound('stamp'); DS.haptic('medium', r); s.close(); BK.toast(app, n ? `${m.name} posted to ${dname(n)}` : `${m.name} is in the break room`, { img: '../shared/ui/emblem-relocate.webp' }); renderHead(); renderPanel(); });
  }
  /* ---------------------------------------------------------------- swipe between monsters */
  function go(dir) {
    const list = ORDER(); const i = list.findIndex((x) => x.uid === S.uid); const j = (i - dir + list.length) % list.length;
    head.className = 'fl-head ' + (dir < 0 ? 'is-out-l' : 'is-out-r'); DS.sound('flip');
    setTimeout(() => { S.uid = list[j].uid; S.slot = null; S.merged = false; renderHead(); renderPanel(); head.className = 'fl-head ' + (dir < 0 ? 'is-in-l' : 'is-in-r'); }, DS.ms(DS.reduced() ? 0 : 140));
  }
  $('#prev').addEventListener('click', () => go(1)); $('#next').addEventListener('click', () => go(-1));
  let sx = null; head.addEventListener('pointerdown', (e) => { sx = e.clientX; });
  head.addEventListener('pointerup', (e) => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) go(dx < 0 ? -1 : 1); });
  $('#lock').addEventListener('click', () => { const m = M(); if (S.locked.has(m.uid)) S.locked.delete(m.uid); else S.locked.add(m.uid); DS.sound('stamp'); renderHead(); BK.toast(app, S.locked.has(m.uid) ? `${m.name} locked · no Merger, no dismissal` : `${m.name} unlocked`, { img: '../shared/ui/ui-lock.webp' }); });
  shell.bar.addEventListener('click', (e) => { const t = e.target.closest('[data-tab]'); if (!t) return; if (t.dataset.tab === 'crew') location.href = '../02-crew/index.html'; if (t.dataset.tab === 'town') location.href = '../01-town/index.html'; });

  window.F = {
    reset() { DS.queue.clear(); $$('.ds-sheet, .ds-scrim:not(.ds-scrim--clear)', app).forEach((x) => x.remove()); S.crew = clone(); S.uid = new URLSearchParams(location.search).get('uid') || 'm:2';
      S.slot = null; S.bones = D.bones; S.merged = false; resetSpares(); shell.odo.gold.set(D.gold); room.scrollTop = 0; F.tab('gear', true); renderHead(); },
    tab(t, quiet) { const b = $(`#tabs [data-tab="${t}"]`); if (quiet) { $$('#tabs button').forEach((x) => { x.setAttribute('aria-pressed', String(x === b)); x.setAttribute('aria-selected', String(x === b)); }); S.tab = t; place(); renderPanel(); } else DS.tap(b); },
    tap(sel) { const el = $(sel, app); el && DS.tap(el); }, close() { const q = DS.queue.current; q && q.close && q.close(); }, swipe: go,
  };
  F.reset();
})();
