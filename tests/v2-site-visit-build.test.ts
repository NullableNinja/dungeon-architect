// Competitor Analysis v2 P7 (docs/58 §6, §16): the build v2. The 77 cards as data, policy sets, Mergers and the
// Server Closet, Shred, pins, the visible Epic pity and the Auto-pick presets; the build's new effects; saves and the
// replay of every fight saved before P7 (tests/fixtures/site-visit-p6-fights.json, recorded on f8a32d4).
// @ts-ignore -- Node built-ins; the browser project has no Node types.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import p6 from './fixtures/site-visit-p6-fights.json';
import { fingerprint } from './battleReplayCorpus';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon } from '../src/v04/engine/dungeon';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { pickAppearance } from '../src/v04/engine/appearances';
import {
  VISIT, agentCombatant, agentStats, applyOps, autoPick, autoScore, autoStep, beginVisit, chooseEvent, chooseOffer, deptAt, fightCtx, fightResult, maxHpOf, offerPool,
  playOut, reportOf, repairSiteVisit, repairSiteVisits, rollDay, setPins, setPreset, shredOffer,
  type Agent, type DayLog, type Fight, type SiteVisitState,
} from '../src/v04/engine/siteVisit';
import { BUILD_RULES, activeSets, activeSlotsOf, deptBonus, drawOffer, epicMeter, mergerReady, pinSlots, pinnable } from '../src/v04/engine/siteVisitCore';
import { EPIC_PITY, MERGERS, SETS, SET_IDS, VISIT_CARDS, setMembers, visitCard } from '../src/v04/engine/siteVisitData';
import { EVENTS, autoChoice, eventById } from '../src/v04/engine/siteVisitEvents';
import { EVENT_IDS } from '../src/v04/engine/siteVisitIndex';
import { cardEffect, cardFlavor, cardName, setName } from '../src/v04/engine/siteVisitText';
import { createRng } from '../src/engine/rng';
import { CONTENT } from '../src/v04/engine/content';
import cardText from '../src/v04/content/siteVisit/siteVisitCardText.json';
import type { ClassId } from '../src/v04/engine/types';

function at(seed: string, chapters = 8, days = 0): CompanyState {
  const c = newCompany(seed);
  const done = [1, 2, 3].map(n => ({ ...(n === 1 ? c.dungeons[0]! : newDungeon(c.seed, n, 0)), cleared: true }));
  const base: CompanyState = { ...c, dungeons: [...done, { ...newDungeon(c.seed, 4, 0), raidsWon: 3 }], seen: ['unlocks:baseline'] };
  const dept = deptAt(base, 0)!;
  return { ...base, siteVisits: { ...dept, chapters, ...(days ? { agents: { 'knight_a_01': { days, best: 0 } } } : {}) } };
}
const agent = (cls: ClassId, card = `card-${cls}`): Agent => ({ card, cls, name: 'Agent Test', look: pickAppearance(cls, card) });
const visit = (c: CompanyState): SiteVisitState => c.siteVisit!;
const go = (seed: string, cls: ClassId = 'mage') => beginVisit(at(seed), agent(cls), 0);
/** A visit waiting at a pick with this build. */
function atPick(owned: Record<string, number>, extra: Partial<SiteVisitState> = {}, seed = 'build'): CompanyState {
  const c = go(seed);
  const v: SiteVisitState = { ...visit(c), day: 8, stage: 'pick', picks: ['level'], offerN: 0, level: 8, owned, ...extra };
  v.hp = maxHpOf(v);
  v.offer = drawOffer(v);
  return { ...c, siteVisit: v };
}
const V1_IDS = ['throwing_stars', 'fireball', 'chain_lightning', 'ice_shard', 'poison_cloud', 'meteor', 'paper_cut', 'arcane_memo', 'mandatory_fun_day', 'office_snack_stash', 'ergonomic_workshop',
  'espresso_policy', 'peer_review', 'flexible_hours', 'free_pizza_friday', 'blood_donation', 'office_thistles', 'safety_briefing', 'team_building', 'hazard_pay', 'constructive_feedback',
  'termination_notice', 'severance_package', 'hostile_takeover', 'cross_training', 'non_compete', 'sig_knight', 'sig_paladin', 'sig_rogue', 'sig_ranger', 'sig_barbarian', 'sig_mage', 'sig_cleric', 'sig_bard'];

