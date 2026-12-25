/* Prototype 05: Performance Stars (a gameplay proposal). Thresholds and rewards are proposals, not simulated. */
(function () {
  'use strict';
  const { h, $, img } = Kit;
  const screen = $('#screen'), phone = $('#phone'), app = $('#app');
  const RANKS = [{ at: 0, name: 'Branch Office', icon: 'ui/rank-rank_1.webp' }, { at: 6, name: 'Regional Office', icon: 'ui/rank-rank_3.webp' }, { at: 15, name: 'Divisional HQ', icon: 'ui/rank-rank_6.webp' }, { at: 24, name: 'Flagship', icon: 'ui/rank-rank_9.webp' }];
  const CHESTS = [{ at: 10, art: 'ui/chest-supply_closed.webp', open: 'ui/chest-supply_open.webp', what: '2 gear · 20 souls' }, { at: 20, art: 'ui/chest-rare_closed.webp', open: 'ui/chest-rare_open.webp', what: 'Rare gear · 60 souls' }, { at: 30, art: 'ui/chest-legendary_closed.webp', open: 'ui/chest-legendary_open.webp', what: 'Legendary gear · 150 souls' }];
  const PARTIES = [[3, 'The Office Archaeologists'], [2, 'Two Rangers and a Grudge'], [2, 'The Compliance Squad'], [0, 'Four Paladins, Inspection Bureau'], [0, 'Next: The Night Auditors'], [0, ''], [0, ''], [0, ''], [0, ''], [0, '']];
  const S = { stars: 5, result: 'win', scene: 'stars', perk: null, claimed: [] };
  const rankOf = (n) => RANKS.filter((r) => n >= r.at).pop();
  const nextRank = (n) => RANKS.find((r) => r.at > n);

  function top(title, kicker, back) {
    const b = h('button', { class: 'k-btn k-icon-btn', type: 'button', 'aria-label': back ? 'Back' : 'Close', onclick: () => go(back || 'files') }, back ? '‹' : '✕');
    return h('header', { class: 'st-top' }, b, h('h1', null, h('small', null, kicker), title));
  }
  function foot(...btns) { return h('footer', { class: 'st-foot' }, ...btns); }
  function go(scene) { S.scene = scene; render(); }

  function sceneStars() {
    const win = S.result === 'win';
    const earned = win ? [1, 1, 1] : [0, 0, 0];
    const defs = win ? [['Repelled', 'They left empty-handed'], ['Nothing stolen', 'Vault untouched'], ['Under par', 'Downed by turn 17 of 18']]
      : [['Repelled', 'They escaped at 41% HP'], ['Nothing stolen', '1.2K gold taken'], ['Damage report', 'Crew took them under 50%']];
    if (!win) earned[2] = 1;
    const got = earned.reduce((a, b) => a + b, 0);
    const before = S.stars; const after = before + got;
    const nr = nextRank(before);
    const stars = h('div', { class: 'st-stars', role: 'list', 'aria-label': `${got} of 3 stars` });
    defs.forEach(([t, s], i) => stars.append(h('div', { class: 'st-star' + (earned[i] ? '' : ' miss'), role: 'listitem', 'aria-label': `${t}: ${earned[i] ? 'earned' : 'missed'}. ${s}` }, h('span', { class: 'k-star', 'data-i': i }), h('b', null, t), h('small', null, s))));
    const bar = h('div', { class: 'k-bar gold' }, h('i', { style: { '--p': (before / 30 * 100) + '%' } }));
    const card = h('section', { class: 'st-card' }, h('span', { class: 'k-label' }, `Raid 5 · ${win ? 'Repelled' : 'Party escaped'}`), h('h2', null, win ? '+3 stars' : '+1 star'),
      h('p', { class: 'why' }, win ? 'The Night Auditors, filed under "resolved".' : 'They got away, but the paperwork shows the crew did the work.'), stars,
      h('div', { class: 'st-track' }, h('div', { class: 'row' }, h('span', null, `Arcane Tower · ${rankOf(before).name}`), h('b', null, `★ ${after}/30`)), bar,
        h('div', { class: 'row' }, h('span', null, nr ? `${nr.name} at ${nr.at} stars` : 'Top rank'), h('span', null, `Raid 5 of 10 toward the clear`))));
    const roster = h('div', { class: 'st-sum', style: { marginTop: '12px', display: 'grid', gap: '6px' } }, h('span', null, 'Stars per party, Arcane Tower'),
      h('span', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } }, ...PARTIES.map(([n], i) => { const v = i === 4 ? got : i === 3 ? 1 : n; const m = h('span', { style: { display: 'inline-flex', gap: '1px', padding: '3px 4px', borderRadius: '6px', background: i === 4 ? 'rgb(255 209 102 / .25)' : 'rgb(255 250 240 / .08)' }, 'aria-label': `Party ${i + 1}: ${i > 4 ? 'not yet' : v + ' stars'}` });
        for (let k = 0; k < 3; k++) m.append(h('span', { class: 'k-star' + (i <= 4 && k < v ? ' on' : ''), style: { width: '14px', height: '14px' } })); return m; })));
    app.append(top('Quarterly Statement', 'Raid 5 · Arcane Tower'), h('div', { class: 'st-body' }, card, roster),
      foot(h('button', { class: 'k-btn', type: 'button', onclick: () => { S.result = win ? 'loss' : 'win'; render(); } }, win ? 'Show a loss' : 'Show a win'),
        h('button', { class: 'k-btn primary', type: 'button', onclick: () => { S.gain = got; go('track'); } }, 'Continue')));
    // stars pop in one by one (reduced motion: they are simply there)
    Kit.$$('.st-star .k-star', app).forEach((el, i) => { if (!earned[i]) return; setTimeout(() => { el.classList.add('on', 'pop'); }, 300 + i * 380); });
    setTimeout(() => { bar.querySelector('i').style.setProperty('--p', (after / 30 * 100) + '%'); }, 1500);
    Kit.announce(`${got} star${got > 1 ? 's' : ''}. ${after} of 30.`);
  }

  function sceneTrack() {
    const before = S.stars; const after = before + (S.gain || 3); const promoted = rankOf(after) !== rankOf(before);
    const rail = h('div', { class: 'st-rail', 'aria-hidden': 'true' }, h('div', { class: 'bar' }, h('i', { style: { '--p': (before / 30 * 100) + '%' } })));
    RANKS.slice(1).forEach((r) => rail.append(h('div', { class: 'st-pip' + (before >= r.at ? ' on' : ''), style: { left: (r.at / 30 * 100) + '%' } }, h('span', null, img(r.icon)), h('b', null, r.name), h('small', null, `${r.at}★`))));
    const chests = h('div', { class: 'st-chests' });
    CHESTS.forEach((c) => { const ready = after >= c.at && !S.claimed.includes(c.at); const done = S.claimed.includes(c.at);
      const b = h('button', { class: 'st-chest' + (ready ? ' ready' : '') + (done ? ' claimed' : ''), type: 'button', 'aria-label': `Star chest at ${c.at} stars: ${c.what}. ${done ? 'Claimed' : ready ? 'Ready to claim' : `${c.at - after} stars to go`}` },
        img(done ? c.open : c.art), h('b', null, `${c.at} stars`), h('small', null, done ? 'Claimed' : ready ? 'Claim' : `${c.at - after} to go`));
      b.addEventListener('click', () => { if (!ready) { Kit.toast(screen, `${c.at - after} more stars · ${c.what}`); return; } S.claimed.push(c.at); Kit.toast(screen, `Chest opened · ${c.what}`); render(); });
      chests.append(b); });
    const head = h('section', { class: 'st-head', 'aria-label': `Arcane Tower rank track: ${after} of 30 stars` }, h('h2', null, 'Arcane Tower'), h('p', { class: 'sub' }, `D6 · ${rankOf(before).name} · ★ ${after}/30 · Raid 5 of 10`), rail, chests);
    const host = h('div', { class: 'st-board-ghost' });
    app.append(top('Dungeon rank', 'The Dungeons header, opened', 'stars'), h('div', { class: 'st-body' }, head, host),
      foot(h('button', { class: 'k-btn primary', type: 'button', id: 'reviewBtn', disabled: true }, promoted ? 'Open the performance review' : 'Back to the dungeon')));
    setTimeout(() => Kit.board(host, Kit.layouts.loop(), { biome: 'tower', interactive: false, label: 'Arcane Tower' }), 0);
    setTimeout(() => { rail.querySelector('.bar i').style.setProperty('--p', (after / 30 * 100) + '%'); }, 300);
    setTimeout(() => { Kit.$$('.st-pip', rail).forEach((p, i) => { if (after >= RANKS[i + 1].at) p.classList.add('on'); }); const b = $('#reviewBtn'); b.disabled = false; b.onclick = () => { if (promoted) { S.stars = after; go('review'); } else go('files'); };
      if (promoted) Kit.announce('Performance review due: Regional Office'); }, 1250);
  }

  function sceneReview() {
    const perks = [['ui/emblem-permit.webp', 'Permanent', '+1 permit here', 'One more component in Arcane Tower without spending gold.'],
      ['ui/emblem-interim_supervisor.webp', 'Permanent', '+10% supervisor pay here', 'The Supervisor collects 10% more on every bar.'],
      ['ui/ui-crew.webp', 'Permanent', '+1 desk in the Heart', 'The Dungeon Heart seats 5 crew instead of 4.']];
    const list = h('div', { class: 'st-perks', role: 'radiogroup', 'aria-label': 'Choose one perk' });
    perks.forEach(([a, tag, t, s], i) => { const b = h('button', { class: 'st-perk', type: 'button', role: 'radio', 'aria-checked': String(S.perk === i), 'aria-pressed': String(S.perk === i) }, img(a), h('span', null, h('span', { class: 'tag' }, tag), h('b', null, t), h('small', null, s)));
      b.addEventListener('click', () => { S.perk = i; render(); }); list.append(b); });
    const letter = h('section', { class: 'st-letter' }, h('span', { class: 'k-label', style: { color: 'var(--v9-tomato-ink)' } }, 'Performance review · from the Infernal Board'),
      h('div', { class: 'seal' }, img('theme/seal_horn_ember.webp', '', 'wax'), img('ui/stamp-promoted.webp', 'Promoted', 'stamp k-stamp thunk')),
      h('h2', null, 'Regional Office'), h('p', null, 'Arcane Tower made its numbers. The Board grants one perk and a crate.'), list);
    app.append(top('Performance review', 'Arcane Tower · 6 stars'), h('div', { class: 'st-body', style: { overflowY: 'auto' } }, letter),
      foot(h('button', { class: 'k-btn primary', type: 'button', disabled: S.perk == null || null, onclick: () => { Kit.toast(screen, `${perks[S.perk][2]} · crate filed`); go('files'); } }, S.perk == null ? 'Choose a perk' : 'Accept · open the crate')));
  }

  function sceneFiles() {
    const grid = h('div', { class: 'st-grid' });
    PARTIES.forEach(([n, name], i) => { const isNext = i === 4; const locked = i > 4; const stars = i === 3 ? Math.max(0, S.stars >= 8 ? 3 : 1) : n;
      const mini = h('span', { class: 'mini', 'aria-hidden': 'true' }); for (let k = 0; k < 3; k++) mini.append(h('span', { class: 'k-star' + (k < stars ? ' on' : '') }));
      const b = h('button', { class: 'st-party' + (isNext ? ' next' : '') + (locked ? ' locked' : ''), type: 'button', disabled: locked || null, 'aria-label': locked ? `Party ${i + 1}: not yet` : `Party ${i + 1}, ${name}: ${stars} of 3 stars` },
        locked ? h('span', { class: 'k-label' }, `#${i + 1}`) : Kit.hero(['ranger', 'mage', 'cleric', 'paladin', 'rogue'][i % 5], 44), h('span', null, h('b', null, locked ? 'Not yet' : name), mini, h('small', null, locked ? 'Repel the parties before it' : isNext ? 'Up next' : stars < 3 ? 'Replay for the missing stars' : 'All stars')));
      b.addEventListener('click', () => Kit.toast(screen, isNext ? 'Defend opens raid 5' : 'Replay files a raid with this party'));
      grid.append(b); });
    app.append(top('Case files', 'Arcane Tower · 10 parties to clear'), h('div', { class: 'st-body', style: { overflowY: 'auto' } }, grid,
      h('div', { class: 'st-sum' }, h('span', null, `${rankOf(S.stars).name} · next review at ${(nextRank(S.stars) || RANKS[3]).at}★`), h('b', null, `★ ${S.stars}/30`))),
      foot(h('button', { class: 'k-btn', type: 'button', onclick: () => go('track') }, 'Rank and chests'), h('button', { class: 'k-btn primary', type: 'button', onclick: () => { S.stars = 5; S.perk = null; S.claimed = []; S.result = 'win'; go('stars'); } }, 'Defend raid 5')));
  }

  function render() { app.innerHTML = ''; ({ stars: sceneStars, track: sceneTrack, review: sceneReview, files: sceneFiles })[S.scene](); Kit.$$('#scenes button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.s === S.scene))); }
  [['stars', '1 · Stars on the statement'], ['track', '2 · Rank track and chests'], ['review', '3 · Performance review'], ['files', '4 · Case files']].forEach(([s, t]) => { const b = h('button', { type: 'button', 'data-s': s, 'aria-pressed': 'false' }, t); b.addEventListener('click', () => { if (s === 'review') { S.stars = 6; } go(s); }); $('#scenes').append(b); });

  const finger = Kit.finger(screen);
  async function demoScript(wait) {
    S.stars = 5; S.perk = null; S.claimed = []; S.result = 'win'; go('stars'); await wait(2600);
    await finger.tap(Kit.$('.st-foot .k-btn.primary')); await wait(2200);
    await finger.tap($('#reviewBtn')); await wait(1400);
    await finger.tap(Kit.$$('.st-perk')[0]); await wait(900);
    await finger.tap(Kit.$('.st-foot .k-btn.primary')); await wait(2200);
    await finger.tap(Kit.$('.st-foot .k-btn')); await wait(1800);
    S.result = 'loss'; S.stars = 8; go('stars'); await wait(2600);
    finger.hide();
  }
  const demo = Kit.demo(screen, demoScript, { onStop: () => finger.hide() });
  Kit.controls({ host: $('#ctl'), phone, demo });
  render();
})();
