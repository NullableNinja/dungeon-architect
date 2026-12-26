/*
 * Redesign v2 · Lane 1 · the Town street engine for the town-a1/a2/a3 variants (Tommy picked the street; "it looks like
 * shit right now"). Existing art only (src/v04/art/v05/town) plus CSS: layered depth with parallax, one ground line and
 * one scale for every facade, a dusk colour grade (CSS filter) that turns the baked white die-cut edges warm and dim, lit windows from the
 * art library's boxes, lamp pools, fog and embers, brass sign plaques that carry the status, and a light beam on the
 * one place that is "next" (no red dot).
 *
 * L1STREET.html(K, state, d, v)   the scene markup.  v = variant config (see the three town-aN pages)
 * L1STREET.wire(screen, state, v) parallax, scroll to the "next" place, ember particles
 */
(function () {
  const ART = window.L1TOWNART;
  const g = p => '../../../../../src/v04/art/v05/town/' + p;
  // un-baked masters (no white die-cut edge): art-source/town-library/<id>/<stem>.png, same 2x canvas as the runtime files
  const m = (id, stem) => `../../../../../art-source/town-library/${id}/${stem}.png`;
  let NOEDGE = false;
  const base = id => (NOEDGE ? m(id, id + '-base') : g(id + '-base.webp'));
  const prop = (id, stem) => (NOEDGE ? m(id, stem) : g(stem + '.webp'));
  // place key (L1TOWN) → art id
  const AID = { dungeons: 'elevator', tavern: 'tavern', head: 'headoffice', memo: 'noticeboard', hr: 'mergers', forge: 'forge', treasury: 'treasury', temps: 'tempagency', health: 'clinic', boardroom: 'boardroom', careers: 'training', buyout: 'shareholders', branches: 'branches' };
  // the street, left to right (the live street's districts: Main Street, Industrial Park, Uptown)
  const ORDER = ['dungeons', 'tavern', 'head', 'memo', 'hr', 'forge', 'treasury', 'temps', 'health', 'boardroom', 'careers', 'buyout', 'branches'];
  const DISTRICT = { dungeons: 'Main Street', forge: 'Industrial Park', boardroom: 'Uptown' };
  // display size = 2x canvas / 2 (the live TOWN_ART sizes), times the variant's scale
  const size = (id, s) => { const a = ART[id]; return { w: Math.round(a.w / 2 * s), h: Math.round(a.h / 2 * s) }; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function facade(key, open, d, state, v, isNext) {
    const id = open ? AID[key] : 'lot'; const a = ART[id]; const { w, h } = size(id, v.scale);
    const big = a.lit && (a.lit.w * a.lit.h) / (a.w * a.h) > 0.06;
    const lit = open && a.lit ? `<img class="st-lit${big ? ' is-big' : ''}" src="${g(id + '-lit.webp')}" alt="" style="left:${100 * a.lit.x / a.w}%;top:${100 * a.lit.y / a.h}%;width:${100 * a.lit.w / a.w}%;height:${100 * a.lit.h / a.h}%">` : '';
    const smoke = open && a.parts && a.parts.smoke ? `<img class="st-smoke" src="${g(id + '-smoke-1.webp')}" alt="" style="left:${100 * a.parts.smoke.x / a.w}%;top:${100 * a.parts.smoke.y / a.h}%;width:${100 * a.parts.smoke.w / a.w}%">` : '';
    const o = open ? d.open.find(x => x[0] === key) : null;
    const [name] = window.L1TOWN.P[key];
    const href = open ? window.L1TOWN.href(key, state) : '';
    // the sign plate hangs from a bracket at about door height, on the facade's left edge
    const top = a.top ? a.top / a.h : 0.1; const plateY = Math.max(top + 0.12, 0.42);
    const plate = open ? `<span class="st-plate${isNext ? ' is-next' : ''}" style="top:${Math.round(plateY * 100)}%"><b>${esc(name)}</b><small>${esc(o ? o[1] : '')}</small></span>` : '';
    return `<button type="button" class="st-b${open ? '' : ' is-lot'}${isNext ? ' is-next' : ''} ds-press" data-key="${key}" ${href ? `data-goto-room="${href}"` : open ? `data-toast="${esc(name)}: another lane’s room"` : 'tabindex="-1" aria-hidden="true"'} ${open ? `aria-label="${esc(name)}: ${esc(o ? o[1] : '')}${isNext ? '. Next step' : ''}"` : ''} style="width:${w}px;height:${h}px">` +
      (isNext ? '<span class="st-beam" aria-hidden="true"></span>' : '') +
      `<img class="st-face" src="${base(id)}" alt="">${lit}${smoke}${plate}</button>`;
  }

  const L1STREET = {
    ORDER,
    html(K, state, d, v) {
      NOEDGE = !!v.noedge;
      const openKeys = new Set(d.open.map(o => o[0]));
      const intro = /^(fresh|intro)/.test(state);
      // the "next" place: the Next card's destination when it is a place on the street
      const nextKey = d.ready ? 'dungeons' : ({ fresh: 'tavern', 'intro.b4': 'tavern', '3h': 'dungeons', '20h': 'dungeons', busy: 'dungeons', caught: null }[state]);
      // D1 shows unlabelled paper lots for what is not open (doc 74); later saves show only the open places plus one lot
      const keys = intro ? ORDER.slice(0, 6) : ORDER.filter(k => openKeys.has(k)).concat(ORDER.some(k => !openKeys.has(k)) ? ['__lot'] : []);
      let x = 0; const items = [];
      for (const k of keys) {
        const open = k !== '__lot' && openKeys.has(k);
        if (DISTRICT[k] && v.signposts) items.push(`<span class="st-post" aria-hidden="true"><img src="${prop('signpost', 'signpost-' + ({ 'Main Street': 'a', 'Industrial Park': 'b', 'Uptown': 'c' })[DISTRICT[k]] + '-base')}" alt=""><i>${DISTRICT[k]}</i></span>`);
        items.push(facade(k === '__lot' ? 'forge' : k, open, d, state, v, k === nextKey));
        items.push(`<span class="st-lamp" aria-hidden="true"><img src="${prop('lamp', 'lamp-base')}" alt=""><i class="st-glow"></i></span>`);
      }
      const embers = v.embers ? `<div class="st-embers" aria-hidden="true">${Array.from({ length: v.embers }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${(i * 0.7) % 6}s;animation-duration:${6 + (i % 5)}s"></i>`).join('')}</div>` : '';
      return `<div class="st-scene st-${v.id}" data-variant="${v.id}">` +
        `<div class="st-sky" data-par="${v.par.sky}" style="background-image:url('${g('sky-base.webp')}')"></div>` +
        `<div class="st-horizon" aria-hidden="true"></div>` +
        `<div class="st-ridge" data-par="${v.par.ridge}" style="background-image:url('${g('ridge-base.webp')}')"></div>` +
        `<div class="st-ground" aria-hidden="true"></div>` +
        `<div class="st-street" role="list" aria-label="Main Street">${items.join('')}<span class="st-end" aria-hidden="true"></span></div>` +
        `<div class="st-road" data-par="1" style="background-image:url('${g('road-base.webp')}')"></div>` +
        `<div class="st-fog" aria-hidden="true"></div>${embers}<div class="st-vignette" aria-hidden="true"></div>` +
        (v.bunting ? `<div class="st-bunting" data-par="${v.par.front}" style="background-image:url('${g('bunting-base.webp')}')" aria-hidden="true"></div>` : '') +
        `<div class="st-cue" aria-hidden="true">›</div></div>`;
    },
    wire(screen, state, v) {
      const street = screen.querySelector('.st-street'); if (!street) return;
      const layers = [...screen.querySelectorAll('[data-par]')];
      const reduced = document.documentElement.dataset.motion === 'reduced';
      const apply = () => { const sx = street.scrollLeft; for (const l of layers) { const p = +l.dataset.par; l.style.transform = `translate3d(${-sx * p}px,0,0)`; } const cue = screen.querySelector('.st-cue'); if (cue) cue.style.opacity = street.scrollLeft + street.clientWidth >= street.scrollWidth - 8 ? '0' : '1'; };
      street.addEventListener('scroll', () => requestAnimationFrame(apply), { passive: true });
      // open on the "next" place, centred (one look tells you where to go)
      const nx = screen.querySelector('.st-b.is-next');
      requestAnimationFrame(() => { if (nx) street.scrollLeft = Math.max(0, nx.offsetLeft + nx.offsetWidth / 2 - street.clientWidth / 2); apply(); });
      if (reduced) screen.querySelectorAll('.st-embers, .st-smoke').forEach(e => e.classList.add('is-still'));
    },
  };
  window.L1STREET = L1STREET;
})();
