// Competitor Analysis v2, phase P5 (docs/58 §3, §8, §16; change 20261225-claude-ca-v2-p5-001): the campaign of eight
// rival firms. Their content, premises by day half and leanings; named elites with traits; the CEO's two phases as
// chained `simulateBattle` calls (HP and damage-over-time carried, the battle engine unchanged) under a boardroom rule;
// the Nemesis on day 20 once a chapter (C5); dossier stars and their Intel; save fields with repair; determinism.
// @ts-ignore -- Node built-ins; the browser project has no Node types.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon } from '../src/v04/engine/dungeon';
import { MONSTERS } from '../src/v04/engine/data';
import { simulateBattle } from '../src/v04/engine/battle';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { nemesisIdentity } from '../src/v04/engine/nemesis';
import { pickAppearance } from '../src/v04/engine/appearances';
import {
  BOARDROOM, BOARDROOM_INCIDENTS, VISIT, agentCombatant, autoStep, beginVisit, carriedStatuses, clockOut, dayBattles, dayFights, deptAt, fileReport,
  fightResult, foeCombatant, playOut, reportOf, repairSiteVisit, repairSiteVisits, resolveDay, rollDay, type Agent, type SiteVisitState,
} from '../src/v04/engine/siteVisit';
import { AMBUSH_ELITES, CHAPTERS, RIVALS, RULE_IDS, STAR_INTEL, budget, nemesisDue, premisesOf, rivalOf, starCount, starsEarned } from '../src/v04/engine/siteVisitRivals';
import { FOE_POOLS } from '../src/v04/engine/siteVisitData';
import { CLASS_IDS, type ClassId } from '../src/v04/engine/types';
import { pinState, campaignProgress } from '../src/v04/ui/siteVisit/CompetitorMap';
import { roomUrl } from '../src/v04/ui/siteVisit/visitArt';

function at(seed: string, chapters = 8): CompanyState {
  const c = newCompany(seed);
  const done = [1, 2, 3].map(n => ({ ...(n === 1 ? c.dungeons[0]! : newDungeon(c.seed, n, 0)), cleared: true }));
  const base: CompanyState = { ...c, dungeons: [...done, { ...newDungeon(c.seed, 4, 0), raidsWon: 3 }], seen: ['unlocks:baseline'] };
  return { ...base, siteVisits: { ...deptAt(base, 0)!, chapters } };
}
const agent = (cls: ClassId, card = `card-${cls}`): Agent => ({ card, cls, name: 'Agent Test', look: pickAppearance(cls, card) });
const visit = (c: CompanyState): SiteVisitState => c.siteVisit!;
/** Jump a fresh visit to `day` (morning) with a strong build, and resolve it. */
function dayOf(c: CompanyState, day: number, extra: Partial<SiteVisitState> = {}): CompanyState {
  const v = visit(c);
  const kinds = Array.from({ length: day - 1 }, (_, i) => v.kinds[i] ?? 'enemy' as const);
  return resolveDay(rollDay({ ...c, siteVisit: { ...v, day, kinds, stage: 'morning', level: 14, owned: { fireball: 5, ice_shard: 5, meteor: 4, office_snack_stash: 5, ergonomic_workshop: 5 }, ...extra } }));
}