describe('the 77 cards as data (docs/58 §6.1, src/v04/content/siteVisit/)', () => {
  const the77 = VISIT_CARDS.filter(c => !['kit', 'scar', 'perk', 'training', 'album', 'division'].includes(c.group)); // the mode's hidden helpers are not among the 77
  it('12 actives, 37 passives, 16 class signatures, 4 pacts and 8 Mergers', () => {
    expect(the77).toHaveLength(77);
    const n = (g: string) => the77.filter(c => c.group === g).length;
    expect([n('active'), n('passive'), n('signature') + n('senior'), n('pact'), n('merger')]).toEqual([12, 37, 16, 4, 8]);
    for (const cls of ['knight', 'paladin', 'rogue', 'ranger', 'barbarian', 'mage', 'cleric', 'bard']) expect(the77.filter(c => c.cls === cls).map(c => c.group).sort()).toEqual(['senior', 'signature']);
    expect(the77.filter(c => c.group === 'active' && c.dept).reduce((m, c) => ({ ...m, [c.dept!]: (m[c.dept!] ?? 0) + 1 }), {} as Record<string, number>)).toEqual({ paperwork: 4, facilities: 4, compliance: 4 });
  });
  it('every v1 card keeps its id and its numbers (an old save\u2019s build still means what it meant)', () => {
    for (const id of V1_IDS) expect(visitCard(id), id).toBeTruthy();
    expect(visitCard('mandatory_fun_day')!.passive).toEqual([{ t: 'stat', stat: ['atk', 'mag'], pct: 12 }]);
    expect(visitCard('hostile_takeover')!.passive).toEqual([{ t: 'stat', stat: ['atk', 'mag'], pct: 30 }, { t: 'stat', stat: ['hp'], pct: -10 }]);
    expect(visitCard('sig_mage')!.passive).toEqual([{ t: 'skillPower', pct: 25 }]);
    expect(visitCard('non_compete')!.passive).toEqual([{ t: 'stat', stat: ['hp'], pct: -12 }]);
    expect([visitCard('meteor')!.rarity, visitCard('fireball')!.rarity, visitCard('cross_training')!.max]).toEqual(['rare', 'common', 2]);
  });
  it('every word is in the copy file, keyed by the doc 58 ids; an effect line the engine writes matches the numbers', () => {
    const text = (cardText as { cards: Record<string, unknown> }).cards;
    expect(Object.keys(text).sort()).toEqual(the77.map(c => c.id).sort());
    for (const c of the77) {
      expect(cardName(c.id), c.id).not.toMatch(/_/);
      expect(cardEffect(c.id).length, c.id).toBeGreaterThan(5);
      expect(cardFlavor(c.id).length, c.id).toBeGreaterThan(4);
      if (c.active) expect(cardName(c.id, 5)).not.toBe(cardName(c.id, 1));
    }
    expect(cardEffect('mandatory_fun_day')).toBe('+12% attack and magic.');
    expect(cardEffect('blood_donation')).toBe('Heal 8% of the damage you deal.');
    for (const id of SET_IDS) expect(setName(id).length).toBeGreaterThan(3);
  });
  it('the save repair\u2019s light id index names exactly the event library', () => {
    expect([...EVENT_IDS]).toEqual(EVENTS.map(e => e.id));
  });
  it('pacts and Mergers are never dealt at random; senior signatures wait for Seniority 5', () => {
    const v = visit(go('pool'));
    const pool = offerPool(v).map(c => c.id);
    for (const c of the77.filter(k => k.group === 'pact' || k.group === 'merger' || k.group === 'senior')) expect(pool).not.toContain(c.id);
    expect(offerPool({ ...v, seniority: 5 }).map(c => c.id)).toContain('sen_mage');
    expect(offerPool({ ...v, seniority: 5 }).filter(c => c.cls).map(c => c.id).sort()).toEqual(['sen_mage', 'sig_mage']);
  });
});

