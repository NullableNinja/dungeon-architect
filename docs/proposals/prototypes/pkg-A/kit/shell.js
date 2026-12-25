/* The Dungeons screen shell (prototypes 03 and 04): HUD, dungeon header with swipe, board, next chip, nav. */
(function () {
  'use strict';
  const { h, img } = Kit;
  Kit.DUNGEONS = [
    { n: 4, name: 'Sewer Annex', biome: 'sewer', rank: 'Divisional HQ', stars: 27, of: 30, raid: 10, cleared: true },
    { n: 5, name: 'The Foundry', biome: 'foundry', rank: 'Regional Office', stars: 19, of: 30, raid: 10, cleared: true },
    { n: 6, name: 'Arcane Tower', biome: 'tower', rank: 'Branch Office', stars: 7, of: 30, raid: 4, cleared: false },
    { n: 7, name: 'The Crypt', biome: 'crypt', rank: 'Not yet open', stars: 0, of: 30, raid: 0, cleared: false, locked: true },
  ];
  Kit.shell = function (screen, { onBoard, current = 2, next, active = 'Dungeons' } = {}) {
    const app = h('main', { class: 'd-app' });
    const hud = h('header', { class: 'd-hud' },
      h('button', { class: 'd-rank', type: 'button', 'aria-label': 'Rank 4, Senior Manager. Open HQ' }, img('ui/rank-rank_4.webp'), h('span', null, h('b', null, 'Senior Manager'), h('small', null, 'Rank 4 · review in 3'))),
      h('div', { class: 'd-wallet' },
        h('span', { class: 'k-chip', role: 'status', 'aria-label': 'Gold 47.9K' }, img('ui/ui-gold.webp'), '47.9K'),
        h('span', { class: 'k-chip', role: 'status', 'aria-label': 'Souls 94' }, img('ui/ui-souls.webp'), '94')),
      h('button', { class: 'k-btn k-icon-btn', type: 'button', id: 'walletMore', 'aria-label': 'Wallet and settings' }, img('ui/ui-settings.webp')));
    const prev = h('button', { class: 'k-btn k-icon-btn', type: 'button', 'aria-label': 'Previous dungeon' }, '‹');
    const nxt = h('button', { class: 'k-btn k-icon-btn', type: 'button', 'aria-label': 'Next dungeon' }, '›');
    const name = h('div', { class: 'd-name', 'aria-live': 'polite' });
    const dots = h('div', { class: 'd-dots', 'aria-hidden': 'true' });
    const head = h('section', { class: 'd-head', 'aria-label': 'Dungeon' }, prev, name, nxt, dots);
    const wrap = h('div', { class: 'd-board-wrap' }); const bhost = h('div', { class: 'd-board' }); wrap.append(bhost);
    const nextBtn = h('button', { class: 'd-next', type: 'button' });
    const tools = h('div', { class: 'd-tools' });
    const nextRow = h('div', { class: 'd-nextrow' }, nextBtn, tools);
    const nav = h('nav', { class: 'd-nav', 'aria-label': 'Main' },
      ...[['Dungeons', 'ui/ui-dungeons.webp'], ['Crew', 'ui/ui-crew.webp']].map(([t, a]) => h('button', { type: 'button', 'aria-current': t === active ? 'page' : null }, img(a), t)),
      h('button', { class: 'defend', type: 'button', 'aria-label': 'Defend: next raid, likely win' }, h('b', null, 'Defend'), h('small', null, 'Raid 4 · likely win')),
      ...[['Hire', 'ui/ui-tavern.webp'], ['HQ', 'ui/ui-company.webp']].map(([t, a]) => h('button', { type: 'button' }, img(a), t)));
    app.append(hud, head, wrap, nextRow, nav); screen.append(app);
    const S = { cur: current, board: null };
    const api = { app, hud, head, wrap, nav, nextBtn, tools, S, get board() { return S.board; }, get dungeon() { return Kit.DUNGEONS[S.cur]; } };
    function render(dir) {
      const d = Kit.DUNGEONS[S.cur];
      name.innerHTML = '';
      name.append(h('h1', null, d.name), h('div', { class: 'line' },
        h('span', null, `D${d.n}`), h('span', { class: 'stars', 'aria-label': `${d.stars} of ${d.of} stars` }, `★ ${d.stars}/${d.of}`),
        h('span', { class: 'k-bar gold', 'aria-hidden': 'true' }, h('i', { style: { '--p': (d.stars / d.of * 100) + '%' } })),
        h('span', null, d.locked ? 'Locked' : d.cleared ? 'Cleared' : `Raid ${d.raid} of 10`)));
      if (dir && !Kit.reduced()) { const t = name.querySelector('h1'); t.style.transform = `translateX(${dir * 40}px)`; t.style.opacity = '0'; requestAnimationFrame(() => { t.style.transform = ''; t.style.opacity = ''; }); }
      dots.innerHTML = ''; Kit.DUNGEONS.forEach((_, i) => dots.append(h('i', { class: i === S.cur ? 'on' : '' })));
      prev.disabled = S.cur === 0; nxt.disabled = S.cur === Kit.DUNGEONS.length - 1;
      prev.setAttribute('aria-label', S.cur ? `Previous dungeon: ${Kit.DUNGEONS[S.cur - 1].name}` : 'Previous dungeon: none');
      nxt.setAttribute('aria-label', S.cur < Kit.DUNGEONS.length - 1 ? `Next dungeon: ${Kit.DUNGEONS[S.cur + 1].name}` : 'Next dungeon: none');
      bhost.innerHTML = ''; bhost.className = 'd-board';
      const lay = Kit.layouts.loop(d.spec, { top: 92 });
      S.board = Kit.board(bhost, lay, { biome: d.biome, label: `${d.name} floor plan`, badges: 'glyph', onTile: (t, el) => api.onTile && api.onTile(t, el) });
      if (d.locked) { bhost.style.filter = 'grayscale(.8) brightness(.7)'; }
      onBoard && onBoard(S.board, d);
      Kit.announce(`${d.name}, dungeon ${d.n}. ${d.stars} of ${d.of} stars.`);
    }
    api.go = (i) => { if (i < 0 || i >= Kit.DUNGEONS.length || i === S.cur) return; const dir = i > S.cur ? 1 : -1; S.cur = i; render(dir); };
    prev.addEventListener('click', () => api.go(S.cur - 1)); nxt.addEventListener('click', () => api.go(S.cur + 1));
    // swipe on the header (not the board, where drags belong to tiles)
    let sx = null; head.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; sx = e.clientX; });
    head.addEventListener('pointerup', (e) => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) api.go(S.cur + (dx < 0 ? 1 : -1)); });
    api.setNext = (art, title, sub, verb, fn) => { nextBtn.innerHTML = ''; nextBtn.append(img(art), h('span', null, h('b', null, title), h('small', null, sub)), h('em', null, verb)); nextBtn.onclick = fn; nextBtn.setAttribute('aria-label', `${verb}: ${title}. ${sub}`); };
    api.render = render;
    render();
    return api;
  };
})();
