// Lane 4 (the company) shared helpers for the room prototypes. Load after shared/data.js and before kit/kit.js.
// Numbers: window.L4_DATA (golden saves through the v0.30.0 engine, data/extract.ts). Formulas copied from the engine,
// unchanged: attribute cost (economy.ts), talent cost (talents.ts), soul cost (economy.ts), share mult (buyout.ts).
(function () {
  const D = (s) => window.L4_DATA[s];
  /** Sibling prototypes (ROOMS.md ids). Lane 4 rooms are siblings; other lanes are two levels up. */
  const room = (id, state = '') => `../${id}/index.html${state ? '#' + state : ''}`;
  const lane = (n, id, state = '') => `../../lane${n}/${id}/index.html${state ? '#' + state : ''}`;
  const TUNING = { attributeBase: 36, attributeGrowth: 1.1, rankCostStep: 1.6, soulBase: 3, soulGrowth: 1.15, sharePct: 2 };
  const attributeCost = (level, rank) => (level <= 1 ? 0 : Math.round(TUNING.attributeBase * TUNING.attributeGrowth ** (level - 2) * TUNING.rankCostStep ** (rank - 1)));
  const talentCost = (owned) => Math.round(15 * 1.35 ** owned);
  const soulCost = (level) => Math.ceil(TUNING.soulBase * TUNING.soulGrowth ** (level - 1));
  const shareMult = (shares) => 1 + (TUNING.sharePct * Math.max(0, shares)) / 100;
  /** What each core attribute raises (data.ts CORE_EFFECTS), in plain words. */
  const CORE = {
    might: ['Might', 'Attack and crit damage', 'ui/stat-might.webp'],
    grit: ['Grit', 'HP and defence', 'ui/stat-grit.webp'],
    hustle: ['Hustle', 'Speed and dodge', 'ui/stat-hustle.webp'],
    luck: ['Luck', 'Crit chance and gold found', 'ui/stat-luck.webp'],
    sorcery: ['Sorcery', 'Magic and resistance', 'ui/stat-sorcery.webp'],
  };
  const CLASS = { knight: 'Knight', paladin: 'Paladin', cleric: 'Cleric', bard: 'Bard', rogue: 'Rogue', ranger: 'Ranger', barbarian: 'Barbarian', mage: 'Mage' };
  /** Art: kit paths where the kit has them, otherwise the game's own file (K.game, no copy). */
  const ART = {
    lord: (id) => `v05/directors/portrait_${id}.webp`,
    cls: (id) => `ui/class-${id}.webp`,
    company: (f) => `v05/company/${f}.webp`,
    rank: (r) => `ui/rank-rank_${Math.max(1, Math.min(12, r))}.webp`,
    tile: (theme, kind) => `v05/tiles/${theme}-${kind}.webp`,
    bust: (theme) => `v05/directors/supervisor_${theme}.webp`,
  };
  /** A session store so taps in a state persist until the state is re-opened from the panel. */
  const S = {};
  const sess = (key, init) => (S[key] ??= typeof init === 'function' ? init() : JSON.parse(JSON.stringify(init)));
  const reset = (key) => { delete S[key]; };
  /** Repaint the current state keeping the session (K.go re-renders). */
  const repaint = (K, state) => K.go(state);
  window.L4 = { D, room, lane, TUNING, attributeCost, talentCost, soulCost, shareMult, CORE, CLASS, ART, sess, reset, repaint };
})();