describe('the eight rivals (docs/58 §3.1): content, premises and leanings', () => {
  it('eight chapters in campaign order, each with two premises, two named elites, a CEO in two phases, a rule, five events and three stars', () => {
    expect(CHAPTERS).toBe(8);
    expect(VISIT.chapters).toBe(8);
    expect(RIVALS.map(r => r.id)).toEqual(['brimstone', 'undertow', 'ossuary', 'gildmaw', 'slagworks', 'spire', 'pandemonium', 'holdings']);
    expect(new Set(RIVALS.map(r => r.ceo.rule.id)).size).toBe(8);
    for (const r of RIVALS) {
      expect(r.premises).toHaveLength(2);
      expect(r.elites.map(e => e.day)).toEqual([10, 20]);
      for (const e of r.elites) { expect(MONSTERS[e.type], `${r.id} ${e.name}`).toBeTruthy(); expect(e.traitText.length).toBeGreaterThan(5); }
      expect(r.ceo.phases).toHaveLength(2);
      expect(RULE_IDS).toContain(r.ceo.rule.id);
      expect(r.events).toHaveLength(5);
      for (const line of [r.story.briefing, r.story.memo, r.story.finding, r.ceo.quote, r.ceo.exit, r.star.text]) expect(line.length).toBeGreaterThan(8);
      expect(r.pin.x).toBeGreaterThanOrEqual(0); expect(r.pin.x + (r.pin.w ?? 124)).toBeLessThanOrEqual(390);
    }
    expect(AMBUSH_ELITES).toHaveLength(6);
    expect(16 + AMBUSH_ELITES.length).toBe(22); // docs/58 §8.2: 22 elites
  });
  it('premises by day half: days 1–15 the first, 16–30 and Overtime the second', () => {
    expect(premisesOf(2, 1)).toBe('sewer'); expect(premisesOf(2, 15)).toBe('sewer');
    expect(premisesOf(2, 16)).toBe('postal'); expect(premisesOf(2, 30)).toBe('postal'); expect(premisesOf(2, 45)).toBe('postal');
    // The walk draws rooms from the art that exists: since CA-5 every rival walks its own premises (20261226-claude-h1-002).
    expect(roomUrl(0, 2).biome).toBe('sewer');
    expect(roomUrl(12, 2).biome).toBe('postal');
    for (let ch = 1; ch <= 8; ch++) expect(roomUrl(0, ch).biome, `chapter ${ch}`).toBe(premisesOf(ch, 1));
    expect(roomUrl(0, 1).biome).toBe('basement');
    for (let ch = 1; ch <= 8; ch++) for (let i = 0; i < 30; i++) expect(roomUrl(i, ch).sign.length).toBeGreaterThan(2);
  });
  it('each rival leans one way: its foes, elites or CEO use its own numbers; foes grow ×1.08 a chapter (C1)', () => {
    const foes = (ch: number, day: number, cls: ClassId = 'knight') => visit(dayOf(beginVisit(at(`lean-${ch}`), agent(cls), 0, { chapter: ch }), day)).last!.fight!.foes;
    // Undertow (chapter 2): department foes +5% HP, -4% hit.
    let c = beginVisit(at('lean-dept'), agent('knight'), 0, { chapter: 2 });
    for (let d = 2; d < 30; d++) { const r = resolveDay(rollDay({ ...c, siteVisit: { ...visit(c), day: d, stage: 'morning' } })); if (visit(r).last?.kind === 'enemy') { c = r; break; } }
    const lead = visit(c).last!.fight!.foes[0]!;
    expect(lead.hp / (visit(c).last!.fight!.foes.length > 1 ? 0.75 : 1)).toBeCloseTo(1.05, 5);
    // Pandemonium (chapter 7) grows faster: day 30's scale against Brimstone's carries its own daily growth over the base.
    const p = foes(7, 30)[0]!.scale / 1.08 ** 6, b = foes(1, 30)[0]!.scale;
    expect(rivalOf(7).tune.dayGrowth!).toBeGreaterThan(VISIT.dayGrowth);
    expect(p / b).toBeCloseTo((rivalOf(7).tune.dayGrowth! / VISIT.dayGrowth) ** 29, 4);
    expect(rivalOf(8).tune.boss).toBeTruthy();
  });
});

describe('elites with traits (docs/58 §8.1–8.2)', () => {
  it('day 10 and 20 are the rival\u2019s named elites with their trait as the special; ambushes are one of six roaming elites', () => {
    for (const r of RIVALS) {
      const c = beginVisit(at(`el-${r.id}`), agent('mage'), 0, { chapter: r.chapter });
      for (const [k, day] of [[0, 10], [1, 20]] as const) {
        const f = visit(dayOf(c, day)).last!.fight!.foes;
        expect(f[0]).toMatchObject({ role: 'elite', name: r.elites[k].name, type: r.elites[k].type, special: r.elites[k].special, trait: r.elites[k].trait, boss: true });
        expect(f[1]!.role).toBe('aide');
        expect(foeCombatant(f[0]!, 0).special).toBe(r.elites[k].special);
        expect(foeCombatant(f[0]!, 0).name).toBe(r.elites[k].name);
      }
    }
    const names = new Set<string>();
    for (let i = 0; i < 60; i++) {
      let c = beginVisit(at(`amb-${i}`), agent('rogue'), 0, { chapter: 1 });
      c = { ...c, siteVisit: { ...visit(c), day: 5, stage: 'roll', face: 20 } };
      const f = visit(resolveDay(c)).last!.fight!.foes;
      expect(f).toHaveLength(1);
      names.add(f[0]!.name!);
    }
    expect([...names].sort()).toEqual(AMBUSH_ELITES.map(e => e.name).sort());
  });
  it('a named elite fights on the v1 stat budget of the pick it replaces (the tier\u2019s pool mean), keeping its own shape', () => {
    const pool = FOE_POOLS[1]!;
    const b = budget('ogre_bouncer', pool);
    const mean = pool.reduce((t, id) => t + MONSTERS[id].base.hp, 0) / pool.length;
    expect(MONSTERS.ogre_bouncer.base.hp * b.hp).toBeCloseTo(mean, 6);
    const f = visit(dayOf(beginVisit(at('budget'), agent('knight'), 0, { chapter: 1 }), 10)).last!.fight!.foes[0]!;
    expect(f.hp).toBeCloseTo(VISIT.elite.hp * b.hp, 2);
  });
});

