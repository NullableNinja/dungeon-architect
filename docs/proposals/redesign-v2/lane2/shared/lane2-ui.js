/* Lane 2 shared UI builders (HTML strings), on top of the kit's K and the model's L2M. Every room in lane 2 uses these,
 * so the tile, the Posts sheet and the deltas are the same everywhere. */
(function () {
  'use strict';
  const M = window.L2M;
  const room = (id, state, q) => `../${id}/index.html${q ? '?' + q : ''}#${state}`;
  const POWER_ICON = 'ui/stat-might.webp';

  /** "30.0K power" with its icon (C3: the number says what it is). */
  const pow = (K, n, cls = 'l2-pow') => `<span class="${cls}">${K.icon(POWER_ICON, '')}${K.fmt(n)} power</span>`;

  /** One crew tile: art, Lv, name, labelled power; Idle stamp; teal badge when a Merger is worth doing (P-L2-2). */
  function tile(K, s, m, { worth = false, selectable = false, selected = false, dim = false, act = '', href = '' } = {}) {
    const idle = !m.post;
    const label = `${m.name}, ${m.typeName}, ${M.RAR_LABEL[m.rarity]}, level ${m.level}, ${K.fmt(m.power)} power, ${idle ? 'idle' : 'D' + m.post.n + ' ' + m.post.place}${worth ? ', merge worth doing' : ''}`;
    const attrs = selectable ? `data-act="pick" data-uid="${m.uid}" aria-pressed="${selected}"` : act ? `data-act="${act}" data-uid="${m.uid}"` : `data-goto-room="${href}"`;
    return `<button type="button" class="k-tile l2-tile ds-press${idle ? ' is-idle' : ''}${dim ? ' is-dim' : ''}" data-r="${m.rarity}" ${attrs} aria-label="${K.esc(label)}">` +
      `<img class="ds-art" src="${M.monsterArt(s, m)}" alt="" loading="lazy" decoding="async"><span class="k-lv">Lv ${m.level}</span>` +
      (idle ? '<span class="l2-stamp">Idle</span>' : '') +
      `<span class="l2-tile-name">${K.esc(m.name)}</span>${pow(K, m.power)}` +
      (worth ? `<i class="ds-badge l2-badge-merge" aria-hidden="true">✓</i>` : '') + '</button>';
  }

  /** The v2 portrait card (Tommy's crew mock-up) on the kit's K.pcard: tinted by rarity, D-tag, name, Lv · role, Power,
   *  the post (or Idle) as the foot; a teal ✓ when a merge is worth doing (P-L2-2). */
  function card(K, s, m, { worth = false, selectable = false, selected = false, act = '', href = '' } = {}) {
    const idle = !m.post;
    const label = `${m.name}, ${m.typeName}, ${M.RAR_LABEL[m.rarity]}, level ${m.level}, ${K.fmt(m.power)} power, ${idle ? 'idle' : 'D' + m.post.n + ' ' + m.post.place}${worth ? ', merge worth doing' : ''}`;
    const attrs = (selectable ? `data-act="pick" data-uid="${m.uid}"` : act ? `data-act="${act}" data-uid="${m.uid}"` : `data-goto-room="${href}"`) + ` data-r="${m.rarity}" aria-label="${K.esc(label)}"`;
    const html = K.pcard({ img: M.monsterArt(s, m).replace('../shared/monsters/', '../../lane2/shared/busts/'), sprite: false, tag: idle ? '' : (m.post.n ? 'D' + m.post.n : 'New'), name: m.name,
      meta: `Lv ${m.level} · ${M.ROLE_LABEL[m.role]}`, power: m.power, foot: idle ? 'Idle' : m.post.place, idle, tint: `color-mix(in srgb, var(--r-${m.rarity}) 32%, var(--v9-page))`,
      selected: selectable ? selected : null, attrs });
    return worth ? html.replace(/<\/button>$/, '<i class="ds-badge l2-badge-merge" aria-hidden="true">✓</i></button>') : html;
  }

  const rar = (K, r) => `<span class="l2-rar" data-r="${r}">${M.RAR_LABEL[r]}</span>`;

  /**
   * The Posts sheet body (one sheet for Crew, the file's Post, the Dungeons board hand-off). Three verbs, then one row per
   * dungeon. opts.hl highlights a dungeon (the Dungeons board hand-off), opts.back names the return.
   */
  function staffBody(K, s, { hl = null, state = '3h' } = {}) {
    const p = M.staffPlan(s);
    const filled = s.dungeons.reduce((t, d) => t + d.staffed, 0);
    const temps = s.dungeons.reduce((t, d) => t + d.temps, 0);
    const empty = s.totalDesks - filled - temps;
    const fillSub = p.fill.gap === 0 ? 'Every paying post is filled' :
      [p.fill.posted ? `post ${p.fill.posted} idle` : '', p.fill.hires ? `hire ${p.fill.hires}` : ''].filter(Boolean).join(' · ') + ` · ${p.fill.gold ? K.fmt(p.fill.gold) + ' gold' : 'free'}`;
    const allSub = p.all.hires || p.all.posted ? `${[p.all.posted ? `post ${p.all.posted}` : '', p.all.hires ? `hire ${p.all.hires}` : ''].filter(Boolean).join(' · ')} · ${p.all.gold ? K.fmt(p.all.gold) + ' gold' : 'free'}` : 'every post is filled';
    const avg = p.all.hires > 1 && p.all.gold ? Math.round(p.all.gold / p.all.hires) : 0;
    const rows = p.rows.map(r => {
      const d = r.d, front = r.role === 'Frontier';
      const what = front ? `${K.frac(d.staffed, d.desks)} posts · the crew that fights` : `${K.frac(d.staffed, d.desks)} posts · supervisor bonus +${r.bonus * 10}% of +60%`;
      const tW = d.desks ? (d.temps / d.desks * 100) : 0, sW = d.desks ? d.staffed / d.desks * 100 : 0, pW = d.desks ? r.gap / d.desks * 100 : 0;
      const btn = r.gap > 0 ? `<button type="button" class="ds-btn ds-btn--outline ds-press" data-act="fillone" data-n="${d.n}">${front ? 'Fill' : 'Fill to 6'}</button>` : `<span class="k-row-m">${front ? 'Full' : r.bonus >= 6 ? 'Max pay' : ''}</span>`;
      return `<div class="l2-drow${hl === d.n ? ' is-hl' : ''}" data-dn="${d.n}"><span class="l2-dn${front ? ' is-front' : ''}">${d.n}</span>` +
        `<span><span class="k-row-t">${K.esc(d.name)} <small class="k-row-m" style="display:inline">· ${r.role}</small></span><span class="k-row-m">${what}${d.temps ? ` · <span class="l2-cover">${d.temps} temps</span>` : ''}</span>` +
        `<span class="l2-bar" aria-hidden="true"><i style="width:${sW}%"></i><i class="is-temp" style="width:${tW}%"></i><i class="is-plan" style="width:${pW}%"></i></span></span>${btn}</div>`;
    }).join('');
    return `<p class="k-why">${K.frac(filled, s.totalDesks)} posts filled${temps ? ` · ${temps} by temps` : ''}</p>` +
      `<div class="l2-verbs" style="margin-top:12px">` +
      `<button type="button" class="ds-btn ds-btn--primary ds-press k-stack" data-act="fillall" ${p.fill.gap === 0 ? 'aria-disabled="true"' : ''}><span>Fill every paying post</span><span class="k-btn-sub">${fillSub}</span></button>` +
      `<button type="button" class="k-row ds-press" data-act="fillevery" ${p.all.hires || p.all.posted ? '' : 'aria-disabled="true"'}>${K.icon('ui/stat-card.webp', '')}<span><span class="k-row-t">Fill all ${K.fmt(s.totalDesks)} posts</span><span class="k-row-m">${allSub}</span></span><span class="k-row-m">${avg ? K.fmt(avg) + ' each' : ''}</span></button>` +
      `<button type="button" class="k-row ds-press" data-goto-room="${room('staffing', state, 'board=' + s.frontier)}">${K.icon('ui/emblem-remodel.webp', '')}<span><span class="k-row-t">Edit posts by hand</span><span class="k-row-m">Drag monsters onto posts in one dungeon</span></span>${K.svg.next}</button>` +
      (empty > 0 && s.temp !== false ? `<button type="button" class="ds-btn ds-btn--ghost ds-press" data-goto-room="${room('temp-agency', state)}">Call temps for ${K.fmt(empty)} empty posts</button>` : '') +
      `</div><div class="k-section"><h2>Dungeons</h2><small>frontier first</small></div><div class="k-list">${rows}</div>`;
  }

  /** A floating delta where the player is looking (C15). */
  function delta(screen, text) {
    const el = document.createElement('div'); el.className = 'l2-delta'; el.textContent = text; screen.appendChild(el);
    setTimeout(() => el.remove(), 1400);
  }

  window.L2U = { tile, card, pow, rar, staffBody, delta, room, POWER_ICON };
})();