describe('policy sets (docs/58 §6.4)', () => {
  it('six sets of four, each member a passive', () => {
    for (const id of SET_IDS) { expect(setMembers(id), id).toHaveLength(4); for (const m of setMembers(id)) expect(visitCard(m)!.group).toBe('passive'); }
    expect(setMembers('wellness').sort()).toEqual(['business_class', 'free_pizza_friday', 'office_snack_stash', 'team_lunch']);
  });
  it('two, three and four of a set add up their tiers, and act on the stats', () => {
    const base = { agent: agent('rogue'), level: 5, revive: false, seniority: 0 };
    const two = { ...base, owned: { blood_donation: 1, office_thistles: 1 } };
    expect(activeSets(two.owned)).toEqual([{ id: 'politics', n: 2, tiers: [2], bonus: SETS.politics.tiers[0]!.bonus }]);
    const without = agentStats({ ...base, owned: { blood_donation: 1, office_thistles: 1 }, rules: 1 });
    expect(agentStats(two).mods.lifesteal).toBe(without.mods.lifesteal + 4);
    const four = agentStats({ ...base, owned: { blood_donation: 1, office_thistles: 1, whistleblower: 1, team_building: 1 } });
    expect([four.mods.lifesteal, four.mods.thorns, four.mods.doubleStrike]).toEqual([8 + 4, 15 + 10, 10 + 5]);
    expect(agentStats({ ...base, owned: { espresso_policy: 1, flexible_hours: 1, hot_desk: 1, burnout_culture: 1 } }).mods.ambush).toBe(true);
  });
  it('a fight played before P7 (rules 1) has no sets, so it replays as it was', () => {
    const v = { agent: agent('rogue'), level: 5, revive: false, seniority: 0, owned: { free_pizza_friday: 1, office_snack_stash: 1 } };
    expect(agentStats({ ...v, rules: 1 }).stats.hp).toBeLessThan(agentStats(v).stats.hp);
    expect(BUILD_RULES).toBe(3); // CA rest: rules 3 plays the Merger hooks and stops the Chaperone's echo
  });
  it('the Admin set pays its reroll and Shred once, the moment the tier is reached', () => {
    let c = atPick({ hazard_pay: 1, expense_account: 1 }, { rerolls: 0, shreds: 0 });
    c = { ...c, siteVisit: { ...visit(c), offer: ['red_tape_dispenser', 'peer_review', 'fireball'] } };
    c = chooseOffer(c, 0);
    expect([visit(c).rerolls, visit(c).shreds ?? 0]).toEqual([1, 0]);
    expect(visit(c).notes.some(n => /Admin ×3/.test(n.s))).toBe(true);
  });
});

describe('Mergers and Acquisitions (docs/58 §6.3)', () => {
  it('eight Mergers, each an evolved v1 active plus a passive catalyst', () => {
    expect(MERGERS.map(m => m.id)).toEqual(['burnout', 'cold_shoulder', 'static_office', 'toxic_positivity', 'paper_trail', 'star_performer', 'policy_update', 'restructuring']);
    expect(MERGERS.map(m => [m.merger!.active, m.merger!.catalyst])).toEqual([['fireball', 'espresso_policy'], ['ice_shard', 'ergonomic_workshop'], ['chain_lightning', 'office_thistles'],
      ['poison_cloud', 'blood_donation'], ['paper_cut', 'peer_review'], ['throwing_stars', 'team_building'], ['arcane_memo', 'cross_training'], ['meteor', 'constructive_feedback']]);
  });
  it('an evolved active and its catalyst put the proposal in the first slot of the next hand; filing it replaces the active, the catalyst stays', () => {
    expect(mergerReady({ fireball: 4, espresso_policy: 1 })).toBeUndefined();
    expect(mergerReady({ fireball: 5, espresso_policy: 1 })?.id).toBe('burnout');
    let c = atPick({ fireball: 5, espresso_policy: 1, paper_cut: 2 });
    expect(visit(c).offer![0]).toBe('burnout');
    expect(autoPick(visit(c))).toBe(0); // Auto always files a Merger
    c = chooseOffer(c, 0, true);
    const v = visit(c);
    expect(v.owned).toEqual({ burnout: 1, espresso_policy: 1, paper_cut: 2 });
    expect(v.notes.some(n => /Merger approved/.test(n.s))).toBe(true);
    // It fires Inferno (Lv 5) every 2nd action, its Burn stacking twice (rules 3; rules 2 kept P7's), and still counts in Facilities.
    expect(agentStats(v).mods.skills).toContainEqual({ id: 'fireball', level: 5, every: 2, burnStacks: 2 });
    expect(agentStats({ ...v, rules: 2 }).mods.skills).toContainEqual({ id: 'fireball', level: 5, every: 2 });
    expect(deptBonus({ burnout: 1, ice_shard: 1 })).toEqual([{ dept: 'facilities', n: 2, pct: 10 }]);
    // A merged active is not dealt again.
    expect(offerPool(v).map(k => k.id)).not.toContain('fireball');
  });
  it('a Merger replays from its snapshot and its hits are the evolved skill\u2019s', () => {
    let c = atPick({ throwing_stars: 5, team_building: 1 });
    c = chooseOffer(c, 0, true);
    const v = visit(c);
    expect(agentStats(v).mods.skills!.filter(k => k.id === 'throwing_stars')).toHaveLength(2); // Star Performer: two volleys
    const f: Fight = { foes: [{ type: 'ogre_bouncer', scale: 4, hp: 4, hit: 0.5, role: 'foe' }], hero: { hp: v.hp, level: v.level, owned: v.owned, revive: false, rules: 2 }, won: false };
    const a = fightResult(v, 8, f), b = fightResult(v, 8, JSON.parse(JSON.stringify(f)) as Fight);
    expect(JSON.stringify(a.events)).toBe(JSON.stringify(b.events));
    expect(a.events.some(e => e.special === 'throwing_stars')).toBe(true);
  });
  it('the Server Closet deals a Merger proposal when one is ready, else a Rare-or-better hand', () => {
    const s1 = eventById('S1')!;
    expect(s1.choices[0]!.outcomes[0]!.ops).toEqual([{ op: 'pick', min: 'merger' }]);
    const c = atPick({ ice_shard: 5, ergonomic_workshop: 2 }, { picks: ['merger'] });
    expect(visit(c).offer![0]).toBe('cold_shoulder');
    const d = atPick({ ice_shard: 3 }, { picks: ['merger'] });
    expect(d.siteVisit!.offer!.every(id => ['rare', 'epic'].includes(visitCard(id)!.rarity))).toBe(true);
  });
});

