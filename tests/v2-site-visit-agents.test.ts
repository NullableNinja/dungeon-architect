// Competitor Analysis v2 P8 (docs/58 §5, §16): Field Agents. The roster and recruiting (Case Files, Exit Interview
// walk-ins, referrals; a second copy is a Training point), perks, Seniority milestones, Training Records, the Field Kit
// (grades, merge, Auto-equip, the stat cap, finds and drops), the Chaperone as a second crew Combatant (risk 3), the
// Album's capped bonus; saves stay optional, repaired and small; fights with a Chaperone replay exactly.
import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon } from '../src/v04/engine/dungeon';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import {
  agentStats, applicants, autoStep, beginVisit, deptAt, fightResult, fileReport, itemsOf, maxHpOf, playOut, previewKind, repairSiteVisits, reportOf, startAgentVisit, startVisit,
  type Fight, type FieldAgent, type SiteVisitState,
} from '../src/v04/engine/siteVisit';
import {
  addItems, agentOnRoster, albumCopies, autoEquip, chapSkillOf, chaperoneFor, equip, fieldRating, fieldStart, kitCards, mergeAll, pageClosed, personalityOf, recruitHero, recruitReferral,
  rosterOf, setChaperone, slotKey, train, trainingPoints,
} from '../src/v04/engine/siteVisitAgents';
import { drawOffer } from '../src/v04/engine/siteVisitCore';
import { FIELD, PERKS, PERSONALITY_IDS, VISIT } from '../src/v04/engine/siteVisitData';

function at(seed: string): CompanyState {
  const c = newCompany(seed);
  const done = [1, 2, 3].map(n => ({ ...(n === 1 ? c.dungeons[0]! : newDungeon(c.seed, n, 0)), cleared: true }));
  const base: CompanyState = { ...c, dungeons: [...done, { ...newDungeon(c.seed, 4, 0), raidsWon: 3 }], seen: ['unlocks:baseline'] };
  return { ...base, siteVisits: deptAt(base, 0)! };
}
const hero = (card: string) => ({ card, cls: card.split('_')[0] as 'knight', name: `Agent ${card}`, look: card });
const dept = (c: CompanyState) => deptAt(c, 0)!;
const visit = (c: CompanyState): SiteVisitState => c.siteVisit!;

describe('the roster and recruiting (docs/58 §5.1 [C7])', () => {
  it('a Case Files hero joins their slot (class and look family); a second copy is a Training point', () => {
    let c = recruitHero(at('r1'), hero('knight_a_03'), 0).company;
    expect(rosterOf(dept(c)).map(a => slotKey(a.card))).toEqual(['knight_a']);
    // v0.22 QA VQ-02: a second copy is a Case Files card, and it pays once.
    expect(() => recruitHero(c, hero('knight_a_07'), 0)).toThrow(/Case Files/);
    c = { ...c, album: { ...c.album, knight_a_07: 1 } };
    const dup = recruitHero(c, hero('knight_a_07'), 0);
    expect(dup.duplicate).toBe(true);
    expect(rosterOf(dept(dup.company))[0]!.points).toBe(1);
    expect(() => recruitHero(dup.company, hero('knight_a_07'), 0)).toThrow(/Already filed/);
    c = recruitHero(dup.company, hero('knight_b_02'), 0).company;
    expect(rosterOf(dept(c)).map(a => slotKey(a.card))).toEqual(['knight_a', 'knight_b']);
    expect(() => recruitHero(c, hero('knight_a_03'), 0)).toThrow(/Already/);
    expect(pageClosed(dept(c), 'knight')).toBe(true);
  });
  it('a referral recruits at Seniority 1; referrals come from a CEO beaten with a voucher, and defectors count', () => {
    let c = at('r2');
    expect(() => recruitReferral(c, hero('mage_a_01'), 0)).toThrow(/No referral/);
    c = { ...c, siteVisits: { ...dept(c), referrals: 1, defectors: 1 } };
    c = recruitReferral(c, hero('mage_a_01'), 0).company;
    expect(dept(c).agents['mage_a_01']!.days).toBe(VISIT.seniorityDays);
    expect([dept(c).referrals, dept(c).defectors]).toEqual([undefined, 1]);
    c = recruitReferral(c, hero('cleric_b_04'), 0).company;
    expect(dept(c).defectors).toBeUndefined();
  });
  it('sending an applicant recruits them when their slot is free; a roster agent is sent by name', () => {
    const c0 = at('r3');
    const a = applicants(c0, 0)[0]!;
    const c = startVisit(c0, 0, 0);
    expect(agentOnRoster(dept(c), a.card)).toBeTruthy();
    expect(visit(c).chaperone).toMatchObject({ key: 'intern', type: 'slime_intern', level: 1, skill: 'mop' });
    expect(visit(c).owned[`perk_${personalityOf(a.card).toLowerCase()}`]).toBe(1);
    const d = startAgentVisit({ ...c, siteVisit: undefined }, a.card, 0);
    expect(visit(d).agent.card).toBe(a.card);
    expect(() => startAgentVisit({ ...c, siteVisit: undefined }, 'nobody', 0)).toThrow(/Not on the roster/);
  });
});

