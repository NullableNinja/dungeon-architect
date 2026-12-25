/* Prototype 02: drag-and-drop Remodel. The rules shown (fire code, permits, caps, synergies) are simplified stand-ins. */
(function () {
  'use strict';
  const { h, $, img } = Kit;
  const screen = $('#screen'), phone = $('#phone');
  const SPEC = ['start', 'trap:spikes', 'trap:fire_jet', 'path', 'minion', 'card', 'trap:lightning_rod', 'minion', 'shrine', 'path', 'vault', 'trap:ice_floor', 'memo', 'minion', 'trap:net',
    'path', 'campfire', 'trap:poison_gas', 'minion', 'build', 'path', 'vault', 'shrine', 'card'];
  const layout = Kit.layouts.loop(SPEC);
  const PERMITS = 10, GOLD_PER = 300; let gold = 4200;
  const CATALOGUE = {
    Traps: Object.keys(Kit.TRAPS).map((k) => ({ key: 'trap:' + k, kind: 'trap', trap: k, cost: 2 })),
    Rooms: [{ key: 'minion', kind: 'minion', cost: 2 }, { key: 'memo', kind: 'memo', cost: 1 }, { key: 'card', kind: 'card', cost: 1 }, { key: 'vault', kind: 'vault', cost: 1 }, { key: 'build', kind: 'build', cost: 2, cap: 1 }],
    Removed: [],
  };
  const SYN = { 'ice_floor+lightning_rod': 'Conductive Floor', 'fire_jet+poison_gas': 'Flash Fire', 'net+spikes': 'Caught Short', 'minion+net': 'Pile-on', 'fire_jet+ice_floor': 'Steam Room',
    'lightning_rod+minion': 'Shock Troops', 'card+memo': 'Paper Trail', 'minion+spikes': 'Ambush Corridor' };
  const key = (t) => (t.kind === 'trap' ? t.trap : t.kind);
  const snapshot = (d) => d.map((t) => ({ id: t.id, kind: t.kind, trap: t.trap, bought: t.bought || 0 }));
  let original = snapshot(layout.tiles.map((t, i) => ({ ...t, bought: [6, 14].includes(i) ? 1 : 0 }))); // two bought traps: 2 permits in use
  let draft = snapshot(original);
  let undo = [], redo = [];
  const byId = (d, id) => d.find((t) => t.id === id);

  // the chains the fire code reads: the ring, and the shortcut from its fork to where it rejoins
  const ring = layout.tiles.filter((t) => !t.branch).map((t) => t.id);
  const fork = layout.tiles.find((t) => t.next.length > 1);
  const chainSc = [fork.id]; { let c = layout.tiles.find((t) => t.id === fork.next[1]); while (c && c.branch) { chainSc.push(c.id); c = layout.tiles.find((t) => t.id === c.next[0]); } if (c) chainSc.push(c.id); }
  function fireCode(d) {
    const isTrap = (id) => byId(d, id).kind === 'trap';
    const check = (seq, cyclic) => { const n = seq.length; for (let i = 0; i < (cyclic ? n : n - 2); i++) { if (isTrap(seq[i]) && isTrap(seq[(i + 1) % n]) && isTrap(seq[(i + 2) % n])) return [seq[i], seq[(i + 1) % n], seq[(i + 2) % n]]; } return null; };
    return check(ring, true) || check(chainSc, false);
  }
  function synergies(d) {
    const out = [];
    for (const t of layout.tiles) for (const n of t.next) { const a = key(byId(d, t.id)), b = key(byId(d, n)); const k = [a, b].sort().join('+'); if (SYN[k]) out.push({ name: SYN[k], a: t.id, b: n }); }
    return out;
  }
  const used = (d) => d.reduce((a, t) => a + (t.bought || 0), 0);
  const over = (d) => Math.max(0, used(d) - PERMITS) * GOLD_PER;
  const countKind = (d, k) => d.filter((t) => t.kind === k).length;

  // evaluate one operation on a copy of the draft; returns what the drop would do and whether it may
  function evaluate(op) {
    const d = snapshot(draft); const A = op.at != null ? byId(d, op.at) : null;
    if (A && A.kind === 'start') return { ok: false, reason: 'The front desk stays put' };
    let label = '', cost = '';
    if (op.type === 'swap') {
      if (op.from === op.at) return { ok: false, hide: true };
      const B = byId(d, op.from); const tmp = { kind: A.kind, trap: A.trap, bought: A.bought }; Object.assign(A, { kind: B.kind, trap: B.trap, bought: B.bought }); Object.assign(B, tmp);
      label = A.kind === 'path' && B.kind === 'path' ? 'Nothing to swap' : `Swap with ${Kit.tileName(byId(draft, op.at))}`; cost = 'free';
      if (label === 'Nothing to swap') return { ok: false, hide: true };
    } else if (op.type === 'remove') {
      const T = byId(d, op.from); if (T.kind === 'path') return { ok: false, hide: true };
      label = 'Remove ' + Kit.tileName(T); cost = T.bought ? `+${T.bought} permits back` : 'to the stockroom'; Object.assign(T, { kind: 'path', trap: undefined, bought: 0 });
    } else { // buy / replace from the tray
      const it = op.item;
      if (it.cap && countKind(d, it.kind) >= it.cap && A.kind !== it.kind) return { ok: false, reason: `Cap reached: ${it.cap} per dungeon` };
      if (A.kind === it.kind && (A.trap || '') === (it.trap || '')) return { ok: false, reason: 'Already here' };
      const trapToTrap = A.kind === 'trap' && it.kind === 'trap';
      if (A.kind === 'path') { label = 'Fit out the corridor'; Object.assign(A, { kind: it.kind, trap: it.trap, bought: it.free ? 0 : it.cost }); cost = it.free ? 'free' : `${it.cost} permit${it.cost > 1 ? 's' : ''}`; }
      else if (trapToTrap) { label = 'Change kind'; Object.assign(A, { kind: 'trap', trap: it.trap }); cost = 'free · keeps its permit'; }
      else { label = 'Replace ' + Kit.tileName(A); const refund = A.bought || 0; Object.assign(A, { kind: it.kind, trap: it.trap, bought: it.free ? 0 : it.cost }); const net = (it.free ? 0 : it.cost) - refund; cost = net > 0 ? `${net} permit${net > 1 ? 's' : ''}` : net < 0 ? `+${-net} back` : 'even'; }
    }
    const fc = fireCode(d);
    if (fc) return { ok: false, reason: 'Fire code: 3 traps in a row', fc };
    const g = over(d);
    if (g > gold) return { ok: false, reason: `Need ${Kit.fmt(g - gold)} more gold` };
    const before = synergies(draft).map((s) => s.name), after = synergies(d).map((s) => s.name);
    const gained = after.filter((n) => { const i = before.indexOf(n); if (i >= 0) { before.splice(i, 1); return false; } return true; });
    const lost = before;
    const warn = g > over(draft);
    return { ok: true, warn, label, cost: warn ? `Past the allowance: ${Kit.fmt(g)} gold` : cost, gained, lost, next: d };
  }

  /* ---------------- rendering ---------------- */
  const board = Kit.board($('#board'), layout, { biome: 'tower', label: 'Arcane Tower floor plan, edit mode', mode: 'fit', onTile: (t) => tapTile(t.id) });
  function syncBoard() {
    for (const t of draft) {
      const base = layout.tiles.find((x) => x.id === t.id); base.kind = t.kind; base.trap = t.trap;
      const el = board.setTile(t.id, {});
      const o = byId(original, t.id); if (o.kind !== t.kind || o.trap !== t.trap) el.append(h('span', { class: 'chg', 'aria-hidden': 'true' }));
      el.setAttribute('aria-label', `${Kit.tileName(t)}${t.kind === 'path' ? ', empty corridor' : ''}. Drag, or tap to pick up`);
    }
    renderStatus(); renderSum(); renderTray();
  }
  function renderStatus() {
    const st = $('#status'); st.innerHTML = '';
    if (carry && carry.tap) { st.append(h('div', { class: 'e-carry', role: 'status' }, `Carrying ${carry.name}: tap a lit place${carry.from != null ? ', or the tray to remove it' : ''}. Tap it again to put it down.`)); return; }
    const u = used(draft); const left = PERMITS - u;
    st.append(h('span', { class: 'k-chip e-permits' + (left < 0 ? ' over' : ''), role: 'status', 'aria-label': `Permits: ${Math.max(0, left)} of ${PERMITS} left${left < 0 ? `, ${Kit.fmt(over(draft))} gold past the allowance` : ''}` },
      img('ui/emblem-permit.webp'), h('b', null, Math.max(0, left)), ` of ${PERMITS} permits left`, left < 0 ? ` · ${Kit.fmt(over(draft))} gold` : ''));
    st.append(h('span', { class: 'k-chip dark', 'aria-label': `Gold: ${Kit.fmt(gold)}` }, img('ui/ui-gold.webp'), Kit.fmt(gold)));
    const syn = synergies(draft);
    const b = h('button', { class: 'k-chip e-syn', type: 'button', 'aria-label': `${syn.length} synergies. Open the list` }, img('ui/emblem-synergy.webp'), `${syn.length} synergies`);
    b.addEventListener('click', openSynergies); st.append(b);
  }
  function diffList() {
    const out = []; const done = new Set();
    const same = (a, b) => a.kind === b.kind && a.trap === b.trap;
    for (const t of draft) { const o = byId(original, t.id); if (same(o, t) || done.has(t.id)) continue;
      const mate = draft.find((u) => u.id !== t.id && !done.has(u.id) && same(u, o) && same(byId(original, u.id), t));
      if (mate) { done.add(t.id); done.add(mate.id); out.push({ t, o, what: `Swapped ${Kit.tileName(o)} ⇄ ${Kit.tileName(t)}`, sub: 'Two tiles traded places', c: 'free' }); continue; }
      if (t.kind === 'path') out.push({ t, o, what: `Removed ${Kit.tileName(o)}`, sub: o.bought ? `${o.bought} permits back` : 'Standard equipment, kept in the stockroom', c: '' });
      else if (o.kind === 'path') out.push({ t, o, what: `Fitted ${Kit.tileName(t)}`, sub: 'on an empty corridor', c: t.bought ? `${t.bought} permits` : 'free' });
      else if (o.kind === 'trap' && t.kind === 'trap') out.push({ t, o, what: `${Kit.tileName(o)} → ${Kit.tileName(t)}`, sub: 'Change of kind, same permit', c: 'free' });
      else out.push({ t, o, what: `${Kit.tileName(o)} → ${Kit.tileName(t)}`, sub: 'Moved or replaced', c: '' }); }
    return out;
  }
  function renderSum() {
    const n = diffList().length; const du = used(draft) - used(original); const g = over(draft);
    const s = $('#sum'); s.innerHTML = '';
    s.append(h('b', null, n ? `${n} change${n > 1 ? 's' : ''}` : 'No changes yet'), n ? `${du > 0 ? '+' + du : du} permits · ${Kit.fmt(g)} gold` : 'Drag a tile or a component');
    $('#review').disabled = !n; $('#undo').disabled = !undo.length; $('#redo').disabled = !redo.length;
  }
  let tab = 'Traps';
  function renderTray() {
    const tabs = $('#tabs'); tabs.innerHTML = '';
    for (const t of ['Traps', 'Rooms', 'Removed']) {
      const n = t === 'Removed' ? removedStock().length : null;
      const b = h('button', { type: 'button', role: 'tab', 'aria-selected': String(tab === t) }, t + (n ? ` · ${n}` : ''));
      b.addEventListener('click', () => { tab = t; renderTray(); }); tabs.append(b);
    }
    const strip = $('#strip'); strip.innerHTML = '';
    const items = tab === 'Removed' ? removedStock() : CATALOGUE[tab];
    if (!items.length) strip.append(h('p', { style: { margin: '18px 6px', font: "400 1rem/1.3 var(--v9-hand)", color: 'var(--v9-on-dark-2)' } }, 'Standard equipment you take off the board waits here, free to put back.'));
    items.forEach((it) => {
      const name = Kit.tileName(it);
      const capped = it.cap && countKind(draft, it.kind) >= it.cap;
      const b = h('button', { class: 't-item', type: 'button', 'data-key': it.key, disabled: capped || null, 'aria-label': `${name}, ${capped ? `cap reached ${it.cap} of ${it.cap}` : it.free ? 'free' : it.cost + ' permits'}. Drag onto the board, or tap to pick up` },
        img(Kit.tileArt(it, 'tower')), h('b', null, name), h('small', { class: '' }, capped ? `Cap ${it.cap}/${it.cap}` : it.free ? 'free' : `${it.cost} permit${it.cost > 1 ? 's' : ''}`));
      b._item = it;
      b.addEventListener('click', () => { if (dragJustEnded) return; tapItem(it, b); });
      strip.append(b);
    });
  }
  function removedStock() { // standard equipment taken off the board this session: free to put back
    const out = [];
    for (const t of draft) { const o = byId(original, t.id); if (t.kind === 'path' && o.kind !== 'path' && !o.bought) out.push({ key: 'rm:' + t.id, kind: o.kind, trap: o.trap, cost: 0, free: true }); }
    return out;
  }

  /* ---------------- applying ---------------- */
  function apply(ev, at) {
    undo.push(snapshot(draft)); redo = [];
    const before = synergies(draft);
    draft = ev.next; syncBoard();
    const t = layout.tiles.find((x) => x.id === at) || layout.tiles[0];
    (ev.gained || []).forEach((n, i) => float(t, '+1 ' + n, false, i));
    (ev.lost || []).forEach((n, i) => float(t, '−1 ' + n, true, i + (ev.gained || []).length));
    Kit.announce(`${ev.label}. ${ev.cost}. ${(ev.gained || []).length ? 'Gained ' + ev.gained.join(', ') + '.' : ''}`);
    void before;
  }
  function float(t, text, minus, i) { const f = h('div', { class: 'e-float' + (minus ? ' minus' : ''), style: { left: t.x + 'px', top: (t.y - 40 - i * 30) + 'px' } }, text); board.world.append(f); setTimeout(() => f.remove(), 1600); }
  $('#undo').addEventListener('click', () => { if (!undo.length) return; redo.push(snapshot(draft)); draft = undo.pop(); syncBoard(); Kit.announce('Undone'); });
  $('#redo').addEventListener('click', () => { if (!redo.length) return; undo.push(snapshot(draft)); draft = redo.pop(); syncBoard(); Kit.announce('Redone'); });

  /* ---------------- carrying: drag and tap-tap share the same targets ---------------- */
  let carry = null; let deltaEl = null; let dragJustEnded = false;
  function targetsFor(p) {
    const list = [];
    for (const t of draft) {
      const op = p.from != null ? { type: 'swap', from: p.from, at: t.id } : { type: 'buy', item: p.item, at: t.id };
      const ev = evaluate(op); if (ev.hide) continue;
      list.push({ el: board.chit(t.id), ok: ev.ok, ev, at: t.id, op });
    }
    if (p.from != null) { const ev = evaluate({ type: 'remove', from: p.from }); if (!ev.hide) list.push({ el: $('#remove'), ok: ev.ok, ev, at: p.from, remove: true }); }
    return list;
  }
  function light(list) {
    clearLights();
    for (const x of list) { if (x.remove) continue; x.el.classList.add(x.ok ? (x.ev.warn ? 'warn' : 'ok') : 'bad'); }
    if (list.some((x) => x.remove)) { $('#remove').classList.add('on'); const rv = list.find((x) => x.remove); $('#removeSub').textContent = rv.ev.cost === 'to the stockroom' ? 'Standard equipment waits in the stockroom, free to put back' : rv.ev.cost; }
  }
  function clearLights() { board.chits.forEach((c) => c.classList.remove('ok', 'bad', 'warn', 'hover', 'sel')); $('#remove').classList.remove('on', 'hover'); if (deltaEl) { deltaEl.remove(); deltaEl = null; } }
  function showDelta(tg) {
    if (deltaEl) { deltaEl.remove(); deltaEl = null; }
    board.chits.forEach((c) => c.classList.remove('hover')); $('#remove').classList.remove('hover');
    if (!tg) return;
    if (tg.remove) { $('#remove').classList.add('hover'); return; }
    tg.el.classList.add('hover');
    const t = layout.tiles.find((x) => x.id === tg.at);
    const cls = !tg.ok ? 'bad' : tg.ev.warn ? 'warn' : '';
    deltaEl = h('div', { class: 'e-delta ' + cls, style: { left: t.x + 'px', top: t.y + 'px' } },
      h('b', null, tg.ok ? tg.ev.label : tg.ev.reason), tg.ok ? tg.ev.cost : 'Not allowed here',
      tg.ok && tg.ev.gained.length ? h('span', { class: 'good' }, ' · +' + tg.ev.gained.join(', +')) : null,
      tg.ok && tg.ev.lost.length ? h('span', null, ' · −' + tg.ev.lost.join(', −')) : null);
    deltaEl.style.left = Kit.clamp(t.x, 92, layout.w - 92) + 'px';
    if (t.y < layout.h * .25) { deltaEl.style.transform = 'translate(-50%, 40px)'; }
    board.world.append(deltaEl);
    Kit.announce(tg.ok ? `${tg.ev.label}, ${tg.ev.cost}` : tg.ev.reason);
  }
  const dragger = Kit.dragger({
    root: screen, board, selector: '.k-chit, .t-item', longPress: 220, flickUp: true,
    source: (el) => {
      if (el.classList.contains('t-item')) { if (el.disabled) return null; const it = el._item; return { item: it, name: Kit.tileName(it) }; }
      const id = +el.dataset.id; const t = byId(draft, id); if (t.kind === 'start' || t.kind === 'path') return null; return { from: id, name: Kit.tileName(t), t };
    },
    ghost: (p) => { const t = p.t || p.item; const g = h('div', { class: 'k-chit', 'data-cat': Kit.KIND[t.kind].cat }, img(Kit.tileArt(t, 'tower'), '', 'art'), h('span', { class: 'cost' }, p.from != null ? 'move' : (p.item.free ? 'free' : p.item.cost + ' permits'))); return g; },
    targets: (p) => { const l = targetsFor(p); light(l); return l.filter((x) => !x.ev.hide); },
    onLift: (p) => { carry = { ...p, tap: false }; Kit.announce(`Picked up ${p.name}. Lit places can take it.`); },
    onHover: (tg, p, g) => { showDelta(tg); const c = g.querySelector('.cost'); if (!tg) { c.className = 'cost'; c.textContent = p.from != null ? 'move' : (p.item.free ? 'free' : p.item.cost + ' permits'); return; } c.className = 'cost' + (!tg.ok ? ' bad' : tg.ev.warn ? ' warn' : ''); c.textContent = tg.ok ? (tg.remove ? 'remove' : tg.ev.cost) : 'no'; },
    onDrop: (tg, p) => { const ev = tg.remove ? evaluate({ type: 'remove', from: p.from }) : tg.ev; apply(ev, tg.at); },
    onCancel: (p, tg) => { if (tg && !tg.ok) { Kit.toast(screen, tg.ev.reason + '. Not placed.', { bottom: 250 }); } },
    onEnd: () => { carry = null; clearLights(); renderStatus(); dragJustEnded = true; setTimeout(() => { dragJustEnded = false; }, 50); },
  });
  // tap-tap: the accessible path, the same targets
  let tapTargets = null;
  function startTap(p, srcEl) { carry = { ...p, tap: true }; tapTargets = targetsFor(p); light(tapTargets); srcEl.classList.add('sel'); renderStatus(); Kit.announce(`Picked up ${p.name}. ${tapTargets.filter((x) => x.ok).length} places can take it.`); }
  function endTap() { carry = null; tapTargets = null; clearLights(); Kit.$$('.t-item.sel').forEach((x) => x.classList.remove('sel')); renderStatus(); }
  function tapTile(id) {
    if (dragger.active) return;
    if (carry && carry.tap) {
      if (carry.from === id) { endTap(); return; }
      const tg = tapTargets.find((x) => x.at === id && !x.remove);
      if (!tg) { endTap(); return; }
      if (!tg.ok) { showDelta(tg); Kit.toast(screen, tg.ev.reason, { bottom: 250 }); return; }
      const ev = tg.ev; endTap(); apply(ev, id); return;
    }
    const t = byId(draft, id); if (t.kind === 'start' || t.kind === 'path') { Kit.toast(screen, t.kind === 'path' ? 'An empty corridor. Drag a component here from the tray.' : 'The front desk stays put.', { bottom: 250 }); return; }
    startTap({ from: id, name: Kit.tileName(t), t }, board.chit(id));
  }
  function tapItem(it, el) { if (carry && carry.tap) { const same = carry.item === it; endTap(); if (same) return; } startTap({ item: it, name: Kit.tileName(it) }, el); }
  $('#removeBtn').addEventListener('click', () => { if (carry && carry.tap && carry.from != null) { const ev = evaluate({ type: 'remove', from: carry.from }); const at = carry.from; endTap(); apply(ev, at); } });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && carry && carry.tap) endTap(); if ((e.ctrlKey || e.metaKey) && e.key === 'z') $('#undo').click(); });

  /* ---------------- review, discard, synergies, ⋯ ---------------- */
  const review = Kit.sheet(screen, { title: 'Review the remodel', label: 'Review the remodel', height: '86%',
    foot: [h('button', { class: 'k-btn', type: 'button', onclick: () => review.close() }, 'Keep editing'), h('button', { class: 'k-btn primary', type: 'button', id: 'confirm' }, 'Confirm')] });
  function openReview() {
    const b = review.body; b.innerHTML = '';
    const th = h('div', { class: 'e-thumbs' });
    const mk = (snap, cap) => { const host = h('div', { class: 'e-thumb' }); const fig = h('figure', null, host, h('figcaption', null, cap)); th.append(fig);
      const lay = Kit.layouts.loop(SPEC); lay.tiles.forEach((t) => { const s = byId(snap, t.id); t.kind = s.kind; t.trap = s.trap; });
      setTimeout(() => { const bd = Kit.board(host, lay, { biome: 'tower', interactive: false, mode: 'fit', badges: 'none', label: cap }); diffList().forEach((d) => bd.chit(d.t.id).classList.add('diff')); }, 0); };
    mk(original, 'Before'); mk(draft, 'After');
    const ul = h('ul', { class: 'e-diff' });
    diffList().forEach((d) => ul.append(h('li', null, img(Kit.tileArt(d.t.kind === 'path' ? d.o : d.t, 'tower')), h('div', null, h('b', null, d.what), h('small', null, d.sub)), h('span', { class: 'c' }, d.c))));
    const sb = synergies(original).length, sa = synergies(draft).length, ub = used(original), ua = used(draft);
    const g = over(draft);
    b.append(th, ul, h('dl', { class: 'e-ledger' },
      h('dt', null, 'Synergies'), h('dd', null, `${sb} → `, h('span', { class: sa >= sb ? 'up' : 'down' }, sa)),
      h('dt', null, 'Permits used'), h('dd', null, `${ub} → ${ua} of ${PERMITS}`),
      h('dt', null, 'Gold'), h('dd', null, g ? `−${Kit.fmt(g)} (past the allowance)` : '0'),
      h('dt', null, 'Staff'), h('dd', null, diffList().some((d) => d.o.kind === 'minion' && d.t.kind !== 'minion') ? 'crew from removed rooms go to the break room' : 'nobody moves')));
    $('#confirm').textContent = g ? `Confirm · ${Kit.fmt(g)} gold` : 'Confirm · free';
    review.open();
  }
  $('#review').addEventListener('click', openReview);
  $('#confirm').addEventListener('click', () => {
    const n = diffList().length; gold -= over(draft); original = snapshot(draft); undo = []; redo = []; review.close(); syncBoard();
    const st = img('ui/stamp-approved.webp', 'Approved', 'e-stamp k-stamp thunk'); $('.e-board-wrap').append(st); setTimeout(() => st.remove(), 1800);
    Kit.toast(screen, `Remodel approved · ${n} change${n > 1 ? 's' : ''} filed`, { bottom: 250 });
  });
  const discard = Kit.sheet(screen, { title: 'Discard your changes?', label: 'Discard your changes?',
    body: h('p', { id: 'discardText', style: { margin: '0 0 6px', fontSize: '.95rem' } }, ''),
    foot: [h('button', { class: 'k-btn danger', type: 'button', onclick: () => { draft = snapshot(original); undo = []; redo = []; syncBoard(); discard.close(); Kit.toast(screen, 'Draft shredded. Back to the Dungeons screen.', { bottom: 250 }); } }, 'Discard'),
      h('button', { class: 'k-btn primary', type: 'button', onclick: () => discard.close() }, 'Keep editing')] });
  $('#close').addEventListener('click', () => { const n = diffList().length; if (!n) { Kit.toast(screen, 'Back to the Dungeons screen.', { bottom: 250 }); return; } $('#discardText').textContent = `${n} change${n > 1 ? 's' : ''} will go in the shredder. Nothing was spent.`; discard.open(); });
  const synSheet = Kit.sheet(screen, { title: 'Synergies', label: 'Synergies', height: '50%' });
  function openSynergies() { const b = synSheet.body; b.innerHTML = ''; const ul = h('ul', { class: 'e-diff' });
    synergies(draft).forEach((s) => ul.append(h('li', null, img('ui/emblem-synergy.webp'), h('div', null, h('b', null, s.name), h('small', null, `${Kit.tileName(byId(draft, s.a))} next to ${Kit.tileName(byId(draft, s.b))}`)), h('span', { class: 'c' }, '+'))));
    b.append(h('p', { style: { margin: '0 0 8px', fontSize: '.88rem', color: 'var(--v9-ink-2)' } }, 'Neighbours that set each other off. Each pair is listed once.'), ul); synSheet.open(); }
  const menu = h('ul', { class: 'k-menu' });
  const mi = (art, t, sub, fn) => { const b = h('button', { type: 'button' }, img(art), h('span', null, t, h('small', null, sub))); b.addEventListener('click', () => { pop.close(); fn(); }); return h('li', null, b); };
  menu.append(mi('ui/emblem-remodel.webp', 'Designed plans', 'Trap Gauntlet, Synergy Maze… as a draft', () => Kit.toast(screen, 'A designed plan loads as a draft you can still edit.', { bottom: 250 })),
    mi('ui/emblem-goal_long.webp', 'Layout code', 'Copy or paste a floor plan', () => Kit.toast(screen, 'Layout codes open in a sheet (moved out of the page).', { bottom: 250 })),
    mi('ui/emblem-shred.webp', 'Reset to standard', 'As a draft: review before it applies', () => Kit.toast(screen, 'Reset loads as a draft.', { bottom: 250 })));
  const pop = Kit.popover(screen, $('#more'), menu, { below: true, width: 290, label: 'More' });

  /* ---------------- controls and the looped demo ---------------- */
  const finger = Kit.finger(screen);
  const itemEl = (k) => Kit.$(`.t-item[data-key="${k}"]`);
  async function demoScript(wait) {
    draft = snapshot(original); undo = []; redo = []; tab = 'Traps'; syncBoard(); await wait(700);
    await dragger.simulate(itemEl('trap:spikes'), board.chit(3), finger, 1100); await wait(1200);
    await dragger.simulate(itemEl('trap:lightning_rod'), board.chit(15), finger, 1100); await wait(1400);
    await dragger.simulate(itemEl('trap:ice_floor'), board.chit(2), finger, 1000); await wait(1400);
    await dragger.simulate(board.chit(11), board.chit(5), finger, 1100); await wait(1600);
    await dragger.simulate(board.chit(8), $('#remove'), finger, 1000); await wait(1200);
    await finger.tap($('#undo')); await wait(700); await finger.tap($('#redo')); await wait(700);
    await finger.tap($('#review')); await wait(2600);
    await finger.tap($('#confirm')); await wait(2000);
    finger.hide();
  }
  const demo = Kit.demo(screen, demoScript, { onStop: () => { finger.hide(); dragger.cancel(); } });
  Kit.controls({ host: $('#ctl'), phone, demo, extra: [{ label: 'Reset the draft', toggle: false, onClick: () => { draft = snapshot(original); undo = []; redo = []; syncBoard(); } }] });
  syncBoard();
  window.__proto = { dragger, board, get draft() { return draft; } };
})();