describe('control: Shred, pins, the Epic pity, Auto-pick presets (docs/58 §6.5)', () => {
  it('one Shred a visit: the card leaves the pool and the hand redeals', () => {
    expect(visit(go('shred')).shreds).toBe(VISIT.shreds);
    const c = atPick({ fireball: 1 }, { shreds: 1 });
    const id = visit(c).offer![1]!;
    const s = shredOffer(c, 1);
    expect(visit(s).shredded).toEqual([id]);
    expect(offerPool(visit(s)).map(k => k.id)).not.toContain(id);
    expect(() => shredOffer(s, 0)).toThrow(/No Shred/);
  });
  it('pins: one from Seniority 3, two from 8; they are dealt in the first hand of the visit', () => {
    expect([pinSlots(2), pinSlots(3), pinSlots(7), pinSlots(8)]).toEqual([0, 1, 1, 2]);
    const days = 15 * (8 * 9) / 2; // Seniority 8
    let c = at('pins', 8, days);
    expect(() => setPins(c, 'knight_a_01', ['non_compete'])).toThrow(/cannot be pinned/);
    c = setPins(c, 'knight_a_01', ['meteor', 'sig_knight', 'peer_review']);
    expect(c.siteVisits!.agents['knight_a_01']!.pins).toEqual(['meteor', 'sig_knight']);
    expect(pinnable('knight', 8).some(k => k.id === 'sig_mage')).toBe(false);
    c = beginVisit(c, { card: 'knight_a_01', cls: 'knight', name: 'K', look: 'knight_a_01' }, 0);
    expect(visit(c).pins).toEqual(['meteor', 'sig_knight']);
    c = autoStep(autoStep(c));
    expect(visit(c).stage).toBe('pick');
    expect(visit(c).offer!.slice(0, 2)).toEqual(['meteor', 'sig_knight']);
  });
  it('the Epic pity is visible and keeps its promise: a pick without an Epic raises it, the pick after the last holds one', () => {
    let c = atPick({ fireball: 1 });
    expect(epicMeter(visit(c))).toEqual({ pity: 0, within: EPIC_PITY.max + 1 });
    c = { ...c, siteVisit: { ...visit(c), offer: ['peer_review', 'fireball', 'office_snack_stash'], picks: ['level', 'level'] } };
    c = chooseOffer(c, 0);
    expect(visit(c).epicPity).toBe(1);
    for (let k = 0; k < 40; k++) {
      const v = { ...visit(c), epicPity: EPIC_PITY.max, offerN: k, picks: ['level' as const], offer: undefined };
      expect(drawOffer(v).some(id => visitCard(id)!.rarity === 'epic'), `hand ${k}`).toBe(true);
    }
    const e = { ...visit(c), offer: ['hostile_takeover', 'peer_review', 'fireball'], picks: ['level' as const] };
    expect(visit(chooseOffer({ ...c, siteVisit: e }, 1)).epicPity).toBeUndefined();
    // With every Epic held, the meter is gone.
    expect(epicMeter({ ...visit(c), owned: { hostile_takeover: 1, middle_management: 1, burnout_culture: 1 } })).toBeNull();
  });
  it('Auto-pick presets lean Auto\u2019s choice, are saved for the next visit, and never change a draw', () => {
    const v = visit(atPick({ fireball: 2, paper_cut: 1 }));
    expect(autoScore(v, 'office_snack_stash', 'survival')).toBeGreaterThan(autoScore(v, 'office_snack_stash', 'balanced'));
    expect(autoScore(v, 'mandatory_fun_day', 'damage')).toBeGreaterThan(autoScore(v, 'mandatory_fun_day', 'balanced'));
    expect(autoScore(v, 'fireball', 'damage')).toBeGreaterThan(autoScore(v, 'fireball', 'survival'));
    expect(autoScore(v, 'performance_bonus')).toBeLessThan(10);
    let c = setPreset(go('preset'), 'survival');
    expect([visit(c).preset, c.siteVisits!.preset]).toEqual(['survival', 'survival']);
    expect(beginVisit({ ...c, siteVisit: undefined }, agent('mage'), 0).siteVisit!.preset).toBe('survival');
    c = setPreset(c, 'balanced');
    expect([visit(c).preset, c.siteVisits!.preset]).toEqual([undefined, undefined]);
    const a = setPreset(go('det'), 'damage'), b = go('det');
    expect(JSON.stringify(drawOffer({ ...visit(a), picks: ['level'] }))).toBe(JSON.stringify(drawOffer({ ...visit(b), picks: ['level'] })));
  });
});

