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
  /**
   * Economy v2 option B2 (docs/70_ECONOMY_V2.md on claude/economy-v2; LANGUAGE §3b) — DRAFT NUMBERS, pending Tommy.
   * Partners: offer ⌊(D−3)^2.2⌋ at the deepest cleared dungeon (D ≥ 5), +3% each; worth it when the sale at least
   * doubles the bonus. Today's engine: ⌊(D−3)^1.8⌋, +2% each, worth it over +25% (kept in each room's notes).
   * Income (the economy ladder table, LANGUAGE §3b): a dungeon's takings per hour: D1 150, D2 15K, then 1.5 × 10^(3n−3) (D12 1.5Dc, D13 1.5aa).
 * Rank cap at frontier n = 1 + ⌈n/2⌉.
   */
  const B2 = {
    offerAt: (deep) => (deep < 5 ? 0 : Math.floor((deep - 3) ** 2.2)),
    mult: (sh) => 1 + 0.03 * Math.max(0, sh),
    branch: (n) => (n <= 1 ? 150 : n === 2 ? 15e3 : 1.5 * 10 ** (3 * n - 3)), // table: 150 · 15K · 1.5M · 1.5B · … · D12 1.5Dc · D13 1.5aa
    rankCap: (n) => 1 + Math.ceil(n / 2),
    rankCapRises: (n) => { const c = 1 + Math.ceil(n / 2); let m = n + 1; while (1 + Math.ceil(m / 2) <= c) m++; return m; },
    view(d) {
      const p = d.partners, held = p.held, deep = p.deepest, offer = B2.offerAt(deep);
      const multNow = B2.mult(held), multAfter = B2.mult(held + offer), gain = (m) => Math.round((m / multNow - 1) * 100);
      const fc = (label, at) => { const o = B2.offerAt(at); return { label, at, offer: o, multAfter: B2.mult(held + o), gainPct: gain(B2.mult(held + o)), dungeonsAway: Math.max(0, at - deep) }; };
      let dbl = Math.max(deep + 1, 5); while (B2.offerAt(dbl) < Math.max(1, 2 * offer) && dbl < deep + 60) dbl++;
      const forecasts = [fc('Sell now', Math.max(deep, 5)), fc(`At D${dbl}`, dbl), fc(`At D${Math.max(15, dbl + 5)}`, Math.max(15, dbl + 5))];
      const worth = deep >= 5 && multAfter >= 2 * multNow;
      const advice = deep < 5 ? { tone: 'locked', text: 'Investors make an offer once Dungeon 5 is cleared.' } : worth ? { tone: 'sell', text: 'Good time to sell: this sale doubles your partners’ bonus' } : { tone: 'wait', text: `Worth waiting: at D${dbl} the offer is ${B2.offerAt(dbl)} partners` };
      return { ...p, held, multNow, offer, multAfter, gainPct: gain(multAfter), forecasts, advice, today: { offer: p.offer, gainPct: p.gainPct, tone: p.advice.tone } };
    },
  };
  window.L4 = { B2, D, room, lane, TUNING, attributeCost, talentCost, soulCost, shareMult, CORE, CLASS, ART, sess, reset, repaint };
})();
