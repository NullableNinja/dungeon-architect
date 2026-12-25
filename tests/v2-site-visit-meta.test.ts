// Competitor Analysis v2 P9 (docs/58 §9, §10.2, §11, §12, §16): the meta between visits. The Intelligence Division
// (24 nodes, 2,400 Intel, top-down, Intel only, the +15% cap), the Division in a visit (Field Operations as hidden
// cards that replay; Analysis and Logistics at the start; Second Opinion; Supply Contract), the Liaison hooks (Renovate
// shapes, Market Intelligence, Industrial Espionage, Headhunting looks), Contract Terms, Market Research trays (one a
// morning, stop when full, never expire; the Industry Report's fixed seed), Intel income, Overtime stamps, and saves.
import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { newDungeon } from '../src/v04/engine/dungeon';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { unlockedShapes } from '../src/v04/engine/reshape';
import {
  INTEL, OVERTIME, agentStats, autoStep, beginVisit, chooseEvent, deptAt, eventChoiceOk, fightResult, fileReport, gapFix, milestoneOf, playOut, repairSiteVisit, repairSiteVisits, reportOf,
  resolveDay, rollDay, secondOpinion, stampsBy, startIndustry, type Agent, type SiteVisitDept, type SiteVisitState,
} from '../src/v04/engine/siteVisit';
import {
  BRIEFS, DIVISION_NODES, RIVAL_SHAPES, TERMS, TERM_IDS, TREE_COST, benchmarkShapes, branchLevel, briefsAt, buyBlock, buyNode, claimBrief, dayIndex, divisionCards, divisionPct, headhunted,
  industrySpec, marketIntelOn, nextNode, progressBriefs, weekIndex, type BranchId,
} from '../src/v04/engine/siteVisitMeta';
import { DIVISION_CAP_PCT, VISIT } from '../src/v04/engine/siteVisitData';
import { pickAppearance } from '../src/v04/engine/appearances';
import type { ClassId } from '../src/v04/engine/types';

const DAY = 86_400_000;
function at(seed: string, extra: Partial<SiteVisitDept> = {}): CompanyState {
  const c = newCompany(seed);
  const done = [1, 2, 3].map(n => ({ ...(n === 1 ? c.dungeons[0]! : newDungeon(c.seed, n, 0)), cleared: true }));
  const base: CompanyState = { ...c, dungeons: [...done, { ...newDungeon(c.seed, 4, 0), raidsWon: 3 }], seen: ['unlocks:baseline'] };
  return { ...base, siteVisits: { ...deptAt(base, 0)!, ...extra } };
}
const FULL: SiteVisitDept['tree'] = { fo: 6, an: 6, lo: 6, li: 6 };
const agent = (cls: ClassId, card = `card-${cls}`): Agent => ({ card, cls, name: 'Agent Test', look: pickAppearance(cls, card) });
const visit = (c: CompanyState): SiteVisitState => c.siteVisit!;
const dept = (c: CompanyState) => c.siteVisits!;