describe('the new cards do what they say (docs/58 §6.2)', () => {
  const base = { agent: agent('barbarian'), level: 10, revive: false, seniority: 0 };
  it('per-fight effects read the fight\u2019s own inputs: an elite, the Overtime day, the HP walking in', () => {
    const plain = agentCombatant({ ...base, owned: { lanyard_of_authority: 1, whistleblower: 1 } }, 500);
    const elite = agentCombatant({ ...base, owned: { lanyard_of_authority: 1, whistleblower: 1 } }, 500, undefined, 1, undefined, 0, { elite: true });
    expect(elite.me.stats.atk / plain.me.stats.atk).toBeCloseTo(1.15, 6);
    expect(elite.mods.thorns - plain.mods.thorns).toBe(25);
    expect(fightCtx([{ type: 'goblin_grunt', scale: 1, hp: 1, hit: 1, role: 'elite' }], 10)).toEqual({ elite: true, day: 10 });
    const ot = agentCombatant({ ...base, owned: { overtime_approved: 1 } }, 500, undefined, 1, undefined, 0, { day: 40 });
    expect(ot.me.stats.atk / agentCombatant({ ...base, owned: { overtime_approved: 1 } }, 500).me.stats.atk).toBeCloseTo(1.2, 6);
    const max = Math.round(agentStats({ ...base, agent: agent('barbarian'), owned: { sen_barbarian: 1 } }).stats.hp);
    const low = agentCombatant({ ...base, owned: { sen_barbarian: 1 } }, Math.floor(max / 3)), high = agentCombatant({ ...base, owned: { sen_barbarian: 1 } }, max);
    expect(low.me.stats.atk / high.me.stats.atk).toBeCloseTo(1.25, 6);
  });
  it('build effects: Morale Officer, Golden Handshake, Synergy Consultant, Inbox Zero, Thought Leadership', () => {
    expect(agentStats({ ...base, owned: { morale_officer: 1 } }).stats.atk / agentStats({ ...base, owned: {} }).stats.atk).toBeCloseTo(1.09, 6);
    expect(agentStats({ ...base, owned: { severance_package: 1, golden_handshake: 1 }, revive: true }).mods.reviveHpPct).toBe(60);
    expect(deptBonus({ fireball: 1, ice_shard: 1, synergy_consultant: 1 })).toEqual([{ dept: 'facilities', n: 2, pct: 25 }]);
    expect(agentStats({ ...base, owned: { fireball: 1, ice_shard: 1, synergy_consultant: 1 } }).mods.skillPower).toBeCloseTo(1.25, 6);
    expect(agentStats({ ...base, owned: { fireball: 1, inbox_zero: 1 } }).mods.skills![0]).toEqual({ id: 'fireball', level: 1, offset: 1 });
    expect(activeSlotsOf({ sen_mage: 1 })).toBe(5);
    expect(offerPool({ agent: agent('mage'), owned: { severance_package: 1 } }).map(k => k.id)).toContain('golden_handshake');
    expect(offerPool({ agent: agent('mage'), owned: {} }).map(k => k.id)).not.toContain('golden_handshake');
    expect(offerPool({ agent: agent('mage'), owned: {} }).map(k => k.id)).not.toContain('unpaid_intern'); // needs a Chaperone (Field Agents)
  });
  it('the morning walk: Business Class heals, Burnout Culture costs, never below 1 HP', () => {
    const c = go('walk');
    const v = { ...visit(c), day: 5, stage: 'morning' as const, owned: { business_class: 1 } };
    v.hp = 10;
    const healed = visit(rollDay({ ...c, siteVisit: v })).hp;
    expect(healed).toBe(10 + Math.round(maxHpOf(v) * 0.02));
    const w = { ...v, owned: { burnout_culture: 1 }, hp: 2 };
    expect(visit(rollDay({ ...c, siteVisit: w })).hp).toBe(1);
  });
  it('filing effects: the Red Tape Dispenser, Middle Management, the Exclusivity Deal', () => {
    let c = atPick({}, { redTape: 1, rerolls: 2, offer: ['red_tape_dispenser'] });
    c = { ...c, siteVisit: { ...visit(c), offer: ['red_tape_dispenser', 'peer_review', 'fireball'] } };
    expect(visit(chooseOffer(c, 0)).redTape).toBe(2);
    const m = { ...visit(c), offer: ['middle_management', 'peer_review', 'fireball'] };
    const mm = visit(chooseOffer({ ...c, siteVisit: m }, 0));
    expect(mm.rerolls).toBe(0);
    const log: DayLog = { day: 8, kind: 'mystery' };
    const rr = { ...mm }; applyOps(c, rr, [{ op: 'reroll', n: 1 }], log, createRng('x'));
    expect(rr.rerolls).toBe(0);
    const ex = { ...visit(c), day: 8 }; applyOps(c, ex, [{ op: 'pact', id: 'exclusivity_deal' }], log, createRng('x'));
    expect(ex.owned.exclusivity_deal).toBe(1);
    expect(offerPool(ex).every(k => k.active)).toBe(true);
    expect(offerPool({ ...ex, day: 13 }).some(k => !k.active)).toBe(true);
  });
  it('Performance Bonus adds a quarter to the visit\u2019s Intel, never gold', () => {
    const c = go('intel');
    const v = { ...visit(c), stage: 'over' as const, ended: { home: false, day: 5 }, tally: { ...visit(c).tally, intel: 20 } };
    const plain = reportOf({ ...c, siteVisit: v }, 0), bonus = reportOf({ ...c, siteVisit: { ...v, owned: { performance_bonus: 1 } } }, 0);
    // v2 P9: the visit's Intel is docs/58 §9.1's whole table now (20 from events, 5 days); the bonus adds a quarter of it.
    expect([plain.intelFrom!.events, plain.intelPoints, bonus.intelPoints]).toEqual([20, 25, Math.round(25 * 1.25)]);
    expect(bonus.gold).toBe(plain.gold);
  });
});