describe('the CEO in phases: chained fights on the unchanged battle engine (docs/58 §8.3, §16 risk 1)', () => {
  it('phase 1 is the top half of the CEO\u2019s HP with its aide; phase 2 starts at half with the second special; HP carries', () => {
    for (const r of RIVALS) {
      const c = dayOf(beginVisit(at(`ceo-${r.id}`), agent('mage'), 0, { chapter: r.chapter }), 30, { level: 30, owned: { fireball: 5, ice_shard: 5, meteor: 5, chain_lightning: 5, office_snack_stash: 5, ergonomic_workshop: 5, mandatory_fun_day: 5 } });
      const v = visit(c);
      const [one, two] = dayFights(v);
      expect(one!.foes[0]).toMatchObject({ role: 'lord', name: r.ceo.name, special: r.ceo.phases[0].special, under: 0.5, share: 0.5 });
      expect(one!.rule).toBe(r.ceo.rule.id);
      expect(one!.foes.length).toBe(1 + (r.ceo.aides?.length ?? 1));
      if (!one!.won) { expect(two).toBeUndefined(); continue; }
      expect(two!.phase).toBe(2);
      expect(two!.foes[0]).toMatchObject({ role: 'lord', special: r.ceo.phases[1].special, hpPct: r.ceo.rule.id === 'rollback' ? BOARDROOM.rollbackHpPct : 50 });
      // The second phase starts with the HP the first left; the bar is the CEO's whole HP.
      const [b1, b2] = dayBattles(v);
      expect(two!.hero.hp).toBe(b1!.finalHp.c);
      const ceo2 = foeCombatant(two!.foes[0]!, 0), ceo1 = foeCombatant(one!.foes[0]!, 0);
      expect(ceo2.stats.hp / ceo1.stats.hp).toBeCloseTo(2, 3);
      expect(b2!.units[1]!.maxHp).toBe(Math.round(ceo2.stats.hp));
      // Each phase replays from its own inputs, event for event, through simulateBattle.
      const { me, mods } = agentCombatant({ agent: v.agent, seniority: v.seniority, level: two!.hero.level, owned: two!.hero.owned, revive: two!.hero.revive }, two!.hero.hp, two!.rule, 2, two!.hero.statuses);
      const direct = simulateBattle({ crew: [me], enemies: two!.foes.map(foeCombatant), seed: `${v.seed}:d30:p2`, mods });
      expect(JSON.stringify(b2!.events)).toBe(JSON.stringify(direct.events));
      if (r.ceo.rule.id === 'aide_returns') expect(two!.foes.map(f => f.role)).toEqual(['lord', 'aide']);
      if (r.ceo.phases[1].special === 'raise') expect(two!.foes[1]).toMatchObject({ role: 'aide', hpPct: 0 });
    }
  });
  it('the boardroom rules act on the contractor\u2019s side as stat and BattleMods changes; Workplace Incidents stay off (risk 2)', () => {
    expect(BOARDROOM_INCIDENTS).toBe(false);
    const v = visit(beginVisit(at('rules'), agent('rogue'), 0, { chapter: 1 }));
    const built = { ...v, level: 10, owned: { fireball: 3, ice_shard: 3, paper_cut: 2, throwing_stars: 2 } };
    const base = agentCombatant(built, 100);
    expect(agentCombatant(built, 100, 'lights_off', 1).me.stats.crit).toBe(0);
    expect(agentCombatant(built, 100, 'lights_off', 2).me.stats.crit).toBe(base.me.stats.crit);
    expect(agentCombatant(built, 100, 'objection').mods.skillPower).toBeCloseTo(base.mods.skillPower! * 0.8, 6);
    expect(agentCombatant(built, 100, 'rollback', 1).mods.skills).toHaveLength(base.mods.skills!.length - 1);
    expect(agentCombatant(built, 100, 'rollback', 2).mods.skills).toHaveLength(base.mods.skills!.length);
    expect(agentCombatant(built, 100, 'please_hold').me.stats.spd).toBeCloseTo(base.me.stats.spd * 0.85, 6);
    expect(agentCombatant(built, 100, 'due_diligence').me.stats.atk).toBeCloseTo(base.me.stats.atk * 0.9, 6);
    // Two Facilities and two Paperwork actives: +10% each, gone under Spire's restructure.
    expect(agentCombatant(built, 100, 'no_departments').mods.skillPower).toBeCloseTo(base.mods.skillPower! - 0.2, 6);
    // Nothing turns incidents on anywhere in the mode.
    let c = beginVisit(at('noinc'), agent('mage'), 0, { chapter: 3 });
    c = playOut(c);
    expect(dayBattles(visit(c)).every(b => b.incidents === undefined)).toBe(true);
  });
  it('Gildmaw\u2019s service charge takes petty cash per hit taken in the boardroom (never below zero)', () => {
    const c = dayOf(beginVisit(at('gild'), agent('paladin'), 0, { chapter: 4 }), 30, { cash: 400 });
    const v = visit(c);
    const hits = dayBattles(v).reduce((t, b) => t + b.events.filter(e => e.kind === 'damage' && e.target === 'c' && (e.amount ?? 0) > 0).length, 0);
    expect(v.last!.charged).toBe(Math.min(400, hits * BOARDROOM.serviceCharge));
    expect(v.cash).toBeGreaterThanOrEqual(0);
  });
  it('a damage-over-time still on the contractor carries into phase 2 (read from the events, re-applied as a carried status)', () => {
    const fake = { events: [{ i: 0, kind: 'action', actor: 'c', text: '', hp: [] }, { i: 1, kind: 'damage', target: 'c', special: 'poison', amount: 3, text: '', hp: [] }, { i: 2, kind: 'action', actor: 'c', text: '', hp: [] }] } as unknown as Parameters<typeof carriedStatuses>[0];
    expect(carriedStatuses(fake)).toEqual(['poison']);
    const none = { events: [{ i: 0, kind: 'damage', target: 'c', special: 'burn', amount: 3, text: '', hp: [] }, { i: 1, kind: 'action', actor: 'c', text: '', hp: [] }, { i: 2, kind: 'action', actor: 'c', text: '', hp: [] }] } as unknown as Parameters<typeof carriedStatuses>[0];
    expect(carriedStatuses(none)).toEqual([]);
  });
  it('a phase-1 bar going down is not a knockout: kills count the CEO once', () => {
    const c = dayOf(beginVisit(at('kills'), agent('mage'), 0, { chapter: 1 }), 30, { level: 30 });
    const v = visit(c);
    const [one, two] = dayFights(v);
    if (one!.won && two!.won) {
      const before = visit(beginVisit(at('kills'), agent('mage'), 0, { chapter: 1 })).tally.kills;
      expect(v.tally.kills - before).toBe(one!.foes.length - 1 + 1);
      expect(v.tally.bosses).toBe(1);
      expect(v.tally.fights).toBe(1);
    }
  });
  it('the Acting CEO (day 60) is the same CEO, +30%, opening with the second phase\u2019s special', () => {
    const c30 = dayOf(beginVisit(at('acting'), agent('mage'), 0, { chapter: 1 }), 30, { level: 30 });
    const c60 = dayOf(beginVisit(at('acting'), agent('mage'), 0, { chapter: 1 }), 60, { level: 40 });
    const a = visit(c30).last!.fight!.foes[0]!, b = visit(c60).last!.fight!.foes[0]!;
    expect(b.name).toMatch(/Acting CEO/);
    expect(b.special).toBe(rivalOf(1).ceo.phases[1].special);
    // +30% on the v1 second Lord's stat block for that day (the dragon's, as v1's day 60 used).
    const s = rivalOf(1).ceo.stats;
    expect(b.hp / a.hp).toBeCloseTo(1.3 * budget(s, ['dragon_cfo']).hp / budget(s, ['hydra_board_member']).hp, 2);
  });
});