describe('the Intelligence Division (docs/58 §9.2, §9.4)', () => {
  it('24 nodes in four branches of six; the tree is 2,935 Intel (the doc\u2019s 3,740 scaled to its 41-visit guard)', () => {
    expect(DIVISION_NODES).toHaveLength(24);
    for (const b of ['fo', 'an', 'lo', 'li'] as BranchId[]) expect(DIVISION_NODES.filter(n => n.branch === b).map(n => n.tier)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(TREE_COST).toBe(2935);
    expect(Math.round(TREE_COST / 71.4)).toBe(41); // the measured Intel a visit with a first visit's stars (tools/sim/siteVisitMeta.sim.ts)
  });
  it('bought top-down with Intel only: gold never moves, a branch is in order, Intel must cover it', () => {
    let c = at('t1', { intelPoints: 115 });
    const gold = c.gold;
    expect(buyBlock(c, 'fo_2', 0)).toMatch(/first/);
    c = buyNode(c, 'fo_1', 0);
    expect([branchLevel(dept(c), 'fo'), dept(c).intelPoints, c.gold]).toEqual([1, 70, gold]);
    expect(nextNode(dept(c), 'fo')!.id).toBe('fo_2');
    c = buyNode(c, 'fo_2', 0);
    expect(dept(c).intelPoints).toBe(0);
    expect(buyBlock(c, 'fo_3', 0)).toMatch(/Needs 95 Intel/);
    expect(() => buyNode(c, 'fo_1', 0)).toThrow(/Already/);
  });
  it('Field Operations is at most +15% to any stat (the cap holds even past the five nodes)', () => {
    const v = { agent: agent('knight'), level: 1, revive: false, seniority: 0 };
    const base = agentStats({ ...v, owned: {} }).stats;
    const full = agentStats({ ...v, owned: divisionCards({ tree: FULL } as SiteVisitDept) }).stats;
    const over = agentStats({ ...v, owned: { ...divisionCards({ tree: FULL } as SiteVisitDept), div_fo_5: 9 } }).stats;
    for (const k of ['hp', 'atk', 'def', 'res', 'spd'] as const) {
      expect(full[k] / base[k]).toBeCloseTo(1.06, 5);
      expect(over[k] / base[k]).toBeLessThanOrEqual(1 + DIVISION_CAP_PCT / 100 + 1e-9);
    }
    expect(divisionPct({ tree: FULL } as SiteVisitDept)).toBe(15);
  });
  it('the Division acts from the start of a visit: hidden cards, rerolls, Shreds, Red Tape, Second Opinion, Supply Contract, Merger Clearance', () => {
    const plain = visit(beginVisit(at('t2'), agent('mage'), 0));
    const v = visit(beginVisit(at('t2', { tree: FULL }), agent('mage'), 0));
    expect(Object.keys(v.owned).filter(id => id.startsWith('div_')).sort()).toEqual(['div_an_1', 'div_fo_1', 'div_fo_2', 'div_fo_3', 'div_fo_4', 'div_fo_5', 'div_fo_6']);
    expect([v.rerolls - plain.rerolls, (v.shreds ?? 0) - (plain.shreds ?? 0), v.redTape - plain.redTape, v.opinions, v.supply, v.mergerAt]).toEqual([1, 1, 1, 1, 1, 4]);
    expect(v.hp).toBeGreaterThan(plain.hp);
  });
  it('a fight with the Division in the build replays exactly from its snapshot', () => {
    let c = beginVisit(at('t3', { tree: FULL }), agent('rogue'), 0);
    for (let i = 0; i < 300 && !visit(c).last?.fight; i++) c = autoStep(c);
    const f = visit(c).last!.fight!;
    expect(f.hero.owned.div_fo_5).toBe(1);
    const again = fightResult(visit(c), visit(c).last!.day, JSON.parse(JSON.stringify(f)));
    expect(JSON.stringify(again.events)).toBe(JSON.stringify(fightResult(visit(c), visit(c).last!.day, f).events));
  });
  it('the CEO door\u2019s fix names a real node, and stops naming it once owned', () => {
    expect(gapFix('damage')).toContain('Self-Defence Course in the Intelligence Division (70 Intel)');
    expect(gapFix('survival')).toContain('Fitness Allowance');
    expect(gapFix('damage', { div_fo_2: 1 })).not.toContain('Intelligence Division');
  });
});

describe('Second Opinion and Supply Contract (docs/58 §9.2)', () => {
  it('Second Opinion rolls again from its own stream, once a visit, and the day keeps either face', () => {
    let c = beginVisit(at('o1', { tree: { an: 6 } }), agent('knight'), 0);
    for (let i = 0; i < 200 && !(visit(c).stage === 'roll' && visit(c).face !== undefined); i++) c = visit(c).stage === 'roll' ? resolveDay(c) : autoStep(c);
    const a = secondOpinion(c);
    expect(visit(a).face2).toBeGreaterThanOrEqual(1);
    expect(visit(secondOpinion(c)).face2).toBe(visit(a).face2);
    expect(visit(a).opinions).toBeUndefined();
    expect(visit(resolveDay(a, 0, true)).last!.second).toBe(true);
    expect(() => secondOpinion({ ...a, siteVisit: { ...visit(a), face2: undefined } })).toThrow(/No Second Opinion/);
  });
  it('Supply Contract: the first item at the first Procurement is on the house, then prices are back', () => {
    let c = beginVisit(at('s1', { tree: { lo: 3 } }), agent('mage'), 0);
    c = { ...c, siteVisit: { ...visit(c), day: 6, stage: 'event', event: { id: 'P1', free: true }, kinds: ['start', 'enemy', 'enemy', 'enemy', 'enemy', 'merchant'], cash: 0, hp: 10, last: { day: 6, kind: 'merchant', event: { id: 'P1' } } } };
    expect(eventChoiceOk(visit(c), 0)).toBe(true);
    c = chooseEvent(c, 0);
    expect([visit(c).cash, visit(c).supply, visit(c).event?.free]).toEqual([0, undefined, undefined]);
    expect(eventChoiceOk(visit(c), 1)).toBe(false);
  });
});

describe('the Liaison hooks (docs/58 §9.3): small, and never gold', () => {
  it('Benchmark Report adds each beaten rival\u2019s floor plan to Renovate', () => {
    const c = at('l1', { chapters: 3, stars: { 1: 1, 2: 1 } });
    expect(benchmarkShapes(c)).toEqual([]);
    const withNode = { ...c, siteVisits: { ...dept(c), tree: { li: 1 } } };
    expect(benchmarkShapes(withNode)).toEqual([RIVAL_SHAPES[1], RIVAL_SHAPES[2]]);
    expect(unlockedShapes(withNode)).toEqual(expect.arrayContaining([RIVAL_SHAPES[1], RIVAL_SHAPES[2]]));
    expect(unlockedShapes(c)).not.toContain('braids');
  });
  it('Market Intelligence and Headhunting are information and looks only', () => {
    const c = at('l2', { chapters: 2, tree: { li: 5 } });
    expect(marketIntelOn(c)).toBe(true);
    expect(marketIntelOn(at('l2'))).toBe(false);
    expect(headhunted(c)).toHaveLength(1);
    expect(headhunted(c)[0]!.chapter).toBe(1);
  });
  it('Industrial Espionage files the Nemesis intel at day 20 without a voucher, once a rival', () => {
    const c0 = at('l3', { tree: { li: 4 }, vouchers: 0 });
    let c = playOut(beginVisit(c0, agent('rogue'), 0));
    for (let s = 1; visit(c).tally.fixedElites < 2 && s < 40; s++) c = playOut(beginVisit({ ...c0, seed: `l3-${s}` }, agent('rogue'), 0));
    expect(visit(c).tally.fixedElites).toBeGreaterThanOrEqual(2);
    const r = reportOf(c, 0);
    expect([r.voucher, r.intel, r.spied]).toEqual([false, true, true]);
    const filed = fileReport(c, 0);
    expect(dept(filed).spied).toEqual({ 1: true });
    const again = playOut(beginVisit(filed, agent('rogue'), 0, { chapter: 1 }));
    if (visit(again).tally.fixedElites >= 2) expect(reportOf(again, 0).spied).toBeUndefined();
    expect(filed.gold - c.gold).toBe(r.gold); // the claim, as ever; espionage adds no gold
  });
});

describe('Contract Terms (docs/58 §11.3)', () => {
  it('open only on a rival whose CEO is beaten; each clause +10% Intel, never gold', () => {
    const locked = visit(beginVisit(at('c1'), agent('knight'), 0, { terms: ['foes'] }));
    expect(locked.terms).toBeUndefined();
    const c0 = at('c1', { chapters: 2, stars: { 1: 1 } });
    const plain = playOut(beginVisit(c0, agent('knight'), 0, { chapter: 1 }));
    const all = playOut(beginVisit(c0, agent('knight'), 0, { chapter: 1, terms: [...TERM_IDS] }));
    expect(visit(all).terms).toEqual([...TERM_IDS]);
    expect(reportOf(all, 0).intelFrom!.bonusPct).toBe(50);
    expect(reportOf(all, 0).terms).toBe(5);
    expect(visit(beginVisit(c0, agent('knight'), 0, { chapter: 1, terms: ['reroll'] })).rerolls).toBe(visit(beginVisit(c0, agent('knight'), 0, { chapter: 1 })).rerolls - 1);
    expect(reportOf(all, 0).re).toBeLessThanOrEqual(reportOf(plain, 0).re + 1); // pay rules are the claim's, never the terms'
    expect(Object.keys(TERMS)).toEqual([...TERM_IDS]);
  });
  it('foes +10% scale every foe; elites bring a second aide; the day-29 Break Room is shut; Mysteries take 5%', () => {
    const c0 = at('c2', { chapters: 2, stars: { 1: 1 } });
    const one = (terms: typeof TERM_IDS[number][]) => { let c = beginVisit(c0, agent('paladin'), 0, { chapter: 1, terms }); for (let i = 0; i < 400 && !visit(c).last?.fight; i++) c = autoStep(c); return visit(c).last!.fight!; };
    expect(one(['foes']).foes[0]!.scale / one([]).foes[0]!.scale).toBeCloseTo(1.1, 6);
    let c = beginVisit(c0, agent('paladin'), 0, { chapter: 1, terms: ['aides', 'no_rest'] });
    c = { ...c, siteVisit: { ...visit(c), day: 10, stage: 'morning', kinds: Array(9).fill('treasure'), hp: 1e9 } };
    c = resolveDay(rollDay(c));
    expect(visit(c).last!.fight!.foes).toHaveLength(3);
    let r = beginVisit(c0, agent('paladin'), 0, { chapter: 1, terms: ['no_rest'] });
    r = { ...r, siteVisit: { ...visit(r), day: 29, stage: 'morning', kinds: Array(28).fill('treasure'), hp: 10 } };
    r = resolveDay(rollDay(r));
    expect([visit(r).last!.kind, visit(r).hp]).toEqual(['rest', 10]);
  });
});

describe('Market Research briefs (docs/58 §12): trays that stop filling when full, never expire', () => {
  it('one daily brief a morning; the tray holds 3 and its clock waits; a long absence fills it, never more', () => {
    const c = at('b1');
    const t0 = briefsAt(c, dept(c), 10 * DAY);
    expect(t0.daily).toHaveLength(1);
    expect(briefsAt(c, { ...dept(c), briefs: t0 }, 11 * DAY).daily).toHaveLength(2);
    const away = briefsAt(c, { ...dept(c), briefs: t0 }, 40 * DAY);
    expect(away.daily).toHaveLength(BRIEFS.dailyHold);
    expect(away.nextDay).toBeNull();
    expect(briefsAt(c, { ...dept(c), briefs: away }, 400 * DAY)).toEqual(away); // nothing is dealt or lost while full
    expect(briefsAt(c, dept(c), 10 * DAY)).toEqual(t0); // deterministic
  });
  it('the Industry Report arrives on Mondays, the tray holds 2; its seed is the week\u2019s, the same for everyone', () => {
    expect(weekIndex(4)).toBe(1); expect(weekIndex(3)).toBe(0); // 1970-01-05 was a Monday
    const c = at('b2');
    const t = briefsAt(c, dept(c), 30 * DAY);
    expect(t.weekly).toHaveLength(1);
    expect(t.weekly[0]!.week).toBe(weekIndex(30));
    const a = startIndustry(at('b2'), t.weekly[0]!.u, 30 * DAY), b = startIndustry(at('someone-else'), briefsAt(at('someone-else'), dept(at('someone-else')), 30 * DAY).weekly[0]!.u, 30 * DAY);
    expect([visit(a).seed, visit(a).agent.cls, visit(a).chapter]).toEqual([visit(b).seed, visit(b).agent.cls, visit(b).chapter]);
    expect(visit(a).seed).toBe(industrySpec(weekIndex(30)).seed);
    expect(Object.keys(visit(a).owned)).toEqual([]); // no meta in the Industry Report
    expect(reportOf(playOut(a), 30 * DAY).day).toBe(reportOf(playOut(b), 30 * DAY).day);
  });
  it('a filed visit moves the briefs; a done brief waits to be claimed; claiming pays Intel and restarts a full tray\u2019s clock', () => {
    const c0 = at('b3');
    const trays = { daily: [{ u: 0, k: 'reach' as const, n: 3, p: 0, intel: 15, ch: 1 }, { u: 1, k: 'ceo' as const, n: 1, p: 0, intel: 25 }, { u: 2, k: 'elites' as const, n: 2, p: 0, intel: 18 }], weekly: [], nextDay: null, nextWeek: 100, dealt: 3 };
    const filed = fileReport(playOut(beginVisit({ ...c0, siteVisits: { ...dept(c0), briefs: trays } }, agent('rogue'), 0)), 0);
    const b = dept(filed).briefs!;
    expect(b.daily[0]).toMatchObject({ done: true, p: 3 });
    const before = dept(filed).intelPoints ?? 0;
    const claimed = claimBrief(filed, 0, 0);
    expect(dept(claimed).intelPoints).toBe(before + 15);
    expect(dept(claimed).briefs!.daily.map(x => x.u)).toEqual([1, 2]);
    expect(dept(claimed).briefs!.nextDay).toBe(dayIndex(0) + 1);
    expect(() => claimBrief(claimed, 1, 0)).toThrow(/not done/);
    expect(progressBriefs(trays, { chapter: 2, day: 30, deptLevels: {}, merger: false, elites: 0, secrets: 0, prize: false, setMax: 0, ceo: false }).daily[0]!.p).toBe(0); // the wrong rival
  });
});

describe('Intel income, the gold cap and Overtime (docs/58 §9.1, §10.2, §11.1)', () => {
  it('a visit pays Intel by the doc\u2019s table, and never moves the gold', () => {
    const c = playOut(beginVisit(at('i1'), agent('mage'), 0));
    const r = reportOf(c, 0), f = r.intelFrom!;
    expect(f.days).toBe(INTEL.day * Math.max(0, visit(c).ended!.day));
    expect(f.elites).toBe(INTEL.elite * visit(c).tally.elites);
    expect(f.ceos).toBe(INTEL.ceo * visit(c).tally.bosses);
    expect(r.intelPoints).toBe(Math.round((f.days + f.elites + f.ceos + f.milestones + f.stars + f.events + f.capped) * (1 + f.bonusPct / 100)));
    expect(r.gold).toBe(Math.round(Math.min(VISIT.reCap, r.re) * (r.gold / Math.max(1e-9, Math.min(VISIT.reCap, r.re)))));
  });
  it('Overtime stamps every 10 days past 30; the CEO days are the Acting CEO\u2019s', () => {
    expect([milestoneOf(30), milestoneOf(40)?.name, milestoneOf(60)?.boss, milestoneOf(90)?.name, milestoneOf(110)?.name]).toEqual([null, 'Overtime Approved', true, 'Employee of the Century', 'Still Here']);
    expect([stampsBy(39, 1), stampsBy(55, 1), stampsBy(60, 1), stampsBy(60, 2), stampsBy(100, 4)]).toEqual([0, 2, 2, 3, 7]);
    expect(OVERTIME.stampIntel).toBe(10);
  });
  it('the Field Report carries the timeline, the best moment and the secret-room days', () => {
    const c = playOut(beginVisit(at('i2'), agent('ranger'), 0));
    const r = reportOf(c, 0);
    expect(r.timeline).toHaveLength(visit(c).kinds.length);
    expect(r.timeline![0]).toBe('s');
    expect(r.moment!.n).toBeGreaterThan(0);
    expect(r.moment!.d).toBeLessThanOrEqual(r.day);
  });
});

describe('saves (docs/58 §16): optional, repaired, small; determinism', () => {
  it('the tree, trays, spied, the Hall and polaroids round-trip; junk is dropped; old saves have none', () => {
    const c0 = at('v1', { tree: { fo: 6, an: 2, lo: 9 as number, li: 0 }, intelPoints: 77, spied: { 3: true }, hall: { terms: { 1: 4 }, offered: 41 }, polaroids: 2 });
    const c = { ...c0, siteVisits: { ...dept(c0), briefs: briefsAt(c0, dept(c0), 30 * DAY) } };
    const loaded = decodeSave(encodeSave(c)).siteVisits!;
    expect(loaded.tree).toEqual({ fo: 6, an: 2, lo: 6 });
    expect([loaded.spied, loaded.hall, loaded.polaroids]).toEqual([{ 3: true }, { terms: { 1: 4 }, offered: 41 }, 2]);
    expect(loaded.briefs).toEqual(dept(c).briefs);
    const junk = repairSiteVisits({ ...dept(c), tree: { fo: 'x', zz: 3 }, briefs: { daily: [{ u: 'a' }, { u: 5, k: 'reach', n: 8, p: 2, intel: 15 }], weekly: 4 }, spied: { 99: true }, hall: { terms: { 1: 'x' } } })!;
    expect([junk.tree, junk.spied, junk.hall]).toEqual([undefined, undefined, undefined]);
    expect(junk.briefs!.daily).toEqual([]); // a reach brief with no rival is dropped
    expect(repairSiteVisits({ vouchers: 1, nextAt: null, started: 0, filed: 0, chapters: 1, best: {}, agents: {}, intel: 0 })!.tree).toBeUndefined();
    expect(encodeSave(c).length - encodeSave({ ...c, siteVisits: { ...dept(c), briefs: undefined, tree: undefined, hall: undefined, spied: undefined, polaroids: undefined } }).length).toBeLessThan(6144);
  });
  it('a visit with terms, Second Opinion, a moment and secret days round-trips', () => {
    let c = beginVisit(at('v2', { chapters: 2, stars: { 1: 1 }, tree: FULL }), agent('bard'), 0, { chapter: 1, terms: ['foes', 'toll'] });
    for (let i = 0; i < 120; i++) c = autoStep(c);
    const v = { ...visit(c), secretDays: [3] };
    const loaded = decodeSave(encodeSave({ ...c, siteVisit: v })).siteVisit!;
    expect(loaded).toEqual(v);
    expect(repairSiteVisit({ ...v, terms: ['nope', 'foes'], opinions: 99, mergerAt: 3, moment: { d: 'x' } })).toMatchObject({ terms: ['foes'], opinions: 3 });
    expect(repairSiteVisit({ ...v, mergerAt: 3, moment: { d: 'x' } })!.mergerAt).toBeUndefined();
  });
  it('the same seed and choices give the same report with the whole meta on', () => {
    const run = () => reportOf(playOut(beginVisit(at('d1', { tree: FULL, chapters: 2, stars: { 1: 1 } }), agent('cleric'), 0, { chapter: 1, terms: ['aides'] })), 0);
    expect(JSON.stringify(run())).toBe(JSON.stringify(run()));
  });
});