describe('pacts (docs/58 §6.2): three more, offered by events, never signed by Auto', () => {
  it('the Leaver\u2019s Card, Hot Desking and Coffee With the Competition offer one each; Auto walks past', () => {
    const want: Record<string, string> = { M11: 'golden_parachute', M12: 'zero_hours_contract', M22: 'exclusivity_deal' };
    for (const [id, card] of Object.entries(want)) {
      const e = eventById(id)!;
      const i = e.choices.findIndex(ch => ch.pact);
      expect(e.choices[i]!.outcomes[0]!.ops, id).toEqual([{ op: 'pact', id: card }]);
      expect(autoChoice(e, { day: 6, chapter: 1, hp: 50, cash: 300, redTape: 3, owned: { fireball: 1, office_snack_stash: 1 } }, 100)).not.toBe(i);
    }
    const c = go('pact');
    const v = { ...visit(c), day: 6, stage: 'event' as const, event: { id: 'M11' }, last: { day: 6, kind: 'mystery' as const, event: { id: 'M11' } } };
    const i = eventById('M11')!.choices.findIndex(ch => ch.pact);
    const after = visit(chooseEvent({ ...c, siteVisit: v }, i));
    expect([after.owned.golden_parachute, after.revive]).toEqual([1, true]);
    expect(maxHpOf(after)).toBeLessThan(maxHpOf(v));
  });
});