describe('the Nemesis on day 20, once a chapter (docs/58 §8.4 [C5])', () => {
  const nem = (met: number) => ({ met, at: 4, beaten: 0, escaped: 0 });
  it('is due when it has visited you in the main game since it last took day 20 in this chapter', () => {
    expect(nemesisDue(undefined, undefined, 1)).toBe(false);
    expect(nemesisDue(1, undefined, 1)).toBe(true);
    expect(nemesisDue(1, { 1: 1 }, 1)).toBe(false);
    expect(nemesisDue(1, { 1: 1 }, 2)).toBe(true);
    expect(nemesisDue(2, { 1: 1 }, 1)).toBe(true);
  });
  it('takes day 20 as its three heroes, fighting as their classes; the report stamps it; the next visit there gets the rival\u2019s elite', () => {
    const base: CompanyState = { ...at('nem'), nemesis: nem(1) };
    const c = beginVisit(base, agent('knight'), 0, { chapter: 1 });
    expect(visit(c).nemesis).toBe(true);
    const d20 = dayOf(c, 20);
    const foes = visit(d20).last!.fight!.foes;
    const id = nemesisIdentity(base.seed);
    expect(foes.map(f => f.name)).toEqual(id.members.map(m => m.name));
    expect(foes.map(f => f.cls)).toEqual(id.members.map(m => m.classId));
    expect(foes.every(f => f.role === 'elite')).toBe(true);
    expect(foeCombatant(foes[0]!, 0).kind).toBe(id.members[0]!.classId);
    expect(visit(d20).tally.nemesis).toBe(1);
    // Day 10 is still the rival's own elite.
    expect(visit(dayOf(c, 10)).last!.fight!.foes[0]!.name).toBe('Head Caretaker');
    const done = clockOut({ ...d20, siteVisit: { ...visit(d20), stage: 'dusk' } });
    expect(reportOf(done, 0).nemesis).toBe(true);
    const filed = fileReport(done, 0);
    expect(filed.siteVisits!.nemesisSeen).toEqual({ 1: 1 });
    const again = beginVisit(filed, agent('knight'), 0, { chapter: 1 });
    expect(visit(again).nemesis).toBeUndefined();
    expect(visit(dayOf(again, 20)).last!.fight!.foes[0]!.name).toBe('Chief Clamper');
    // In another chapter it is due again; after its next main-game visit, here too.
    expect(visit(beginVisit(filed, agent('knight'), 0, { chapter: 2 })).nemesis).toBe(true);
    expect(visit(beginVisit({ ...filed, nemesis: nem(2) }, agent('knight'), 0, { chapter: 1 })).nemesis).toBe(true);
  });
  it('a visit that never reaches day 20 does not use up the Nemesis', () => {
    const base: CompanyState = { ...at('nem-early'), nemesis: nem(1) };
    const filed = fileReport(clockOut(beginVisit(base, agent('knight'), 0, { chapter: 1 })), 0);
    expect(filed.siteVisits!.nemesisSeen).toBeUndefined();
    expect(visit(beginVisit(filed, agent('knight'), 0, { chapter: 1 })).nemesis).toBe(true);
  });
});