describe('perks, Seniority milestones and Training Records (docs/58 §5.2–5.3)', () => {
  it('twelve personalities, twelve perks, each a hidden card the build carries', () => {
    expect(PERSONALITY_IDS).toHaveLength(12);
    for (const p of PERSONALITY_IDS) expect(PERKS[p].length).toBeGreaterThan(0);
    const v = { agent: hero('knight_a_01'), level: 1, revive: false, seniority: 0 };
    expect(agentStats({ ...v, owned: { perk_hearty: 1 } }).stats.hp / agentStats({ ...v, owned: {} }).stats.hp).toBeCloseTo(1.08, 6);
    expect(agentStats({ ...v, owned: { perk_greedy: 1 } }).gold).toBe(20);
  });
  it('Methodical shows four cards in the first hand; Cautious sees tomorrow; Fidgety and Dramatic add a reroll; Seniority 6 another', () => {
    const c = beginVisit(at('m1'), hero('rogue_a_01'), 0);
    const v = { ...visit(c), owned: { perk_methodical: 1 }, picks: ['start' as const], offerN: 0 };
    expect(drawOffer(v)).toHaveLength(4);
    const tomorrow = previewKind({ ...visit(c), day: 4, owned: { perk_cautious: 1 } }, 5);
    expect(tomorrow).not.toBeNull();
    expect(previewKind({ ...visit(c), day: 4, owned: {} }, 5)).toBeNull();
    let d = recruitHero(at('m2'), hero('bard_a_01'), 0).company;
    const a = { ...rosterOf(dept(d))[0]!, personality: 'FIDGETY' as const };
    d = { ...d, siteVisits: { ...dept(d), roster: [a], agents: { bard_a_01: { days: 15 * 21, best: 0 } } } }; // Seniority 6
    expect(fieldStart(d, dept(d), a, 6).rerolls).toBe(VISIT.rerolls + 2);
  });
  it('a point every two Seniority levels and per duplicate; each record once', () => {
    let c = recruitHero(at('t1'), hero('cleric_a_02'), 0).company;
    expect(trainingPoints(dept(c), rosterOf(dept(c))[0]!)).toBe(0);
    c = { ...c, siteVisits: { ...dept(c), agents: { cleric_a_02: { days: 15 * 3, best: 0 } } } }; // Seniority 2
    expect(trainingPoints(dept(c), rosterOf(dept(c))[0]!)).toBe(1);
    c = train(c, 'cleric_a_02', 'redTape', 0);
    expect(() => train(c, 'cleric_a_02', 'secondWind', 0)).toThrow(/No Training Record point/);
    c = recruitHero({ ...c, album: { ...c.album, cleric_a_09: 1 } }, hero('cleric_a_09'), 0).company; // a duplicate (a Case Files card): +1
    c = train(c, 'cleric_a_02', 'specialism', 0, 'compliance');
    const a = rosterOf(dept(c))[0]!;
    expect(a.training).toEqual({ redTape: true, specialism: 'compliance' });
    const f = fieldStart(c, dept(c), a, 2);
    expect(f.redTape).toBe(VISIT.redTapeStart + 1);
    expect(f.owned.train_spec_compliance).toBe(1);
    expect(() => train(c, 'cleric_a_02', 'redTape', 0)).toThrow(/already/);
  });
});

