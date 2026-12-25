/* Prototype 01: the Defend / raid HUD. Numbers are illustrative; rules are not simulated. */
(function () {
  'use strict';
  const { h, $, img } = Kit;
  const screen = $('#screen'), phone = $('#phone');
  const S = {
    topo: 'loop', turn: 7, max: 30, pos: 0, tape: 2, sack: 1200, auto: 'off', speed: 1, busy: false, choice: null,
    rules: { boss: 'final', tape: 'helps', bigcall: 'wait', losses: 2, raids: 'off', newDungeon: true },
    heroes: Kit.HEROES.map((x) => ({ ...x, hp: x.id === 'h2' ? 91 : x.id === 'h3' ? 64 : x.id === 'h4' ? 82 : 100 })),
    journal: [],
  };
  const BOSSES = [
    { turn: 10, key: 'mini', name: 'Supervisor on Duty', crew: '2 on duty · 2.4K PWR', theirs: 9, verdict: 'Likely loss', vc: 'var(--v9-tomato)', icon: 'icons/board-10.webp' },
    { turn: 20, key: 'mid', name: 'Management Escalation', crew: '3 on duty · 4.1K PWR', theirs: 38, verdict: 'Close', vc: 'var(--v9-mustard)', icon: 'icons/board-11.webp' },
    { turn: 30, key: 'final', name: 'The Dungeon Heart', crew: '4 on duty · 7.9K PWR', theirs: 71, verdict: 'Safe', vc: 'var(--v9-teal)', icon: 'icons/board-12.webp' },
  ];
  const AUTO = {
    off: { label: 'Off', hint: 'You roll and choose every move.' },
    roll: { label: 'Auto-roll', hint: 'Rolls for you. You pick forks.' },
    path: { label: 'Auto-path', hint: 'Rolls and picks forks.' },
    continue: { label: 'Auto-continue', hint: 'Plays this raid and the next ones.' },
  };
  const speedMs = (ms) => ms / S.speed;

  /* ---------------- party strip ---------------- */
  function renderParty() {
    const ul = $('#heroes'); ul.innerHTML = '';
    S.heroes.forEach((x) => {
      const hpc = x.hp > 60 ? '#3fcf83' : x.hp > 30 ? '#f0b43a' : '#ff6a4a';
      const st = x.status.includes('winded') ? h('span', { class: 'st', style: { backgroundImage: `url(${Kit.art('ui/emblem-winded.webp')})` } }) : null;
      const name = `${x.name}, ${Kit.CLASS[x.cls]}, ${x.hp}% HP${x.status.length ? ', ' + x.status.join(', ') : ''}`;
      const b = h('button', { class: 'r-hero' + (x.hp <= 30 ? ' low' : '') + (x.hp <= 0 ? ' down' : ''), type: 'button', 'aria-label': name },
        h('span', { class: 'r-face', style: { '--hp': x.hp, '--hpc': hpc } }, Kit.hero(x.cls, 34, 'pic'), h('span', { class: 'cls' }, Kit.classGlyph(x.cls)), st),
        h('span', { class: 'pct', 'aria-hidden': 'true' }, x.hp + '%'));
      b.addEventListener('click', () => { if (!b._lp) openFile(x.id); });
      Kit.longPress(b, 380, () => { const t = h('span', { class: 'tip', role: 'tooltip' }, x.name + ' · ' + Kit.CLASS[x.cls]); b.append(t); setTimeout(() => t.remove(), 1600); });
      ul.append(h('li', null, b));
    });
    const avg = Math.round(S.heroes.reduce((a, x) => a + x.hp, 0) / S.heroes.length);
    $('#sum').innerHTML = '';
    $('#sum').append(h('b', { 'aria-label': `Party ${avg}% HP` }, avg + '%'),
      h('span', { 'aria-label': `Loot in the sack: ${Kit.fmt(S.sack)} gold` }, img('fx/loot_sack_states-half.webp'), Kit.fmt(S.sack)));
  }

  /* ---------------- alarm bar: one source of boss timing ---------------- */
  const pins = [];
  function renderAlarm() {
    const tr = $('#track'); tr.querySelector('i').style.setProperty('--p', (S.turn / S.max * 100) + '%');
    if (!pins.length) BOSSES.forEach((bs) => {
      const p = h('button', { class: 'r-pin', type: 'button', style: { left: (bs.turn / S.max * 100) + '%', '--vc': bs.vc } }, h('span', null, img(bs.icon)));
      tr.append(p); pins.push(p); bs.pin = p;
      const pop = Kit.popover(screen, p, forecast(bs), { below: true, width: 300, label: `${bs.name} forecast` }); bs.pop = pop;
    });
    const next = BOSSES.find((b) => b.turn > S.turn) || BOSSES[2];
    BOSSES.forEach((bs) => { bs.pin.classList.toggle('done', bs.turn <= S.turn); bs.pin.classList.toggle('next', bs === next);
      bs.pin.setAttribute('aria-label', `${bs.name}, turn ${bs.turn}${bs.turn <= S.turn ? ', done' : `, in ${bs.turn - S.turn} turns, ${bs.verdict}`}. Open the forecast`); });
    const t = $('#turn'); t.style.setProperty('--vc', next.vc);
    t.innerHTML = ''; t.append(`${S.turn}/${S.max}`, h("small", null, `${next.verdict} · T${next.turn}`));
    $('#alarm').setAttribute('aria-label', `Alarm: turn ${S.turn} of ${S.max}. Next: ${next.name} in ${next.turn - S.turn} turns, ${next.verdict}`);
  }
  function forecast(bs) {
    return h('div', { class: 'r-fc' },
      h('span', { class: 'k-label' }, `Turn ${bs.turn} · forecast`), h('h3', null, bs.name),
      h('dl', null, h('dt', null, 'Your crew'), h('dd', null, bs.crew), h('dt', null, 'They lose'), h('dd', null, `about ${bs.theirs}% of their HP`), h('dt', null, 'Party now'), h('dd', null, 'about 84% HP')),
      h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' } },
        h('span', { class: 'r-verdict', style: { color: bs.vc === 'var(--v9-mustard)' ? 'var(--v9-mustard-ink)' : bs.vc === 'var(--v9-teal)' ? 'var(--v9-teal-dk)' : 'var(--v9-tomato-ink)' } }, bs.verdict),
        h('button', { class: 'k-btn', type: 'button', onclick: () => { bs.pop.close(); Kit.toast(screen, 'Staffing opens between rolls (prototype 04).'); } }, 'Restaff this post')));
  }

  /* ---------------- board ---------------- */
  let board, token, ghost;
  function buildBoard() {
    const host = $('#board'); host.innerHTML = ''; host.className = 'r-board';
    const layout = S.topo === 'loop' ? Kit.layouts.loop() : Kit.layouts.run();
    board = Kit.board(host, layout, { biome: 'tower', label: 'Arcane Tower floor plan', onTile: (t, el) => tileTip(t, el) });
    token = h('div', { class: 'k-token', 'aria-hidden': 'true' }, h('span', { class: 'hp' }, h('i', { style: { width: '84%' } })), Kit.hero('paladin', 46, 'pic'));
    ghost = h('div', { class: 'k-token k-ghost-token', 'aria-hidden': 'true', hidden: true }, Kit.hero('paladin', 46, 'pic'));
    board.world.append(token, ghost);
    S.pos = layout.start; placeToken(false);
    board.onPan = () => { $('#follow').hidden = !board.cam.user; };
    board.onRecentre = () => { $('#follow').hidden = true; placeToken(true); };
    board.onCamera = () => updateRail();
    board.onResize = () => placeToken(false);
    // rail for long boards
    const rail = $('#rail'); rail.innerHTML = '';
    rail.hidden = S.topo !== 'run';
    if (S.topo === 'run') {
      layout.tiles.filter((t) => Kit.KIND[t.kind].cat === 'boss').forEach((t) => rail.append(h('b', { style: { top: (t.y / layout.h * 100) + '%' } })));
      rail.append(h('i'));
    }
    $('#follow').hidden = true;
  }
  function placeToken(glide = true) {
    const t = board.tile(S.pos); token.style.left = t.x + 'px'; token.style.top = t.y + 'px';
    if (S.topo === 'run') board.focus(t.x, t.y, glide, .62); else board.frame(glide);
    updateRail();
  }
  function updateRail() {
    const r = $('#rail i'); if (!r) return; const t = board.tile(S.pos); r.style.top = (t.y / board.layout.h * 100) + '%';
  }
  function tileTip(t, el) {
    const tips = { trap: 'Hits every hero who lands here. Fire code: no more than 2 traps in a row.', minion: 'One of your crew jumps them.', shrine: 'They pray. They heal a little.', campfire: 'They rest. They heal a little and lose Winded.',
      vault: 'They pocket petty cash.', memo: 'A memo lands on your desk: +1 Red Tape.', card: 'They draw a card for the rest of the raid.', build: 'One free job for the site crew.', start: 'Where they came in.', path: 'Nothing happens. Good corridor.',
      mini: 'Mini-boss gate.', mid: 'Mid-boss gate.', final: 'The Heart.' };
    screen.querySelectorAll('.r-tip').forEach((x) => x.remove());
    const s = screen.getBoundingClientRect(), r = el.getBoundingClientRect();
    const tip = h('div', { class: 'r-tip', role: 'tooltip' }, h('b', null, Kit.tileName(t)), h('small', null, tips[t.kind] || ''));
    screen.append(tip);
    tip.style.left = Kit.clamp(r.left - s.left + r.width / 2 - 110, 8, s.width - 228) + 'px';
    tip.style.top = Math.max(8, r.top - s.top - tip.offsetHeight - 10) + 'px';
    setTimeout(() => tip.remove(), 2200);
  }

  /* ---------------- the line: caption or choice ---------------- */
  function caption(text, tag, good) {
    S.journal.unshift({ turn: S.turn, text, tag });
    const line = $('#line'); line.innerHTML = '';
    const b = h('button', { class: 'r-caption flash' + (good ? ' good' : ''), type: 'button', 'aria-label': `${text} ${tag || ''}. Open the raid journal` }, h('span', null, text), tag ? h('b', null, tag) : null);
    b.addEventListener('click', openJournal);
    line.append(b);
    Kit.announce(text + (tag ? ' ' + tag : ''));
  }
  function choose(kind, label, options) {
    return new Promise((resolve) => {
      const line = $('#line'); line.innerHTML = '';
      const wrap = h('div', { class: 'r-choice', role: 'group', 'aria-label': label }, h('span', { class: 'k-label' }, kind));
      const done = (o) => { clear(); resolve(o); };
      options.forEach((o, i) => {
        const b = h('button', { type: 'button', class: o.best ? 'best' : '', 'aria-label': `${o.title}: ${o.sub}` }, h('b', null, o.title), h('small', null, o.sub));
        b.addEventListener('click', () => done(o));
        b.addEventListener('pointerenter', () => o.preview && o.preview()); b.addEventListener('focus', () => o.preview && o.preview());
        wrap.append(b); o.btn = b;
      });
      line.append(wrap);
      S.choice = { options, done };
      setRoll();
      if (S.topo === 'run') board.focusBox([board.tile(S.pos), ...options.filter((o) => o.tileId != null).map((o) => board.tile(o.tileId))]);
      Kit.announce(label);
      // the same choice lives on the board: pulsing destination tiles with a pin
      options.forEach((o) => {
        if (o.tileId == null) return;
        const t = board.tile(o.tileId); const chit = board.chit(o.tileId); chit.classList.add('choose');
        const tag = kind !== 'Fork'; const below = !tag && t.y < board.layout.h * .3;
        const pin = h('button', { class: 'k-pin' + (below ? ' below' : '') + (tag ? ' tag' : ''), type: 'button', 'aria-hidden': 'true', tabindex: '-1', style: { left: t.x + 'px', top: t.y + 'px' } }, h('b', null, o.pinTitle || o.title), tag ? null : (o.pinSub || o.sub));
        pin.addEventListener('click', (e) => { e.stopPropagation(); done(o); });
        board.world.append(pin); o.pin = pin;
        o.onChit = (e) => { e.stopPropagation(); done(o); }; chit.addEventListener('click', o.onChit, true);
      });
      function clear() {
        options.forEach((o) => { if (o.pin) o.pin.remove(); if (o.tileId != null) { const c = board.chit(o.tileId); c.classList.remove('choose'); c.removeEventListener('click', o.onChit, true); } });
        board.lines.forEach((l) => l.classList.remove('lit'));
        ghost.hidden = true; S.choice = null; setRoll();
      }
    });
  }

  /* ---------------- movement ---------------- */
  function walk(from, n, pick) { // returns the path taken for n steps, choosing forks by pick(t) -> index
    const path = []; let cur = board.tile(from);
    for (let i = 0; i < n; i++) { if (!cur.next.length) break; const k = cur.next.length > 1 ? pick(cur) : 0; cur = board.tile(cur.next[k]); path.push(cur.id); }
    return path;
  }
  const VALUE = { trap: 3, minion: 2, path: 0, start: 0, memo: 1, card: -1, build: 0, shrine: -2, campfire: -2, vault: -2, mini: 2, mid: 2, final: 2 };
  async function doRoll(isAuto) {
    if (S.busy || S.choice) return;
    S.busy = true; setRoll();
    const n = 1 + Math.floor(Math.random() * 6);
    await showDie(n);
    let steps = n;
    // Red Tape nudge: offered when a neighbour roll lands better (Auto-continue follows the Red Tape rule)
    if (S.tape > 0) {
      const land = (k) => { const p = walk(S.pos, k, () => 0); return board.tile(p[p.length - 1]); };
      const opts = [n - 1, n, n + 1].filter((k) => k >= 1).map((k) => ({ k, t: land(k) }));
      const best = opts.reduce((a, b) => (VALUE[b.t.kind] > VALUE[a.t.kind] ? b : a), opts.find((o) => o.k === n));
      if (best.k !== n) {
        if (S.auto === 'continue' || (S.auto === 'path' && S.rules.tape === 'helps')) { if (S.rules.tape === 'helps') { steps = best.k; S.tape--; renderTape(); caption(`Red Tape filed: the roll becomes ${best.k}.`, '−1 Red Tape'); await Kit.sleep(speedMs(600)); } }
        else if (S.auto === 'off' || S.auto === 'roll') {
          const o = await choose('Bend it?', `Bend the roll? You rolled ${n}. Red Tape left: ${S.tape}`, opts.map((o) => ({
            title: o.k === n ? `Keep ${n}` : `${o.k > n ? '+1' : '−1'} → ${o.k}`, sub: Kit.tileName(o.t), tileId: o.t.id, best: o === best,
            pinTitle: o.k === n ? 'Keep' : (o.k > n ? '+1' : '−1'), pinSub: Kit.tileName(o.t),
            preview: () => { ghost.hidden = false; ghost.style.left = o.t.x + 'px'; ghost.style.top = o.t.y + 'px'; }, k: o.k })));
          if (o.k !== n) { S.tape--; renderTape(); }
          steps = o.k;
        }
      }
    }
    await move(steps);
    S.busy = false; setRoll();
    if (S.auto !== 'off') scheduleAuto();
  }
  async function move(steps) {
    for (let i = 0; i < steps; i++) {
      const cur = board.tile(S.pos);
      if (!cur.next.length) break;
      let k = 0;
      if (cur.next.length > 1) {
        const left = steps - i;
        const ends = cur.next.map((nid) => { const p = [nid, ...walk(nid, left - 1, () => 0)]; return board.tile(p[p.length - 1]); });
        const bestK = VALUE[ends[1].kind] > VALUE[ends[0].kind] ? 1 : 0;
        if (S.auto === 'path' || S.auto === 'continue') { k = bestK; caption(`Auto-path takes the ${cur.forkNames[k].toLowerCase()}.`, 'Fork'); await Kit.sleep(speedMs(500)); }
        else {
          // light both corridors and frame both landings
          cur.next.forEach((nid) => { const l = board.lines.get(cur.id + '>' + nid); l && l.classList.add('lit'); });
          if (S.topo === 'run') board.focusTwo(ends[0], ends[1]);
          const o = await choose('Fork', `Choose a corridor. ${steps - i} steps left`, cur.next.map((nid, j) => ({
            title: cur.forkNames[j], sub: Kit.tileName(ends[j]), tileId: ends[j].id, best: j === bestK, j,
            pinTitle: cur.forkNames[j], pinSub: Kit.tileName(ends[j]) + (Kit.KIND[ends[j].kind].cat === 'danger' ? ' · hits all 4' : '') })));
          k = o.j;
        }
      }
      S.pos = cur.next[k]; placeToken(true);
      await Kit.sleep(speedMs(280));
    }
    await land(board.tile(S.pos));
    S.turn = Math.min(S.max, S.turn + 1); renderAlarm();
    const boss = BOSSES.find((b) => b.turn === S.turn);
    if (boss) await bossFight(boss);
  }
  function hit(pct, cls = '') {
    S.heroes.forEach((x) => { x.hp = Kit.clamp(x.hp - pct, 1, 100); });
    renderParty();
    const t = board.tile(S.pos);
    const d = h('div', { class: 'k-dmg ' + cls, style: { left: t.x + 'px', top: (t.y - 70) + 'px' } }, (pct > 0 ? '−' : '+') + Math.abs(Math.round(pct * 29)) + (cls === 'gold' ? '' : ' each'));
    board.world.append(d); setTimeout(() => d.remove(), 1200);
    const avg = S.heroes.reduce((a, x) => a + x.hp, 0) / S.heroes.length; token.querySelector('.hp i').style.width = avg + '%';
  }
  async function land(t) {
    const nm = Kit.tileName(t);
    switch (t.kind) {
      case 'trap': hit(5); caption(`${nm}: four paladins, slightly singed.`, `−${5 * 29} each`, true); break;
      case 'minion': hit(3); caption(`Ambush: Clobber greets them with a club.`, `−${3 * 29} each`, true); break;
      case 'vault': S.sack += 300; renderParty(); { const d = h('div', { class: 'k-dmg gold', style: { left: t.x + 'px', top: (t.y - 70) + 'px' } }, '+300'); board.world.append(d); setTimeout(() => d.remove(), 1200); } caption('They pocket petty cash. Accounting will hear about this.', '+300 in the sack'); break;
      case 'shrine': case 'campfire': hit(-5, 'heal'); caption(t.kind === 'shrine' ? 'They pray at the Wellness Shrine. HR is pleased.' : 'They take a break at the campfire. Unpaid, technically.', `+${5 * 29} each`); break;
      case 'memo': S.tape++; renderTape(); caption('A memo lands on your desk. More Red Tape for later.', '+1 Red Tape', true); break;
      case 'card': caption('They draw a card at the Card Shrine: "Mild Optimism".', 'Card'); break;
      case 'build': caption('Build site: the crew pours one free job.', 'Free job', true); break;
      default: caption('An empty corridor. They admire the carpet.', '');
    }
    await Kit.sleep(speedMs(500));
  }
  async function bossFight(bs) {
    const pauses = S.auto !== 'off' && (S.rules.boss === 'every' || (S.rules.boss === 'final' && bs.key === 'final'));
    const wrap = $('.r-board-wrap');
    const card = h('div', { class: 'r-bossbanner', role: 'dialog', 'aria-label': `${bs.name} fight` },
      h('span', { class: 'k-label' }, `Turn ${bs.turn} · boss fight`), h('b', null, bs.name), h('p', null, `${bs.crew}. Forecast: ${bs.verdict.toLowerCase()}.`));
    if (pauses) {
      card.append(h('p', null, 'Autopilot paused before this fight (your rule).'));
      const row = h('div', { class: 'row' });
      await new Promise((res) => { row.append(h('button', { class: 'k-btn', type: 'button', onclick: () => { Kit.toast(screen, 'Stance chips sit on the fight panel (battle view).'); } }, 'Change stance'), h('button', { class: 'k-btn primary', type: 'button', onclick: res }, 'Fight')); card.append(row); wrap.append(card); });
    } else { wrap.append(card); await Kit.sleep(speedMs(1300)); }
    card.remove();
    const dmg = bs.key === 'final' ? 24 : bs.key === 'mid' ? 12 : 8; hit(dmg);
    caption(`${bs.name}: the crew held the line, mostly.`, `−${dmg * 29} each`, true);
    if (bs.key === 'final') { await Kit.sleep(speedMs(900)); Kit.toast(screen, 'The statement is filed (prototype 06). A new party walks in.'); reset(); }
  }
  function reset() { S.turn = 7; S.sack = 1200; S.heroes.forEach((x, i) => { x.hp = [100, 91, 64, 82][i]; }); S.pos = board.layout.start; placeToken(false); renderParty(); renderAlarm(); }
  function showDie(n) {
    const d = $('#die'); d.innerHTML = '';
    const on = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[n];
    for (let i = 0; i < 9; i++) d.append(h('i', { class: on.includes(i) ? 'on' : '' }));
    d.classList.remove('on'); void d.offsetWidth; d.classList.add('on');
    Kit.announce(`Rolled ${n}`);
    return Kit.sleep(speedMs(650)).then(() => d.classList.remove('on'));
  }
  function renderTape() { const t = $('#tape'); t.querySelector('b').textContent = S.tape; t.setAttribute('aria-label', `Red Tape: ${S.tape}`); }

  /* ---------------- dock: Roll with hold-to-auto, autopilot pill, speed chip ---------------- */
  const roll = $('#roll');
  function setRoll() {
    const running = S.auto !== 'off';
    roll.disabled = !!S.choice || (S.busy && !running);
    roll.classList.toggle('running', running && !S.choice);
    const nudge = S.choice && S.choice.options.some((o) => o.k);
    $('#rollLabel').textContent = S.choice ? 'Your call' : running ? 'Stop' : 'Roll dice';
    $('#rollHint').textContent = S.choice ? (nudge ? 'Bend the roll?' : 'Choose a corridor') : running ? AUTO[S.auto].label + ' is driving' : 'Hold for Auto-roll';
    roll.setAttribute('aria-label', S.choice ? (nudge ? 'Bend the roll? Choose in the line above' : 'Choose a corridor') : running ? `Stop ${AUTO[S.auto].label}` : 'Roll dice. Press and hold for Auto-roll');
    const a = $('#auto'); a.classList.toggle('on', running); $('#autoMode').textContent = AUTO[S.auto].label; a.setAttribute('aria-label', `Autopilot: ${AUTO[S.auto].label}`);
  }
  let holdT = null, holdRaf = 0, held = false;
  roll.addEventListener('pointerdown', (e) => {
    if (roll.disabled || S.auto !== 'off') return;
    held = false; const t0 = performance.now(); roll.classList.add('holding');
    const tick = () => { const p = Math.min(100, (performance.now() - t0) / 5); roll.style.setProperty('--h', p); if (p < 100) holdRaf = requestAnimationFrame(tick); };
    holdRaf = requestAnimationFrame(tick);
    holdT = setTimeout(() => { held = true; roll.classList.remove('holding'); setAuto('roll'); Kit.toast(screen, 'Auto-roll on. Tap Roll to stop.'); }, 500);
  });
  const endHold = () => { clearTimeout(holdT); cancelAnimationFrame(holdRaf); roll.classList.remove('holding'); roll.style.setProperty('--h', 0); };
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((n) => roll.addEventListener(n, endHold));
  roll.addEventListener('click', () => { if (held) { held = false; return; } if (S.auto !== 'off') { setAuto('off'); Kit.toast(screen, 'Autopilot off. You have the dice.'); return; } doRoll(false); });
  roll.addEventListener('contextmenu', (e) => e.preventDefault());

  let autoT = null;
  function scheduleAuto() { clearTimeout(autoT); if (S.auto === 'off') return; autoT = setTimeout(() => { if (S.auto !== 'off') doRoll(true); }, speedMs(900)); }
  function setAuto(m) { S.auto = m; setRoll(); radios.forEach((r) => r.setAttribute('aria-checked', String(r.dataset.m === m))); if (m !== 'off') { if (!S.busy) scheduleAuto(); } else clearTimeout(autoT); Kit.announce(`Autopilot: ${AUTO[m].label}`); }

  // autopilot pop-over: four modes and the stop rules
  const radios = [];
  const seg = (key, opts, label) => {
    const g = h('div', { class: 'k-seg', role: 'radiogroup', 'aria-label': label });
    opts.forEach(([v, t]) => { const b = h('button', { type: 'button', role: 'radio', 'aria-checked': String(S.rules[key] === v) }, t); b.addEventListener('click', () => { S.rules[key] = v; g.querySelectorAll('button').forEach((x) => x.setAttribute('aria-checked', String(x === b))); const rs = document.getElementById('ruleSum'); if (rs) rs.textContent = ruleSummary(); }); g.append(b); });
    return h('label', { class: 'r-rule' }, h('span', null, label), g);
  };
  const apBody = h('div', { class: 'r-ap' }, h('h3', null, 'Autopilot'));
  const group = h('div', { role: 'radiogroup', 'aria-label': 'Autopilot' });
  Object.entries(AUTO).forEach(([m, a]) => { const r = h('button', { class: 'k-radio', type: 'button', role: 'radio', 'aria-checked': String(S.auto === m), 'data-m': m }, h('span', null, a.label, h('small', null, a.hint)));
    r.addEventListener('click', () => { setAuto(m); ap.close(); }); radios.push(r); group.append(r); });
  apBody.append(group,
    h('details', { class: 'r-rules' }, h('summary', null, h('span', null, 'Stop rules', h('small', { id: 'ruleSum' }, ruleSummary()))),
      seg('boss', [['never', 'Never'], ['final', 'Final only'], ['every', 'Every boss']], 'Pause before boss fights'),
      seg('tape', [['helps', 'When it helps'], ['never', 'Never']], 'Spend Red Tape'),
      seg('bigcall', [['wait', 'Wait for me'], ['take', 'Take the pick']], 'At the Big Call'),
      seg('losses', [[1, 'After 1 loss'], [2, 'After 2'], [3, 'After 3']], 'Stop Auto-continue'),
      seg('raids', [['off', 'No limit'], ['5', '5 raids'], ['10', '10 raids']], 'Stop after')));
  const ap = Kit.popover(screen, $('#auto'), apBody, { width: 330, label: 'Autopilot settings' });
  function ruleSummary() { const b = { never: 'never pause', final: 'pause at the Heart', every: 'pause at bosses' }[S.rules.boss]; return `${b} · Red Tape ${S.rules.tape === 'helps' ? 'when it helps' : 'never'} · stop after ${S.rules.losses} loss${S.rules.losses > 1 ? 'es' : ''}`; }

  $('#speed').addEventListener('click', () => { S.speed = S.speed === 1 ? 2 : S.speed === 2 ? 4 : 1; const b = $('#speed'); b.dataset.v = S.speed; b.querySelector('b').textContent = S.speed + '×'; b.setAttribute('aria-label', `Speed: ${S.speed}×`); Kit.announce(`Speed ${S.speed}×`); });

  /* ---------------- ⋯ menu, leave, party file, journal ---------------- */
  const menu = h('ul', { class: 'k-menu' });
  const mi = (art, t, sub, fn, cls) => { const b = h('button', { type: 'button', class: cls || '' }, img(art), h('span', null, t, h('small', null, sub))); b.addEventListener('click', () => { more.close(); fn(); }); return h('li', null, b); };
  menu.append(
    mi('company/page_paladin.webp', 'Party file', 'Classes, HP and gear', () => openFile()),
    mi('ui/ui-handbook.webp', 'Board legend', 'What each tile does', () => Kit.toast(screen, 'The legend opens as a sheet.')),
    mi('ui/emblem-goal_long.webp', 'Raid journal', 'Every event this raid', openJournal),
    mi('ui/ui-help.webp', 'Help', 'How a raid works', () => Kit.toast(screen, 'The raid handbook opens as a sheet.')),
    h('li', { class: 'sep', 'aria-hidden': 'true' }),
    mi('ui/ui-leave.webp', 'Leave the raid', 'Files the abandonment form', () => leave.open(), 'danger'));
  const more = Kit.popover(screen, $('#more'), menu, { below: true, width: 270, label: 'More' });
  const leave = Kit.sheet(screen, { title: 'Leave this raid?', label: 'Leave this raid?',
    body: h('p', { style: { margin: '0 0 6px', fontSize: '.95rem', lineHeight: 1.4 } }, 'The party walks out with what is in the sack (1.2K gold). Form 27-B, Abandonment of Post, is filed in triplicate. No crate credit for this raid.'),
    foot: [h('button', { class: 'k-btn danger', type: 'button', onclick: () => { leave.close(); Kit.toast(screen, 'You left the raid. (Prototype: nothing happens.)'); } }, 'Leave the raid'), h('button', { class: 'k-btn primary', type: 'button', onclick: () => leave.close() }, 'Keep defending')] });
  const file = Kit.sheet(screen, { title: 'Party file', label: 'Party file', height: '58%' });
  function openFile(id) {
    const ul = h('ul', { class: 'r-file' });
    S.heroes.forEach((x) => { const cur = Math.round(x.max * x.hp / 100);
      ul.append(h('li', { class: x.id === id ? 'hl' : '', id: 'f-' + x.id }, Kit.hero(x.cls, 56, 'p'),
        h('div', null, h('b', null, x.name), h('small', null, `${Kit.CLASS[x.cls]}${x.status.length ? ' · Winded (−10% attack until a campfire)' : ''}`), h('div', { class: 'k-bar' }, h('i', { style: { '--p': x.hp + '%' } }))),
        h('div', { class: 'n' }, `${Kit.fmt(cur)} / ${Kit.fmt(x.max)}`, h('small', null, 'HP')))); });
    file.body.innerHTML = ''; file.body.append(h('p', { style: { margin: '0 0 8px', fontSize: '.88rem', color: 'var(--v9-ink-2)' } }, 'Four Paladins from the Inspection Bureau. Nemesis visit: they brought Fire Jet insulation (−50% from Fire Jets).'), ul);
    file.open(); if (id) setTimeout(() => { const el = $('#f-' + id); el && el.scrollIntoView({ block: 'nearest' }); }, 60);
  }
  const journal = Kit.sheet(screen, { title: 'Raid journal', label: 'Raid journal', height: '50%' });
  function openJournal() {
    journal.body.innerHTML = ''; const ul = h('ul', { class: 'k-menu' });
    S.journal.slice(0, 30).forEach((j) => ul.append(h('li', { style: { padding: '6px 4px', borderBottom: '1px dotted var(--v9-card-edge-dk)', fontSize: '.88rem' } }, h('b', null, `Turn ${j.turn}: `), j.text, j.tag ? h('b', { style: { color: 'var(--v9-tomato-ink)' } }, ' ' + j.tag) : '')));
    journal.body.append(ul); journal.open();
  }
  $('#back').addEventListener('click', () => Kit.toast(screen, 'Back to Dungeons. The raid keeps its place (Resume on the Defend button).'));
  $('#follow').addEventListener('click', () => board.recentre());

  /* ---------------- before / after and the live space budget ---------------- */
  const BEFORE = [ // px in the 452 x 904 crop of the owner's screenshot
    ['Top bar', 4, 48], ['Party card', 62, 188], ['Alarm track', 194, 216], ['Threat chip', 228, 250], ['Director hint', 256, 290], ['Here / Ahead', 298, 342],
    ['Board', 350, 650], ['Narration strip', 658, 736], ['Autopilot row', 746, 826], ['Controls', 834, 892]];
  const AFTER = () => [['Top bar', '.r-top'], ['Party strip', '.r-party'], ['Alarm bar', '.r-alarm'], ['Board', '.r-board-wrap'], ['Caption / choice line', '.r-line'], ['Dock (Autopilot, Roll, Speed)', '.r-dock']];
  function measure() {
    const s = screen.getBoundingClientRect(); const H = s.height;
    const after = AFTER().map(([n, sel]) => { const r = $(sel).getBoundingClientRect(); return { n, top: r.top - s.top, bot: r.bottom - s.top, pct: (r.height / H * 100) }; });
    const tb = $('#measure tbody'); tb.innerHTML = '';
    const map = { 'Top bar': ['Top bar'], 'Party strip': ['Party card'], 'Alarm bar': ['Alarm track', 'Threat chip', 'Here / Ahead'], Board: ['Board'], 'Caption / choice line': ['Narration strip', 'Director hint'], 'Dock (Autopilot, Roll, Speed)': ['Autopilot row', 'Controls'] };
    after.forEach((a) => { const b = map[a.n].reduce((acc, k) => { const x = BEFORE.find((q) => q[0] === k); return acc + (x[2] - x[1]) / 904 * 100; }, 0);
      tb.append(h('tr', null, h('td', null, a.n + (map[a.n].length > 1 ? ` (was ${map[a.n].join(' + ')})` : '')), h('td', { class: 'n' }, b.toFixed(1) + '%'), h('td', { class: 'n' }, a.pct.toFixed(1) + '%'))); });
    return after;
  }
  function bands(which) {
    const el = $('#bands'); el.innerHTML = ''; el.hidden = !which;
    if (!which) return;
    const s = screen.getBoundingClientRect();
    const k = s.width / 452; // the screenshot is shown at the phone's width, top-aligned
    const list = which === 'before' ? BEFORE.map(([n, a, b]) => ({ n, top: a * k, bot: b * k, pct: (b - a) / 904 * 100 })) : measure();
    list.forEach((x) => el.append(h('div', { class: 'k-band' + (x.n === 'Board' ? ' board' : ''), style: { top: x.top + 'px', height: (x.bot - x.top) + 'px' } }, h('span', null, `${x.n} ${x.pct.toFixed(0)}%`))));
  }
  let view = 'after', showBands = false;
  const ctl = $('#ctl');
  const demo = Kit.demo(screen, demoScript, { onStop: () => { finger.hide(); } });
  const finger = Kit.finger(screen);
  Kit.controls({ host: ctl, phone, demo, extra: [
    { label: 'Before (owner screenshot)', onClick: (on) => { view = on ? 'before' : 'after'; $('#before').hidden = !on; bands(showBands ? view : null); } },
    { label: 'Show space budget', onClick: (on) => { showBands = on; bands(on ? view : null); } },
    { label: 'Long-run board', onClick: (on) => { S.topo = on ? 'run' : 'loop'; buildBoard(); } },
  ] });
  window.addEventListener('k-resize', () => setTimeout(() => { measure(); if (showBands) bands(view); placeToken(false); }, 60));

  /* ---------------- the looped demo ---------------- */
  async function demoScript(wait) {
    if (view === 'before') { $('#before').hidden = true; view = 'after'; }
    setAuto('off'); reset();
    await wait(600);
    await finger.tap(roll); await wait(400);
    while (S.busy || S.choice) { if (S.choice) { await wait(900); const o = S.choice.options.find((x) => x.best) || S.choice.options[0]; await finger.tap(o.pin || o.btn); } await wait(300); }
    await wait(700);
    await finger.tap($('#auto')); await wait(1400);
    await finger.move(radios[2]); await wait(500); await finger.tap(radios[2]);
    await wait(3600);
    await finger.tap(roll); await wait(600);
    while (S.busy || S.choice) { if (S.choice) { const o = S.choice.options.find((x) => x.best) || S.choice.options[0]; await finger.tap(o.btn); } await wait(300); }
    await finger.tap($('#speed')); await wait(500);
    await finger.press(roll, 700); roll.dispatchEvent(new Event('pointerup')); setAuto('roll'); await wait(300);
    for (let i = 0; i < 12 && (S.auto !== 'off'); i++) { await wait(700); if (S.choice) { const o = S.choice.options.find((x) => x.best) || S.choice.options[0]; await finger.tap(o.pin || o.btn); } }
    if (S.auto !== 'off') await finger.tap(roll);
    while (S.busy || S.choice) { if (S.choice) { const o = S.choice.options[0]; await finger.tap(o.btn); } await wait(300); }
    $('#speed').click(); $('#speed').click();
    await finger.tap(Kit.$('.r-hero')); await wait(1600); file.close(); await wait(500);
    await finger.tap($('#more')); await wait(1300); more.close();
    finger.hide();
  }

  /* ---------------- boot ---------------- */
  buildBoard(); renderParty(); renderAlarm(); renderTape(); setRoll();
  caption('Four Paladins from the Inspection Bureau. They brought clipboards.', 'Raid 4');
  setTimeout(measure, 300);
})();