describe('dossier stars (docs/58 §3.2): three per rival, each pays Intel once', () => {
  it('the CEO, day 45, and the rival\u2019s own brief', () => {
    const facts = { bossBeaten: true, day: 31, redTapeSpent: 0, owned: { fireball: 5, paper_cut: 2, throwing_stars: 1 }, actives: ['fireball', 'paper_cut', 'throwing_stars'], depts: { paperwork: 2, facilities: 1 }, cash: 120, cls: 'bard' as ClassId, hpPct: 60 };
    expect(starsEarned(1, facts)).toEqual([true, false, true]); // no Red Tape spent
    expect(starsEarned(1, { ...facts, redTapeSpent: 1 })).toEqual([true, false, false]);
    expect(starsEarned(2, facts)[2]).toBe(true); // an evolved skill
    expect(starsEarned(3, facts)[2]).toBe(true); // two Paperwork
    expect(starsEarned(4, facts)[2]).toBe(true); // 100 petty cash
    expect(starsEarned(5, facts)[2]).toBe(false); // four actives
    expect(starsEarned(6, facts)[2]).toBe(true); // a Bard
    expect(starsEarned(7, facts)[2]).toBe(true); // over half HP
    expect(starsEarned(8, facts)[2]).toBe(false); // two actives or fewer
    expect(starsEarned(1, { ...facts, bossBeaten: false, day: 50 })).toEqual([false, true, false]);
  });
  it('filing a visit records its stars, pays 20 Intel for each new one, and nothing for a star already held', () => {
    const c = clockOut(beginVisit(at('stars'), agent('bard'), 0, { chapter: 1 }));
    const won = { ...c, siteVisit: { ...visit(c), day: 31, cash: 150, tally: { ...visit(c).tally, bosses: 1, fixedElites: 2, re: 1 }, ended: { home: false, day: 31 } } };
    const r = reportOf(won, 0);
    expect(r.stars).toBe(0b101);
    expect(r.intelFrom!.stars).toBe(2 * STAR_INTEL); // v2 P9: stars are one line of the visit's Intel (docs/58 §9.1)
    const filed = fileReport(won, 0);
    expect(filed.siteVisits!.stars).toEqual({ 1: 0b101 });
    expect(filed.siteVisits!.intelPoints).toBe(r.intelPoints);
    expect(filed.gold).toBeGreaterThan(c.gold); // Intel is never gold: the expense claim is paid as before
    const again = clockOut(beginVisit(filed, agent('bard'), 0, { chapter: 1 }));
    const won2 = { ...again, siteVisit: { ...visit(again), day: 46, cash: 0, tally: { ...visit(again).tally, bosses: 1, fixedElites: 2 }, ended: { home: false, day: 46 } } };
    const r2 = reportOf(won2, 0);
    expect(r2.stars).toBe(0b111);
    expect(r2.newStars).toBe(0b010);
    expect(r2.intelFrom!.stars).toBe(STAR_INTEL);
    const f2 = fileReport(won2, 0);
    expect(f2.siteVisits!.stars).toEqual({ 1: 0b111 });
    expect(f2.siteVisits!.intelPoints).toBe(r.intelPoints! + r2.intelPoints!);
    expect(starCount(f2.siteVisits!.stars!['1']!)).toBe(3);
  });
  it('the map: pins open in order, the current one pulses, cleared ones show their stars; the campaign strip counts', () => {
    const dept = { ...deptAt(at('map', 3), 0)!, stars: { 1: 0b111, 2: 0b001 } };
    expect(pinState(dept, 1)).toMatchObject({ open: true, cleared: true, current: false, stars: 3 });
    expect(pinState(dept, 2)).toMatchObject({ open: true, cleared: true, stars: 1 });
    expect(pinState(dept, 3)).toMatchObject({ open: true, cleared: false, current: true, stars: 0 });
    expect(pinState(dept, 4)).toMatchObject({ open: false, current: false });
    expect(campaignProgress(dept)).toEqual({ beaten: 2, stars: 4 });
    // A v1 save that opened chapter 3 cleared chapters 1 and 2 (no stars field yet).
    expect(campaignProgress({ ...deptAt(at('v1', 3), 0)! })).toEqual({ beaten: 2, stars: 2 });
  });
  it('beating a CEO opens the next rival, up to the eighth', () => {
    for (const ch of [1, 7, 8]) {
      const c = clockOut(beginVisit(at(`open-${ch}`, ch), agent('knight'), 0, { chapter: ch }));
      const won = { ...c, siteVisit: { ...visit(c), tally: { ...visit(c).tally, bosses: 1 } } };
      expect(reportOf(won, 0).opened).toBe(ch < 8 ? ch + 1 : undefined);
    }
  });
});