describe('saves and replays (docs/58 §16)', () => {
  it('every fight saved before P7 replays to the same result, event for event', () => {
    const list = (p6 as unknown as { fights: { seed: string; agent: Agent; seniority: number; day: number; fight: Fight; fp: string }[] }).fights;
    expect(list.length).toBeGreaterThan(60);
    // v0.31 hotfix 002: a foe without its own name now fights under its display name, not its id (the fixture was
    // recorded with ids). Map the names back to ids and every fight still matches, event for event.
    const names = CONTENT.monsters.map(m => [m.name, m.id] as const).sort((a, b) => b[0].length - a[0].length);
    const asRecorded = (r: unknown) => { let s = JSON.stringify(r); for (const [n, id] of names) s = s.split(n).join(id); return JSON.parse(s) as unknown; };
    const diff = list.filter(x => fingerprint(asRecorded(fightResult({ seed: x.seed, agent: x.agent, seniority: x.seniority }, x.day, JSON.parse(JSON.stringify(x.fight)) as Fight))) !== x.fp).length;
    expect(diff).toBe(0);
    // A saved fight from then still has no rules field after a load, so it keeps replaying as it was.
    const f = list[0]!.fight;
    const v = repairSiteVisit({ ...visit(go('rules')), stage: 'dusk', day: list[0]!.day, last: { day: list[0]!.day, kind: 'enemy', fight: f } })!;
    expect(v.last!.fight!.hero.rules).toBeUndefined();
  });
  it('the new fields are optional and repaired; junk falls back; a visit stays under 6 KB', () => {
    const c = setPreset(atPick({ burnout: 1, espresso_policy: 1 }, { epicPity: 3, pins: ['meteor'], setGrants: [53], fullHeal: true }), 'damage');
    const loaded = decodeSave(encodeSave(c));
    expect(loaded.siteVisit).toEqual(visit(c));
    expect(loaded.siteVisits!.preset).toBe('damage');
    const junk = repairSiteVisit({ ...visit(c), epicPity: 'x', pins: ['nope', 5], preset: 'turbo', setGrants: 'no', fullHeal: 1, owned: { fireball: 5, burnout: 1 } })!;
    expect([junk.epicPity, junk.pins, junk.preset, junk.setGrants, junk.fullHeal]).toEqual([undefined, undefined, undefined, undefined, undefined]);
    expect(junk.owned).toEqual({ burnout: 1 }); // a Merger replaced its active
    expect(repairSiteVisits({ ...c.siteVisits, preset: 'turbo', agents: { k: { days: 3, best: 1, pins: ['meteor'] } } })!.agents.k).toEqual({ days: 3, best: 1 }); // no pin below Seniority 3
    const long = playOut(go('size', 'paladin'));
    expect(encodeSave(long).length - encodeSave({ ...long, siteVisit: undefined }).length).toBeLessThan(6144);
  });
  it('every golden save still loads', () => {
    for (const f of (readdirSync('tests/fixtures/saves') as string[]).filter(x => x.endsWith('.json'))) {
      const c = decodeSave(readFileSync(`tests/fixtures/saves/${f}`, 'utf8') as string);
      expect(c, f).toBeTruthy();
    }
  });
  it('a visit replays from its seed and its choices; two runs are byte-identical', () => {
    const a = playOut(go('det2', 'cleric')), b = playOut(go('det2', 'cleric'));
    expect(JSON.stringify(a.siteVisit)).toBe(JSON.stringify(b.siteVisit));
  });
});