describe('the Field Kit (docs/58 §5.4)', () => {
  it('items persist, equip one a slot, merge three into the next grade, Auto-equip the best', () => {
    let c = recruitHero(at('k1'), hero('ranger_a_01'), 0).company;
    c = { ...c, siteVisits: addItems(dept(c), [{ d: 'kit_stapler', g: 1 }, { d: 'kit_stapler', g: 1 }, { d: 'kit_stapler', g: 1 }, { d: 'kit_umbrella', g: 2 }, { d: 'kit_mug', g: 1 }], 'k1') };
    expect(dept(c).items).toHaveLength(5);
    c = mergeAll(c, 0);
    expect(dept(c).items!.map(i => `${i.d}:${i.g}`).sort()).toEqual(['kit_mug:1', 'kit_stapler:2', 'kit_umbrella:2']);
    c = autoEquip(c, 'ranger_a_01', 0);
    const a = rosterOf(dept(c))[0]!;
    expect(Object.keys(a.kit!).sort()).toEqual(['trinket', 'weapon']);
    expect(dept(c).items!.find(i => i.u === a.kit!.weapon)!.d).toBe('kit_umbrella'); // a rare design wins a grade tie
    expect(kitCards(dept(c), a)).toEqual({ kit_umbrella: 1, kit_mug: 1 });
    // One item, one wearer.
    c = recruitHero(c, hero('mage_a_01'), 0).company;
    expect(() => equip(c, 'mage_a_01', a.kit!.weapon!, 'weapon', 0)).toThrow(/wearing/);
    expect(() => equip(c, 'ranger_a_01', a.kit!.trinket!, 'weapon', 0)).toThrow(/another slot/);
  });
  it('a whole kit adds at most +15% to a stat', () => {
    const v = { agent: hero('rogue_a_01'), level: 1, revive: false, seniority: 0 };
    const plain = agentStats({ ...v, owned: {} }).stats.atk;
    expect(agentStats({ ...v, owned: { kit_stapler: 4 } }).stats.atk / plain).toBeCloseTo(1.15, 6); // 4 × 5% capped at 15%
  });
  it('a visit files what it found, a rare item for a CEO and sometimes a common one for an elite; the Training record lifts a slot', () => {
    const c = beginVisit(at('k2'), hero('mage_a_01'), 0);
    const v = { ...visit(c), found: ['kit_jacket'], tally: { ...visit(c).tally, bosses: 1, fixedElites: 2 } };
    const items = itemsOf(v);
    expect(items[0]).toBe('kit_jacket');
    expect(items.filter(id => ['kit_umbrella', 'kit_hardhat', 'kit_inkwell', 'kit_bicycle'].includes(id)).length).toBeGreaterThanOrEqual(1);
    const over = { ...c, siteVisit: { ...v, stage: 'over' as const, ended: { home: false, day: 31 } } };
    expect(reportOf(over, 0).items).toEqual(items);
    const filed = fileReport(over, 0);
    expect(dept(filed).items!.map(i => i.d).sort()).toEqual([...items].sort());
  });
});

