/* Redesign v2 · Lane 1 · the Town data shared by the three home directions (town-a/ street, town-b/ tower, town-c/ ledger; town/ redirects to the current pick). Real numbers; see the comments. */
(function () {
  // Place names per LANGUAGE §2 (one name per place). status = the one line; badge: 'dot' (free now) | n (ready) | 0.
  const P = {
    dungeons: ['Dungeons', 'elevator-base.webp'], tavern: ['Tavern', 'tavern-base.webp'], hr: ['HR', 'mergers-base.webp'], head: ['Head Office', 'headoffice-base.webp'],
    memo: ['Memo from the Board', 'noticeboard-base.webp'], forge: ['Forge', 'forge-base.webp'], treasury: ['Treasury', 'treasury-base.webp'], boardroom: ['Boardroom', 'boardroom-base.webp'],
    careers: ['Careers', 'training-base.webp'], temps: ['Temp Agency', 'tempagency-base.webp'], health: ['Occupational Health', 'clinic-base.webp'],
    buyout: ['Buyout', 'shareholders-base.webp'], branches: ['Branch Offices', 'branches-base.webp'],
  };
  // Real numbers: the live Town's building list on each save (lane 1 audit §2, the TOWN button dump), the away sheet
  // (20 h: +209.0K gold · +168 souls · +1 gem · +8 gear), the HUD before/after Collect (3 h 410 → 7,834 gold; 1 → 26 souls),
  // and the engine's nextSteps (3 h "Post all 11 idle monsters · 22 open desks"; 20 h "209.0K g · 9 dungeons").
  const D = {
    fresh: { rank: 1, ring: 0, gold: 0, souls: 0, open: [['dungeons', 'D1 · 0 of 5 repelled', 0], ['tavern', 'Free hire waiting', 'dot'], ['head', 'Rank 1 · 2 in the in-tray', 2]],
      later: ['HR, Memo from the Board and 8 more', 'Next: Forge and Treasury open after Dungeon 1'], crewOut: ['slime_intern_a_01', 'goblin_grunt_a_08', 'goblin_shaman_b_12'],
      next: { title: 'Hire your first monster', meta: 'Tavern · free · your 3 starters are on duty', go: 'Hire', img: 'company/objective_hire.webp', room: '../../lane2/tavern/index.html#fresh' }, more: 0, defend: 'Mini-boss empty' },
    '3h': { rank: 2, ring: 0.6, gold: 410, souls: 1, env: { gold: 7424, souls: 25, from: 'D1 Basement and D2 Crypt Annex', line: '2 Supervisors · paid for the first 56 min away' },
      open: [['dungeons', 'D3 · 1 of 8 repelled', 0], ['tavern', '3 candidates · from 76 gold', 0], ['hr', '6 merges ready', 6], ['head', 'Promotion ready · 3 of 3', 'dot'], ['memo', 'Today’s Job waiting', 3], ['forge', 'Upgrade gear with gold', 0], ['treasury', 'Supply Crate · 807 gold', 0], ['boardroom', '26 souls', 0], ['careers', 'No careers to choose', 0]],
      later: ['Temp Agency and 3 more', 'Next: Temp Agency opens after Dungeon 3'], crewOut: ['goblin_grunt_a_01', 'skeleton_clerk_a_01'],
      next: { title: 'Post 11 idle monsters', meta: '22 empty posts in D1 and D2 · free', go: 'Post', img: 'ui/emblem-goal_now.webp', room: '../dungeons/index.html#3h' }, more: 3, defend: 'Long odds' },
    '20h': { rank: 7, ring: 0.9, gold: 702700, souls: 43, env: { gold: 209200, souls: 168, gems: 1, gear: 8, from: '9 dungeons · top: Vault Division II, 47.8K', line: '9 Supervisors · paid for the first 56 min away' },
      open: [['dungeons', 'D13 · 9 of 10 repelled', 0], ['tavern', '3 candidates · from 75 gold', 0], ['hr', 'Nothing to merge', 0], ['head', 'Rank 7 · Vice President', 0], ['memo', 'A page to claim', 'dot'], ['forge', 'Upgrade gear with gold', 0], ['treasury', 'Supply Crate ready', 0], ['boardroom', '211 souls', 0], ['careers', 'Pick a career', 1], ['temps', 'Temps for one raid', 0], ['health', 'Plans filed', 0], ['buyout', 'Silent Partners', 0], ['branches', '13 dungeons · 224K/h', 0]],
      later: null, crewOut: ['mummy_records_clerk_01', 'plague_doctor_01', 'wisp_consultant_01'],
      next: { title: 'Defend D13 · raid 10 of 10', meta: 'Clears Basement III and opens D14 · Long odds', go: 'Defend', img: 'ui/emblem-goal_now.webp', room: '../raid/index.html#roll' }, more: 2, defend: 'Long odds' },
    busy: null, caught: null,
  };
  D.busy = Object.assign({}, D['3h'], { env: D['3h'].env, hideEnv: true, more: 4, next: { title: 'Collect 7.4K gold from 2 Supervisors', meta: 'Then: post 11 idle · 6 merges · promotion', go: 'Collect', img: 'company/objective_collect.webp', act: 'collect' } });
  D.caught = Object.assign({}, D['20h'], { gold: 911900, souls: 211, env: null, open: D['20h'].open.map(([k, s]) => [k, s, 0]), next: { title: 'All caught up. A good place to stop.', meta: 'Supervisors keep earning while you’re away', done: true }, more: 0, defend: 'Long odds' });
  // Endless entrance (merge map): locked before Dungeon 3
  window.L1TOWN = { P, D };
})();
/* Shared helpers for the home directions: where each place goes, and the "Ready for Dungeon 14" state (L3). */
(function () {
  const { D } = window.L1TOWN;
  D.ready = Object.assign({}, D.caught, { ready: 14, readyMeta: 'Basement III is cleared · Crypt Annex III opens', next: { title: 'Ready for Dungeon 14', meta: 'Basement III is cleared · Crypt Annex III opens' } });
  window.L1TOWN.href = (k, state) => ({
    dungeons: '../dungeons/index.html#' + ({ fresh: 'fresh', busy: '3h', caught: '20h', ready: 'ready' }[state] || state),
    tavern: `../../lane2/tavern/index.html#${state === 'fresh' ? 'fresh' : '3h'}`, head: '../../lane4/hq/index.html', hr: '../../lane2/hr/index.html', memo: '../../lane5/memo/index.html',
    forge: '../../lane3/forge/index.html', treasury: '../../lane3/treasury/index.html', boardroom: '../../lane4/boardroom/index.html', careers: '../../lane4/career-review/index.html',
    temps: '../../lane2/temp-agency/index.html', buyout: '../../lane4/silent-partners/index.html', branches: '../../lane4/branch-offices/index.html', health: '../../lane2/crew/index.html',
  }[k] || '');
  // D1 intro beat b4 (doc 74): only the Tavern is lit; HQ and Crew tabs arrive later
  D['intro.b4'] = Object.assign({}, D.fresh, { open: [['tavern', 'Free hire waiting', 'dot']], later: null, more: 0, defend: 'Raid 3 of 5', next: { title: 'Hire your first monster', meta: 'Tavern · free (draft)', go: 'Hire', img: 'company/objective_hire.webp', room: '../../lane2/tavern/index.html#fresh' } });
  window.L1TOWN.STATES = [['fresh', 'Fresh'], ['3h', '3 h · takings waiting'], ['20h', '20 h · takings waiting'], ['busy', 'Busy · 5 to-dos'], ['caught', 'All caught up'], ['ready', 'Ready for Dungeon 14'], ['intro.b4', 'Intro B4 · only the Tavern']];
  window.L1TOWN.BEFORE = { fresh: '../_audit/before/new-town.webp', '3h': '../_audit/before/3h-away.webp', '20h': '../_audit/before/20h-away.webp', busy: '../_audit/before/3h-town.webp', caught: '../_audit/before/20h-town.webp', ready: '../_audit/before/20h-town.webp', 'intro.b4': '../_audit/before/new-town.webp' };
  /** The dock's one Next card: Ready (L3) outranks everything; then the state's next step. */
  window.L1TOWN.nextCard = (K, d) => d.ready ? K.ready(d.ready, d.readyMeta, '').replace(/data-goto-room="[^"]*"/, 'data-goto-room="../dungeons/index.html#ready"')
    : d.next.done ? K.next({ title: d.next.title, meta: d.next.meta, done: true })
    : K.next({ title: d.next.title, meta: d.next.meta, go: d.next.go, img: d.next.img, kicker: d.more ? `Next · +${d.more} more` : 'Next', attrs: d.next.act ? `data-act="${d.next.act}"` : `data-goto-room="${d.next.room}"` });
  /** Collect: the HUD stubs count up, the envelope or ledger line clears. */
  window.L1TOWN.collect = (K, state, sel) => {
    const d = D[state]; if (!d.env) return;
    const stubs = document.querySelectorAll('.ds-coin-n'); if (stubs[0]) stubs[0].innerHTML = K.num(d.gold + d.env.gold); if (stubs[1]) stubs[1].innerHTML = K.num(d.souls + d.env.souls);
    const el = document.querySelector(sel); if (el) el.classList.add('is-done');
    K.toast(`Collected · ${K.delta(d.env.gold, 'gold')} · ${K.delta(d.env.souls, 'souls')}`);
  };
})();
