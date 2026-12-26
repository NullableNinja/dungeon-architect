/*
 * Endless Dungeon prototype · shared model (doc 71). Loaded after ../data.js (window.ED_DATA, generated from the golden
 * saves by data/extract.ts) and before ../../kit/kit.js. Everything here is the proposal's rules in miniature:
 * the 50-board catalogue, layout unlocks, the Overtime pay placeholders (doc 71 §2.3), the crew-lock rule and the
 * floor-plan drawer. Numbers marked "model" are placeholders on the doc 70 curve, not shipped rules.
 */
(function () {
  'use strict';
  const D = window.ED_DATA;
  // LANGUAGE §4 (Tommy): the board is the live diorama, unchanged. live/*.webp are captures of the live Board Stage
  // (tools/capture-boards.cjs on the golden saves): whole-* = the Whole board view, board-* = following the party.
  const HERE = (document.currentScript && document.currentScript.src || '').replace(/shared\.js(\?.*)?$/, '');
  const LIVE = { whole: { '8h': 'whole-8h', '20h': 'whole-20h', 'v022-40h': 'whole-v022-40h' }, follow: { '8h': 'whole-8h', '20h': 'board-20h', 'v022-40h': 'board-v022-40h' } };
  const liveBoard = (saveKey, view = 'whole') => `${HERE}live/${(LIVE[view][saveKey] || LIVE[view]['20h'])}.webp`;
  /** The live diorama boards captured, with the dungeon they show (for opponents and previews). */
  const LIVE_BOARDS = [{ save: '8h', kit: 'tower', shape: 'run', name: 'Arcane Tower · Long run' }, { save: 'v022-40h', kit: 'crypt', shape: 'twin', name: 'Crypt Annex III · Twin loops' }, { save: '20h', kit: 'basement', shape: 'run', name: 'Basement III · Long run' }];
  const THEME = Object.fromEntries(D.themes.map((t) => [t.id, t]));
  const KIT_NAME = { ...Object.fromEntries(D.themes.map((t) => [t.id, t.name])), postal: 'Postal Service', kitchen: 'The Kitchen' };
  const SHAPE_NAME = Object.fromEntries(D.shapes.map((s) => [s.id, s.name]));
  const SIZES = [24, 28, 32, 36, 40];

  /* ---------- the 50 boards (doc 71 §3.1) ---------- */
  const BOARDS = [];
  // Basement: the original office ring and the (never used) loop open with the Endless Dungeon; then its 2nd and 3rd visits.
  [['ring', 0], ['loop', 0], ['switchbacks', 2], ['lanes', 3]].forEach(([shape, visit]) => BOARDS.push({ kit: 'basement', shape, how: 'visit', visit }));
  D.themes.filter((t) => t.id !== 'basement').forEach((t) => t.shapes.forEach((shape, i) => BOARDS.push({ kit: t.id, shape, how: 'visit', visit: i + 1 })));
  // The merge map (LANGUAGE §2b): the Postal and Kitchen divisions become Endless boards, earned by Overtime floors.
  [['twin', 10], ['loop', 20], ['spokes', 30]].forEach(([shape, floor]) => BOARDS.push({ kit: 'postal', shape, how: 'floor', floor }));
  [['lanes', 40], ['switchbacks', 60], ['run', 80]].forEach(([shape, floor]) => BOARDS.push({ kit: 'kitchen', shape, how: 'floor', floor }));
  [['vault', 25], ['foundry', 50], ['servers', 75], ['executive', 100]].forEach(([kit, floor]) => BOARDS.push({ kit, shape: 'spokes', how: 'floor', floor }));
  BOARDS.forEach((b, i) => { b.id = `${b.kit}-${b.shape}`; b.no = i + 1; b.name = `${KIT_NAME[b.kit]} · ${SHAPE_NAME[b.shape]}`; });

  const OPENS_AT = 3; // the Endless Dungeon opens at the Dungeon 3 clear (doc 71 §2.1)
  const PVP_AT = 6;
  const ordinal = (n) => ['', '1st', '2nd', '3rd'][n] || `${n}th`;
  function visits(save, kit) { return save.dungeonList.filter((d) => d.cleared && d.theme === kit).length; }
  /** Why a board is locked for this save, or null when it is yours. */
  function boardLock(save, b, best = 0) {
    if (save.deepestCleared < OPENS_AT) return `Opens after Dungeon ${OPENS_AT}`;
    if (b.how === 'visit') return b.visit === 0 || visits(save, b.kit) >= b.visit ? null : `Clear your ${ordinal(b.visit)} ${KIT_NAME[b.kit]}`;
    return best >= b.floor ? null : `Reach Overtime floor ${b.floor}`;
  }
  const boardSize = (k) => Math.min(40, 24 + 2 * (k - 1));
  const layoutLock = (save, size) => (boardSize(Math.max(1, save.deepestCleared)) >= size ? null : `Clear Dungeon ${Math.ceil((size - 24) / 2) + 1}`);
  const LAYOUTS = SIZES.flatMap((size) => [false, true].map((mirror) => ({ size, mirror, id: `${size}${mirror ? 'm' : ''}`, name: `${size} tiles${mirror ? ' · mirrored' : ''}` })));

  /* ---------- pay placeholders (doc 71 §2.3, today's curve; doc 70 replaces the constants) ---------- */
  /** Doc 70's magnitude ladder (draft numbers, LANGUAGE §3b): raid-1 pay P(n). D1 150; ×100 to D3; ×1,000 to D13;
   *  ×100 to D26; ×10 to D52; ×1.42 after. The prototype's pay reads in this magnitude (the golden saves' wallets don't). */
  const raidPot = (k) => { let p = 150; for (let n = 2; n <= k; n++) p *= n <= 3 ? 100 : n <= 13 ? 1000 : n <= 26 ? 100 : n <= 52 ? 10 : 1.42; return p; };
  const floorGold = (k, f) => 0.10 * raidPot(k) * (1 + 0.04 * (f - 1));
  const floorBones = () => 0; // bones fold into gold (merge map); their value is inside floorGold's draft share
  const floorSouls = (k) => Math.max(1, Math.round(1.5 * 1.25 ** (k - 1)));
  const runGold = (k, floors) => { let g = 0; for (let f = 1; f <= floors; f++) g += floorGold(k, f); return g; };
  const permits = (k) => Math.min(16, 5 + (k - 1));
  const desks = (k) => Math.min(15, 9 + Math.floor(k / 4)); // model: "a Dk dungeon's desks at your rank"

  /* ---------- the crew lock (doc 71 §3.5) ---------- */
  const LOCK = { noticeH: 8, line: 'Monsters posted here work only here. Moving one out takes an 8-hour notice.' };
  const dungeonName = (save, post) => { const n = Number(String(post).slice(1)); return (save.dungeonList.find((d) => d.n === n) || {}).name || post; };

  /* ---------- a deterministic little RNG for modelled floors and rivals ---------- */
  function rng(seed) { let h = 2166136261; for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; }

  /* ---------- the floor-plan drawer: the engine's own geometry (data.layouts) ---------- */
  const TILE_TONE = { trap: 'var(--role-action)', minion_room: 'var(--role-crew)', vault: 'var(--role-reward)', campfire: 'var(--v9-ember-lt)', shrine: 'var(--role-select-lt)', card_shrine: 'var(--role-premium)', build: 'var(--v9-kraft)', memo: 'var(--v9-note-dk)', start: 'var(--text)', corridor: 'var(--v9-page-hi)' };
  const kindOf = (t) => (t && t.startsWith('trap:') ? 'trap' : t || 'corridor');
  function layoutOf(shape, size) { return D.layouts[`${shape}:${size}`] || D.layouts[`ring:${size}`] || D.layouts['ring:24']; }
  /** SVG of a floor plan. opts: { w, tiles, mirror, path (node ids lit), at (node id), r, labels } */
  function plan(shape, size, opts = {}) {
    const L = layoutOf(shape, size); const w = opts.w || 120; const h = Math.round(w * L.aspect);
    const pad = 0.06; const X = (p) => (opts.mirror ? 1 - p[0] : p[0]) * w * (1 - 2 * pad) + w * pad; const Y = (p) => (p[1] / L.aspect) * h * (1 - 2 * pad) + h * pad;
    const r = opts.r || Math.max(2.2, w / 42);
    const lit = new Set(opts.path || []);
    let lines = '';
    L.links.forEach((to, a) => to.forEach((b) => { if (L.end != null && a === L.end && b === 0) return; lines += `<line x1="${X(L.pos[a]).toFixed(1)}" y1="${Y(L.pos[a]).toFixed(1)}" x2="${X(L.pos[b]).toFixed(1)}" y2="${Y(L.pos[b]).toFixed(1)}"${lit.has(a) && lit.has(b) ? ' class="lit"' : ''}/>`; }));
    const dots = L.pos.map((p, i) => { const k = i === 0 ? 'start' : kindOf(opts.tiles && opts.tiles[i]); return `<circle data-tile="${i}" cx="${X(p).toFixed(1)}" cy="${Y(p).toFixed(1)}" r="${(k === 'corridor' ? r * 0.7 : r).toFixed(1)}" style="fill:${opts.tiles || i === 0 ? TILE_TONE[k] : 'var(--v9-page-hi)'}"${opts.at === i ? ' class="at"' : ''}/>`; }).join('');
    return `<svg class="ed-plan" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${SHAPE_NAME[shape] || shape}, ${size} tiles${opts.mirror ? ', mirrored' : ''}">${'<g class="ed-links">' + lines + '</g>'}${dots}</svg>`;
  }
  /** The same plan as a single <img> (a data-URI SVG with literal colours), for grids where DOM nodes are budgeted. */
  const HEX = { 'var(--role-action)': '#cc3a17', 'var(--role-crew)': '#23968b', 'var(--role-reward)': '#eaaa25', 'var(--v9-ember-lt)': '#ffb347', 'var(--role-select-lt)': '#5fb8e8', 'var(--role-premium)': '#7b4799', 'var(--v9-kraft)': '#b8895a', 'var(--v9-note-dk)': '#e7c94a', 'var(--text)': '#23304b', 'var(--v9-page-hi)': '#fffaf0' };
  function planImg(shape, size, opts = {}) {
    let svg = plan(shape, size, opts).replace(/var\(--[a-z0-9-]+\)/g, (v) => HEX[v] || '#fffaf0').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
    svg = svg.replace('<g class="ed-links">', '<g stroke="#fffaf0" stroke-width="1.6" stroke-linecap="round" opacity=".9">').replace(/<circle /g, '<circle stroke="#241c1a" stroke-width=".8" ');
    return `<img class="ed-plan" src="data:image/svg+xml,${encodeURIComponent(svg)}" alt="${SHAPE_NAME[shape] || shape}, ${size} tiles${opts.mirror ? ', mirrored' : ''}" width="${opts.w || 120}">`;
  }
  /** Stretch a dungeon's real tile list onto another size (keeps START; repeats the bag deterministically). */
  function fitTiles(tiles, size) { const out = tiles.slice(0, size); for (let i = out.length; i < size; i++) out.push(tiles[1 + ((i * 7) % (tiles.length - 1))]); return out; }

  /* ---------- rival companies (the Competitor Analysis generator stands in: labelled AI in PvP) ---------- */
  const FIRST = ['Grimsby', 'Mortlake', 'Pellwick', 'Ashcombe', 'Thrumm', 'Vexley', 'Dredge', 'Bramblewood', 'Quill', 'Hollowmere', 'Cinder', 'Gloam'];
  const LAST = ['& Sons Dungeons', 'Holdings', 'Underworks', 'Subterranean Ltd', 'Pit Partners', 'Catacomb Co.', 'Lair Logistics', 'Deep Office'];
  function rivalName(seed) { const r = rng(seed); return `${FIRST[Math.floor(r() * FIRST.length)]} ${LAST[Math.floor(r() * LAST.length)]}`; }

  /* ---------- per-state helpers ---------- */
  const SAVE_OF = { fresh: 'fresh', '3h': '3h', '8h': '8h', '20h': '20h', '40h': 'v022-40h' };
  /** Best Overtime floor so far: 20 h is the real 20 h Overtime run (held 11); 8 h and 40 h are modelled. */
  const BEST = { '8h': 8, '20h': 11, 'v022-40h': 15 };
  function saveFor(state) { return D.saves[SAVE_OF[String(state).split('-')[0]] || '20h']; }
  /** The board a company starts its Endless Dungeon on: its deepest cleared dungeon's biome and shape. */
  function homeBoard(save) {
    const d = save.dungeonList.filter((x) => x.cleared).at(-1) || save.dungeonList[0];
    return BOARDS.find((b) => b.kit === d.theme && b.shape === d.shape) || BOARDS[0];
  }
  const floorArt = (kit) => window.K ? K.game(`v05/boardkit/${kit}_floor.webp`) : '';
  const landmarkArt = (kit) => window.K ? K.game(`v05/boardkit/${kit}_landmark.webp`) : '';
  function boardPic(b, { w = 96, size = 32, mirror = false, tiles, h, landmark = false, img = true } = {}) {
    return `<span class="ed-board" style="background-image:url('${floorArt(b.kit)}')${h ? `;height:${h}px` : ''}">${(img ? planImg : plan)(b.shape, size, { w, mirror, tiles })}${landmark ? `<img class="ed-landmark" src="${landmarkArt(b.kit)}" alt="" loading="lazy">` : ''}</span>`;
  }

  window.ED = { liveBoard, LIVE_BOARDS, SAVE_OF, BEST, saveFor, homeBoard, floorArt, landmarkArt, boardPic, D, THEME, KIT_NAME, SHAPE_NAME, BOARDS, SIZES, LAYOUTS, OPENS_AT, PVP_AT, boardLock, layoutLock, boardSize, raidPot, floorGold, floorBones, floorSouls, runGold, permits, desks, LOCK, dungeonName, rng, plan, layoutOf, fitTiles, kindOf, TILE_TONE, rivalName, visits, planImg };
})();
