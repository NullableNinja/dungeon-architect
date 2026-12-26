/*
 * Dungeon Architect · Redesign v2 kit · kit.js
 * ------------------------------------------------------------------------------------------------------------------
 * Builds a room prototype page from window.ROOM: the 390x844 phone, a state switcher (fresh / 3 h / 20 h / empty /
 * busy …), a before/after toggle against live-game screenshots, the annotations panel, and live checks against
 * LANGUAGE.md (one tomato, currencies, targets, text size, notices, DOM budget, image weight).
 * It also gives every room the same chrome builders (K.hud, K.bar, K.titlebar, K.head, K.next …) and number formats
 * (K.fmt, K.delta), so the five lanes cannot drift. No build step, no dependencies, works from file://.
 *
 * ROOM contract (see template/index.html for a worked example):
 *   window.ROOM = {
 *     lane: 1, id: 'town', title: 'Town', type: 'hub'|'list'|'detail'|'sheet'|'ceremony'|'board',
 *     summary: 'one paragraph: what this room is for and the big change',
 *     superseded: 'Endless Dungeon (merge map)',     // optional: the room was folded elsewhere; the gallery lists it as reference only
 *     states: [['fresh', 'Fresh company'], ['3h', '3 h'], ['20h', '20 h'], ['empty', 'Empty'], ['busy', 'Busy']],
 *     data: { fresh: {...}, '3h': {...} },            // real numbers from tests/fixtures/saves
 *     render(state, d, K) { return '<html of the whole screen>'; },   // or <template data-state="…"> in the page
 *     after(state, screen, K) {},                     // optional: wire custom behaviour after each render
 *     act: { name(el, K, state) {} },                 // optional: [data-act="name"] handlers
 *     before: { fresh: 'town-fresh.webp' },           // bare names resolve to kit/before/; or a relative path
 *     notes: { confusing: [], changed: [], taps: [['Hire', 4, 2]], perf: { before: {dom, longTaskMs, imageKB}, after: {...} },
 *              tommy: [{ rule: 'current rule', proposal: '…', why: '…' }], links: [['Tavern', '../tavern/index.html']] },
 *     checklist: { C2: true, C3: true, … }            // the manual items of LANGUAGE §10 you have verified
 *   };
 * In-screen attributes: data-open="id" (sheet/popover/popup/takeover by id) · data-close · data-goto-state="20h" ·
 *   data-goto-room="../../lane2/tavern/index.html#3h" · data-toast="Hired · Nork" · data-act="name" · data-hit="44"
 *   (exempts a control whose visual is under 44 px but whose hit area is enlarged) · data-cur="gold" on any currency
 *   display (the currency counter reads these).
 */
