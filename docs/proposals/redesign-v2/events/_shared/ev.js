/*
 * Live events (doc 72) · shared data for the event prototypes. Loaded BEFORE kit.js.
 * The track, hooks and prize table mirror tools/sim/proposals/live-events/liveEvents.ts (the simulator is the source).
 * Numbers per state come from the golden saves (tests/fixtures/saves fresh / 3h / 20h) on today's curve:
 * R = one won raid at the frontier after gold find. The v2 economy changes the magnitude, never the share.
 */
(function () {
  const G = (p) => '../../../../../src/v04/art/' + p;        // a game image path relative to kit/art/ (K.game does the same)
  const EV = {};
  EV.state = {
    fresh: { label: 'Fresh company (D1)', d: 1, R: 270, souls: 0, gold: 412, rank: 1, ring: .3, bp: 1180, step: 5, coffee: 30, tickets: 1, stubs: 2, job: [3, 8], punch: 1, day: 'Tue', dayN: 2, binder: 2, week: 2 },
    '3h': { label: '3 h save (D3)', d: 3, R: 760, souls: 4, gold: 7834, rank: 2, ring: 1, bp: 6420, step: 19, coffee: 44, tickets: 4, stubs: 3, job: [6, 8], punch: 4, day: 'Thu', dayN: 4, binder: 19, week: 4 },
    '20h': { label: '20 h save (D13)', d: 13, R: 45400, souls: 26, gold: 911900, rank: 7, ring: 1, bp: 14120, step: 30, coffee: 60, tickets: 9, stubs: 1, job: [8, 8], punch: 6, day: 'Sat', dayN: 6, binder: 33, week: 6 },
  };
  /* The 30-step track (sim TRACK, v2): cost 200 → 600 BP. kind: redtape (+10), gold (R), tickets, swag, souls; crates, gems. */
  EV.track = Array.from({ length: 30 }, (_, i) => {
    const n = i + 1; const s = { n, cost: Math.round(200 + (400 * i) / 29) };
    const m = n % 6;
    if (m === 1 || m === 0) { s.kind = 'redtape'; s.amt = 10; }
    else if (m === 2) { if (n === 8 || n === 26) { s.kind = 'swag'; s.amt = 1; } else { s.kind = 'gold'; s.amt = 0.12 + 0.01 * n; } }
    else if (m === 3) { s.kind = 'tickets'; s.amt = 2; }
    else if (m === 4) { if ([4, 16, 22, 28].includes(n)) { s.kind = 'swag'; s.amt = 1; } else { s.kind = 'gold'; s.amt = 0.12 + 0.01 * n; } }
    else { s.kind = 'souls'; s.amt = 1; }
    if (n === 10) { s.kind = 'crate'; s.crate = 'supply'; }
    if (n === 15) { s.kind = 'gems'; s.amt = 5; }
    if (n === 20) { s.kind = 'crate'; s.crate = 'rare'; }
    if (n === 25) { s.kind = 'tickets'; s.amt = 3; }
    if (n === 30) { s.kind = 'crate'; s.crate = 'legendary'; s.big = true; }
    return s;
  });
  EV.cum = EV.track.reduce((a, s) => (a.push((a[a.length - 1] || 0) + s.cost), a), []);
  EV.total = EV.cum[29];
  EV.icon = {
    bp: 'company/renewal_star.webp', tickets: 'ui/ticket-overtime.webp', coffee: 'ui/emblem-red_tape.webp', redtape: 'ui/emblem-red_tape.webp', mug: G('v05/v1/incident_coffee_break.webp'), ticket: 'ui/ticket-overtime.webp', stub: 'ui/ticket-board_approval.webp',
    swag: G('v05/town/boardroom-envelope-1.webp'), gold: 'ui/ui-gold.webp', souls: 'ui/ui-souls.webp', bones: 'ui/stat-bones.webp', gems: 'ui/stat-gems.webp',
    supply: 'ui/chest-supply_closed.webp', rare: 'ui/chest-rare_closed.webp', legendary: 'ui/chest-legendary_closed.webp', directive: G('v05/town/boardroom-envelope-2.webp'),
    shred: 'ui/emblem-shred.webp', party: G('v05/v1/incident_mandatory_fun.webp'), audit: G('v05/v1/incident_audit.webp'), budget: 'ui/cert-dividend.webp',
    drill: G('v05/v1/incident_fire_drill.webp'), friday: G('v05/v1/room_break_room.webp'), job: 'ui/emblem-goal_today.webp', binder: G('v05/company/binder_page.webp'),
  };
  EV.stepIcon = (s) => EV.icon[s.crate || s.kind];
  /** One reward as words: gold in R becomes real gold, bones/souls in "frontier raids' worth". */
  EV.reward = (s, st, K) => {
    switch (s.kind) {
      case 'gold': return K.delta(Math.round(s.amt * st.R), 'gold');
      case 'souls': return K.delta(Math.max(1, Math.round(s.amt * Math.max(2, st.souls))), 'souls');
      case 'redtape': return '+' + s.amt + ' Red Tape';
      case 'tickets': return '+' + s.amt + ' Raffle Tickets';
      case 'swag': return '+1 Swag Bag';
      case 'gems': return '+' + s.amt + ' gems';
      case 'crate': return { supply: 'Supply Crate', rare: 'Rare Crate', legendary: 'Legendary Crate + 5 gems + die skin' }[s.crate];
    }
    return '';
  };
  /** Step reached for a BP total. */
  EV.stepAt = (bp) => EV.cum.filter((c) => c <= bp).length;
  /** The six stock events (doc 72 §4). */
  EV.events = {
    shred_week: { name: 'Shred Week', kind: 'Headline · 7 days', icon: 'shred', sticker: 'Confidential bin', game: 'The Shredder', gameHref: '../shredder/index.html', line: 'Feed the Shredder. The auditors are coming Monday.' },
    office_party: { name: 'The Office Party', kind: 'Headline · 7 days', icon: 'party', sticker: 'Party invite', game: 'The Party Floor', gameHref: '../festival/index.html', line: 'Attendance is mandatory. Fun is also mandatory.' },
    performance_review: { name: 'Performance Review Season', kind: 'Headline · 7 days', icon: 'audit', sticker: 'Receipt', game: 'Scratch-off Expense Reports', gameHref: '../scratch/index.html', line: 'The Auditor is walking your board. Catch him first.' },
    budget_season: { name: 'Budget Season', kind: 'Headline · 7 days', icon: 'budget', sticker: 'Budget line', game: 'The Budget Wheel', gameHref: '#', line: 'Use it or lose it. (You never lose it.)' },
    fire_drill: { name: 'Fire Drill', kind: 'Flash · 1 hour', icon: 'drill', line: 'Everyone to the corners. Corners pay ×3.' },
    all_hands: { name: 'The All-Hands', kind: 'Season finale · 7 days', icon: 'party', sticker: 'Agenda item', game: 'The Town Hall', gameHref: '../festival/index.html', line: 'Mandatory. Snacks will not be provided.' },
    casual_friday: { name: 'Casual Friday', kind: 'Flash · 48 hours', icon: 'friday', line: '×5 Multiplier for 2 Red Tape. One free Vending Machine pull a day.' },
  };
  /** The shared prize table: no blanks; the odds are shown on every mini-game. */
  EV.prizes = [['Small', 62, 0.05, '+1 Red Tape'], ['Medium', 28, 0.10, '+2 stubs'], ['Large', 8.5, 0.30, '+1 Swag Bag'], ['Jackpot', 1.5, 1.0, '+2 Swag Bags']];
  EV.prizeTable = (st, K) => `<div class="ev-prize" aria-label="Prize odds">${EV.prizes.map(([n, w, g, x]) => `<span><b>${w}%</b>${n}<br>${K.fmt(Math.round(g * st.R))} gold</span>`).join('')}<span><b>0%</b>Blank<br>never</span></div>`;
  EV.pick = (rng) => { let x = rng() * 100; for (const p of EV.prizes) { x -= p[1]; if (x <= 0) return p; } return EV.prizes[0]; };
  EV.float = (host, x, y, text) => { const f = document.createElement('div'); f.className = 'ev-float'; f.style.left = x + 'px'; f.style.top = y + 'px'; f.textContent = text; host.appendChild(f); setTimeout(() => f.remove(), 1200); };
  /** A small seeded RNG so every prototype run replays (mulberry32). */
  EV.rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  /** Season 1 (doc 72 §8): 7 weeks; the pass lives in shop/ (doc 73). */
  EV.season = { n: 1, name: 'Onboarding Season', weeks: 7, pages: ['Welcome Mugs', 'ID Badges', 'Orientation Binders', 'Trust Falls'], shop: '../../shop/index.html' };
  /** Sponsored memo (doc 73, LANGUAGE §2b): opt-in rewarded ad, +1 Raffle Ticket, 3 a day, mini-game screens only. */
  EV.sponsored = (K, left = 3) => `<button type="button" class="ds-btn ds-btn--ghost ds-press ev-sponsor" data-act="sponsor" ${left ? '' : 'aria-disabled="true"'}>Sponsored memo · +1 ticket<span class="ev-sponsor-m">Optional · ${left} of 3 left today</span></button>`;
  EV.links = [['Doc 72', '../../../../72_LIVE_EVENTS.md'], ['Events gallery', '../index.html'], ['Simulator results', '../../../../../tools/sim/proposals/live-events/results.md']];
  window.EV = EV;
})();