describe('saves and determinism (docs/58 §16)', () => {
  it('every new field is optional and repaired; junk falls back; a CEO day round-trips and replays', () => {
    const base: CompanyState = { ...at('save'), nemesis: { met: 1, at: 4, beaten: 0, escaped: 0 } };
    let c = beginVisit(base, agent('cleric'), 0, { chapter: 4 });
    c = dayOf(c, 30, { level: 30, cash: 50 });
    const loaded = decodeSave(encodeSave(c));
    expect(loaded.siteVisit).toEqual(visit(c));
    expect(JSON.stringify(dayBattles(loaded.siteVisit!).map(b => b.events))).toBe(JSON.stringify(dayBattles(visit(c)).map(b => b.events)));
    expect(encodeSave(c).length - encodeSave({ ...c, siteVisit: undefined }).length).toBeLessThan(6144);
    const junk = repairSiteVisit({ ...visit(c), nemesis: 'yes', tally: { ...visit(c).tally, redTape: -4, nemesis: 7 },
      last: { ...visit(c).last, phases: [{ foes: [{ type: 'nope' }], hero: {} }], charged: -1, fight: { ...visit(c).last!.fight, rule: 'chaos', foes: visit(c).last!.fight!.foes.map(f => ({ ...f, special: 'laser', cls: 'wizard', share: 9 })) } } })!;
    expect(junk.nemesis).toBeUndefined();
    expect(junk.tally.redTape).toBeUndefined(); expect(junk.tally.nemesis).toBeUndefined();
    expect(junk.last!.phases).toBeUndefined(); expect(junk.last!.charged).toBeUndefined();
    expect(junk.last!.fight!.rule).toBeUndefined();
    expect(junk.last!.fight!.foes.every(f => !f.special && !f.cls && !f.share)).toBe(true);
    const dept = repairSiteVisits({ vouchers: 1, stars: { 1: 7, 2: 99, 40: 3, x: 1 }, intelPoints: -5, nemesisSeen: { 3: 2, 9: 1 } })!;
    expect(dept.stars).toEqual({ 1: 7, 2: 7 });
    expect(dept.intelPoints).toBeUndefined();
    expect(dept.nemesisSeen).toEqual({ 3: 2 });
    expect(repairSiteVisits({ vouchers: 1 })!.stars).toBeUndefined();
  });
  it('every golden save loads with no v2 fields and can start and file a visit at any rival', () => {
    const dir = 'tests/fixtures/saves';
    for (const f of (readdirSync(dir) as string[]).filter(x => x.endsWith('.json'))) {
      const c = decodeSave(readFileSync(`${dir}/${f}`, 'utf8') as string);
      if (!f.startsWith('v022-')) expect(c.siteVisits, f).toBeUndefined(); // the v0.22 save gate's fixtures carry the department on purpose
      if (f !== '8h.json') continue;
      const ch3 = { ...c, siteVisits: { ...deptAt(c, 0) ?? { vouchers: 1, nextAt: null, started: 0, filed: 0, chapters: 1, best: {}, agents: {}, intel: 0 }, chapters: 3 } };
      const filed = fileReport(playOut(beginVisit(ch3, agent('ranger'), 0, { chapter: 3 })), 0);
      expect(decodeSave(encodeSave(filed)).siteVisits).toEqual(filed.siteVisits);
    }
  });
  it('the same company and visit number play the same campaign visit, CEO phases included, for every rival', () => {
    for (const r of RIVALS) {
      const play = () => playOut(beginVisit({ ...at(`det-${r.id}`), nemesis: { met: 1, at: 4, beaten: 0, escaped: 0 } }, agent(CLASS_IDS[r.chapter % 8]!), 0, { chapter: r.chapter }));
      const a = play(), b = play();
      expect(JSON.stringify(a.siteVisit)).toBe(JSON.stringify(b.siteVisit));
      // A replay of every fight from a reloaded copy is the same fight.
      const loaded = decodeSave(encodeSave(a)).siteVisit!;
      if (loaded.last?.fight) expect(JSON.stringify(dayBattles(loaded).map(x => x.events))).toBe(JSON.stringify(dayBattles(visit(a)).map(x => x.events)));
    }
  });
  it('a reload between any two steps of a campaign visit changes nothing (chapter 6)', () => {
    let c = beginVisit(at('reload6'), agent('bard'), 0, { chapter: 6 }), r = c;
    for (let i = 0; i < 500 && c.siteVisit!.stage !== 'over'; i++) { c = autoStep(c); r = autoStep(decodeSave(encodeSave(r))); }
    expect(JSON.stringify(decodeSave(encodeSave(c)).siteVisit)).toBe(JSON.stringify(decodeSave(encodeSave(r)).siteVisit));
  });
  it('fightResult caches by fight object but a fresh copy replays identically', () => {
    const c = dayOf(beginVisit(at('cache'), agent('mage'), 0, { chapter: 1 }), 30, { level: 30 });
    const f = visit(c).last!.fight!;
    const copy = JSON.parse(JSON.stringify(f));
    expect(JSON.stringify(fightResult(visit(c), 30, copy).events)).toBe(JSON.stringify(fightResult(visit(c), 30, f).events));
  });
});