describe('the Chaperone (docs/58 §5.5, §16 risk 3: a second crew Combatant)', () => {
  it('species skills by special; the level is visits joined (1–10); the crew member\u2019s level and gear never count', () => {
    expect([chapSkillOf('slime_intern'), chapSkillOf('goblin_grunt'), chapSkillOf('spider_hr'), chapSkillOf('imp_marketing')]).toEqual(['mop', 'trip', 'file', 'market']);
    let c = recruitHero(at('ch1'), hero('paladin_a_01'), 0).company;
    const m = c.monsters[0]!;
    c = setChaperone(c, 'paladin_a_01', m.uid, 0);
    const a = rosterOf(dept(c))[0]!;
    const one = chaperoneFor(c, dept(c), a);
    expect(one).toMatchObject({ key: m.uid, type: m.type, level: 1 });
    const strong = { ...c, monsters: c.monsters.map(x => (x.uid === m.uid ? { ...x, level: 99, gear: { weapon: 'w1' } } : x)) };
    expect(chaperoneFor(strong, dept(strong), a)).toEqual(one);
    const vet = { ...c, siteVisits: { ...dept(c), chaps: { [m.uid]: 30 } } };
    expect(chaperoneFor(vet, dept(vet), a).level).toBe(FIELD.chapMaxLevel);
    expect(() => setChaperone(c, 'paladin_a_01', 'm:none', 0)).toThrow(/crew/);
  });
  it('fights as a second crew unit that cannot fall or hurt, never the front; its fight replays; its visits are counted', () => {
    let c = startVisit(at('ch2'), 0, 0);
    let fought: Fight | undefined;
    for (let i = 0; i < 400 && !fought; i++) { c = autoStep(c); if (visit(c).last?.fight?.hero.chap) fought = visit(c).last!.fight; }
    expect(fought).toBeTruthy();
    const v = visit(c);
    const res = fightResult(v, v.last!.day, fought!);
    expect(res.units.filter(u => u.side === 'crew').map(u => u.id)).toEqual(['c', 'k']);
    expect(res.finalHp.k).toBeGreaterThan(1e8);
    const again = fightResult(v, v.last!.day, JSON.parse(JSON.stringify(fought)) as Fight);
    expect(JSON.stringify(again.events)).toBe(JSON.stringify(res.events));
    const chapHits = res.events.filter(e => e.kind === 'damage' && e.actor === 'k').map(e => e.amount ?? 0);
    expect(chapHits.every(n => n <= 2)).toBe(true);
    c = playOut(c);
    const filed = fileReport(c, 0);
    expect(dept(filed).chaps?.intern).toBe(1);
  });
});

describe('the Album (docs/58 §5.6) and the paper doll', () => {
  it('+0.5% to every stat per recruited agent, at most +5%; the Field rating moves with the kit', () => {
    let c = at('a1');
    const cards = ['knight_a_01', 'knight_b_01', 'mage_a_01', 'mage_b_01', 'cleric_a_01', 'cleric_b_01', 'rogue_a_01', 'rogue_b_01', 'ranger_a_01', 'ranger_b_01', 'bard_a_01', 'bard_b_01'];
    for (const k of cards) c = recruitHero(c, hero(k), 0).company;
    expect(albumCopies(dept(c))).toBe(FIELD.albumMax);
    const a = rosterOf(dept(c))[0]!;
    const f = fieldStart(c, dept(c), a, 0);
    expect(f.owned.album_bonus).toBe(10);
    const v = { agent: a, level: 1, revive: false, seniority: 0 };
    expect(agentStats({ ...v, owned: { album_bonus: 10 } }).stats.atk / agentStats({ ...v, owned: {} }).stats.atk).toBeCloseTo(1.05, 6);
    const before = fieldRating(c, dept(c), a);
    c = { ...c, siteVisits: addItems(dept(c), [{ d: 'kit_boots', g: 1 }], 'a1') };
    c = autoEquip(c, a.card, 0);
    expect(fieldRating(c, dept(c), a)).toBeLessThan(fieldRating(c, dept(c), rosterOf(dept(c))[0]!) + 1);
    expect(fieldRating(c, dept(c), rosterOf(dept(c))[0]!)).toBeGreaterThan(before);
  });
});