(function () {
  'use strict';
  const root = document.documentElement;
  const KIT = (document.currentScript && document.currentScript.src || '').replace(/kit\.js(\?.*)?$/, '');
  const ART = KIT + 'art/';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ------------------------------------------------------------------ numbers (LANGUAGE §3) */
  function fmt(n) {
    if (n == null || Number.isNaN(n)) return '—';
    const neg = n < 0; let a = Math.abs(n); let s;
    if (a < 10000) s = Math.round(a).toLocaleString('en-US');
    else if (a >= 1e36) { const e = Math.floor(Math.log10(a) / 3) * 3; const k = (e - 36) / 3; const v = a / 10 ** e; const L = 'abcdefghijklmnopqrstuvwxyz'; s = (v >= 100 ? Math.round(v).toString() : (v >= 10 ? v.toFixed(1) : v.toFixed(2)).replace(/\.0+$|(\.\d*?)0+$/, '$1')) + (k < 676 ? L[Math.floor(k / 26)] + L[k % 26] : 'e' + e); }
    else {
      const units = [['Dc', 1e33], ['No', 1e30], ['Oc', 1e27], ['Sp', 1e24], ['Sx', 1e21], ['Qi', 1e18], ['Qa', 1e15], ['T', 1e12], ['B', 1e9], ['M', 1e6], ['K', 1e3]];
      const [u, d] = units.find(([, v]) => a >= v); const v = a / d;
      s = (v >= 100 ? Math.round(v).toString() : (v >= 10 ? v.toFixed(1) : v.toFixed(2)).replace(/\.0+$|(\.\d*?)0+$/, '$1')) + u;
      if (v >= 999.5) s = fmt(a + 0.5 * d).replace(/^\D*/, '');
    }
    return (neg ? '−' : '') + s;
  }
  /** fmt with the suffix drawn heavier (N10): 4.2<b class="k-sfx">M</b> */
  const num = (n) => esc(fmt(n)).replace(/([A-Za-z]+)$/, '<b class="k-sfx">$1</b>');
  const delta = (n, unit = '') => (n >= 0 ? '+' : '−') + fmt(Math.abs(n)) + (unit ? ' ' + unit : '');
  const rate = (n, per = 'h') => fmt(n) + '/' + per;
  const frac = (a, b, prose = true) => (prose ? `${fmt(a)} of ${fmt(b)}` : `${fmt(a)}/${fmt(b)}`);

  /* ------------------------------------------------------------------ art */
  const CUR = { gold: 'ui/ui-gold.webp', souls: 'ui/ui-souls.webp', gems: 'ui/stat-gems.webp', partners: 'ui/cert-dividend.webp', redtape: 'ui/emblem-red_tape.webp', bones: 'ui/stat-bones.webp' /* retired: bones fold into gold */ };
  const icon = (path, alt = '', cls = 'ds-art', size) => `<img class="${cls}" src="${ART}${path}" alt="${esc(alt)}"${size ? ` width="${size}" height="${size}"` : ''} loading="lazy" decoding="async">`;
  const art = (path) => ART + path;
  /** A character from a two-pose 512x256 sheet, first pose (kit art path or, with game=true, a src/v04/art path). */
  const sprite = (path, alt = '', { game: g = false, pose2 = false } = {}) => `<img class="ds-art k-sprite${pose2 ? ' is-pose2' : ''}" src="${g ? ART + '../../../../../src/v04/art/' + path : ART + path}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
  /** Any game image by its path under src/v04/art (e.g. 'v05/monsters/goblin_grunt_a_03.webp'): no copy needed. */
  const game = (path) => ART + '../../../../../src/v04/art/' + path;
  const gameIcon = (path, alt = '', cls = 'ds-art') => `<img class="${cls}" src="${game(path)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
  const amt = (cur, n, opts = {}) => `<span class="k-amt" data-cur="${cur}">${icon(CUR[cur] || CUR.gold, cur)}<span class="k-n">${opts.delta ? (n >= 0 ? '+' : '−') + num(Math.abs(n)) : num(n)}</span>${opts.label ? `<small>${esc(opts.label)}</small>` : ''}</span>`;

  /* ------------------------------------------------------------------ the shared chrome (LANGUAGE §5) */
  const svg = {
    menu: '<svg class="ds-i" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    back: '<svg class="ds-i" viewBox="0 0 24 24" style="width:16px;height:16px"><path d="M15 5l-7 7 7 7"/></svg>',
    close: '<svg class="ds-i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    down: '<svg class="ds-i" viewBox="0 0 24 24" style="width:14px;height:14px"><path d="M6 9l6 6 6-6"/></svg>',
    next: '<svg class="ds-i" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    check: '<svg class="ds-i ds-check" viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>',
  };
  /** HUD: rank ring, gold + at most one more currency (C5), menu. */
  function hud({ rank = 1, ring = 0.3, gold = 0, second = ['souls', 0] } = {}) {
    const stub = (cur, n) => `<button type="button" class="ds-coin ds-press" data-cur="${cur}" data-open="k-wallet" aria-label="${cur} ${fmt(n)}. Open the wallet"><span class="ds-coin-stub">${icon(CUR[cur], '')}<span class="ds-coin-n">${num(n)}</span></span></button>`;
    return `<header class="ds-hud"><button type="button" class="ds-rank ds-press" aria-label="Rank ${rank}. Open Company HQ" data-goto-room="${KIT}../lane4/hq/index.html"><span class="ds-ring" style="--v:${ring}">${icon('ui/stat-promotion.webp', '')}</span><span class="ds-rank-n">${rank}</span></button>` +
      `<div class="ds-wallet">${stub('gold', gold)}${second ? stub(second[0], second[1]) : ''}</div>` +
      `<button type="button" class="ds-menu ds-press" aria-label="Menu" data-goto-room="${KIT}../lane5/menu/index.html"><span>${svg.menu}</span></button></header>`;
  }
  /** Bottom bar: Town · Dungeons · Defend · Crew · HQ. active = tab id; badges = { town: 'dot'|n }; defend = { label, sub, compact, state } */
  const TABS = [['town', 'Town', 'town/tavern-base.webp', 'lane1/town'], ['dungeons', 'Dungeons', 'ui/ui-dungeons.webp', 'lane1/dungeons'], ['defend'], ['crew', 'Crew', 'ui/ui-crew.webp', 'lane2/crew'], ['hq', 'HQ', 'ui/ui-company.webp', 'lane4/hq']];
  function bar(active = 'town', { badges = {}, defend = {}, hide = [] } = {}) {
    /* hide: tab ids not unlocked yet (the D1 intro reveals tabs one by one); their slot stays empty so nothing jumps */
    return `<nav class="ds-bar5" aria-label="Main">` + TABS.map(([id, label, img, href]) => {
      if (hide.includes(id)) return '<span aria-hidden="true"></span>';
      if (id === 'defend') {
        const compact = defend.compact ? ' ds-defend--compact' : '';
        return `<button type="button" class="ds-defend ds-press${compact}" ${defend.state ? `data-state="${defend.state}"` : ''} data-goto-room="${KIT}../lane1/raid/index.html">${icon('ui/ui-roll.webp', '')}<b>${esc(defend.label || 'Defend')}</b>${defend.sub ? `<small>${esc(defend.sub)}</small>` : ''}</button>`;
      }
      const b = badges[id]; const badge = b === 'dot' ? '<i class="ds-badge ds-badge--dot"></i>' : b ? `<i class="ds-badge ds-badge--count">${b}</i>` : '';
      return `<button type="button" class="ds-tab ds-press" ${id === active ? 'aria-current="page"' : ''} data-goto-room="${KIT}../${href}/index.html">${icon(img, '')}<span>${label}</span>${badge}</button>`;
    }).join('') + '</nav>';
  }
  /** Title bar for drill-ins: back names its destination; ? on the right. */
  const titlebar = (back, title, { help = true, backHref } = {}) =>
    `<div class="ds-titlebar"><button type="button" class="ds-back ds-press" data-hit="44" ${backHref ? `data-goto-room="${backHref}"` : 'data-act="back"'}>${svg.back}${esc(back)}</button><h1 class="ds-h1">${esc(title)}</h1>${help ? `<button type="button" class="ds-info ds-press" aria-label="How ${esc(title)} works" data-open="k-help"><span>?</span></button>` : '<span></span>'}</div>`;
  /** Room head for hubs and lists: title, one-line why (C4), ?. */
  const head = (title, sub, { help = true } = {}) =>
    `<div class="k-head"><div><h1>${esc(title)}</h1><p>${esc(sub)}</p></div>${help ? `<button type="button" class="ds-info ds-press" aria-label="How ${esc(title)} works" data-open="k-help"><span>?</span></button>` : ''}</div>`;
  /** Next card (C2): { verb, obj, meta, img, go, done, attrs } */
  function next({ kicker = 'Next', title, meta = '', img = 'ui/emblem-goal_today.webp', go = 'Go', done = false, attrs = '' }) {
    return `<button type="button" class="k-next ds-press${done ? ' is-done' : ''}" ${attrs}>${icon(img, '')}<span><span class="k-next-k">${esc(done ? 'All caught up' : kicker)}</span><span class="k-next-t">${esc(title)}</span>${meta ? `<span class="k-next-m">${esc(meta)}</span>` : ''}</span>${done ? '' : `<span class="ds-btn ds-btn--secondary k-next-go">${esc(go)}</span>`}</button>`;
  }
  /** A bottom sheet. body is HTML. */
  const sheet = (id, title, body, { why = '', tall = false, half = false } = {}) =>
    `<section class="ds-sheet${tall ? ' ds-sheet--tall' : ''}${half ? ' ds-sheet--half' : ''}" id="${id}" role="dialog" aria-modal="true" aria-labelledby="${id}-t" hidden><div class="ds-handle" data-close aria-hidden="true"></div>` +
    `<div class="ds-ov-head"><h2 class="ds-h1" id="${id}-t" tabindex="-1">${esc(title)}</h2><button type="button" class="ds-close ds-press" data-close aria-label="Close">${svg.close}</button></div>` +
    `<div class="ds-ov-body">${why ? `<p class="k-why">${esc(why)}</p>` : ''}${body}</div></section>`;
  /** The standard "?" sheet and wallet sheet every room gets (override by giving your own #k-help). */
  const helpSheet = (title, lines, handbook = 'the Handbook') => sheet('k-help', title, `<div class="k-list" style="margin-top:8px">${lines.map((l) => `<p class="k-why">${esc(l)}</p>`).join('')}</div><p style="margin-top:12px"><button type="button" class="ds-btn ds-btn--ghost ds-press" data-goto-room="${KIT}../lane5/handbook/index.html">Open ${esc(handbook)}</button></p>`, { half: true });

  /* ------------------------------------------------------------------ the ladder (LANGUAGE §3b) */
  const lockSvg = '<svg class="ds-i" viewBox="0 0 24 24" style="width:14px;height:14px"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  /** L1: "Rare unlocks at Dungeon 5" / "Level cap 30 · rises at Dungeon 3" */
  const lock = (what, dungeon) => `<span class="k-lockchip">${lockSvg}<span>${esc(what)}${dungeon ? `${/\b(at|after)$/i.test(what.trim()) ? ' ' : ' · '}<b>Dungeon ${esc(dungeon)}</b>` : ''}</span></span>`;
  /** L2: the line under an upgrade button when a level costs > ~1 h of income */
  const softwall = (hours, dungeon, mult) => `<p class="k-softwall">Each level now takes ~${esc(hours)} · <b>Dungeon ${esc(dungeon)} pays ×${esc(fmt(mult))}</b></p>`;
  /** L3: the Ready prompt, a Next card that outranks every other */
  const ready = (n, meta = '', attrs = '') => next({ kicker: 'Ready', title: `Ready for Dungeon ${n}`, meta, img: 'ui/ui-dungeons.webp', go: 'Go', attrs: `data-goto-room="${KIT}../lane1/dungeons/index.html" ${attrs}` }).replace('k-next ', 'k-next k-ready ');
  /** L5: visible prestige. ready=true when selling is worth it (economy designer's threshold). */
  const prestige = ({ partners = 0, pct = 0, gain = 0, gainPct = 0, ready: r = false, attrs = '' } = {}) =>
    `<button type="button" class="k-prestige ds-press${r ? ' is-ready' : ''}" ${attrs}>${icon('ui/cert-dividend.webp', '')}<span><span class="k-prestige-t">${num(partners)} Silent Partners · +${num(pct)}% income</span>` +
    `<span class="k-prestige-m">Sell now: <b>+${num(gain)} partners</b>${gainPct ? ` · +${num(gainPct)}% more` : ''}${r ? ' · worth it now' : ''}</span></span></button>`;
  /** L6: per-dungeon income ladder. rows = [[label, perHour, {next:true}]] — bars on a log scale */
  function ladder(rows, unit = '/h') {
    const max = Math.max(...rows.map((r) => Math.log10(Math.max(10, r[1]))));
    return `<div class="k-ladder">${rows.map(([label, v, o = {}]) => `<div class="k-ladder-row${o.next ? ' is-next' : ''}"><span class="k-ladder-l">${esc(label)}</span><span class="k-ladder-bar"><i style="--v:${(Math.log10(Math.max(10, v)) / max).toFixed(3)}"></i></span><span class="k-ladder-v">${o.next ? '~' : ''}${num(v)}${esc(unit)}</span></div>`).join('')}</div>`;
  }
  /** a one-line coach mark (onboarding/guide hints): anchored under/over an element by the room */
  const coach = (text, { arrow = 'down', attrs = '' } = {}) => `<div class="k-coach k-coach--${arrow}" role="note" ${attrs}><p>${esc(text)}</p></div>`;

  /* ------------------------------------------------------------------ v2 skin pieces (Tommy's mock-ups, kit.css §25) */
  const RAR = { common: ['C', 'var(--r-common)'], uncommon: ['U', 'var(--r-uncommon)'], rare: ['R', 'var(--r-rare)'], epic: ['E', 'var(--r-epic)'], legendary: ['L', 'var(--r-legendary)'], mythic: ['M', 'var(--r-mythic)'], absurd: ['A', 'var(--v9-plum)'] };
  /** paper tabs with a red underline: tabs([['inv','Inventory'],['forge','Forge']], 'inv', 'data-goto-state') */
  const tabs = (items, active, attr = 'data-tab') => `<div class="k-tabs" role="tablist">${items.map(([id, label, extra = '']) => `<button type="button" role="tab" class="ds-press" aria-selected="${id === active}" ${attr}="${esc(id)}" ${extra}>${esc(label)}</button>`).join('')}</div>`;
  /** gold-framed item tile: { img (kit or game path), game, lv, rarity, wearer (sprite path), selected, attrs, name } */
  function itemTile({ img, game: g = false, lv, rarity = 'common', wearer, wearerGame = false, selected = false, attrs = '', name = '' }) {
    const [letter, rc] = RAR[rarity] || RAR.common;
    const src = g ? ART + '../../../../../src/v04/art/' + img : ART + img;
    const w = wearer ? `<span class="k-wearer"><img src="${wearerGame ? ART + '../../../../../src/v04/art/' + wearer : ART + wearer}" alt="" loading="lazy"></span>` : '';
    return `<button type="button" class="k-tile k-tile--item ds-press" style="--rc:${rc}" aria-pressed="${selected}" aria-label="${esc(name || rarity)} level ${esc(lv)}${wearer ? ', worn' : ''}" ${attrs}><img class="ds-art" src="${src}" alt="" loading="lazy">${w}<span class="k-tile-foot"><span class="k-tile-lv">Lv ${esc(lv)}</span><i class="k-gem" aria-hidden="true"></i><span class="k-rar">${letter}</span></span></button>`;
  }
  /** portrait card: { img (sprite path), game, tag, name, meta, power, foot, tint, idle, attrs } */
  function pcard({ img, game: g = false, sprite = true, tag = '', name, meta = '', power, foot = '', tint, idle = false, selected, attrs = '' }) {
    const src = g ? ART + '../../../../../src/v04/art/' + img : ART + img;
    return `<button type="button" class="k-pcard ds-press${idle ? ' is-idle' : ''}" ${selected != null ? `aria-pressed="${selected}"` : ''} ${attrs}><span class="k-pcard-art" ${tint ? `style="--tint:${tint}"` : ''}>${sprite ? `<span class="k-pcard-pic" style="background-image:url('${src}')"></span>` : `<img class="ds-art" src="${src}" alt="" loading="lazy">`}${tag ? `<span class="k-pcard-tag">${esc(tag)}</span>` : ''}</span>` +
      `<span class="k-pcard-name">${esc(name)}</span>${meta ? `<span class="k-pcard-meta">${esc(meta)}</span>` : ''}${power != null ? `<span class="k-pcard-pow">${num(power)} Power</span>` : ''}${foot ? `<span class="k-pcard-foot">${esc(foot)}</span>` : ''}</button>`;
  }
  /** riveted detail panel: { img, game, rarity, name, meta (html ok), stats: [[label, before, after]], affix, primary (html) } */
  function detail({ img, game: g = false, sprite = false, rarity, name, meta = '', stats = [], affix = '', primary = '' }) {
    const rc = rarity && RAR[rarity] ? RAR[rarity][1] : 'var(--gold-frame)';
    const src = g ? ART + '../../../../../src/v04/art/' + img : ART + img;
    return `<section class="k-detail" style="--rc:${rc}"><div class="k-detail-head"><span class="k-detail-art"><img class="ds-art${sprite ? ' k-sprite' : ''}" src="${src}" alt=""></span><div><h2>${esc(name)}</h2><div class="k-detail-meta">${meta}</div></div></div>` +
      (stats.length ? `<div>${stats.map(([l, b, a]) => `<div class="k-statrow"><span>${esc(l)}</span><span>${esc(b)}</span><span aria-hidden="true">→</span><span class="k-up">${esc(a)}</span></div>`).join('')}</div>` : '') +
      (affix ? `<div class="k-affix">${affix}</div>` : '') + (primary ? `<div style="display:flex;justify-content:flex-end">${primary}</div>` : '') + '</section>';
  }
  /** footer bar: a count and the room's one primary */
  const footbar = (countHtml, primaryHtml) => `<div class="k-footbar"><span class="k-footcount">${countHtml}</span>${primaryHtml}</div>`;

  const K = { tabs, itemTile, pcard, detail, footbar, RAR, fmt, num, delta, lock, softwall, ready, prestige, ladder, coach, rate, frac, amt, icon, sprite, art, game, gameIcon, esc, svg, hud, bar, titlebar, head, next, sheet, helpSheet, ART, KIT, CUR, toast, open, close, go: (s) => setState(s) };
  window.K = K;

  /* ------------------------------------------------------------------ page scaffold */
  const stack = [];
  const R = window.ROOM || {};
  R.states = R.states || [['fresh', 'Fresh'], ['3h', '3 h'], ['20h', '20 h']];
  const BUDGET = {
    hub: { dom: 500, img: 400, words: 60 }, list: { dom: 600, img: 350, words: 80 }, detail: { dom: 400, img: 250, words: 70 },
    sheet: { dom: 650, img: 120, words: 50 }, ceremony: { dom: 300, img: 300, words: 30 }, board: { dom: 700, img: 500, words: 40 },
  }[R.type] || { dom: 500, img: 400, words: 60 };
  let state = (location.hash.slice(1) && R.states.some(([k]) => k === location.hash.slice(1))) ? location.hash.slice(1) : R.states[0][0];
  let screen, beforeEl, checksEl;

  function build() {
    document.body.classList.add('k-proto');
    const tpl = {}; $$('template[data-state]').forEach((t) => { tpl[t.dataset.state] = t.innerHTML; });
    R._tpl = tpl;
    const stage = document.createElement('main'); stage.className = 'kp-stage';
    stage.innerHTML = `<div class="kp-col"><div class="kp-states" role="group" aria-label="Room state">${R.states.map(([k, l]) => `<button type="button" data-s="${k}" aria-pressed="false" ${R.render || tpl[k] ? '' : 'disabled'}>${esc(l)}</button>`).join('')}</div>` +
      `<div class="kp-phone"><div class="kp-screen ds-root" data-screen></div><div class="kp-before" aria-hidden="true"></div></div>` +
      `<div class="kp-row"><div class="kp-opts" role="group" aria-label="View"><button type="button" data-v="after" aria-pressed="true">After (v2)</button><button type="button" data-v="before" aria-pressed="false">Before (live)</button></div>` +
      `<div class="kp-opts" role="group" aria-label="Motion"><button type="button" data-m="full" aria-pressed="true">Motion</button><button type="button" data-m="reduced" aria-pressed="false">Reduced</button></div></div></div>` +
      `<aside class="kp-panel"></aside>`;
    document.body.prepend(stage);
    screen = $('[data-screen]', stage); beforeEl = $('.kp-before', stage);
    const panel = $('.kp-panel', stage);
    const n = R.notes || {};
    const list = (arr) => (arr && arr.length ? `<ul>${arr.map((x) => `<li>${x}</li>`).join('')}</ul>` : '<p>—</p>');
    const perf = n.perf || {}; const pb = perf.before || {}; const pa = perf.after || {};
    panel.innerHTML =
      `<section class="kp-card"><p class="kp-meta">Redesign v2 · Lane ${esc(R.lane ?? '?')} · ${esc(R.type || 'room')}</p><h1>${esc(R.title || 'Room')}</h1>${R.superseded ? `<p class="kp-tommy"><b>Superseded</b> by the merge map: folds into ${esc(R.superseded)}. Kept as reference.</p>` : ''}<p>${R.summary || ''}</p>` +
      `<p><a href="${KIT}../index.html">Gallery</a> · <a href="${KIT}../LANGUAGE.md">LANGUAGE.md</a>${(n.links || []).map(([t, h]) => ` · <a href="${h}">${esc(t)}</a>`).join('')}</p></section>` +
      `<section class="kp-card"><h2>Live checks (this state)</h2><table class="kp-table" id="kp-checks"></table><p><button type="button" class="kp-btn" id="kp-hl" style="background:#e7d8bd;color:#23304b">Outline small targets</button></p></section>` +
      `<section class="kp-card"><h2>What was confusing</h2>${list(n.confusing)}<h3>What changed and why</h3>${list(n.changed)}` +
      (n.tommy && n.tommy.length ? `<h3>Needs Tommy's decision</h3>${n.tommy.map((t) => `<div class="kp-tommy"><b>[Tommy]</b> Today: ${t.rule}<br>Proposal: ${t.proposal}<br>Why: ${t.why}</div>`).join('')}` : '') + '</section>' +
      `<section class="kp-card"><h2>Taps (from Home)</h2><table class="kp-table"><tr><th>Verb</th><th>Before</th><th>After</th></tr>${(n.taps || []).map(([v, b, a]) => `<tr><td>${esc(v)}</td><td class="n">${b}</td><td class="n">${a}</td></tr>`).join('')}</table>` +
      `<h3>Performance</h3><table class="kp-table"><tr><th></th><th>DOM</th><th>Long task</th><th>Images</th></tr><tr><td>Before (live)</td><td class="n">${pb.dom ?? '—'}</td><td class="n">${pb.longTaskMs != null ? pb.longTaskMs + ' ms' : '—'}</td><td class="n">${pb.imageKB != null ? pb.imageKB + ' KB' : '—'}</td></tr>` +
      `<tr><td>After (budget)</td><td class="n">${pa.dom ?? '—'} (${BUDGET.dom})</td><td class="n">${pa.longTaskMs != null ? pa.longTaskMs + ' ms' : '—'} (50)</td><td class="n">${pa.imageKB != null ? pa.imageKB + ' KB' : '—'} (${BUDGET.img})</td></tr></table>${perf.note ? `<p>${perf.note}</p>` : ''}</section>` +
      `<section class="kp-card"><h2>Checklist (LANGUAGE §10)</h2>${checklist()}</section>`;
    checksEl = $('#kp-checks', panel);
    stage.addEventListener('click', (e) => {
      const s = e.target.closest('.kp-states button'); if (s) { setState(s.dataset.s); return; }
      const v = e.target.closest('[data-v]'); if (v) { setBefore(v.dataset.v === 'before'); return; }
      const m = e.target.closest('[data-m]'); if (m) { root.dataset.motion = m.dataset.m; $$('[data-m]').forEach((x) => x.setAttribute('aria-pressed', String(x === m))); return; }
      if (e.target.id === 'kp-hl') { const on = !screen.classList.contains('kp-hl-on'); screen.classList.toggle('kp-hl-on', on); measure(); }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { if (!closeTop()) { /* nothing open */ } }
      if (e.key === 'b' && !e.target.closest('input,textarea')) setBefore(!beforeEl.classList.contains('on'));
    });
    wireScreen();
    setState(state);
  }
  function checklist() {
    const items = [['C2', 'Next step visible'], ['C3', 'Numbers labelled'], ['C4', 'One-line why under the title'], ['C6', 'Glossary words only'], ['C8', 'Disabled says why'], ['C10', 'Results order (if any)'],
      ['C11', 'No hidden to-do'], ['C12', '≤ 3 facts per tile'], ['C13', 'No dead ends'], ['C14', 'Bulk where repeated'], ['C15', 'Deltas shown'], ['MO5', 'Reduced motion shown'], ['A11-3', 'Contrast checked'], ['A11-7', 'Focus into sheets'], ['STATES', 'fresh / 3 h / 20 h with real numbers'], ['BEFORE', 'Before screenshots']];
    const c = R.checklist || {};
    return items.map(([k, l]) => `<div class="kp-check"><span class="${c[k] ? 'kp-pass' : 'kp-warn'}">${c[k] ? '✓' : '·'}</span><span><b>${k}</b> ${l}</span></div>`).join('');
  }

  /* ------------------------------------------------------------------ states and before/after */
  function setState(s) {
    stack.length = 0; // a new render drops every open overlay (lane 3: stale sheet scoped the checks)
    state = s; history.replaceState(null, '', '#' + s);
    $$('.kp-states button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.s === s)));
    const d = (R.data || {})[s] || {};
    let html = R.render ? R.render(s, d, K) : (R._tpl[s] || '<p style="color:#fff;padding:20px">No such state</p>');
    screen.innerHTML = html;
    if (!$('#k-help', screen)) screen.insertAdjacentHTML('beforeend', helpSheet(R.title || 'This room', [R.why || 'What this room is for, in one sentence.']));
    if (!$('#k-wallet', screen)) screen.insertAdjacentHTML('beforeend', sheet('k-wallet', 'Wallet', '<p class="k-why">Lane 3 owns the wallet sheet: every currency, what it is for and where to get it.</p><p style="margin-top:8px"><button type="button" class="ds-btn ds-btn--secondary ds-press" data-goto-room="' + KIT + '../lane3/wallet/index.html">Open the wallet prototype</button></p>', { half: true }));
    if (!$('.ds-scrim', screen)) screen.insertAdjacentHTML('beforeend', '<div class="ds-scrim" hidden></div><div class="ds-toast" role="status"><p></p></div><div class="ds-fx" aria-hidden="true"></div>');
    const bsrc = (R.before || {})[s];
    beforeEl.style.backgroundImage = bsrc ? `url("${bsrc.includes('/') ? bsrc : KIT + 'before/' + bsrc}")` : 'none';
    beforeEl.innerHTML = bsrc ? '<span>LIVE v0.30.0</span>' : '<span>LIVE v0.30.0</span><p>No live screen for this state.</p>';
    try { R.after && R.after(s, screen, K); } catch (e) { console.error(e); }
    setTimeout(measure, 350);
  }
  function setBefore(on) { beforeEl.classList.toggle('on', on); $$('[data-v]').forEach((x) => x.setAttribute('aria-pressed', String((x.dataset.v === 'before') === on))); }

  /* ------------------------------------------------------------------ overlays, press, navigation inside the phone */
  function open(id) {
    const el = $('#' + CSS.escape(id), screen); if (!el) return;
    const scrim = $('.ds-scrim', screen);
    el.hidden = false; scrim.hidden = false;
    requestAnimationFrame(() => { el.classList.add('is-open'); if (!el.classList.contains('ds-popover')) scrim.classList.add('is-open'); });
    stack.push({ el, from: document.activeElement });
    const t = $('[tabindex="-1"]', el) || el; setTimeout(() => t.focus && t.focus({ preventScroll: true }), 50);
    setTimeout(measure, 400);
  }
  function close(el) {
    const i = stack.findIndex((x) => x.el === el); if (i < 0) return;
    const [{ from }] = stack.splice(i, 1);
    el.classList.remove('is-open');
    const scrim = $('.ds-scrim', screen);
    if (!stack.length) scrim.classList.remove('is-open');
    setTimeout(() => { if (!el.classList.contains('is-open')) el.hidden = true; if (!stack.length) scrim.hidden = true; measure(); }, 320);
    from && from.focus && from.focus({ preventScroll: true });
  }
  function closeTop() { const top = stack[stack.length - 1]; if (top && !top.el.dataset.modal) { close(top.el); return true; } return false; }
  let toastT;
  function toast(text) {
    const t = $('.ds-toast', screen); if (!t) return; $('p', t).textContent = text; t.classList.add('is-open');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-open'), 1800);
  }
  function wireScreen() {
    screen.addEventListener('pointerdown', (e) => { const p = e.target.closest('.ds-press'); if (p) p.classList.add('is-pressed'); });
    const up = () => $$('.is-pressed', screen).forEach((x) => x.classList.remove('is-pressed'));
    screen.addEventListener('pointerup', up); screen.addEventListener('pointercancel', up); screen.addEventListener('pointerleave', up);
    screen.addEventListener('click', (e) => {
      const t = e.target;
      const o = t.closest('[data-open]'); if (o) { e.preventDefault(); open(o.dataset.open); return; }
      const c = t.closest('[data-close]'); if (c) { const ov = c.closest('.ds-sheet,.ds-popover,.ds-popup,.ds-takeover'); if (ov) close(ov); return; }
      if (t.classList.contains('ds-scrim')) { closeTop(); return; }
      const gs = t.closest('[data-goto-state]'); if (gs) { setState(gs.dataset.gotoState); return; }
      const gr = t.closest('[data-goto-room]'); if (gr) { location.href = gr.dataset.gotoRoom; return; }
      const a = t.closest('[data-act]');
      if (a) { const fn = (R.act || {})[a.dataset.act]; if (fn) fn(a, K, state); else if (a.dataset.act === 'back') toast('Back goes to the parent room'); }
      const ts = t.closest('[data-toast]'); if (ts) toast(ts.dataset.toast);
    });
  }

  /* ------------------------------------------------------------------ live checks */
  const TOMATO = ['rgb(204, 58, 23)', 'rgb(179, 32, 13)']; // tomato (v1) and wax (the v2 deep red)
  function visible(el) {
    if (el.closest('[hidden]')) return false;
    const r = el.getBoundingClientRect(); const s = screen.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom <= s.top || r.top >= s.bottom || r.right <= s.left || r.left >= s.right) return false;
    const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.opacity !== '0';
  }
  function measure() {
    if (!screen) return;
    const all = $$('*', screen);
    const dom = all.length + 12; // + the html/body/head shell a real page carries
    const vis = all.filter(visible);
    const topLayer = stack.length ? stack[stack.length - 1].el : null;
    const inScope = (el) => !topLayer || topLayer.contains(el) || el.closest('.ds-hud');
    const tomato = vis.filter((el) => inScope(el) && (el.matches('button,a,[role=button]')) && TOMATO.includes(getComputedStyle(el).backgroundColor)).length;
    const curs = new Set(vis.filter((el) => el.dataset.cur).map((el) => el.dataset.cur));
    const ctrls = vis.filter((el) => el.matches('button,a,[role=button],input,select,[data-open],[data-act]') && !el.closest('[data-hit="44"]') && !el.matches('[data-hit="44"]'));
    const small = ctrls.filter((el) => { const r = el.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5; });
    $$('.kp-hit', screen).forEach((x) => x.classList.remove('kp-hit'));
    if (screen.classList.contains('kp-hl-on')) small.forEach((x) => x.classList.add('kp-hit'));
    let minFont = 99, minEl = null;
    vis.forEach((el) => { if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) { const f = parseFloat(getComputedStyle(el).fontSize); if (f < minFont) { minFont = f; minEl = el; } } });
    const notices = vis.filter((el) => el.matches('.k-notice,.ds-banner') && inScope(el)).length;
    const longBlocks = vis.filter((el) => el.matches('p,li,.k-why,small') && inScope(el) && !el.closest('.ds-sheet:not(.is-open)')).filter((el) => {
      const cs = getComputedStyle(el); const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.35; return el.getBoundingClientRect().height > lh * 2.6;
    }).length;
    const hudEl = $('.ds-hud', screen); const hudH = hudEl ? Math.round(hudEl.getBoundingClientRect().height) : 0; const stubs = hudEl ? $$('.ds-coin', hudEl).length : 0;
    const words = (vis.filter((el) => inScope(el) && !el.closest('.k-tile,.k-pcard')).map((el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ')).join(' ').match(/\S+/g) || []).length;
    const sizes = window.K_ART_SIZES || {};
    const imgs = new Set(vis.filter((el) => el.tagName === 'IMG').map((el) => el.getAttribute('src')));
    let imgKB = 0, unknown = 0;
    imgs.forEach((src) => { const k = src.replace(ART, ''); if (sizes[k] != null) imgKB += sizes[k]; else unknown++; });
    imgKB = Math.round(imgKB / 1024);
    const row = (label, val, ok, note = '') => `<tr><td>${label}</td><td class="n">${val}</td><td class="${ok === true ? 'kp-pass' : ok === false ? 'kp-fail' : 'kp-warn'}">${ok === true ? 'pass' : ok === false ? 'fail' : 'check'}</td></tr>${note ? `<tr><td colspan="3" style="color:#4e586f;font-size:.75rem">${note}</td></tr>` : ''}`;
    const needsTomato = !['ceremony'].includes(R.type);
    checksEl.innerHTML = '<tr><th>Rule</th><th>Value</th><th></th></tr>' +
      row('C1 tomato actions', tomato, tomato === 1 || (tomato === 0 && !needsTomato) ? true : tomato === 0 ? null : false, tomato > 1 ? 'More than one tomato button in view (Defend counts unless compact).' : '') +
      row('C5 currencies in view', curs.size + (curs.size ? ' (' + [...curs].join(', ') + ')' : ''), curs.size <= 3) +
      row('HUD height · stubs', hudEl ? `${hudH} px · ${stubs}` : 'none', hudEl ? hudH <= 56 && stubs <= 2 : ['ceremony', 'board'].includes(R.type) ? true : null) +
      row('C9 notices', notices, notices <= 1) +
      row('C7 blocks over 2 lines', longBlocks, longBlocks === 0 ? true : null) +
      row('A11-1 targets under 44', small.length, small.length === 0, small.length ? small.slice(0, 3).map((x) => esc((x.getAttribute('aria-label') || x.textContent || x.className).trim().slice(0, 28))).join(' · ') : '') +
      row('A11-2 smallest text', minFont === 99 ? '—' : minFont.toFixed(1) + ' px', minFont >= 12, minFont < 12 && minEl ? esc((minEl.textContent || '').trim().slice(0, 40)) : '') +
      row(`Words in view, tiles excluded (≤ ${BUDGET.words})`, words, words <= BUDGET.words ? true : null) +
      row(`DOM nodes (≤ ${BUDGET.dom})`, dom, dom <= BUDGET.dom) +
      row(`Images in view (≤ ${BUDGET.img} KB)`, imgKB + ' KB' + (unknown ? ` + ${unknown} unmeasured` : ''), imgKB <= BUDGET.img);
  }

  /* ------------------------------------------------------------------ boot: load the art size table, then build */
  function boot() {
    if (window.K_ART_SIZES) return build();
    const s = document.createElement('script'); s.src = KIT + 'art/sizes.js'; s.onload = build; s.onerror = build; document.head.appendChild(s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
