/* Package B · 02 The Crew roster (Org Chart): grid, filter sheet, sort pop-over, multi-select, owned bonus, staff every desk. */
(function () {
  'use strict';
  const DS = window.DS, BK = window.BK, D = window.CREW, $ = BK.$, $$ = BK.$$;
  const app = $('#app'), grid = $('#grid'), room = $('#room');
  const shell = DS.mountShell(app, { tab: 'crew', gold: D.gold, souls: D.souls, gems: D.gems, compact: true }); // compact Defend: this screen's own primary is the one tomato (doc 51 M-c)
  BK.patchRank(shell);
  const ROLES = ['Tank', 'Bruiser', 'Caster', 'Support'];
  const S = { crew: [], sort: 'power', filter: { where: 'all', role: null, rarity: null, todo: false }, selecting: false, sel: new Set(), locked: new Set(['m:65']), eco: 'lite' };
  const fresh = () => D.monsters.map((m) => Object.assign({}, m, { post: m.post ? Object.assign({}, m.post) : null }));

  /* ---------------------------------------------------------------- derived numbers */
  const desks = () => D.dungeons.reduce((t, d) => t + d.desks, 0);
  const posted = () => S.crew.filter((m) => m.post).length;
  const idle = () => S.crew.filter((m) => !m.post);
  const open = () => desks() - posted();
  const hireBill = (n) => (S.eco === 'lite' ? n * D.hire.lite : (n === 60 ? D.hire.today60 : Math.round(D.hire.today60 * n / 60)));
  // R8 Headcount Bonus (proposed): each type's Job Grade (copies owned: 1, 2, 3, 5, 8) adds +1% HP and attack to that type
  const grade = (n) => [1, 2, 3, 5, 8].filter((t) => n >= t).length;
  function bonus() {
    const byType = {}; S.crew.forEach((m) => { byType[m.type] = (byType[m.type] || 0) + 1; });
    let hp = 0, atk = 0, grades = 0; Object.values(byType).forEach((n) => { grades += grade(n); });
    S.crew.forEach((m) => { const g = grade(byType[m.type]) / 100; hp += m.stats.hp * g; atk += Math.max(m.stats.atk, m.stats.mag) * g; });
    return { hp, atk, grades, types: Object.keys(byType).length };
  }

  /* ---------------------------------------------------------------- render */
  const SORTS = { power: ['Power', (a, b) => b.power - a.power], level: ['Level', (a, b) => b.level - a.level || b.power - a.power],
    rarity: ['Rarity', (a, b) => BK.RARITY.indexOf(b.rarity) - BK.RARITY.indexOf(a.rarity) || b.power - a.power],
    type: ['Type', (a, b) => a.typeName.localeCompare(b.typeName) || b.power - a.power], post: ['Dungeon', (a, b) => (b.post ? b.post.n : 0) - (a.post ? a.post.n : 0) || b.power - a.power] };
  function shown() {
    const f = S.filter;
    return S.crew.filter((m) => (f.where === 'all' || (f.where === 'idle' ? !m.post : f.where === 'duty' ? !!m.post : m.post && 'd' + m.post.n === f.where))
      && (!f.role || m.role === f.role) && (!f.rarity || m.rarity === f.rarity) && (!f.todo || !!BK.todo(m, S.crew))).sort(SORTS[S.sort][1]);
  }
  function filterLabel() {
    const f = S.filter; const n = shown().length; const parts = [];
    if (f.where !== 'all') parts.push(f.where === 'idle' ? 'Break room' : f.where === 'duty' ? 'On duty' : 'D' + f.where.slice(1));
    if (f.role) parts.push(f.role + 's'); if (f.rarity) parts.push(BK.rarityName(f.rarity)); if (f.todo) parts.push('To do');
    return (parts.length ? parts.join(' · ') : 'All') + ' ' + n;
  }
  function render(anim) {
    const list = shown();
    grid.innerHTML = list.map((m, i) => `<div role="listitem" style="--i:${i}">${BK.tile(m, S.crew, { selected: S.sel.has(m.uid), locked: S.locked.has(m.uid) })}</div>`).join('') ||
      '<div class="ds-empty cr-empty"><img class="ds-art" src="../shared/ui/ui-crew.webp" alt=""><p class="ds-body">No monster matches. Clear a filter.</p></div>';
    $$('.bk-tile', grid).forEach((t, i) => { if (!S.selecting) t.removeAttribute('aria-pressed'); t.parentElement.style.setProperty('--i', i); });
    grid.classList.toggle('bk-selecting', S.selecting);
    if (anim) { grid.classList.remove('is-anim'); void grid.offsetWidth; grid.classList.add('is-anim'); }
    $('#sum').innerHTML = `<b>${S.crew.length}</b> staff · <b>${posted()}</b> on duty · <b>${idle().length}</b> idle · <b>${open()}</b> open desks`;
    $('#f-val').textContent = filterLabel(); $('#s-val').textContent = SORTS[S.sort][0];
    $('#filter').setAttribute('aria-label', `Filter: ${filterLabel()}. Change`); $('#sort').setAttribute('aria-label', `Sort: ${SORTS[S.sort][0]}. Change`);
    const b = bonus();
    $('#bonus').innerHTML = `<b>Owned bonus</b><span class="cr-bn"><span><img src="../shared/ui/stat-hp.webp" alt="">+${BK.k(b.hp)}</span><span><img src="../shared/ui/stat-attack.webp" alt="">+${BK.k(b.atk)}</span></span>
      <small>${b.grades} job grades across ${b.types} types <span class="bk-proposed">Proposed R8</span></small>`;
    $('#bonus').setAttribute('aria-label', `Owned bonus, proposed: HP plus ${Math.round(b.hp)}, attack plus ${Math.round(b.atk)}, from ${b.grades} job grades. How it works`);
    renderStaff(); renderSel();
  }
  function renderStaff() {
    const post = Math.min(idle().length, open()); const hire = Math.max(0, open() - post); const bill = hireBill(hire);
    const btn = $('#staff'); const short = bill > shell.odo.gold.value;
    if (!open()) { $('#staff-t').textContent = 'Every desk is staffed'; $('#staff-s').textContent = `${desks()} of ${desks()} desks`; btn.setAttribute('aria-disabled', 'true'); return; }
    $('#staff-t').textContent = `Staff every desk · ${BK.n(bill)} gold`;
    $('#staff-s').textContent = short ? `Need ${BK.k(bill - shell.odo.gold.value)} more gold · post ${post}, hire ${hire}` : `Post ${post} idle, hire ${hire} · ${open()} desks open`;
    if (short) btn.setAttribute('aria-disabled', 'true'); else btn.removeAttribute('aria-disabled');
    btn.setAttribute('aria-label', `${$('#staff-t').textContent}. ${$('#staff-s').textContent}`);
  }
  function renderSel() {
    $('#selbar').classList.toggle('is-open', S.selecting); $('#dock').classList.toggle('bk-hide', S.selecting);
    const sel = S.crew.filter((m) => S.sel.has(m.uid)); $('#sel-n').textContent = sel.length;
    const mergeOk = sel.length === 3 && sel.every((m) => m.type === sel[0].type && m.rarity === sel[0].rarity) && BK.RARITY.indexOf(sel[0].rarity) < 3;
    const set = (a, ok, why) => { const b = $(`[data-act="${a}"]`); if (ok) b.removeAttribute('aria-disabled'); else b.setAttribute('aria-disabled', 'true'); b.dataset.why = why || ''; };
    set('post', sel.length > 0, 'Select monsters first'); set('bench', sel.some((m) => m.post), 'None of these is posted'); set('lock', sel.length > 0, 'Select monsters first');
    set('merge', mergeOk, 'A Merger takes 3 of the same type and rarity');
    $('#select').setAttribute('aria-pressed', String(S.selecting)); $('#select').lastChild.textContent = S.selecting ? 'Done' : 'Select';
  }

  /* ---------------------------------------------------------------- sort pop-over */
  $('#sort').addEventListener('click', (e) => {
    DS.sound('tap');
    BK.popover(app, e.currentTarget, `<div class="ds-popover-title"><span class="ds-cap-label">Sort by</span></div>` + BK.opts([
      ['power', 'Power', 'Strongest first'], ['level', 'Level', 'Highest level first'], ['rarity', 'Rarity', 'Mythic to common'],
      ['type', 'Type', 'Duplicates side by side'], ['post', 'Dungeon', 'Frontier first, break room last']], S.sort), { title: 'Sort', onPick: (v) => { S.sort = v; render(true); } });
  });
  /* ---------------------------------------------------------------- filter sheet */
  $('#filter').addEventListener('click', () => {
    DS.sound('tap'); const f = Object.assign({}, S.filter); const count = (g) => S.crew.filter(g).length;
    const chip = (k, v, label, n) => `<button type="button" class="ds-chip ds-press" data-fk="${k}" data-f="${v}" aria-pressed="${String(f[k] === v)}">${label}${n !== undefined ? ` <span class="ds-count">${n}</span>` : ''}</button>`;
    const html = `<div class="ds-ov-head"><h2 class="ds-h1" tabindex="-1">Filter the crew</h2><button type="button" class="ds-close ds-press" data-close aria-label="Close"><span data-icon="close"></span></button></div>
      <div class="ds-ov-body">
        <div class="cr-fsec"><span class="ds-cap-label">Where</span><div class="cr-chips">${chip('where', 'all', 'Everyone', S.crew.length)}${chip('where', 'duty', 'On duty', posted())}${chip('where', 'idle', 'Break room', idle().length)}
          ${D.dungeons.filter((d) => count((m) => m.post && m.post.n === d.n)).map((d) => chip('where', 'd' + d.n, 'D' + d.n + ' ' + BK.short(d.name), count((m) => m.post && m.post.n === d.n))).join('')}</div></div>
        <div class="cr-fsec"><span class="ds-cap-label">Role</span><div class="cr-chips">${ROLES.map((r) => chip('role', r, r + 's', count((m) => m.role === r))).join('')}</div></div>
        <div class="cr-fsec"><span class="ds-cap-label">Rarity</span><div class="cr-chips">${['common', 'uncommon'].map((r) => chip('rarity', r, `<span class="ds-badge ds-badge--rarity" style="--rc:var(--r-${r})"></span>${BK.rarityName(r)}`, count((m) => m.rarity === r))).join('')}</div></div>
        <div class="cr-fsec"><span class="ds-cap-label">Something to do</span><div class="cr-chips">${chip('todo', true, 'Merger or career ready', count((m) => !!BK.todo(m, S.crew)))}</div></div>
      </div>
      <div class="cr-sheet-foot bk-row"><button type="button" class="ds-btn ds-btn--ghost ds-press" data-clear>Clear all</button><button type="button" class="ds-btn ds-btn--primary bk-grow ds-press" data-apply></button></div>`;
    const s = BK.sheet(app, html, { title: 'Filter the crew' });
    const sh = s.sheet;
    const sync = () => { const prev = S.filter; S.filter = f; const n = shown().length; S.filter = prev; $('[data-apply]', sh).textContent = `Show ${n}`;
      $$('[data-fk]', sh).forEach((b) => b.setAttribute('aria-pressed', String(String(f[b.dataset.fk]) === b.dataset.f))); };
    sh.addEventListener('click', (e) => {
      const c = e.target.closest('[data-fk]'); if (c) { const k = c.dataset.fk; let v = c.dataset.f; if (k === 'todo') v = true; f[k] = String(f[k]) === c.dataset.f && k !== 'where' ? (k === 'todo' ? false : null) : v; DS.sound('tap'); DS.haptic('tick', c); sync(); }
      if (e.target.closest('[data-clear]')) { Object.assign(f, { where: 'all', role: null, rarity: null, todo: false }); sync(); }
      if (e.target.closest('[data-apply]')) { S.filter = f; s.close(); render(true); }
    });
    sync();
  });
  /* ---------------------------------------------------------------- select mode */
  function setSelecting(on) { S.selecting = on; if (!on) S.sel.clear(); render(); if (on) DS.sound('flip'); }
  $('#select').addEventListener('click', () => setSelecting(!S.selecting));
  BK.longPress(grid, '.bk-tile', (t) => { if (!S.selecting) setSelecting(true); S.sel.add(t.dataset.uid); render(); });
  grid.addEventListener('click', (e) => {
    const t = e.target.closest('.bk-tile'); if (!t) return; DS.sound('tap');
    if (S.selecting) { const u = t.dataset.uid; if (S.sel.has(u)) S.sel.delete(u); else S.sel.add(u); DS.haptic('tick', t); render(); return; }
    if (window.DS.loop && DS.loop.running) { BK.toast(app, 'A tap opens the monster\'s file (prototype 03)', { img: '../shared/ui/ui-crew.webp' }); return; }
    location.href = `../03-file/index.html?uid=${encodeURIComponent(t.dataset.uid)}`;
  });
  $('#selbar').addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    if (b.getAttribute('aria-disabled') === 'true') { DS.nope(b); BK.toast(app, b.dataset.why, { img: '../shared/ui/ui-help.webp', tone: 'var(--text-2)' }); return; }
    const sel = S.crew.filter((m) => S.sel.has(m.uid)); const act = b.dataset.act;
    if (act === 'post') return postSheet(sel);
    if (act === 'bench') { sel.forEach((m) => { m.post = null; }); BK.toast(app, `${sel.length} sent to the break room`, { img: '../shared/ui/ui-leave.webp' }); setSelecting(false); }
    if (act === 'lock') { sel.forEach((m) => S.locked.add(m.uid)); DS.sound('stamp'); BK.toast(app, `${sel.length} locked · no Merger, no dismissal`, { img: '../shared/ui/ui-lock.webp' }); setSelecting(false); }
    if (act === 'merge') { location.href = '../06-merge/index.html'; }
  });
  function postSheet(sel) {
    const rows = D.dungeons.slice().reverse().map((d) => {
      const here = S.crew.filter((m) => m.post && m.post.n === d.n).length; const free = d.desks - here; const fit = Math.min(free, sel.length);
      return `<button type="button" class="ds-card cr-dest ds-press" data-to="${d.n}" ${free ? '' : 'aria-disabled="true"'} aria-label="${d.name}: ${here} of ${d.desks} desks. ${free ? 'Post ' + fit + ' here' : 'Full'}">
        <span><b>D${d.n} ${d.name}</b><small>${here} of ${d.desks} desks · ${d.cleared ? 'cleared, supervised: +10% pay a desk, cap +100%' : 'the frontier'}</small></span>
        <span class="cr-fit">${free ? 'Post ' + fit : 'Full'}</span><span class="ds-bar"><i style="--v:${here / d.desks}"></i></span></button>`;
    }).join('');
    const s = BK.sheet(app, `<div class="ds-ov-head"><h2 class="ds-h1" tabindex="-1">Post ${sel.length} to</h2><button type="button" class="ds-close ds-press" data-close aria-label="Close"><span data-icon="close"></span></button></div>
      <div class="ds-ov-body"><p class="ds-caption" style="margin:0 0 8px;color:var(--text-2)">Strongest go to boss rooms first. Nobody leaves a dungeon mid-raid.</p>${rows}</div>`, { cls: 'ds-sheet--tall', title: `Post ${sel.length} monsters` });
    s.sheet.addEventListener('click', (e) => {
      const r = e.target.closest('[data-to]'); if (!r) return; if (r.getAttribute('aria-disabled') === 'true') { DS.nope(r); return; }
      const n = +r.dataset.to; const d = D.dungeons.find((x) => x.n === n); let free = d.desks - S.crew.filter((m) => m.post && m.post.n === n).length; let k = 0;
      sel.sort((a, b) => b.power - a.power).forEach((m) => { if (free > 0) { m.post = { n, where: k === 0 ? 'Mid-boss' : 'Minion room' }; free--; k++; } });
      DS.sound('stamp'); DS.haptic('medium', r); s.close();
      BK.toast(app, `${k} posted to ${d.name} · ${d.desks - free} of ${d.desks} desks`, { img: '../shared/ui/emblem-relocate.webp' });
      setTimeout(() => setSelecting(false), DS.ms(200));
    });
  }
  /* ---------------------------------------------------------------- quick card */
  function quick(uid) {
    const m = S.crew.find((x) => x.uid === uid); const c = BK.copies(S.crew, m);
    const html = `<div class="ds-ov-head"><h2 class="ds-sr" tabindex="-1">${m.name}</h2><span class="bk-grow"></span><button type="button" class="ds-close ds-press" data-close aria-label="Close"><span data-icon="close"></span></button></div>
      <div class="ds-ov-body"><div class="cr-quick"><span class="bk-tile" data-r="${m.rarity}" style="padding:0;box-shadow:none;background:none"><span class="bk-tile-art">${BK.face(m.look)}<span class="bk-lv">Lv ${m.level}</span></span></span>
        <div><h3>${m.name}</h3><p>${m.typeName} · ${m.role} · ${BK.rarityName(m.rarity)}${m.career ? ' · ' + m.career : ''}</p><p>${BK.where(m)} · ${c}/3 copies for a Merger</p>
        <div class="ds-stats"><span class="ds-stat"><img class="ds-art" src="../shared/ui/stat-might.webp" alt=""><span><small>Power</small><b>${BK.k(m.power)}</b></span></span>
          <span class="ds-stat"><img class="ds-art" src="../shared/ui/stat-hp.webp" alt=""><span><small>HP</small><b>${BK.k(m.stats.hp)}</b></span></span>
          <span class="ds-stat"><img class="ds-art" src="../shared/ui/stat-attack.webp" alt=""><span><small>${m.stats.mag > m.stats.atk ? 'MAG' : 'ATK'}</small><b>${BK.k(Math.max(m.stats.atk, m.stats.mag))}</b></span></span></div></div></div>
        <div class="cr-qact"><button type="button" class="ds-btn ds-btn--secondary ds-press" data-q="lock">${DS.icon('lock')}${S.locked.has(uid) ? 'Unlock' : 'Lock'}</button>
          <a class="ds-btn ds-btn--primary ds-press" href="../03-file/index.html?uid=${uid}" style="text-decoration:none">Open file</a></div></div>`;
    const s = BK.sheet(app, html, { title: m.name });
    s.sheet.addEventListener('click', (e) => { if (e.target.closest('[data-q="lock"]')) { if (S.locked.has(uid)) S.locked.delete(uid); else S.locked.add(uid); DS.sound('stamp'); s.close(); render(); } });
  }
  /* ---------------------------------------------------------------- the header menu, the bonus explainer, hire, staff every desk */
  $('#more').addEventListener('click', (e) => BK.popover(app, e.currentTarget, `<div class="ds-popover-title"><span class="ds-cap-label">Crew actions</span></div>` + BK.opts([
    ['equip', 'Optimise everyone\'s gear', 'Best gear on every posted monster', '../shared/ui/ui-blacksmith.webp'], ['merge', 'Review mergers (6 ready)', 'HR shows what you gain and lose', '../shared/company/objective_merge.webp'],
    ['rota', 'Best rota everywhere', 'Fill empty desks, swap stronger idle in', '../shared/ui/emblem-relocate.webp'], ['auto', 'Auto-equip after raids: on', 'Settings, one tap', '../shared/ui/ui-settings.webp']], null),
  { title: 'Crew actions', width: 290, onPick: (v) => { if (v === 'merge') location.href = '../06-merge/index.html'; else BK.toast(app, v === 'equip' ? 'Gear optimised · power +4%' : v === 'rota' ? 'Rota: 2 swaps, 9 posted' : 'Auto-equip after raids: off', { img: '../shared/ui/ui-blacksmith.webp' }); } }));
  $('#bonus').addEventListener('click', () => { DS.sound('tap'); BK.sheet(app, `<div class="ds-ov-head"><h2 class="ds-h1" tabindex="-1">Owned bonus</h2><button type="button" class="ds-close ds-press" data-close aria-label="Close"><span data-icon="close"></span></button></div>
    <div class="ds-ov-body"><p class="ds-body" style="margin-top:0">Every copy you own counts, posted or not. Copies of a type raise its Job Grade at 1, 2, 3, 5 and 8 owned; each grade is +1% HP and attack for that type.</p>
    <p class="bk-note">Proposed (B2 R8): a new mechanic. It needs Tommy's yes and its own simulator study before anyone builds it.</p></div>`, { title: 'Owned bonus' }); });
  $('#hire').addEventListener('click', () => { DS.sound('tap'); location.href = '../04-tavern/index.html'; });
  $('#staff').addEventListener('click', (e) => {
    const btn = e.currentTarget; if (btn.getAttribute('aria-disabled') === 'true') { DS.nope(btn); return; }
    const post = Math.min(idle().length, open()); const hire = open() - post; const bill = hireBill(hire);
    const s = BK.sheet(app, `<div class="ds-ov-head"><h2 class="ds-h1" tabindex="-1">Staff every desk</h2><button type="button" class="ds-close ds-press" data-close aria-label="Close"><span data-icon="close"></span></button></div>
      <div class="ds-ov-body"><dl class="bk-ledger"><div><dt>Post from the break room</dt><dd>${post}</dd></div><div><dt>Hire at ${S.eco === 'lite' ? 'the back-office rate (107 each)' : 'today\'s rate (315 rising)'}</dt><dd>${hire}</dd></div>
        <div><dt>Gold</dt><dd>${BK.n(bill)}</dd></div><div class="is-gain"><dt>Desks filled</dt><dd>${posted()} → ${desks()}</dd></div><div class="is-gain"><dt>Supervisor pay, five dungeons</dt><dd>+100% each (R6 cap)</dd></div></dl>
        <p class="ds-caption" style="color:var(--text-2)">Strongest to boss rooms first, frontier first. New hires join at the Benchmark level if Training is built.</p></div>
      <div class="cr-sheet-foot"><button type="button" class="ds-btn ds-btn--primary ds-btn--wide ds-press" data-go>Post ${post} and hire ${hire} · ${BK.n(bill)}</button></div>`, { title: 'Staff every desk' });
    s.sheet.querySelector('[data-go]').addEventListener('click', (ev) => {
      idle().forEach((m, i) => { m.post = { n: 5 - (i % 5), where: 'Minion room' }; });
      for (let i = 0; i < hire; i++) { const t = D.candidates[i % 3]; S.crew.push({ uid: 'h:' + i, name: ['Bogdan', 'Gwendolyn', 'Wexley'][i % 3] + ' ' + (Math.floor(i / 3) + 2), type: t.type, typeName: t.typeName, role: t.role, look: t.look, rarity: i % 7 ? 'common' : 'uncommon', level: 14, career: null, power: 900 + (i * 37) % 500, post: { n: 1 + (i % 4), where: 'Minion room' }, stats: { hp: 1400, atk: 200, mag: 0 }, gear: {} }); }
      DS.sound('fanfare'); DS.haptic('success', ev.currentTarget); shell.odo.gold.to(shell.odo.gold.value - bill); DS.bump(shell.coinEl('gold'));
      s.close(); BK.toast(app, `${post + hire} staffed · ${desks()} of ${desks()} desks`, { img: '../shared/ui/stamp-hired.webp', tone: 'var(--role-crew)' }); render(true);
    });
  });
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-eco]'); if (!b) return; S.eco = b.dataset.eco; $$('[data-eco]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); render(); });
  shell.bar.addEventListener('click', (e) => { const t = e.target.closest('[data-tab]'); if (!t || t.dataset.tab === 'crew') return; if (t.dataset.tab === 'town') { location.href = '../01-town/index.html'; return; }
    BK.toast(app, 'Another package\'s screen', { img: '../shared/ui/ui-help.webp' }); setTimeout(() => shell.setTab('crew', true), DS.ms(800)); });

  /* ---------------------------------------------------------------- demo API */
  window.C = {
    reset() { DS.queue.clear(); $$('.ds-sheet, .ds-scrim:not(.ds-scrim--clear), .ds-popover:not([aria-label="Menu"])', app).forEach((x) => x.remove()); S.crew = fresh(); S.sort = 'power'; S.filter = { where: 'all', role: null, rarity: null, todo: false };
      S.selecting = false; S.sel.clear(); shell.odo.gold.set(D.gold); room.scrollTop = 0; render(true); },
    tap(sel) { const el = $(sel, app); el && DS.tap(el); }, pickOpt(v) { const o = $(`.ds-popover [data-v="${v}"]`, app); o && DS.tap(o); },
    long() { const t = $('.bk-tile', grid); if (!t) return; t.classList.add('is-pressed'); setTimeout(() => { t.classList.remove('is-pressed'); setSelecting(true); S.sel.add(t.dataset.uid); render(); DS.haptic('medium', t); }, DS.ms(420)); },
    selectAll() { shown().forEach((m) => S.sel.add(m.uid)); DS.sound('tap'); render(); },
    quick() { S.filter = { where: 'all', role: null, rarity: null, todo: false }; render(true); setTimeout(() => { const t = $$('.bk-tile', grid)[5]; if (!t) return; t.classList.add('is-pressed'); setTimeout(() => t.classList.remove('is-pressed'), DS.ms(140)); BK.toast(app, 'A tap opens the monster\'s file (prototype 03)', { img: '../shared/ui/ui-crew.webp' }); }, DS.ms(500)); },
    closeAll() { const q = DS.queue.current; q && q.close && q.close(); },
  };
  C.reset();
})();
