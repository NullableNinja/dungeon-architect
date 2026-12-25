/* Prototype 04: staffing by drag and drop, Best team, Upgrade posts, and ×1 / ×10 / Max upgrades. Numbers are illustrative. */
(function () {
  'use strict';
  const { h, $, img } = Kit;
  const screen = $('#screen'), phone = $('#phone');
  const M = Object.fromEntries(Kit.MONSTERS.map((m) => [m.id, m]));
  let gold = 47900;
  const POSTS0 = [
    { key: 't2', tile: 2, name: 'Minion Room · North', desks: 1, guards: ['m3'], lvl: 6, stance: 'Balanced' },
    { key: 't6', tile: 6, name: 'Minion Room · East', desks: 2, guards: ['m6', 'm11'], lvl: 5, stance: 'All-out' },
    { key: 't11', tile: 11, name: 'Minion Room · South', desks: 1, guards: ['m7'], lvl: 6, stance: 'Balanced' },
    { key: 't15', tile: 15, name: 'Minion Room · West', desks: 2, guards: ['m10'], lvl: 4, stance: 'Hold' },
    { key: 't19', tile: 19, name: 'Minion Room · Annex', desks: 1, guards: [], lvl: 3, stance: 'Balanced' },
    { key: 't25', tile: 25, name: 'Minion Room · Shortcut', desks: 1, guards: ['m15'], lvl: 5, stance: 'Balanced' },
    { key: 'mini', room: 0, name: 'Supervisor on Duty', desks: 2, guards: ['m2'], lvl: 7, stance: 'All-out', boss: true },
    { key: 'mid', room: 1, name: 'Management Escalation', desks: 3, guards: ['m12', 'm16', 'm9'], lvl: 7, stance: 'Protect', boss: true },
    { key: 'final', room: 2, name: 'The Dungeon Heart', desks: 4, guards: ['m5', 'm14'], lvl: 8, stance: 'Hold', boss: true },
  ];
  const IDLE0 = ['m13', 'm8', 'm4', 'm1'];
  let posts = JSON.parse(JSON.stringify(POSTS0)); let idle = IDLE0.slice();
  const pwr = (id) => M[id].pwr;
  const weakest = (p) => p.guards.slice().sort((a, b) => pwr(a) - pwr(b))[0];
  const total = () => posts.reduce((a, p) => a + p.guards.reduce((x, g) => x + pwr(g), 0), 0);
  const snap = () => JSON.stringify({ posts, idle });
  const restore = (s) => { const o = JSON.parse(s); posts = o.posts; idle = o.idle; };

  const shell = Kit.shell(screen, { onBoard: () => setTimeout(decorate, 0) });
  const tray = h('section', { class: 's-tray', 'aria-label': 'Break room' });
  shell.app.insertBefore(tray, shell.nav);
  shell.onTile = (t) => { const p = posts.find((x) => x.tile === t.id); if (p) openPost(p); else if (t.kind === 'trap') openTrap(t); else Kit.toast(screen, Kit.tileName(t)); };

  /* ---------------- board decoration ---------------- */
  const postEl = (p) => p.tile != null ? shell.board.chit(p.tile) : shell.board.layout.rooms[p.room].el;
  function decorate() {
    if (shell.dungeon.n !== 6) { tray.hidden = true; return; } tray.hidden = false;
    for (const p of posts) {
      const el = postEl(p); el.classList.add('post'); el.dataset.post = p.key;
      el.querySelectorAll('.s-face, .s-desks, .s-faces').forEach((x) => x.remove());
      const open = p.desks - p.guards.length;
      if (p.tile != null) {
        const w = weakest(p); if (w) { const f = Kit.monster(M[w], 30); f.classList.add('s-face'); el.append(f); }
        el.append(h('span', { class: 's-desks' + (open ? ' open' : ''), 'aria-hidden': 'true' }, `${p.guards.length}/${p.desks}`));
        el.setAttribute('aria-label', `${p.name}: ${p.guards.length} of ${p.desks} desks, ${Kit.fmt(p.guards.reduce((a, g) => a + pwr(g), 0))} PWR. Tap to manage, long-press to move a guard`);
      } else {
        const row = h('div', { class: 's-faces', 'aria-hidden': 'true' }); p.guards.forEach((g) => row.append(Kit.monster(M[g], 26))); for (let i = 0; i < open; i++) row.append(h('i'));
        el.append(row); el.querySelector('small').textContent = `${p.guards.length}/${p.desks} desks · ${Kit.fmt(p.guards.reduce((a, g) => a + pwr(g), 0))}`;
        el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0');
        el.setAttribute('aria-label', `${p.name}: ${p.guards.length} of ${p.desks} desks. Tap to manage`);
        if (!el._wired) { el._wired = true; el.addEventListener('click', () => { if (!shell.board.suppressClick && !dragger.active) openPost(posts.find((x) => x.key === el.dataset.post)); }); el.addEventListener('keydown', (e) => { if (e.key === 'Enter') el.click(); }); }
      }
    }
    renderTray();
  }

  /* ---------------- the break room tray ---------------- */
  function bestPlan() { // greedy: strongest monsters into the posts, boss rooms first (the Heart, then mid, then mini), then rooms
    const pool = posts.flatMap((p) => p.guards).concat(idle).sort((a, b) => pwr(b) - pwr(a));
    const order = ['final', 'mid', 'mini', 't2', 't6', 't11', 't15', 't25', 't19'];
    const plan = posts.map((p) => ({ ...p, guards: [] }));
    for (const k of order) { const p = plan.find((x) => x.key === k); while (p.guards.length < p.desks && pool.length) p.guards.push(pool.shift()); }
    return { posts: plan, idle: pool };
  }
  function upgradePlan() { // swap idle monsters in where they beat the weakest guard or fill an empty desk; frontier first
    const P = JSON.parse(JSON.stringify(posts)); const I = idle.slice().sort((a, b) => pwr(b) - pwr(a)); const swaps = [];
    const order = ['final', 'mid', 'mini', 't2', 't6', 't11', 't15', 't25', 't19'];
    for (const m of I.slice()) {
      let done = false;
      for (const k of order) { const p = P.find((x) => x.key === k); if (p.guards.length < p.desks) { p.guards.push(m); I.splice(I.indexOf(m), 1); swaps.push({ m, out: null, p, d: pwr(m) }); done = true; break; } }
      if (done) continue;
      let best = null; for (const k of order) { const p = P.find((x) => x.key === k); const w = p.guards.slice().sort((a, b) => pwr(a) - pwr(b))[0]; if (w && pwr(m) > pwr(w) && (!best || pwr(w) < pwr(best.w))) best = { p, w }; }
      if (best) { best.p.guards[best.p.guards.indexOf(best.w)] = m; I.splice(I.indexOf(m), 1, best.w); swaps.push({ m, out: best.w, p: best.p, d: pwr(m) - pwr(best.w) }); }
    }
    return { posts: P, idle: I, swaps };
  }
  function renderTray() {
    tray.innerHTML = '';
    const bp = bestPlan(); const gain = bp.posts.reduce((a, p) => a + p.guards.reduce((x, g) => x + pwr(g), 0), 0) - total();
    const changes = bp.posts.reduce((a, p, i) => a + p.guards.filter((g) => !posts[i].guards.includes(g)).length, 0);
    const up = upgradePlan(); const upGain = up.swaps.reduce((a, s) => a + s.d, 0);
    const best = h('button', { class: 'k-btn teal', type: 'button', id: 'best', disabled: !changes || null, 'aria-label': changes ? `Best team for this dungeon: ${changes} changes, plus ${Kit.fmt(gain)} PWR` : 'Best team: already at best' }, 'Best team', h('small', null, changes ? `+${Kit.fmt(gain)} · ${changes} moves` : 'at best'));
    const upb = h('button', { class: 'k-btn', type: 'button', id: 'upposts', disabled: !up.swaps.length || null, 'aria-label': `Upgrade posts in every dungeon: ${up.swaps.length} swaps, plus ${Kit.fmt(upGain)} PWR` }, 'Upgrade posts', h('small', null, up.swaps.length ? `${up.swaps.length} swaps · all` : 'none'));
    best.addEventListener('click', () => applyPlan(bp, `Best team · +${Kit.fmt(gain)} PWR`));
    upb.addEventListener('click', openUpgrade);
    tray.append(h('div', { class: 's-tray-head' }, h('h2', null, `Break room · ${idle.length}`, h('small', null, `${posts.reduce((a, p) => a + p.desks - p.guards.length, 0)} open desks · drag onto a post`)), best, upb));
    const strip = h('div', { class: 's-strip' });
    idle.slice().sort((a, b) => pwr(b) - pwr(a)).forEach((id) => { const m = M[id]; const b = h('button', { class: 's-mon', type: 'button', 'data-mon': id, 'aria-label': `${m.name}, ${Kit.fmt(m.pwr)} PWR, idle. Drag onto a post, or tap to pick a post` }, Kit.monster(m, 48), h('b', null, m.name), h('small', null, Kit.fmt(m.pwr))); b.addEventListener('click', () => { if (!justDragged) tapMon(id); }); strip.append(b); });
    if (!idle.length) strip.append(h('p', { style: { margin: '14px 6px', font: '400 1rem/1.2 var(--v9-hand)', color: 'var(--v9-ink-2)' } }, 'Nobody idle. Hire more from the Crew tab.'));
    tray.append(strip);
  }
  let undoSnap = null;
  function applyPlan(plan, msg) { undoSnap = snap(); posts = plan.posts; idle = plan.idle; decorate(); Kit.toast(screen, msg, { action: 'Undo', onAction: () => { restore(undoSnap); decorate(); }, bottom: 250, ms: 4000 }); }

  /* ---------------- drag a monster between posts ---------------- */
  let fits = []; let justDragged = false;
  function fitFor(p, mon, fromKey) {
    if (p.key === fromKey) return null;
    const open = p.desks - p.guards.length;
    if (open > 0) return { cls: 'empty', text: `+${Kit.fmt(pwr(mon))}`, long: `+${Kit.fmt(pwr(mon))} · empty desk`, ok: true };
    const w = weakest(p); const d = pwr(mon) - pwr(w);
    return { cls: d > 0 ? 'up' : 'down', text: `${d > 0 ? '+' : '−'}${Kit.fmt(Math.abs(d))}`, long: `${d > 0 ? '+' : '−'}${Kit.fmt(Math.abs(d))} · swaps ${M[w].name}`, ok: true, w };
  }
  function showFits(mon, fromKey) {
    clearFits(); const W = shell.board.world;
    for (const p of posts) { const f = fitFor(p, mon, fromKey); if (!f) continue; const el = postEl(p);
      const x = p.tile != null ? shell.board.tile(p.tile).x : shell.board.layout.rooms[p.room].x; const y = p.tile != null ? shell.board.tile(p.tile).y : shell.board.layout.rooms[p.room].y - 30;
      const tag = h('div', { class: 's-fit ' + f.cls, style: { left: x + 'px', top: y + 'px' } }, f.text); W.append(tag); fits.push({ p, tag, el, f }); }
  }
  function clearFits() { fits.forEach((f) => f.tag.remove()); fits = []; tray.classList.remove('drop'); }
  function move(mon, fromKey, toKey) {
    const from = fromKey ? posts.find((x) => x.key === fromKey) : null; const to = toKey ? posts.find((x) => x.key === toKey) : null;
    if (from) from.guards.splice(from.guards.indexOf(mon), 1); else idle.splice(idle.indexOf(mon), 1);
    if (!to) { idle.push(mon); Kit.toast(screen, `${M[mon].name} · to the break room`, { bottom: 250 }); decorate(); return; }
    if (to.guards.length < to.desks) { to.guards.push(mon); Kit.toast(screen, `${M[mon].name} posted · ${to.name}`, { bottom: 250 }); }
    else { const w = weakest(to); to.guards[to.guards.indexOf(w)] = mon; if (from) from.guards.push(w); else idle.push(w); Kit.toast(screen, `${M[mon].name} in · ${M[w].name} ${from ? 'moves over' : 'to the break room'}`, { bottom: 250 }); }
    decorate();
  }
  const dragger = Kit.dragger({
    root: screen, get board() { return shell.board; }, selector: '.s-mon, .k-chit.post, .k-room.post', longPress: 260, flickUp: true,
    source: (el) => { if (el.classList.contains('s-mon')) return { mon: el.dataset.mon, from: null }; const p = posts.find((x) => x.key === el.dataset.post); const w = p && weakest(p); return w ? { mon: w, from: p.key } : null; },
    ghost: (pl) => h('div', { class: 's-ghost' }, Kit.monster(M[pl.mon], 50), h('b', null, Kit.fmt(pwr(pl.mon)))),
    targets: (pl) => { showFits(pl.mon, pl.from); const t = posts.filter((p) => p.key !== pl.from).map((p) => ({ el: postEl(p), ok: true, key: p.key })); if (pl.from) { t.push({ el: tray, ok: true, key: null, tray: true }); tray.classList.add('drop'); } return t; },
    onHover: (tg) => { fits.forEach((x) => { const hot = !!tg && x.p.key === tg.key; x.tag.classList.toggle('hot', hot); x.tag.textContent = hot ? x.f.long : x.f.text; x.tag.style.zIndex = hot ? 30 : ''; }); if (tg && !tg.tray) { const x = fits.find((q) => q.p.key === tg.key); x && Kit.announce(`${x.p.name}: ${x.f.long}`); } },
    onDrop: (tg, pl) => move(pl.mon, pl.from, tg.key),
    onEnd: () => { clearFits(); justDragged = true; setTimeout(() => { justDragged = false; }, 60); },
  });
  // tap fallback: tap a monster, then a post
  let carryMon = null;
  function tapMon(id) {
    if (carryMon === id) { carryMon = null; clearFits(); return; }
    carryMon = id; showFits(id, null); Kit.toast(screen, `${M[id].name}: tap a post to place`, { bottom: 250 });
    const pick = (e) => { const el = e.target.closest('.post'); screen.removeEventListener('click', pick, true); if (!el || carryMon !== id) { carryMon = null; clearFits(); return; } e.stopPropagation(); e.preventDefault(); carryMon = null; clearFits(); move(id, null, el.dataset.post); };
    setTimeout(() => screen.addEventListener('click', pick, true), 0);
  }

  /* ---------------- post sheet: stance chip, Best team for the post, ×1/×10/Max upgrades ---------------- */
  const STANCES = { Balanced: 'No tilt. The safe default.', Hold: '−5% attack, +35% defence. Stall for the next post.', 'All-out': '+15% attack, −35% defence. End it fast.', Protect: 'Guards the weakest crew member.', 'Focus healer': 'Goes for their healer first.' };
  const sheet = Kit.sheet(screen, { title: '', label: 'Post', height: '74%' });
  let buyN = 1;
  const cost = (L) => Math.round(120 * Math.pow(1.18, L));
  function buy(L, n) { let c = 0, k = 0; const max = n === 'max' ? 999 : n; while (k < max) { const x = cost(L + k); if (n === 'max' && c + x > gold) break; c += x; k++; } return { k, c }; }
  function openPost(p) {
    sheet.title.textContent = p.name; const b = sheet.body; b.innerHTML = '';
    const stanceBtn = h('button', { class: 'k-chip', type: 'button', 'aria-label': `Stance: ${p.stance}` }, img('ui/stat-defence.webp'), `Stance: ${p.stance} ▾`);
    const list = h('div', { role: 'radiogroup', 'aria-label': 'Stance' });
    Object.entries(STANCES).forEach(([s, hint]) => { const r = h('button', { class: 'k-radio', type: 'button', role: 'radio', 'aria-checked': String(p.stance === s) }, h('span', null, s + (s === 'All-out' && p.boss ? ' · recommended' : ''), h('small', null, hint))); r.addEventListener('click', () => { p.stance = s; pop.close(); openPost(p); Kit.announce(`Stance ${s}`); }); list.append(r); });
    b.append(h('div', { class: 'p-head' }, stanceBtn, h('span', { class: 'k-chip' }, img('ui/ui-crew.webp'), `${p.guards.length}/${p.desks} desks`)));
    const pop = Kit.popover(screen, stanceBtn, h('div', null, h('h3', null, 'Stance'), list), { below: true, width: 300, label: 'Stance' });
    // Best team for this post
    const pool = idle.slice().sort((a, c) => pwr(c) - pwr(a));
    const cand = []; const tmp = p.guards.slice();
    for (const m of pool) { if (tmp.length < p.desks) { tmp.push(m); cand.push({ m, out: null, d: pwr(m) }); continue; } const w = tmp.slice().sort((a, c) => pwr(a) - pwr(c))[0]; if (pwr(m) > pwr(w)) { tmp[tmp.indexOf(w)] = m; cand.push({ m, out: w, d: pwr(m) - pwr(w) }); } }
    const gain = cand.reduce((a, c) => a + c.d, 0);
    b.append(h('button', { class: 'k-btn teal', type: 'button', style: { width: '100%', marginBottom: '10px' }, disabled: !cand.length || null, onclick: () => { undoSnap = snap(); cand.forEach((c) => { idle.splice(idle.indexOf(c.m), 1); if (c.out) { p.guards[p.guards.indexOf(c.out)] = c.m; idle.push(c.out); } else p.guards.push(c.m); }); decorate(); openPost(p); Kit.toast(screen, `Best team here · +${Kit.fmt(gain)} PWR`, { action: 'Undo', onAction: () => { restore(undoSnap); decorate(); sheet.close(); }, bottom: 250 }); } },
      cand.length ? `Best team for this post · +${Kit.fmt(gain)} PWR` : 'This post is already at its best'));
    const rows = h('ul', { class: 'p-rows' });
    p.guards.slice().sort((a, c) => pwr(c) - pwr(a)).forEach((g) => rows.append(h('li', { class: 'duty' }, Kit.monster(M[g], 44), h('div', null, h('b', null, M[g].name), h('small', null, 'On duty')), h('span', { class: 'pwr' }, Kit.fmt(pwr(g))),
      h('button', { class: 'k-btn', type: 'button', onclick: () => { move(g, p.key, null); openPost(p); } }, 'Bench'))));
    const w = weakest(p);
    pool.slice(0, 4).forEach((m) => { const d = p.guards.length < p.desks ? pwr(m) : pwr(m) - pwr(w); rows.append(h('li', null, Kit.monster(M[m], 44), h('div', null, h('b', null, M[m].name), h('small', null, p.guards.length < p.desks ? 'Idle · fills an empty desk' : `Idle · vs ${M[w].name}`)),
      h('span', { class: 'd' + (d <= 0 ? ' neg' : '') }, `${d > 0 ? '+' : '−'}${Kit.fmt(Math.abs(d))}`), h('button', { class: 'k-btn', type: 'button', onclick: () => { move(m, null, p.key); openPost(p); } }, p.guards.length < p.desks ? 'Post' : 'Swap in'))); });
    b.append(rows);
    // upgrades
    const seg = h('div', { class: 'k-seg', role: 'radiogroup', 'aria-label': 'Buy amount' });
    [[1, '×1'], [10, '×10'], ['max', 'Max']].forEach(([n, t]) => { const x = h('button', { type: 'button', role: 'radio', 'aria-checked': String(buyN === n) }, t); x.addEventListener('click', () => { buyN = n; openPost(p); }); seg.append(x); });
    b.append(h('div', { class: 'p-sub' }, h('span', null, 'Upgrades'), seg));
    const r = buy(p.lvl, buyN);
    b.append(h('div', { class: 'p-up' }, h('div', null, h('b', null, `${p.boss ? 'Boss room' : 'Room'} · Lv ${p.lvl} → ${p.lvl + r.k}`), h('small', null, `+${r.k * 6}% crew HP here`)),
      h('button', { class: 'k-btn buy', type: 'button', disabled: (r.c > gold || !r.k) || null, onclick: () => { gold -= r.c; p.lvl += r.k; openPost(p); Kit.toast(screen, `Lv ${p.lvl} · −${Kit.fmt(r.c)} gold`, { bottom: 250 }); } }, `Upgrade ×${r.k}`, h('small', null, `${Kit.fmt(r.c)} gold`))));
    const all = [6, 9, 7, 7].reduce((a, L) => { const x = buy(L, buyN === 'max' ? 3 : buyN); return { k: a.k + x.k, c: a.c + x.c }; }, { k: 0, c: 0 });
    b.append(h('div', { class: 'p-up' }, h('div', null, h('b', null, 'Upgrade the 4 traps next to it'), h('small', null, `${all.k} levels in total`)),
      h('button', { class: 'k-btn buy', type: 'button', disabled: all.c > gold || null, onclick: () => { gold -= all.c; openPost(p); Kit.toast(screen, `4 traps upgraded · −${Kit.fmt(all.c)} gold`, { bottom: 250 }); } }, 'Upgrade all', h('small', null, `${Kit.fmt(all.c)} gold`))));
    b.append(h('p', { style: { margin: '8px 2px 0', fontSize: '.8rem', color: 'var(--v9-ink-2)' } }, `Gold: ${Kit.fmt(gold)}. Changes apply at once; Undo is on the toast.`));
    sheet.open();
  }
  function openTrap(t) {
    sheet.title.textContent = Kit.tileName(t); const b = sheet.body; b.innerHTML = ''; const L = 6;
    const seg = h('div', { class: 'k-seg', role: 'radiogroup', 'aria-label': 'Buy amount' });
    [[1, '×1'], [10, '×10'], ['max', 'Max']].forEach(([n, x]) => { const e = h('button', { type: 'button', role: 'radio', 'aria-checked': String(buyN === n) }, x); e.addEventListener('click', () => { buyN = n; openTrap(t); }); seg.append(e); });
    const r = buy(L, buyN);
    b.append(h('div', { class: 'p-sub' }, h('span', null, 'Upgrade'), seg), h('div', { class: 'p-up' }, h('div', null, h('b', null, `Lv ${L} → ${L + r.k}`), h('small', null, `Hits for ${410 + r.k * 38} each (now 410)`)),
      h('button', { class: 'k-btn buy', type: 'button', disabled: r.c > gold || null, onclick: () => { gold -= r.c; sheet.close(); Kit.toast(screen, `${Kit.tileName(t)} Lv ${L + r.k}`, { bottom: 250 }); } }, `Upgrade ×${r.k}`, h('small', null, `${Kit.fmt(r.c)} gold`))),
      h('p', { style: { fontSize: '.85rem', color: 'var(--v9-ink-2)' } }, 'Change its kind from Edit layout (prototype 02): a trap keeps its permit.'));
    sheet.open();
  }
  const upSheet = Kit.sheet(screen, { title: 'Upgrade posts', label: 'Upgrade posts', height: '70%', foot: [h('button', { class: 'k-btn', type: 'button', onclick: () => upSheet.close() }, 'Not now'), h('button', { class: 'k-btn primary', type: 'button', id: 'upConfirm' }, 'Confirm')] });
  function openUpgrade() {
    const up = upgradePlan(); const b = upSheet.body; b.innerHTML = '';
    const ul = h('ul', { class: 'p-swaps' });
    up.swaps.forEach((s) => ul.append(h('li', null, Kit.monster(M[s.m], 40), h('span', { 'aria-hidden': 'true' }, '→'), s.out ? Kit.monster(M[s.out], 40) : h('span', { class: 'k-label' }, 'desk'),
      h('span', null, h('b', null, M[s.m].name), ` ${s.out ? 'replaces ' + M[s.out].name : 'fills a desk'} · ${s.p.name}`), h('span', { class: 'd' }, '+' + Kit.fmt(s.d)))));
    const g = up.swaps.reduce((a, s) => a + s.d, 0);
    b.append(h('p', { style: { margin: '0 0 8px', fontSize: '.86rem', color: 'var(--v9-ink-2)' } }, 'Idle monsters go where they beat the weakest guard, frontier first. Benched guards go to the break room.'), ul,
      h('div', { class: 'p-total' }, h('span', null, `${up.swaps.length} swaps · D6 Arcane Tower`, h('br'), h('small', null, 'D4 and D5 are already at their best')), h('b', null, '+' + Kit.fmt(g) + ' PWR')));
    $('#upConfirm').textContent = `Confirm · +${Kit.fmt(g)} PWR`; $('#upConfirm').onclick = () => { upSheet.close(); applyPlan(up, `Posts upgraded · +${Kit.fmt(g)} PWR`); };
    upSheet.open();
  }

  /* ---------------- demo ---------------- */
  const finger = Kit.finger(screen);
  async function demoScript(wait) {
    posts = JSON.parse(JSON.stringify(POSTS0)); idle = IDLE0.slice(); decorate(); await wait(800);
    await dragger.simulate(Kit.$('.s-mon[data-mon="m8"]'), postEl(posts.find((p) => p.key === 'mini')), finger, 1400); await wait(1500);
    await dragger.simulate(postEl(posts.find((p) => p.key === 't6')), postEl(posts.find((p) => p.key === 't19')), finger, 1200); await wait(1500);
    await finger.tap(postEl(posts.find((p) => p.key === 't2'))); await wait(1600);
    await finger.tap(Kit.$$('.k-sheet.on .k-seg button')[1]); await wait(1200); sheet.close(); await wait(500);
    await finger.tap($('#upposts')); await wait(2000); await finger.tap($('#upConfirm')); await wait(1600);
    finger.hide();
  }
  const demo = Kit.demo(screen, demoScript, { onStop: () => { finger.hide(); dragger.cancel(); } });
  Kit.controls({ host: $('#ctl'), phone, demo, extra: [{ label: 'Reset staffing', toggle: false, onClick: () => { posts = JSON.parse(JSON.stringify(POSTS0)); idle = IDLE0.slice(); decorate(); } }] });
  window.__proto = { dragger, postEl: (k) => postEl(posts.find((p) => p.key === k)) };
  decorate();
})();