describe('saves (docs/58 §16): optional, repaired, under 6 KB', () => {
  it('a full roster with kit round-trips; junk falls back; old saves have no roster', () => {
    let c = at('s1');
    for (const k of ['knight_a_01', 'knight_b_01', 'mage_a_01', 'mage_b_01', 'cleric_a_01', 'cleric_b_01', 'rogue_a_01', 'rogue_b_01', 'ranger_a_01', 'ranger_b_01', 'bard_a_01', 'bard_b_01', 'paladin_a_01', 'paladin_b_01', 'barbarian_a_01', 'barbarian_b_01'])
      c = recruitHero(c, hero(k), 0).company;
    c = { ...c, siteVisits: { ...addItems(dept(c), Array.from({ length: 40 }, (_, i) => ({ d: ['kit_stapler', 'kit_jacket', 'kit_mug', 'kit_broom'][i % 4]!, g: 1 + (i % 3) })), 's1'), referrals: 2 } };
    for (const a of rosterOf(dept(c)).slice(0, 4)) c = autoEquip(c, a.card, 0);
    c = train({ ...c, siteVisits: { ...dept(c), roster: rosterOf(dept(c)).map((a, i) => (i ? a : { ...a, points: 2 })) } }, 'knight_a_01', 'start', 0, 'peer_review');
    c = setChaperone(c, 'knight_a_01', c.monsters[0]!.uid, 0);
    const loaded = decodeSave(encodeSave(c));
    expect(loaded.siteVisits).toEqual(dept(c));
    expect(encodeSave(c).length - encodeSave({ ...c, siteVisits: { ...dept(c), roster: undefined, items: undefined } }).length).toBeLessThan(6144);
    const junk = repairSiteVisits({ ...dept(c), roster: [{ card: 1 }, { card: 'knight_a_09', cls: 'knight', name: 'X', look: 'knight_a_09', personality: 'NOPE', kit: { weapon: 'zzz' } }, ...rosterOf(dept(c))], items: [{ u: 'x', d: 'nope', g: 9 }], chaps: { a: 'no' }, referrals: 99 })!;
    expect(junk.roster![0]).toEqual({ card: 'knight_a_09', cls: 'knight', name: 'X', look: 'knight_a_09', personality: 'METHODICAL' }); // its slot taken first; the later knight_a is dropped
    expect(junk.items).toBeUndefined();
    expect([junk.chaps, junk.referrals]).toEqual([undefined, FIELD.referralsMax]);
    expect(repairSiteVisits({ vouchers: 1, nextAt: null, started: 0, filed: 0, chapters: 1, best: {}, agents: {}, intel: 0 })!.roster).toBeUndefined();
  });
  it('a visit in progress with a Chaperone round-trips and its fight replays after a load', () => {
    let c = startVisit(at('s2'), 0, 0);
    for (let i = 0; i < 200 && !visit(c).last?.fight; i++) c = autoStep(c);
    const loaded = decodeSave(encodeSave(c)).siteVisit!;
    expect(loaded).toEqual(visit(c));
    const f = loaded.last!.fight!;
    expect(JSON.stringify(fightResult(loaded, loaded.last!.day, f).events)).toBe(JSON.stringify(fightResult(visit(c), visit(c).last!.day, visit(c).last!.fight!).events));
    expect(maxHpOf(loaded)).toBe(maxHpOf(visit(c)));
  });
  it('the roster type is what the UI reads', () => {
    const a: FieldAgent = { card: 'k', cls: 'knight', name: 'K', look: 'k', personality: 'SMUG' };
    expect(a.personality).toBe('SMUG');
  });
});
