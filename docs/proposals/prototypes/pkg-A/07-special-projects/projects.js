/* Prototype 07: Special Projects (a gameplay proposal). Numbers are illustrative, not simulated. */
(function () {
  'use strict';
  const { h, $, img } = Kit;
  const screen = $('#screen'), phone = $('#phone'), app = $('#app');
  const HP = 12000000; const MS = [[.1, 'ui/chest-supply_closed.webp', 'Supply crate'], [.25, 'ui/chest-supply_closed.webp', 'Supply crate'], [.5, 'ui/chest-rare_closed.webp', 'Rare crate'], [.75, 'ui/chest-rare_closed.webp', 'Rare crate'], [1, 'ui/chest-legendary_closed.webp', 'Legendary crate']];
  const S = { scene: 'hub', dmg: 0, best: .23, approvals: 2, lap: 1, rolls: 0, pos: 0, busy: false, floor: 8, shifts: 2 };
  const top = (title, kicker, back) => h('header', { class: 'sp-top' }, h('button', { class: 'k-btn k-icon-btn', type: 'button', 'aria-label': back ? 'Back to Special Projects' : 'Back to Dungeons', onclick: () => back ? go('hub') : Kit.toast(screen, 'Back to Dungeons') }, '‹'), h('h1', null, h('small', null, kicker), title));
  function dbar(p, best, dark) {
    const el = h('div', { class: 'sp-dbar' + (dark ? ' dark' : ''), 'aria-label': `Damage ${Math.round(p * 100)}% of his HP. Best ${Math.round(best * 100)}%` }, h('div', { class: 'track' }, h('i', { style: { '--p': (p * 100) + '%' } }), h('b', { style: { '--best': (best * 100) + '%' } })));
    MS.forEach(([at, art]) => el.append(h('div', { class: 'sp-ms' + (p >= at ? ' hit' : ''), style: { left: (at * 100) + '%' } }, img(art), h('small', null, Math.round(at * 100) + '%'))));
    return el;
  }
  function go(s) { S.scene = s; render(); }
  function render() { app.innerHTML = ''; ({ hub, takeover, overtime })[S.scene](); Kit.$$('#scenes button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.s === S.scene))); }

  function hub() {
    const ht = h('section', { class: 'sp-card', style: { '--tape': `url(${Kit.art('theme/tape_plum.webp')})` } },
      h('span', { class: 'k-label' }, 'Special Project · damage race'), h('div', { class: 'sp-hero' }, Kit.hero('barbarian', 96),
        h('div', null, h('h2', null, 'Hostile Takeover'), h('p', null, 'A corporate raider walks Arcane Tower for 3 laps. Every HP you knock off is banked toward the crates.'))),
      dbar(S.best, S.best), h('div', { class: 'sp-meta' }, h('span', { class: 'k-chip' }, `Best: ${Math.round(S.best * 100)}%`), h('span', { class: 'k-chip' }, img('ui/emblem-permit.webp'), `${S.approvals} of 3 Board approvals`), h('span', { class: 'k-chip' }, '+1 a day')),
      h('button', { class: 'k-btn primary', type: 'button', disabled: !S.approvals || null, onclick: () => { S.approvals--; S.dmg = 0; S.lap = 1; S.rolls = 0; go('takeover'); } }, 'Send him in', h('small', null, 'uses 1 approval · cannot be lost')));
    const ot = h('section', { class: 'sp-card', style: { '--tape': `url(${Kit.art('theme/tape_teal.webp')})` } },
      h('span', { class: 'k-label' }, 'Special Project · endless'), h('div', { class: 'sp-hero' }, Kit.monster(Kit.MONSTERS[1], 96),
        h('div', null, h('h2', null, 'Overtime'), h('p', null, 'Party after party, each floor a little tougher. Clock out any time and bank the pay.'))),
      h('div', { class: 'sp-meta' }, h('span', { class: 'k-chip' }, 'Best this week: floor 7'), h('span', { class: 'k-chip' }, img('ui/emblem-goal_today.webp'), `${S.shifts} of 3 shifts`)),
      h('button', { class: 'k-btn teal', type: 'button', onclick: () => go('overtime') }, 'Open the overtime sheet', h('small', null, 'souls, gear and bones per floor')));
    app.append(top('Special Projects', 'Arcane Tower · two projects open'), h('div', { class: 'sp-body' }, ht, ot));
  }

  let board, token;
  function takeover() {
    const lap = h('div', { class: 'lap', id: 'lap' }, `Lap ${S.lap} of 3`, h('small', null, `Roll ${S.rolls}`));
    const nums = h('div', { class: 'nums', id: 'nums' });
    const bar = h('div', { id: 'dbar' });
    const boss = h('section', { class: 'sp-boss', 'aria-label': 'The raider' }, Kit.hero('barbarian', 46), h('div', null, nums, bar), lap);
    const wrap = h('div', { class: 'sp-board-wrap' }, h('div', { class: 'sp-board', id: 'board' }));
    const line = h('div', { class: 'sp-line', id: 'line', role: 'status' }, 'Vance Mergers, Acquisitions Team of one, enters the lobby.', h('b', null, 'Lap 1'));
    const roll = h('button', { class: 'sp-roll', type: 'button', id: 'roll' }, img('ui/ui-roll.webp'), h('span', null, h('b', null, 'Roll dice'), h('small', null, 'Every hit is banked')));
    app.append(h('header', { class: 'sp-top' }, h('button', { class: 'k-btn k-icon-btn', type: 'button', 'aria-label': 'Back to Special Projects', onclick: () => go('hub') }, '‹'), h('h1', null, h('small', null, 'Special Project · Arcane Tower'), 'Hostile Takeover'),
      h('span', { class: 'k-chip', 'aria-label': `${S.approvals} approvals left` }, img('ui/emblem-permit.webp'), S.approvals)), boss, wrap, line, h('nav', { class: 'sp-dock' }, roll));
    updateBoss();
    board = Kit.board($('#board'), Kit.layouts.loop(), { biome: 'tower', label: 'Arcane Tower floor plan' });
    token = h('div', { class: 'k-token', 'aria-hidden': 'true', style: { width: '58px', height: '58px', marginLeft: '-29px', marginTop: '-70px' } }, Kit.hero('barbarian', 58, 'pic'));
    board.world.append(token); S.pos = 0; place();
    roll.addEventListener('click', doRoll);
  }
  function place() { const t = board.tile(S.pos); token.style.left = t.x + 'px'; token.style.top = t.y + 'px'; }
  function updateBoss() {
    const n = $('#nums'); if (!n) return; n.innerHTML = ''; n.append(h('span', null, 'Banked ', h('b', null, Kit.fmt(S.dmg * HP)), ` · ${Math.round(S.dmg * 100)}%`), h('span', null, `of ${Kit.fmt(HP)} HP`));
    const b = $('#dbar'); b.innerHTML = ''; b.append(dbar(S.dmg, S.best, true));
    const l = $('#lap'); l.innerHTML = ''; l.append(`Lap ${S.lap} of 3`, h('small', null, `Best ${Math.round(S.best * 100)}%`));
  }
  async function doRoll() {
    if (S.busy) return; S.busy = true; $('#roll').disabled = true;
    const n = 1 + Math.floor(Math.random() * 6); Kit.announce(`Rolled ${n}`);
    for (let i = 0; i < n; i++) { const t = board.tile(S.pos); const nx = t.next[0]; if (nx === 0) { S.lap++; } S.pos = nx; place(); await Kit.sleep(240); }
    const t = board.tile(S.pos); const before = S.dmg;
    let hit = 0, text = 'He admires the carpet. Nothing banked.';
    if (t.kind === 'trap') { hit = .018 + Math.random() * .02; text = `${Kit.tileName(t)} files a grievance against him.`; }
    else if (t.kind === 'minion') { hit = .025 + Math.random() * .02; text = 'The crew holds a very physical meeting.'; }
    else if (t.kind === 'shrine' || t.kind === 'campfire') { text = 'He tries to heal. Takeovers do not heal: no effect.'; }
    S.dmg = Math.min(1, S.dmg + hit); S.rolls++;
    if (hit) { const d = h('div', { class: 'sp-big', style: { left: Kit.clamp(t.x, 70, 300) + 'px', top: (t.y < 160 ? t.y + 50 : t.y - 80) + 'px' } }, '−' + Kit.fmt(hit * HP)); board.world.append(d); setTimeout(() => d.remove(), 1300); }
    const line = $('#line'); line.innerHTML = ''; line.append(text, h('b', null, hit ? '+' + Kit.fmt(hit * HP) : `Lap ${Math.min(3, S.lap)}`));
    updateBoss();
    const ms = MS.find(([at]) => before < at && S.dmg >= at);
    if (ms) { const pop = h('div', { class: 'sp-chestpop', role: 'status' }, img(ms[1]), h('b', null, `${Math.round(ms[0] * 100)}% milestone`), ms[2] + ' banked'); $('.sp-board-wrap').append(pop); Kit.announce(`${Math.round(ms[0] * 100)}% milestone: ${ms[2]}`); await Kit.sleep(1500); pop.remove(); }
    S.busy = false; $('#roll').disabled = false;
    if (S.lap > 3) finish();
  }
  const done = Kit.sheet(screen, { title: 'Takeover repelled', label: 'Takeover result', height: '52%', foot: [h('button', { class: 'k-btn primary', type: 'button', onclick: () => { done.close(); go('hub'); } }, 'File the report')] });
  function finish() {
    const nb = S.dmg > S.best; if (nb) S.best = S.dmg;
    done.body.innerHTML = ''; done.body.append(h('p', { style: { margin: '0 0 8px', fontSize: '.95rem' } }, `${Kit.fmt(S.dmg * HP)} damage · ${Math.round(S.dmg * 100)}% of his HP${nb ? ' · a new best' : ''}.`), dbar(S.dmg, S.best),
      h('p', { style: { fontSize: '.86rem', color: 'var(--v9-ink-2)' } }, `${MS.filter(([a]) => S.dmg >= a).length} crates banked. He will be back tomorrow with the same HP: your best carries over.`));
    done.open();
  }

  function overtime() {
    const fl = h('ol', { class: 'sp-ladder', reversed: true, 'aria-label': 'Floors' });
    for (let f = 12; f >= 4; f--) {
      const cls = f < S.floor ? 'done' : f === S.floor ? 'now' : '';
      fl.append(h('li', { class: 'sp-floor ' + cls + (f === 7 ? ' best' : '') }, h('span', { class: 'n' }, h('small', null, 'Floor'), f),
        h('span', null, h('b', null, f < S.floor ? 'Repelled · pay banked' : f === S.floor ? 'Next: 3 knights, +8% a floor' : `+${(f - 4) * 8}% stronger party`), h('small', null, f % 4 === 0 ? 'Gear crate on this floor' : 'Souls and bones')),
        h('span', { class: 'pay' }, img(f % 4 === 0 ? 'ui/stat-chest.webp' : 'ui/ui-souls.webp'), f % 4 === 0 ? 'crate' : `+${f * 3}`)));
    }
    const body = h('div', { class: 'sp-body' },
      h('div', { class: 'sp-bank' }, h('div', null, img('ui/ui-souls.webp'), h('b', null, '+54'), h('small', null, 'souls banked')), h('div', null, img('ui/stat-bones.webp'), h('b', null, '+310'), h('small', null, 'bones banked')), h('div', null, img('ui/stat-chest.webp'), h('b', null, '1'), h('small', null, 'gear crate'))),
      h('div', { class: 'sp-stam' }, 'Crew stamina 62% · each floor costs about 12%; the shift ends at 0', h('div', { class: 'k-bar teal' }, h('i', { style: { '--p': '62%' } }))), fl);
    app.append(top('Overtime', `Shift 1 of ${S.shifts} today · floor ${S.floor}`, true), body,
      h('footer', { class: 'sp-foot' }, h('button', { class: 'k-btn', type: 'button', onclick: () => { Kit.toast(screen, 'Clocked out · +54 souls, +310 bones'); go('hub'); } }, 'Clock out', h('small', null, 'bank it all')),
        h('button', { class: 'k-btn primary', type: 'button', onclick: () => { S.floor++; Kit.toast(screen, `Floor ${S.floor - 1} repelled · +${(S.floor - 1) * 3} souls`); render(); } }, `Clock in · floor ${S.floor}`, h('small', null, 'one more party'))));
    setTimeout(() => { const now = Kit.$('.sp-floor.now'); now && now.scrollIntoView({ block: 'center' }); }, 30);
  }

  [['hub', '1 · Hub'], ['takeover', '2 · Hostile Takeover HUD'], ['overtime', '3 · Overtime lobby']].forEach(([s, t]) => { const b = h('button', { type: 'button', 'data-s': s, 'aria-pressed': 'false' }, t); b.addEventListener('click', () => go(s)); $('#scenes').append(b); });
  const finger = Kit.finger(screen);
  async function demoScript(wait) {
    S.approvals = 2; S.best = .23; S.floor = 8; go('hub'); await wait(1500);
    await finger.tap(Kit.$('.sp-card .k-btn.primary')); await wait(900);
    for (let i = 0; i < 6; i++) { await finger.tap($('#roll')); while (S.busy) await wait(200); await wait(400); }
    go('overtime'); await wait(1600); await finger.tap(Kit.$('.sp-foot .k-btn.primary')); await wait(1500);
    finger.hide();
  }
  const demo = Kit.demo(screen, demoScript, { onStop: () => finger.hide() });
  Kit.controls({ host: $('#ctl'), phone, demo });
  render();
})();
